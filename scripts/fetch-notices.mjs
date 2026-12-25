// Fetches latest notices from UKSSSC and UKPSC homepages, merges new ones into src/data/notices.json.
// Writes new items to new-notices.json (for the GitHub issue alert). Run: node scripts/fetch-notices.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { SOURCES, SKIP, categorize, clean, idOf, toISO } from './notice-lib.mjs';
import * as cheerio from 'cheerio';

const DATA = 'src/data/notices.json';
const MAX_ITEMS = 300;
const UA = 'Mozilla/5.0 (compatible; PahadParikshaBot/1.0; +https://pahadpariksha.in)';

async function scrape(src) {
  const res = await fetch(src.url, { headers: { 'User-Agent': UA, 'Accept-Language': 'hi,en;q=0.8' }, signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error(`${src.name}: HTTP ${res.status}`);
  const $ = cheerio.load(await res.text());
  const out = [];
  const seen = new Set();
  $(src.selector).each((_, el) => {
    const title = clean($(el).text());
    let href = ($(el).attr('href') || '').trim();
    if (!title || title.length < 15 || !href || href === '#') return;
    if (SKIP.test(title)) { console.log(`  skipped by filter: ${title.slice(0, 120)}`); return; } // keep skips visible in the run log
    try { href = new URL(href, src.url).href; } catch { return; }
    if (src.keep && !src.keep(title, href)) return;
    const id = idOf(src.name, title, href);
    if (seen.has(id)) return;
    seen.add(id);
    out.push({ id, source: src.name, title, url: href, category: (src.categoryFromUrl && src.categoryFromUrl(href)) || categorize(title) });
  });
  if (out.length === 0) throw new Error(`${src.name}: 0 items parsed — page layout may have changed`);
  return out;
}

// ---- Open applications: UKSSSC application portal lists every advertisement with start/end dates ----
const RECRUIT = 'src/data/recruitments.json';
async function scrapeRecruitments() {
  const url = 'https://ukssscrecruitment.in/';
  const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`UKSSSC portal: HTTP ${res.status}`);
  const $ = cheerio.load(await res.text());
  const rows = [];
  $('table tr').each((_, tr) => {
    const td = $(tr).find('td');
    if (td.length < 5) return;
    const advt = clean($(td[1]).text());
    const start = toISO($(td[3]).text()), end = toISO($(td[4]).text());
    if (!/UKSSSC/i.test(advt) || !end) return;
    const href = $(td[5] || td[td.length - 1]).find('a').attr('href');
    rows.push({ source: 'UKSSSC', advt, type: clean($(td[0]).text()), title: clean($(td[2]).text()), start, end,
      url: href ? new URL(href, url).href : url, apply: url });
  });
  if (!rows.length) throw new Error('UKSSSC portal: 0 advertisements parsed — layout may have changed');
  return rows;
}

// ---- UKPSC application portal (ukpsc.net.in) — reachable from anywhere. It is a React app whose list of
// admit cards / online applications (with start & end dates) is compiled into the main JS bundle.
async function scrapeUkpscPortal() {
  const base = 'https://ukpsc.net.in/';
  const html = await fetch(base, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(20000) }).then((r) => {
    if (!r.ok) throw new Error(`UKPSC portal: HTTP ${r.status}`); return r.text(); });
  const js = html.match(/src="((?:\.?\/)?static\/js\/main\.[^"]+\.js)"/);
  if (!js) throw new Error('UKPSC portal: main JS bundle not found — layout may have changed');
  const bundle = await fetch(new URL(js[1], base), { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(30000) }).then((r) => r.text());
  const str = (re, chunk) => { const m = chunk.match(re); return m ? m[1].replace(/\\"/g, '"').replace(/\\\//g, '/') : null; };
  const items = [];
  for (const m of bundle.matchAll(/\{id:(\d+),exam_name:"((?:[^"\\]|\\.)*)"([^}]*)\}/g)) {
    const rest = m[3];
    const name = clean(m[2].replace(/\\"/g, '"').replace(/<[^>]*>/g, ' '));
    const url = str(/exam_apply_url:"((?:[^"\\]|\\.)*)"/, rest) || base;
    const start = toISO(str(/start_date_format:"([^"]*)"/, rest) || ''), end = toISO(str(/end_date_format:"([^"]*)"/, rest) || '');
    if (name.length < 15) continue;
    items.push({ pid: m[1], name, url, start, end });
  }
  if (!items.length) throw new Error('UKPSC portal: 0 items parsed — bundle format may have changed');
  return items;
}

const existing = JSON.parse(await readFile(DATA, 'utf8'));
// re-apply the latest category rules to everything already stored
const ukpscSite = SOURCES.find((s) => s.name === 'UKPSC');
for (const n of existing) n.category = (n.source === 'UKPSC' && n.url.startsWith('https://psc.uk.gov.in') && ukpscSite.categoryFromUrl(n.url)) || categorize(n.title);
const known = new Set(existing.map((n) => n.id));
const firstRun = existing.length === 0;
const now = new Date().toISOString();
const fresh = [];
const errors = [];
let srcErrors = 0; // only the main commission sites count towards a hard failure

for (const src of SOURCES.filter((s) => !s.disabled)) {
  try {
    const items = await scrape(src);
    console.log(`${src.name}: ${items.length} items`);
    // a source's first successful run stores the current list silently (no flood of alerts)
    const host = new URL(src.url).host;
    const seed = !existing.some((n) => n.url.includes(host));
    for (const it of items) if (!known.has(it.id)) { (seed ? existing : fresh).push({ ...it, firstSeen: now }); known.add(it.id); }
  } catch (e) {
    const cause = e.cause ? ` (${e.cause.code || ''} ${e.cause.message || e.cause})` : '';
    console.error(`ERROR ${src.name}: ${e.message}${cause}`);
    errors.push(`${src.name}: ${e.message}${cause}`);
    srcErrors++;
  }
}

// UKPSC portal → notices (admit cards, application windows) + open applications list
let ukpscOpen = [];
try {
  const portal = await scrapeUkpscPortal();
  console.log(`UKPSC portal: ${portal.length} items`);
  const dmy = (d) => d ? d.split('-').reverse().join('/') : '';
  // first time this source runs: store what's already there without alerting
  const seedPortal = !existing.some((n) => n.url.startsWith('https://ukpscnet.in'));
  const seeded = [];
  for (const p of portal) {
    const title = p.start && p.end ? `${p.name} (${dmy(p.start)} – ${dmy(p.end)})` : p.name;
    const id = idOf('UKPSC-portal', p.pid, p.name);
    if (!known.has(id)) { (seedPortal ? seeded : fresh).push({ id, source: 'UKPSC', title, url: p.url, category: categorize(p.name), firstSeen: p.start ? `${p.start}T06:00:00.000Z` : now }); known.add(id); }
    if (/application|आवेदन/i.test(p.name) && !/admit card|download/i.test(p.name) && p.end)
      ukpscOpen.push({ source: 'UKPSC', advt: `UKPSC पोर्टल #${p.pid}`, type: 'UKPSC', title: p.name, start: p.start, end: p.end, url: p.url, apply: p.url });
  }
  if (seeded.length) { existing.unshift(...seeded); console.log(`UKPSC portal: seeded ${seeded.length} existing items silently`); }
} catch (e) {
  console.error(`ERROR ${e.message}`);
  errors.push(e.message);
}

let newAdvts = [];
try {
  const prev = JSON.parse(await readFile(RECRUIT, 'utf8').catch(() => '[]'));
  const rec = await scrapeRecruitments();
  console.log(`UKSSSC portal: ${rec.length} advertisements`);
  const prevKeys = new Set(prev.filter((r) => r.source === 'UKSSSC').map((r) => r.advt));
  newAdvts = rec.filter((r) => !prevKeys.has(r.advt)).map((r) => ({ id: idOf('advt', r.advt, r.end), source: r.source, title: `नई भर्ती: ${r.title} (विज्ञापन ${r.advt}, अंतिम तिथि ${r.end.split('-').reverse().join('/')})`, url: r.apply, category: 'भर्ती/विज्ञापन' }));
  if (prev.length === 0) newAdvts = []; // first run: seed silently
  // keep hand-imported UKPSC applications (import-ukpsc.mjs) until their last date passes
  const manual = prev.filter((r) => r.manual && r.end >= new Date().toISOString().slice(0, 10)
    // hand-added UKSSSC rows (when the portal is slow to list a new advertisement) drop out once the portal has them
    && !rec.some((x) => x.advt === r.advt || (x.start === r.start && x.end === r.end)));
  await writeFile(RECRUIT, JSON.stringify([...rec, ...ukpscOpen, ...manual], null, 2) + '\n');
} catch (e) {
  console.error(`ERROR ${e.message}`);
  errors.push(e.message);
}
for (const a of newAdvts) fresh.push({ ...a, firstSeen: now });

const merged = [...fresh, ...existing].slice(0, MAX_ITEMS);
await writeFile(DATA, JSON.stringify(merged, null, 2) + '\n');
await writeFile('new-notices.json', JSON.stringify({ firstRun, items: fresh, errors }, null, 2));
console.log(`new: ${fresh.length}${firstRun ? ' (first run — seeding, no alert)' : ''}; errors: ${errors.length}`);
// fail the run only if every main site failed; a side-portal outage (e.g. ukpsc.net.in) must not block the
// UKSSSC updates from being committed — it is still reported through the tracker-error issue
if (srcErrors && srcErrors === SOURCES.filter((s) => !s.disabled).length) process.exit(1);
