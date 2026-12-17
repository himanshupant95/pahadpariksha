// Morning report for the owner: one list of everything that needs a look today. No AI, only checks.
//   node scripts/morning-report.mjs          crawl the live site, write reports/morning.csv + reports/log.csv, send Telegram
//   node scripts/morning-report.mjs --dry    print only (no files, no Telegram)
// Skips itself if today's report already exists (the second cron line is a safety net); FORCE=1 runs anyway.
// Env: SITE, PP_TODAY (tests), TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, GH_TOKEN, GITHUB_REPOSITORY
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const PUBLIC = 'https://pahadpariksha.in';
const SITE = (process.env.SITE || PUBLIC).replace(/\/$/, '');
const DRY = process.argv.includes('--dry');
const REPO = process.env.GITHUB_REPOSITORY || 'himanshupant95/pahadpariksha';
const DAY = 864e5;
const now = Date.now();
const today = process.env.PP_TODAY || new Date(now + 5.5 * 3600e3).toISOString().slice(0, 10);
const shift = (iso, n) => new Date(Date.parse(iso) + n * DAY).toISOString().slice(0, 10);
const gap = (iso) => Math.round((Date.parse(iso) - Date.parse(today)) / DAY);
const MONTHS = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
const hi = (iso) => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };
const json = async (f, d) => JSON.parse(await readFile(f, 'utf8').catch(() => d));
const CSV = 'reports/morning.csv', LOG = 'reports/log.csv';

if (!DRY && !process.env.FORCE && (await readFile(CSV, 'utf8').catch(() => '')).includes(`"${today}"`)) {
  console.log('report: already sent today'); await writeFile('report-deploy', '0'); process.exit(0);
}

// kind: fix = something is wrong now, check = a person should confirm, info = good to know
const rows = [];
const add = (kind, sec, text, link = '') => rows.push({ kind, sec, text, link });

// ---------- 1. crawl the live site ----------
const get = async (u, method = 'GET') => {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(u, { method, redirect: 'follow', signal: AbortSignal.timeout(30000), headers: { 'User-Agent': 'pahadpariksha-morning-report' } });
      if ((r.status >= 500 || r.status === 429) && i < 4) { await new Promise((z) => setTimeout(z, 5000 * (i + 1))); continue; } // busy for a moment, not broken
      return r;
    }
    catch (e) { if (i >= 2) return { ok: false, status: 0, text: async () => '', err: e.message }; await new Promise((r) => setTimeout(r, 2000)); }
  }
};
const pool = async (list, n, fn) => { const q = [...list]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await fn(q.shift()); })); };
const pages = new Map(); // path -> html
const linkedFrom = new Map(); // path -> first page that links to it
const idx = await (await get(`${SITE}/sitemap-index.xml`)).text();
const urls = [];
for (const m of idx.matchAll(/<loc>([^<]+)<\/loc>/g)) urls.push(...[...(await (await get(m[1].replace(PUBLIC, SITE))).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((x) => new URL(x[1]).pathname));
if (urls.length < 100) add('fix', 'साइट', `साइटमैप में केवल ${urls.length} पेज मिले। साइट या साइटमैप जाँचें।`, `${PUBLIC}/sitemap-index.xml`);
let builtOn = '';
await pool(urls, 8, async (p) => {
  const r = await get(SITE + p);
  if (!r.ok) { add('fix', 'साइट', `पेज नहीं खुल रहा (कोड ${r.status}): ${p}`, PUBLIC + p); return; }
  const html = await r.text(); pages.set(p, html);
  if (p === '/') builtOn = r.headers.get('last-modified') || '';
  for (const m of html.replace(/<script[\s\S]*?<\/script>/g, '').matchAll(/(?:href|src)="(\/[^"#?]*)/g)) { let h = m[1]; if (h.startsWith('//')) continue; try { h = decodeURI(h); } catch {} if (!linkedFrom.has(h)) linkedFrom.set(h, p); }
});
const extra = [...linkedFrom.keys()].filter((h) => !pages.has(h));
await pool(extra, 8, async (h) => { const r = await get(SITE + encodeURI(h), 'HEAD'); if (!r.ok) add('fix', 'टूटे लिंक', `${h} नहीं मिला (कोड ${r.status}), इस पेज पर लिंक है: ${linkedFrom.get(h)}`, PUBLIC + linkedFrom.get(h)); });

// ---------- 2. dates: calendar.ics has every date the site knows ----------
const ics = (await (await get(`${SITE}/calendar.ics`)).text()).replace(/\r?\n[ \t]/g, '');
const unesc = (s) => (s || '').replace(/\\n/g, ' ').replace(/\\([,;\\])/g, '$1');
const ev = [...ics.matchAll(/BEGIN:VEVENT([\s\S]*?)END:VEVENT/g)].map(([, b]) => {
  const f = (k) => (b.match(new RegExp(`^${k}[^:]*:(.*)$`, 'm')) || [])[1]?.trim();
  const iso = (s) => `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
  return { from: iso(f('DTSTART')), to: shift(iso(f('DTEND')), -1), title: unesc(f('SUMMARY')), url: f('URL') || `${PUBLIC}/exams/calendar/` };
});
if (!ev.length) add('fix', 'तिथियाँ', 'परीक्षा कैलेंडर खाली है या नहीं खुला।', `${PUBLIC}/exams/calendar/`);
const when = (n) => (n === 0 ? 'आज' : n === 1 ? 'कल' : `${n} दिन में`);
for (const e of ev) {
  const a = gap(e.from), b = gap(e.to);
  if (b === -1) add('check', 'कल समाप्त', `${e.title} (${hi(e.to)})। पेज पर लिखी बात देख लें।`, e.url);
  else if (a >= 0 && a <= 3) add('info', 'अगले 3 दिन', `${when(a)}: ${e.title}`, e.url);
  else if (a < 0 && b >= 0 && b <= 3) add('info', 'अगले 3 दिन', `${when(b)} समाप्त: ${e.title}`, e.url);
  else if (a === 7 && /परीक्षा|प्रारंभिक/.test(e.title)) add('info', 'एक हफ़्ते में', `${hi(e.from)}: ${e.title}`, e.url);
}

// ---------- 3. our dates against the UKSSSC portal (recruitments.json is scraped twice a day) ----------
const ours = await json('src/data/exam-dates.json', '[]'), portal = await json('src/data/recruitments.json', '[]');
const adverts = new Set(ours.map((x) => x.advt));
for (const r of portal) {
  const no = String(r.advt || '').match(/^(\d+)/)?.[1]; const o = ours.find((x) => x.advt === no);
  if (o?.apply_end && r.end && r.end !== o.apply_end) add('fix', 'तिथि बदली', `${o.name} (विज्ञापन ${no}): पोर्टल पर अंतिम तिथि ${hi(r.end)}, हमारी फ़ाइल में ${hi(o.apply_end)}। पेज का पाठ बदलें।`, PUBLIC + o.page);
  if (o?.apply_start && r.start && r.start !== o.apply_start) add('check', 'तिथि बदली', `${o.name} (विज्ञापन ${no}): पोर्टल पर आवेदन शुरू ${hi(r.start)}, हमारी फ़ाइल में ${hi(o.apply_start)}।`, PUBLIC + o.page);
  if (!adverts.has(no) && r.end >= today) add('info', 'बिना पेज की भर्ती', `विज्ञापन ${no}: ${r.title} (अंतिम तिथि ${hi(r.end)})। इसका अलग पेज नहीं है।`, r.url);
}

// ---------- 4. text that has gone stale ----------
const MON = MONTHS.map((m) => m.replace('फ़', 'फ़?')).join('|');
const toISO = (d, m, y) => { const i = MONTHS.findIndex((x) => x.replace(/़/g, '') === m.replace(/़/g, '')); return i < 0 ? '' : `${y}-${String(i + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`; };
const seenText = new Set();
for (const [p, html] of pages) {
  if (!/^\/($|exams|mock-test|bharti|answer-key|notices|hindi\/$|gk\/$)/.test(p) || /analysis/.test(p)) continue;
  const text = html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;|&#\d+;/g, ' ').replace(/\s+/g, ' ');
  const hit = (iso, why, m) => { const k = `${p}|${why}|${iso}`; if (seenText.has(k)) return; seenText.add(k); add('check', 'पुराना पाठ', `${why}: "${text.slice(Math.max(0, m.index - 25), m.index + m[0].length + 25).trim()}"`, PUBLIC + p); };
  // "12 दिसंबर 2026 तक ... जारी नहीं" older than 10 days: confirm again
  for (const m of text.matchAll(new RegExp(`(\\d{1,2}) (${MON}) (\\d{4}) तक[^।]{0,60}(?:जारी|घोषित) नहीं`, 'g'))) { const iso = toISO(m[1], m[2], m[3]); if (iso && gap(iso) < -10) hit(iso, 'फिर से जाँचें कि अब भी जारी नहीं हुआ', m); }
  // "open now" next to a last date that has passed
  for (const m of text.matchAll(new RegExp(`आवेदन चालू[^।]{0,60}अंतिम तिथि:? ?(\\d{1,2}) (${MON}) (\\d{4})`, 'g'))) { const iso = toISO(m[1], m[2], m[3]); if (iso && iso < today) hit(iso, 'अंतिम तिथि निकल गई पर "आवेदन चालू" लिखा है', m); }
  // a date still marked tentative after it has passed
  for (const m of text.matchAll(new RegExp(`(\\d{1,2}) (${MON}) (\\d{4}) \\((?:संभावित|अनंतिम)\\)`, 'g'))) { const iso = toISO(m[1], m[2], m[3]); if (iso && iso < today) hit(iso, 'तिथि निकल गई पर "संभावित" लिखा है', m); }
}

// ---------- 5. what arrived since yesterday morning ----------
const notices = await json('src/data/notices.json', '[]');
for (const n of notices.filter((x) => now - Date.parse(x.firstSeen) < 1.1 * DAY)) add('check', 'नई सूचना', `${n.source}: ${n.title}`, n.url);
const digest = await json('src/data/digest.json', '{"points":[]}');
const yday = shift(today, -1);
const pts = digest.points.filter((p) => p.date === yday);
if (!pts.length) add('check', 'करेंट अफेयर्स', `${hi(yday)} का कोई बिंदु नहीं है।`, `${PUBLIC}/current-affairs/`);
else add('check', 'करेंट अफेयर्स', `${hi(yday)} के ${pts.length} बिंदु साइट पर हैं। पढ़कर ग़लत बिंदु हटाएँ।`, `${PUBLIC}/current-affairs/`);

// ---------- 6. automatic jobs ----------
let deployStale = false;
if (process.env.GH_TOKEN) {
  const r = await fetch(`https://api.github.com/repos/${REPO}/actions/runs?per_page=100&created=>=${new Date(now - DAY).toISOString().slice(0, 19)}Z`, { headers: { Authorization: `Bearer ${process.env.GH_TOKEN}`, Accept: 'application/vnd.github+json' } });
  const runs = (await r.json().catch(() => ({}))).workflow_runs;
  if (!runs) add('check', 'स्वचालित काम', `GitHub से जानकारी नहीं मिली (कोड ${r.status})।`, `https://github.com/${REPO}/actions`);
  else {
    const by = {}; for (const x of runs) (by[x.name] ||= []).push(x); // newest first
    for (const [name, list] of Object.entries(by)) { const last = list.find((x) => x.status === 'completed' && x.conclusion !== 'cancelled' && x.conclusion !== 'skipped'); if (last && last.conclusion !== 'success') add('fix', 'स्वचालित काम', `"${name}" पिछली बार फेल हुआ।`, last.html_url); }
    for (const [name, label] of [['Exam notices tracker', 'सूचना ट्रैकर'], ['Uttarakhand current-affairs tracker', 'करेंट अफेयर्स ट्रैकर'], ['Telegram channel autopost', 'Telegram पोस्ट']]) if (!by[name]?.some((x) => x.conclusion === 'success')) add('fix', 'स्वचालित काम', `${label} पिछले 24 घंटे में सफल नहीं चला।`, `https://github.com/${REPO}/actions`);
    const dep = (by['Deploy to GitHub Pages'] || []).find((x) => x.conclusion === 'success');
    deployStale = !dep || new Date(Date.parse(dep.updated_at) + 5.5 * 3600e3).toISOString().slice(0, 10) < today;
  }
}
await writeFile('report-deploy', deployStale ? '1' : '0'); // workflow rebuilds the site so date-based text is today's

// ---------- output ----------
const KIND = { fix: 'ठीक करें', check: 'जाँचें', info: 'जानकारी' }, ICON = { fix: '🔴', check: '🟡', info: '🔵' };
const order = { fix: 0, check: 1, info: 2 };
rows.sort((a, b) => order[a.kind] - order[b.kind] || a.sec.localeCompare(b.sec));
const n = (k) => rows.filter((r) => r.kind === k).length;
const q = (s) => `"${String(s).replace(/"/g, '""').replace(/\s+/g, ' ')}"`;
const line = (...c) => c.map(q).join(',');
const csv = [line('तारीख', 'स्थिति', 'विषय', 'क्या देखना है', 'लिंक'), ...rows.map((r) => line(today, KIND[r.kind], r.sec, r.text, r.link)),
  line(today, 'सारांश', 'साइट', `${pages.size} पेज और ${extra.length} दूसरे लिंक जाँचे गए`, PUBLIC)].join('\n') + '\n';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const blocks = [`☀️ <b>सुबह की रिपोर्ट, ${hi(today)}</b>\n🔴 ठीक करें: ${n('fix')}  🟡 जाँचें: ${n('check')}  🔵 जानकारी: ${n('info')}\n${pages.size} पेज और ${extra.length} लिंक जाँचे गए।\n`];
let cur = '';
const MAX = 25; // the sheet has every row
for (const r of rows.slice(0, MAX)) { if (r.kind !== cur) { cur = r.kind; blocks.push(`\n${ICON[cur]} <b>${KIND[cur]}</b>\n`); } blocks.push(`• <b>${esc(r.sec)}:</b> ${esc(r.text.slice(0, 260))}${r.link ? ` <a href="${esc(r.link)}">खोलें</a>` : ''}\n`); }
if (rows.length > MAX) blocks.push(`\nबाकी ${rows.length - MAX} पंक्तियाँ शीट में हैं।\n`);

if (DRY) { console.log(csv); console.log(blocks.join('').replace(/<[^>]+>/g, '')); process.exit(0); }
await mkdir('reports', { recursive: true });
await writeFile(CSV, csv);
const old = (await readFile(LOG, 'utf8').catch(() => '')).split('\n').filter((l) => l && !l.startsWith(`"${today}"`)); // one row per day
if (!old.length) old.push(line('तारीख', 'ठीक करें', 'जाँचें', 'जानकारी', 'पेज'));
await writeFile(LOG, [...old, line(today, n('fix'), n('check'), n('info'), pages.size)].join('\n') + '\n');
console.log(`report: ${rows.length} rows (${n('fix')} fix, ${n('check')} check, ${n('info')} info), deploy stale: ${deployStale}`);

const { TELEGRAM_BOT_TOKEN: TOKEN, TELEGRAM_CHAT_ID: CHAT } = process.env;
if (TOKEN && CHAT) {
  const send = async (text) => { const r = await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: CHAT.trim(), text, parse_mode: 'HTML', disable_web_page_preview: true }), signal: AbortSignal.timeout(30000) }); const j = await r.json().catch(() => ({})); console.log('telegram:', j.ok ? 'sent' : j.description || r.status); if (!j.ok) process.exitCode = 1; };
  let buf = ''; for (const b of blocks) { if ((buf + b).length > 3700) { await send(buf); buf = ''; } buf += b; } if (buf) await send(buf);
} else console.log('telegram: not configured');
