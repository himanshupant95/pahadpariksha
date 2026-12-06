// New recruitment advertisement → draft exam page, sent to the owner on Telegram for one-tap approval.
//   node scripts/advert-draft.mjs new-notices.json     — after the notices bot: drafts every NEW advertisement PDF in that file
//   node scripts/advert-draft.mjs --url <pdf> [--title "…"] — one PDF by hand (workflow advert.yml)
// Env: GEMINI_API_KEY and/or GROQ_API_KEY (AI), TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID (review message). DRY=1: print only.
//
// Flow: download the PDF → extract its text (unpdf) → AI reads ONLY that text and fills a fixed JSON shape (never invents)
// → src/data/adverts/<slug>.json with status "draft" (drafts are never shown on the site) → Telegram message with
// /publish <code> and /reject <code>. /publish (scripts/telegram.mjs) flips status to "live"; the page /bharti/<slug>/,
// the exam calendar and the channel post follow from that. If the PDF has no readable Unicode text (old Kruti Dev fonts,
// scans) or every AI fails, the owner gets a short message instead of a half-empty draft.
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const DIR = 'src/data/adverts/';
const DRY = !!process.env.DRY;
const GEMINI = process.env.GEMINI_API_KEY, GROQ = process.env.GROQ_API_KEY;
const TOKEN = process.env.TELEGRAM_BOT_TOKEN, CHAT = String(process.env.TELEGRAM_CHAT_ID || '').trim();
const UA = 'Mozilla/5.0 (compatible; PahadParikshaBot/1.0; +https://pahadpariksha.in)';
const log = (...a) => console.log('advert:', ...a);

// ---------- which notices are fresh advertisements (not corrigenda, formats or memos) ----------
const IS_ADVT = /विज्ञापन|advertisement|notification|रिक्त पदों|सीधी भर्ती/i;
const NOT_ADVT = /संशोधन|शुद्धि|corrigendum|edit|correction|format|memo|परिणाम|result|उत्तर कुंजी|answer|admit|प्रवेश पत्र|स्थगित|postpone|निरस्त|cancel|संवाद|आपत्ति|तिथि में परिवर्तन|extension|विस्तार/i;
export const isAdvert = (n) => /\.pdf($|\?)/i.test(n.url || '') && n.category === 'भर्ती/विज्ञापन' && IS_ADVT.test(n.title) && !NOT_ADVT.test(n.title);

// ---------- PDF → text ----------
async function pdfText(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(60000) });
  if (!res.ok) throw new Error(`PDF HTTP ${res.status}`);
  const buf = new Uint8Array(await res.arrayBuffer());
  if (buf.length > 25e6) throw new Error(`PDF too large (${Math.round(buf.length / 1e6)} MB)`);
  const { extractText, getDocumentProxy } = await import('unpdf');
  const pdf = await getDocumentProxy(buf);
  const { totalPages, text } = await extractText(pdf, { mergePages: false });
  return { pages: totalPages, text: text.map((t) => t.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim()) };
}
// Unicode Devanagari share among letters: Kruti Dev / scanned PDFs come out as Latin garbage or nothing.
const readable = (s) => {
  const dev = (s.match(/[\u0900-\u097F]/g) || []).length, lat = (s.match(/[A-Za-z]/g) || []).length;
  return s.length > 800 && ((dev > 400 && dev / (dev + lat) > 0.25) || (lat > 3000 && /recruit|examination|eligibility|post/i.test(s)));
};
// Keep the parts an exam page needs; stay inside free-tier token limits (~14k chars).
const KEYS = /तिथि|दिनांक|आवेदन|शुल्क|आयु|अर्हता|योग्यता|शैक्षिक|वेतन|पद का नाम|पदनाम|रिक्त|पदों|परीक्षा|पाठ्यक्रम|अंक|प्रश्न|ऋणात्मक|चयन|आरक्षण|अधिवास|last date|age|fee|qualification|pay|vacanc|syllabus|marks|negative|selection|exam/i;
function digestText(pages) {
  const head = pages.slice(0, 2).join('\n').slice(0, 6000);
  const rest = pages.slice(2).join('\n').split(/\n+/).filter((l) => KEYS.test(l) || /^\s*\d+[.)]/.test(l)).join('\n');
  return (head + '\n…\n' + rest).slice(0, 14000);
}

// ---------- AI (Gemini via its OpenAI-compatible endpoint, then Groq) ----------
const SYSTEM = `You turn the text of an official Uttarakhand recruitment advertisement (UKSSSC or UKPSC) into JSON for an exam-preparation website.
Use ONLY facts written in the text. Never guess, never use outside knowledge. If something is not in the text, use null (or an empty list).
Write all text values in simple Hindi (Devanagari), except numbers, dates and official English terms. Dates as YYYY-MM-DD.
Return exactly this JSON shape:
{"advt_no": string|null, "commission": "UKSSSC"|"UKPSC", "title": string (full Hindi title of the recruitment), "short": string (short Hindi name, e.g. "स्नातक स्तरीय भर्ती 2026"), "slug_en": string (lowercase english words joined by -, e.g. "graduate-level-2026"), "published": string|null,
"posts": [{"post": string, "department": string|null, "vacancies": number|null, "pay": string|null, "age": string|null, "qualification": string|null}],
"total_vacancies": number|null,
"dates": {"apply_start": string|null, "apply_end": string|null, "fee_end": string|null, "correction_start": string|null, "correction_end": string|null, "exam": string|null, "exam_tentative": boolean},
"age": {"min": number|null, "max": number|null, "as_on": string|null, "relaxation": string|null},
"fee": [{"category": string, "amount": string}],
"qualification": [string], "selection": [string],
"pattern": [{"part": string, "questions": number|null, "marks": number|null, "duration": string|null}],
"negative_marking": string|null, "syllabus": [string], "domicile": string|null, "apply_url": string|null, "notes": [string]}
Keep each list short and exam-useful (posts: every post in the vacancy table; syllabus: main topics only; notes: at most 4 important rules).`;

async function geminiModels() {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key=${GEMINI}`, { signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error(`gemini models HTTP ${r.status}`);
  const names = ((await r.json()).models || []).filter((m) => (m.supportedGenerationMethods || []).includes('generateContent')).map((m) => m.name.replace(/^models\//, ''))
    .filter((n) => /^gemini-[\d.]+-flash/.test(n) && !/image|tts|audio|live|exp|preview|embedding|computer/.test(n));
  const v = (n) => parseFloat(n.match(/gemini-([\d.]+)/)[1]) * 10 - (/lite/.test(n) ? 5 : 0);
  return names.sort((a, b) => v(b) - v(a)).slice(0, 3);
}
async function chat(url, key, model, user) {
  const r = await fetch(url, {
    method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, temperature: 0, max_tokens: 6000, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: user }] }),
    signal: AbortSignal.timeout(180000),
  }).catch((e) => ({ ok: false, status: 0, text: async () => String(e) }));
  if (!r.ok) throw new Error(`${model}: HTTP ${r.status} ${(await r.text()).slice(0, 160)}`);
  const txt = (await r.json()).choices?.[0]?.message?.content || '';
  const m = txt.match(/\{[\s\S]*\}/); return JSON.parse(m ? m[0] : txt);
}
async function ask(user) {
  const errs = [];
  if (GEMINI) {
    try { for (const m of await geminiModels()) { try { return { model: m, out: await chat('https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', GEMINI, m, user) }; } catch (e) { errs.push(e.message); } } }
    catch (e) { errs.push(e.message); }
  }
  if (GROQ) {
    for (const m of ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'llama-3.3-70b-versatile']) {
      for (let i = 0; i < 2; i++) {
        try { return { model: 'groq/' + m, out: await chat('https://api.groq.com/openai/v1/chat/completions', GROQ, m, user) }; }
        catch (e) { errs.push(e.message); if (/HTTP 429/.test(e.message)) await new Promise((s) => setTimeout(s, 65000)); else break; }
      }
    }
  }
  throw new Error(errs.slice(-3).join(' | ') || 'no AI key set');
}

// ---------- checks: drop anything the text does not support ----------
const ISO = /^\d{4}-\d{2}-\d{2}$/;
function clean(o, text) {
  const d = o.dates || {};
  for (const k of Object.keys(d)) if (k !== 'exam_tentative' && d[k] && !ISO.test(d[k])) d[k] = null;
  // a date must appear in the PDF in some form (DD/MM/YYYY, DD.MM.YYYY, DD-MM-YYYY or YYYY-MM-DD)
  const inText = (iso) => { const [y, m, dd] = iso.split('-'); const n = (x) => String(Number(x)); return new RegExp(`(0?${n(dd)}[./-]0?${n(m)}[./-]${y})|(${iso})`).test(text); };
  for (const k of ['apply_start', 'apply_end', 'fee_end', 'correction_start', 'correction_end', 'exam']) if (d[k] && !inText(d[k])) d[k] = null;
  o.posts = (o.posts || []).filter((p) => p && p.post).slice(0, 60);
  const sum = o.posts.reduce((a, p) => a + (Number(p.vacancies) || 0), 0);
  if (!o.total_vacancies && sum) o.total_vacancies = sum;
  o.commission = /UKPSC/.test(o.commission) ? 'UKPSC' : 'UKSSSC';
  o.dates = d;
  return o;
}
const slugify = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50);

// ---------- Telegram ----------
const tg = async (text) => {
  if (DRY || !TOKEN || !CHAT) { log('[telegram]', text.slice(0, 600)); return; }
  const r = await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: CHAT, text: text.slice(0, 4000), parse_mode: 'HTML', disable_web_page_preview: true }), signal: AbortSignal.timeout(30000) });
  if (!(await r.json()).ok) log('telegram send failed');
};
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const dmy = (iso) => (iso ? iso.split('-').reverse().join('/') : '—');

// ---------- main ----------
async function draftOne(n) {
  const id = createHash('sha1').update(n.url).digest('hex').slice(0, 10);
  const existing = await readdir(DIR).catch(() => []);
  for (const f of existing.filter((x) => x.endsWith('.json'))) { const j = JSON.parse(await readFile(DIR + f, 'utf8')); if (j.sourceId === id) { log('already drafted', f); return null; } }
  log('reading', n.url);
  let pages;
  try { pages = (await pdfText(n.url)).text; } catch (e) { await tg(`⚠️ नई भर्ती का PDF नहीं पढ़ सका: ${esc(n.title)}\n${esc(e.message)}\n${n.url}`); return null; }
  const all = pages.join('\n');
  if (!readable(all)) {
    await tg(`📄 नई भर्ती: <b>${esc(n.title)}</b>\nइस PDF में पढ़ने लायक़ यूनिकोड टेक्स्ट नहीं है (पुराना फ़ॉन्ट या स्कैन), इसलिए पेज का ड्राफ़्ट अपने-आप नहीं बना। Claude को यह PDF देकर पेज बनवा लें:\n${n.url}`);
    return null;
  }
  let res;
  try { res = await ask(`Notice title on the commission website: ${n.title}\nPDF: ${n.url}\n\nADVERTISEMENT TEXT:\n${digestText(pages)}`); }
  catch (e) { await tg(`⚠️ नई भर्ती का ड्राफ़्ट नहीं बना (AI उपलब्ध नहीं): ${esc(n.title)}\n${esc(e.message.slice(0, 300))}\n${n.url}`); return null; }
  const o = clean(res.out, all);
  const year = (o.published || o.dates.apply_start || new Date().toISOString()).slice(0, 4);
  let slug = `${o.commission.toLowerCase()}-${slugify(o.slug_en) || (o.advt_no ? 'advt-' + slugify(o.advt_no) : id)}`;
  if (!slug.endsWith(year)) slug += `-${year}`;
  if (existing.includes(`${slug}.json`)) slug += `-${id.slice(0, 4)}`;
  const code = id.slice(0, 4).toUpperCase();
  const doc = { status: 'draft', code, slug, sourceId: id, pdf: n.url, noticeTitle: n.title, model: res.model, drafted: new Date().toISOString(), ...o };
  if (!DRY) { await mkdir(DIR, { recursive: true }); await writeFile(`${DIR}${slug}.json`, JSON.stringify(doc, null, 1) + '\n'); }
  else console.log(JSON.stringify(doc, null, 1));
  const d = o.dates;
  await tg([
    `🆕 <b>नई भर्ती का पेज तैयार (ड्राफ़्ट)</b>`,
    `<b>${esc(o.short || o.title)}</b>${o.advt_no ? ` · विज्ञापन ${esc(o.advt_no)}` : ''}`,
    `${o.total_vacancies ? `कुल पद: <b>${o.total_vacancies}</b> · ` : ''}${o.posts.length} पदनाम`,
    o.posts.slice(0, 6).map((p) => `• ${esc(p.post)}${p.vacancies ? ` (${p.vacancies})` : ''}`).join('\n'),
    `आवेदन: ${dmy(d.apply_start)} से ${dmy(d.apply_end)}${d.correction_start ? ` · सुधार ${dmy(d.correction_start)}–${dmy(d.correction_end)}` : ''}${d.exam ? ` · परीक्षा ${dmy(d.exam)}${d.exam_tentative ? ' (संभावित)' : ''}` : ''}`,
    o.age?.max ? `आयु: ${o.age.min ?? '?'}–${o.age.max} वर्ष${o.age.as_on ? ` (${dmy(o.age.as_on)} को)` : ''}` : '',
    o.fee?.length ? `शुल्क: ${o.fee.slice(0, 3).map((f) => `${esc(f.category)} ${esc(f.amount)}`).join(', ')}` : '',
    `\nPDF: ${n.url}`,
    `पेज: https://pahadpariksha.in/bharti/${slug}/ (लाइव करने के बाद)`,
    `\nPDF से मिलाकर देखें, फिर:\n/publish ${code} — पेज लाइव करें, कैलेंडर और चैनल में जोड़ें\n/reject ${code} — ड्राफ़्ट हटाएँ\n(AI: ${esc(res.model)})`,
  ].filter(Boolean).join('\n'));
  log('drafted', slug, code, res.model);
  return slug;
}

const args = process.argv.slice(2);
let list = [];
if (args[0] === '--url') { const t = args.indexOf('--title'); list = [{ url: args[1], title: t > 0 ? args[t + 1] : 'भर्ती विज्ञापन', category: 'भर्ती/विज्ञापन' }]; }
else if (args[0]) {
  const j = JSON.parse(await readFile(args[0], 'utf8').catch(() => '{"items":[]}'));
  list = j.firstRun ? [] : (j.items || []).filter(isAdvert);
}
if (!list.length) { log('nothing to draft'); process.exit(0); }
let made = 0;
for (const n of list.slice(0, 4)) { try { if (await draftOne(n)) made++; } catch (e) { log('failed', n.url, e.message); } }
await writeFile('advert-drafted', made ? '1' : '0');
log(`${made} draft(s)`);
