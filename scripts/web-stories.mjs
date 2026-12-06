// Poster images for the daily current-affairs Web Stories (/web-stories/<date>/).
// One 720×960 JPEG per story day (3:4, Google's poster-portrait ratio), drawn with sharp from SVG, same fonts as og-current-affairs.mjs.
// Output: public/stories/<YYYY-MM-DD>.jpg (gitignored; rebuilt on every deploy). Never fails the build: a broken render falls back
// to a plain green poster. Which days get a story is decided in src/lib/stories.ts (same rule, read here from STORY_* below).
import { readFile, writeFile, mkdir, readdir, unlink } from 'node:fs/promises';

const ROOT = new URL('..', import.meta.url).pathname;
process.env.FONTCONFIG_FILE = ROOT + 'scripts/fonts/fonts.conf';
const { default: sharp } = await import('sharp');
const OUT = ROOT + 'public/stories/';
// keep in step with src/lib/stories.ts
const STORY_DAYS = 45, STORY_MIN_POINTS = 3;
const MONTHS = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
const WEEKDAYS = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const clip = (s, max) => {
  if ([...s].length <= max) return s;
  let out = '';
  for (const w of s.split(' ')) { if ([...(out ? out + ' ' + w : w)].length > max - 1) break; out = out ? out + ' ' + w : w; }
  return (out || [...s].slice(0, max - 1).join('')) + '…';
};
// same notice filter as src/lib/digest.ts points()
const STRUCTURAL = /कैबिनेट|मंत्रिमंडल|अधिनियम|कानून|विधेयक|नियमावली|नियम में|पैटर्न|संशोधन|आयोग का गठन/;
const dg = JSON.parse(await readFile(ROOT + 'src/data/digest.json', 'utf8'));
const pts = dg.points.filter((p) => !(p.cat === 'परीक्षा/भर्ती' && !STRUCTURAL.test(`${p.fact} ${p.tag}`)));
const byDay = new Map();
for (const p of pts) (byDay.get(p.date) ?? byDay.set(p.date, []).get(p.date)).push(p);
const latest = [...byDay.keys()].sort().at(-1);
if (!latest) { console.log('stories: no points'); process.exit(0); }
const cutoff = new Date(Date.parse(latest + 'T00:00:00Z') - (STORY_DAYS - 1) * 864e5).toISOString().slice(0, 10);
const days = [...byDay.entries()].filter(([d, l]) => d >= cutoff && l.length >= STORY_MIN_POINTS);
const logo = (await readFile(ROOT + 'public/logo.png')).toString('base64');

function svg(date, items) {
  const d = new Date(date + 'T00:00:00Z');
  const topics = items.slice().sort((a, b) => b.imp - a.imp).slice(0, 4).map((p) => clip(p.tag || p.fact, 24));
  const F = 'Noto Sans Devanagari, Noto Sans';
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="720" height="960" viewBox="0 0 720 960">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b3a20"/><stop offset=".6" stop-color="#14532d"/><stop offset="1" stop-color="#052e16"/></linearGradient>
  <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbbf24"/><stop offset="1" stop-color="#f97316"/></linearGradient></defs>
  <rect width="720" height="960" fill="url(#bg)"/>
  <circle cx="520" cy="300" r="90" fill="url(#sun)" opacity=".45"/>
  <path d="M0 420 L120 300 L200 360 L330 230 L440 330 L560 260 L720 380 L720 520 L0 520 Z" fill="#1f7a45" opacity=".55"/>
  <path d="M330 230 L356 256 L344 254 L330 270 L318 254 L304 256 Z" fill="#ecfdf3" opacity=".85"/>
  <path d="M0 500 L150 400 L280 470 L420 390 L560 460 L720 410 L720 960 L0 960 Z" fill="#0b3a20" opacity=".55"/>
  <image x="40" y="40" width="64" height="64" xlink:href="data:image/png;base64,${logo}"/>
  <text x="118" y="70" font-family="${F}" font-weight="700" font-size="30" fill="#fff">पहाड़ परीक्षा</text>
  <text x="118" y="100" font-family="${F}" font-size="20" fill="#bbf7d0">pahadpariksha.in</text>
  <rect x="40" y="150" rx="16" width="300" height="44" fill="#c2410c"/>
  <text x="190" y="180" text-anchor="middle" font-family="${F}" font-weight="700" font-size="23" fill="#fff">दैनिक करेंट अफेयर्स</text>
  <text x="40" y="600" font-family="${F}" font-weight="700" font-size="58" fill="#fff">उत्तराखंड</text>
  <text x="40" y="672" font-family="${F}" font-weight="700" font-size="58" fill="#fff">करेंट अफेयर्स</text>
  <text x="40" y="748" font-family="${F}" font-weight="700" font-size="54" fill="#fde68a">${esc(`${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`)}</text>
  <text x="42" y="790" font-family="${F}" font-weight="600" font-size="24" fill="#d1fae5">${esc(WEEKDAYS[d.getUTCDay()])} · ${items.length} परीक्षा बिंदु · UKSSSC · UKPSC</text>
  ${topics.map((t, i) => `<text x="42" y="${846 + i * 30}" font-family="${F}" font-size="22" fill="#e7e5e4">• ${esc(t)}</text>`).join('\n  ')}
</svg>`;
}

await mkdir(OUT, { recursive: true });
const want = new Set(days.map(([d]) => `${d}.jpg`));
for (const f of await readdir(OUT)) if (!want.has(f)) await unlink(OUT + f);
let n = 0;
for (const [date, items] of days) {
  const file = OUT + `${date}.jpg`;
  try {
    await writeFile(file, await sharp(Buffer.from(svg(date, items)), { density: 72 }).jpeg({ quality: 82, mozjpeg: true }).toBuffer());
  } catch (e) {
    console.error('stories: render failed for', date, e.message);
    await writeFile(file, await sharp({ create: { width: 720, height: 960, channels: 3, background: '#14532d' } }).jpeg().toBuffer());
  }
  n++;
}
console.log(`stories: ${n} posters in public/stories/`);
