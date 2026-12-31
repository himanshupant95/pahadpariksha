// Public Telegram channel (t.me/pahadpariksha) autoposter.
//   node scripts/channel.mjs daily    — morning: latest edition's current-affairs points + one question (answer in spoiler)
//   node scripts/channel.mjs pyq      — afternoon: daily PYQ test, next 10 questions of the real UKPSC/UKSSSC papers in src/data/pyq as quiz polls
//   node scripts/channel.mjs quiz     — evening: one practice question from the chapter quiz bank as a Telegram quiz poll
//   node scripts/channel.mjs weekly   — Sunday: link to this week's compilation
//   node scripts/channel.mjs monthly  — 1st of month: link to last month's compilation
//   node scripts/channel.mjs notices  — new official notices from new-notices.json (called by notices.yml)
//   node scripts/channel.mjs auto     — pick daily/quiz/weekly/monthly from IST clock (for scheduled runs)
// Env: TELEGRAM_BOT_TOKEN (the existing review bot, must be an admin of the channel), TELEGRAM_CHANNEL (default @pahadpariksha).
// State (what was already posted) lives in src/data/channel-state.json so safety-net runs never double-post.
// DRY=1 prints instead of sending.
import { readFile, writeFile, readdir } from 'node:fs/promises';

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHANNEL = (process.env.TELEGRAM_CHANNEL || '@pahadpariksha').trim();
const DRY = !!process.env.DRY;
const SITE = 'https://pahadpariksha.in';
const STATE = 'src/data/channel-state.json';
const TAGS = '#उत्तराखंड #UKPSC #UKSSSC #LowerPCS2026';

if (!TOKEN && !DRY) { console.log('channel: TELEGRAM_BOT_TOKEN not set, skipping'); process.exit(0); }

const tg = async (method, payload) => {
  if (DRY) { console.log(`--- ${method}\n${JSON.stringify(payload, null, 1)}`); return {}; }
  let r;
  for (let i = 0; ; i++) { // network timeouts to api.telegram.org happen on GitHub runners (23 Nov) — retry before failing
    try {
      r = await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: CHANNEL, ...payload }), signal: AbortSignal.timeout(30000),
      });
      break;
    } catch (e) { // connect-phase errors (nothing was sent) + ECONNRESET (22 Dec: Telegram dropped the connection mid-PYQ set; a rare duplicate post is better than a half set)
      const code = e.cause?.code || e.cause?.errors?.[0]?.code;
      if (i >= 3 || !/^(ETIMEDOUT|ENETUNREACH|ECONNREFUSED|ECONNRESET|EAI_AGAIN|UND_ERR_CONNECT_TIMEOUT)$/.test(code || '')) throw e; console.log(`${method}: network error (${e.cause?.code || e.message}), retry ${i + 1}`); await new Promise((s) => setTimeout(s, 15000 * (i + 1))); }
  }
  const j = await r.json().catch(() => ({}));
  if (!j.ok) throw new Error(`${method}: ${j.description || r.status}`);
  return j.result;
};
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const istNow = () => new Date(Date.now() + 5.5 * 3600e3); // use getUTC* on this = IST fields
const isoDay = (d) => d.toISOString().slice(0, 10);
const hiDate = (iso) => new Date(iso + 'T12:00:00Z').toLocaleDateString('hi-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const dayNo = (iso) => Math.floor(Date.parse(iso + 'T00:00:00Z') / 864e5);
function isoWeek(d) { // d: Date in UTC fields
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const wd = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - wd);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return `${t.getUTCFullYear()}-w${String(Math.ceil(((t - y0) / 864e5 + 1) / 7)).padStart(2, '0')}`;
}
const pageLive = async (url) => { if (DRY) return true; try { return (await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(20000) })).ok; } catch { return false; } };
const loadState = async () => JSON.parse(await readFile(STATE, 'utf8').catch(() => '{}'));
let changed = false;
const saveState = async (s) => { if (!DRY) { await writeFile(STATE, JSON.stringify(s, null, 1) + '\n'); changed = true; await writeFile('channel-changed', '1'); } }; // flag written at once, so a run that fails midway still saves its progress

async function daily(state) {
  const dg = JSON.parse(await readFile('src/data/digest.json', 'utf8'));
  const target = dg.points.map((p) => p.date).sort().at(-1);
  const today = isoDay(istNow());
  if (!target || (state.daily && target <= state.daily)) return console.log('daily: nothing new', target);
  if (dayNo(today) - dayNo(target) > 2) return console.log('daily: latest edition is stale', target);
  const pts = dg.points.filter((p) => p.date === target).sort((a, b) => (b.imp || 0) - (a.imp || 0)).slice(0, 8);
  if (pts.length < 2) return console.log('daily: too few points', pts.length);
  let t = `📰 <b>उत्तराखंड करेंट अफेयर्स | ${esc(hiDate(target))}</b>\n\n`;
  pts.forEach((p, i) => { t += `${i + 1}. ${esc(p.fact)}\n\n`; });
  const qp = pts.find((p) => p.quiz?.q && p.quiz?.a);
  if (qp) t += `❓ <b>प्रश्न:</b> ${esc(qp.quiz.q)}\n✅ उत्तर: <tg-spoiler>${esc(qp.quiz.a)}</tg-spoiler>\n\n`;
  t += `📖 विस्तार, स्रोत और क्विज़: ${SITE}/current-affairs/\n\n${TAGS}`;
  if (t.length > 4000) t = t.slice(0, 3990) + '…';
  await tg('sendMessage', { text: t, parse_mode: 'HTML', link_preview_options: { url: `${SITE}/current-affairs/`, prefer_large_media: true } });
  state.daily = target; await saveState(state);
  console.log('daily: posted', target, pts.length);
}

async function quizBank() {
  const idx = await readFile('src/data/quiz-index.ts', 'utf8');
  const urls = Object.fromEntries([...idx.split('QUIZ_GROUPS')[0].matchAll(/'?([\w-]+)'?:\s*'([^']+#quiz)'/g)].map((m) => [m[1], m[2]]));
  const titles = Object.fromEntries([...idx.matchAll(/\['([\w-]+)',\s*'([^']+)'\]/g)].map((m) => [m[1], m[2]]));
  const bank = [];
  for (const f of (await readdir('src/data/quizzes')).filter((f) => f.endsWith('.json')).sort()) {
    const slug = f.replace(/\.json$/, '');
    if (!urls[slug]) continue;
    const qs = JSON.parse(await readFile(`src/data/quizzes/${f}`, 'utf8'));
    qs.forEach((q, i) => {
      if (!q.q || !Array.isArray(q.options) || typeof q.answer !== 'number') return;
      if (q.q.length > 300 || q.options.length < 2 || q.options.length > 10 || q.options.some((o) => String(o).length > 100)) return;
      bank.push({ ...q, slug, key: `${slug}#${i}`, url: SITE + urls[slug], title: titles[slug] || '' });
    });
  }
  // fixed pseudo-random order so consecutive days jump between subjects
  let s = 20261121; const rnd = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
  for (let i = bank.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [bank[i], bank[j]] = [bank[j], bank[i]]; }
  return bank;
}

async function quiz(state) {
  const today = isoDay(istNow());
  if (state.quiz === today) return console.log('quiz: already posted today');
  const bank = await quizBank();
  if (!bank.length) return console.log('quiz: empty bank');
  const posted = new Set(state.quizPosted || []);
  if (posted.size >= bank.length) posted.clear(); // whole bank used once: start a new round
  const q = bank.find((x) => !posted.has(x.key));
  let explain = String(q.explain || '').replace(/^\([^)]*\)\s*/, '');
  if (explain.length > 200) explain = explain.slice(0, 197) + '…';
  await tg('sendPoll', {
    question: `🧠 आज का अभ्यास प्रश्न\n${q.q}`.slice(0, 300), options: q.options.map((o) => ({ text: String(o) })),
    type: 'quiz', correct_option_id: q.answer, is_anonymous: true, ...(explain ? { explanation: explain } : {}),
  });
  await tg('sendMessage', { text: `📚 यह प्रश्न "${esc(q.title)}" अध्याय से है। पूरा अध्याय और उसका क्विज़: ${q.url}\n\nये अभ्यास प्रश्न हैं, पिछले वर्षों के प्रश्न नहीं।`, parse_mode: 'HTML', link_preview_options: { is_disabled: true } });
  posted.add(q.key);
  state.quiz = today; state.quizPosted = [...posted]; await saveState(state);
  console.log('quiz: posted', q.key);
}

// ---------- daily PYQ test: 10 real past-paper questions as quiz polls ----------
const PYQ_SET = 10;
const sleep = (ms) => (DRY ? null : new Promise((r) => setTimeout(r, ms)));
async function pyqBank() {
  const papers = [];
  for (const f of (await readdir('src/data/pyq')).filter((f) => f.endsWith('.json'))) papers.push(JSON.parse(await readFile(`src/data/pyq/${f}`, 'utf8')));
  papers.sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
  const bank = [];
  for (const p of papers) p.questions.forEach((q, i) => { if (q.a !== null && q.a !== undefined) bank.push({ key: `${p.slug}#${q.n}`, p, q, pos: i + 1 }); });
  return bank;
}
// Statements, match lists and the closing line, as plain text (used inside the poll if short, else as a message before it).
function pyqBody(q) {
  let b = q.q;
  if (q.st) b += '\n' + q.st.map(([k, v]) => `${/[.:)]$/.test(k) ? k : k + ':'} ${v}`).join('\n');
  if (q.m) b += `\nसूची-I (${q.m.h[0]}): ` + q.m.a.join(', ') + `\nसूची-II (${q.m.h[1]}): ` + q.m.b.join(', ');
  if (q.tail) b += '\n' + q.tail;
  return b;
}
async function pyq(state) {
  const today = isoDay(istNow());
  const st = state.pyq || (state.pyq = { no: 0, posted: [] });
  if (st.done === today) return console.log('pyq: already posted today');
  const bank = await pyqBank();
  if (!bank.length) return console.log('pyq: empty bank');
  let posted = new Set(st.posted);
  // resume a set that a failed run left half-posted today, else start the next one
  let set = st.cur && st.cur.date === today ? st.cur : null;
  if (!set && st.cur) { for (const k of st.cur.keys.slice(0, st.cur.sent)) posted.add(k); st.no = st.cur.no; delete st.cur; } // stale half set from an earlier day: keep what went out
  if (!set) {
    if (bank.every((x) => posted.has(x.key))) { posted = new Set(); st.round = (st.round || 1) + 1; } // all papers used: next round
    const first = bank.find((x) => !posted.has(x.key));
    const rest = bank.filter((x) => x.p.slug === first.p.slug && !posted.has(x.key));
    const take = rest.length - PYQ_SET < 4 ? rest.length : PYQ_SET; // don't leave a 1-3 question tail of a paper for the next day
    set = { date: today, no: st.no + 1, keys: rest.slice(0, take).map((x) => x.key), sent: 0, intro: false };
    st.cur = set; st.posted = [...posted];
  }
  const items = set.keys.map((k) => bank.find((x) => x.key === k)).filter(Boolean);
  const p = items[0].p, N = items.length;
  const pageUrl = `${SITE}/pyq/${p.slug}/#q${items[0].pos}`;
  if (!set.intro) {
    await tg('sendMessage', {
      text: `📝 <b>दैनिक PYQ टेस्ट #${set.no}</b>\n${esc(p.title)}\n${esc(p.paper)}, परीक्षा: ${esc(p.examDate)}\n\nआज इस पेपर के उत्तराखंड से जुड़े ${N} असली प्रश्न। हर पोल में उत्तर चुनें, सही उत्तर और छोटी व्याख्या तुरंत दिखेगी। उत्तर आयोग की ${esc(p.keyType)} के अनुसार।`,
      parse_mode: 'HTML', link_preview_options: { is_disabled: true },
    });
    set.intro = true; await saveState(state);
  }
  for (let i = set.sent; i < N; i++) {
    const { q } = items[i];
    const head = `प्रश्न ${i + 1}/${N} (मूल क्र. ${q.n})`;
    const body = pyqBody(q);
    let question = `${head}\n${body}`;
    if (question.length > 300) { // long statement/match question: full text first, then a short poll
      await tg('sendMessage', { text: `<b>${esc(head)}</b>\n${esc(body)}`, parse_mode: 'HTML' });
      await sleep(2500);
      question = `${head}: ऊपर दिए प्रश्न का सही विकल्प चुनें`;
    }
    let explain = String(q.e || '');
    if (explain.length > 200) explain = explain.slice(0, 197) + '…';
    await tg('sendPoll', {
      question, options: q.o.map((o) => ({ text: String(o).slice(0, 100) })),
      type: 'quiz', correct_option_id: q.a, is_anonymous: true, ...(explain ? { explanation: explain } : {}),
    });
    set.sent = i + 1; await saveState(state); // progress saved per poll, so a re-run never repeats a question
    await sleep(3500);
  }
  const left = bank.filter((x) => !posted.has(x.key) && !set.keys.includes(x.key));
  const nxt = left[0] ? (left[0].p.slug === p.slug ? `कल: इसी पेपर के अगले प्रश्न।` : `कल से: ${esc(left[0].p.short)}।`) : 'कल से सभी पेपर का दूसरा दौर।';
  await tg('sendMessage', {
    text: `✅ आज के ${N} PYQ पूरे। पूरा प्रश्नपत्र, उत्तर-कुंजी और हर प्रश्न से जुड़ा अध्याय यहाँ:\n${pageUrl}\n\n${nxt}\n\n${TAGS} #PYQ`,
    parse_mode: 'HTML', link_preview_options: { url: pageUrl, prefer_large_media: false },
  });
  for (const k of set.keys) posted.add(k);
  st.posted = [...posted]; st.no = set.no; st.done = today; delete st.cur;
  await saveState(state);
  console.log('pyq: posted set', set.no, p.slug, set.keys.join(' '));
}

async function weekly(state) {
  const lastWeekDay = new Date(istNow().getTime() - 864e5); // Sunday morning → the week that ends today
  const wk = isoWeek(lastWeekDay);
  if (state.weekly === wk) return console.log('weekly: already posted', wk);
  const url = `${SITE}/current-affairs/week/${wk}/`;
  if (!(await pageLive(url))) return console.log('weekly: page not live', url);
  await tg('sendMessage', { text: `🗓️ <b>साप्ताहिक संकलन</b>\nइस सप्ताह के उत्तराखंड करेंट अफेयर्स एक जगह, स्रोत और क्विज़ के साथ। रविवार को एक बार दोहरा लें।\n\n${url}\n\n${TAGS}`, parse_mode: 'HTML', link_preview_options: { url, prefer_large_media: true } });
  state.weekly = wk; await saveState(state); console.log('weekly: posted', wk);
}

async function monthly(state) {
  const n = istNow(); const prev = new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth() - 1, 15));
  const m = prev.toISOString().slice(0, 7);
  if (state.monthly === m) return console.log('monthly: already posted', m);
  const name = prev.toLocaleDateString('hi-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const url = `${SITE}/current-affairs/month/${m}/`;
  if (!(await pageLive(url))) return console.log('monthly: page not live', url);
  await tg('sendMessage', { text: `📘 <b>मासिक संकलन: ${esc(name)}</b>\nपूरे महीने के उत्तराखंड करेंट अफेयर्स, विषय के अनुसार। PDF की तरह प्रिंट भी कर सकते हैं।\n\n${url}\n\n${TAGS}`, parse_mode: 'HTML', link_preview_options: { url, prefer_large_media: true } });
  state.monthly = m; await saveState(state); console.log('monthly: posted', m);
}

// `manual`: notices added by hand (e.g. UKPSC, whose site GitHub can't reach) from src/data/manual-notices.json
// {key, items:[{source,category,title,url}]}; each key is posted once (channel-state.json → manualNotices).
async function manualNotices(state) {
  const run = JSON.parse(await readFile('src/data/manual-notices.json', 'utf8').catch(() => '{}'));
  if (!run.key || !run.items?.length) return console.log('manual: nothing to post');
  if (state.manualNotices === run.key) return console.log('manual: already posted', run.key);
  await notices(run);
  state.manualNotices = run.key; await saveState(state);
}

// `monthpdf`: the hand-made monthly magazine (public/pdf/uttarakhand-ca-YYYY-MM.pdf) as a document post, once per month.
// Month = env MONTH or the previous month. Also runs from `auto`, so a PDF dropped into public/pdf is posted the next day.
async function monthPdf(state) {
  const n = istNow(); const prev = new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth() - 1, 15));
  const m = process.env.MONTH || prev.toISOString().slice(0, 7);
  state.monthlyPdf ||= [];
  if (state.monthlyPdf.includes(m)) return console.log('monthpdf: already posted', m);
  const file = `public/pdf/uttarakhand-ca-${m}.pdf`;
  if (!(await readFile(file).then(() => true).catch(() => false))) return console.log('monthpdf: no PDF yet', file);
  const url = `${SITE}/pdf/uttarakhand-ca-${m}.pdf`;
  if (!(await pageLive(url))) return console.log('monthpdf: PDF not live yet', url);
  const [y, mo] = m.split('-').map(Number);
  const name = new Date(Date.UTC(y, mo - 1, 15)).toLocaleDateString('hi-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const qs = JSON.parse(await readFile(`src/data/ca-practice/${m}.json`, 'utf8').catch(() => '[]'));
  const nq = Array.isArray(qs) ? qs.length : (qs.questions || []).length;
  const caption = `📘 <b>उत्तराखंड करेंट अफेयर्स: ${esc(name)}</b>\nमासिक संकलन PDF, बिल्कुल मुफ़्त\n\n` +
    `• महीने की हर परीक्षा-उपयोगी घटना, विषयवार, स्थैतिक तथ्यों के साथ\n• बड़ी ख़बरें, तालिकाएँ और योजनाएँ एक जगह\n` +
    `• अंत में अभ्यास प्रश्न, उत्तर कुंजी सहित\n` +
    `\nऑनलाइन पढ़ें: ${SITE}/current-affairs/month/${m}/\n` + (nq ? `ऑनलाइन टेस्ट (${nq} प्रश्न): ${SITE}/current-affairs/abhyas/${m}/\n` : '') +
    `\nUKPSC, UKSSSC, लोअर PCS और पुलिस भर्ती के लिए। दोस्तों से साझा करें 🙏\n${TAGS}`;
  await tg('sendDocument', { document: url, caption, parse_mode: 'HTML' });
  state.monthlyPdf.push(m); await saveState(state); console.log('monthpdf: posted', m);
}

// `announce`: a one-off channel post from src/data/announcement.json {key, text (HTML), pin?} or {key, posts:[{text, photo?, pin?}]}; each key is posted once.
async function announce(state) {
  const a = JSON.parse(await readFile('src/data/announcement.json', 'utf8').catch(() => '{}'));
  const posts = a.posts || (a.text ? [a] : []);
  if (!a.key || !posts.length) return console.log('announce: nothing to post');
  state.announced ||= [];
  if (state.announced.includes(a.key)) return console.log('announce: already posted', a.key);
  for (const [i, p] of posts.entries()) {
    const id = posts.length > 1 ? `${a.key}#${i + 1}` : a.key;
    if (state.announced.includes(id)) continue;
    const r = p.photo
      ? await tg('sendPhoto', { photo: p.photo, caption: p.text, parse_mode: 'HTML' })
      : await tg('sendMessage', { text: p.text, parse_mode: 'HTML', link_preview_options: { is_disabled: true } });
    if (p.pin && r?.message_id) await tg('pinChatMessage', { message_id: r.message_id, disable_notification: true }).catch((e) => console.log('pin failed', e.message));
    state.announced.push(id); await saveState(state); console.log('announce: posted', id);
  }
  if (posts.length > 1) { state.announced.push(a.key); await saveState(state); }
}

async function notices(given) {
  const run = given || JSON.parse(await readFile('new-notices.json', 'utf8').catch(() => '{}'));
  if (run.firstRun || !run.items?.length) return console.log('notices: nothing to post');
  const items = run.items.slice(0, 12);
  let t = `🔔 <b>${items.length === 1 ? 'नई आधिकारिक सूचना' : `${items.length} नई आधिकारिक सूचनाएँ`}</b>\n\n`;
  for (const i of items) t += `• <b>${esc(i.source)}</b> · ${esc(i.category)}\n<a href="${esc(i.url)}">${esc(i.title.slice(0, 220))}</a>\n\n`;
  if (run.items.length > items.length) t += `और ${run.items.length - items.length} सूचनाएँ साइट पर।\n`;
  t += `सभी सूचनाएँ: ${SITE}/notices/\nहमेशा आयोग की आधिकारिक वेबसाइट से मिलान करें।`;
  await tg('sendMessage', { text: t, parse_mode: 'HTML', link_preview_options: { is_disabled: true } });
  console.log('notices: posted', items.length);
}

const mode = process.argv[2];
const state = await loadState();
if (mode === 'notices') await notices();
else if (mode === 'manual') await manualNotices(state);
else if (mode === 'announce') await announce(state);
else if (mode === 'daily') await daily(state);
else if (mode === 'quiz') await quiz(state);
else if (mode === 'pyq') await pyq(state);
else if (mode === 'weekly') await weekly(state);
else if (mode === 'monthly') await monthly(state);
else if (mode === 'monthpdf') await monthPdf(state);
else if (mode === 'auto') {
  const n = istNow(); const h = n.getUTCHours(); const today = isoDay(n);
  // GitHub delays scheduled runs by hours at busy times (4-5 Dec: evening runs fired at 2:41 AM, morning run at 4:38 PM),
  // so each post has a wide catch-up window; channel-state.json keeps every post once a day.
  if (h >= 6 && h < 23) {
    await daily(state);
    if (n.getUTCDay() === 0) await weekly(state);
    if (n.getUTCDate() <= 2) await monthly(state);
    if (n.getUTCDate() <= 20) await monthPdf(state);
    if (h >= 12 && today >= (state.pyq?.start || '')) await pyq(state); // explicit `pyq` mode ignores start
    if (h >= 17) await quiz(state);
  } else console.log('auto: outside posting hours', h);
} else { console.log('usage: channel.mjs daily|pyq|quiz|weekly|monthly|monthpdf|notices|manual|auto'); process.exit(1); }
await writeFile('channel-changed', changed ? '1' : '0');
