import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { thinPaths, digestUpdated, months } from './src/lib/digest.ts';

const THIN = new Set(thinPaths().map((p) => `https://pahadpariksha.in${p}`));
// old URLs merged into stronger pages (21 Nov 2026). They are src/pages stubs using components/Moved.astro
// (meta refresh + canonical, no noindex) so ranking passes to the new URL. Kept out of the sitemap.
const MOVED = new Set(['/gk/uttarakhand-rivers/', '/gk/uttarakhand-districts/', '/quiz/uttarakhand-districts-rivers/'].map((p) => `https://pahadpariksha.in${p}`));

// lastmod = the page's own dateModified (JSON-LD), read from the built HTML; monthly pages use their latest point.
// Pages without a real date get none: a made-up or build-time date teaches Google to ignore lastmod.
const monthLast = new Map(months().map((m) => [`https://pahadpariksha.in/current-affairs/month/${m.key}/`, m.items.map((p) => p.date).sort().at(-1)]));
function lastmodOf(url) {
  if (monthLast.has(url)) return monthLast.get(url);
  try {
    const html = readFileSync(new URL(`./dist${new URL(url).pathname}index.html`, import.meta.url), 'utf8');
    return html.match(/"dateModified":"(\d{4}-\d{2}-\d{2})/)?.[1];
  } catch { return undefined; }
}

// Spelling: the Central Hindi Directorate standard (2024) writes absorbed Urdu words without the dot: जिला, फसल, खर्च, कानून.
// Applied to the built files, so daily news text follows it too. ड़ and ढ़ are Hindi letters and stay.
// Left alone: the Hindi chapters and Hindi PYQ (they teach the dot) and the dialect page (it transcribes sounds).
const KEEP_DOT = /^(hindi\/|pyq\/hindi\/|gk\/uttarakhand-boliyan\/)/;
const plain = (t) => t.replace(/([कखगजफ])\u093c/g, '$1').replace(/[\u0958-\u095b\u095e]/g, (c) => ({ '\u0958': 'क', '\u0959': 'ख', '\u095a': 'ग', '\u095b': 'ज', '\u095e': 'फ' })[c]);
// House style: no semicolons and no long dashes inside Hindi sentences. Done here so daily news text follows it too.
// A match needs Devanagari on the correct side, so code, CSS and HTML entities are never touched.
// Exam questions keep the commission's own dashes. The Hindi chapter's punctuation table keeps its example.
const KEEP_DASH = /^(pyq|answer-key|mock-test|exams|hindi)\//;
const stops = (t, f) => {
  t = t.replace(/(?<=[\u0900-\u097f]|[\u0900-\u097f][)"”’']) ?; (?=["“‘(₹]?[\u0900-\u097f0-9A-Z])(?!अँधेरा भाग)/g, '। ')
    .replace(/(?<!&#?\w*)(?<=[0-9A-Za-z%)]) ?; (?=[“‘(₹]?[\u0900-\u097f])/g, '। ');
  t = t.replace(/(?<=[\u0900-\u097f)]<\/(?:b|strong|a|em)>) ?; (?=[\u0900-\u097f])/g, '। ').replace(/याद रखें:/g, 'याद रखिए:').replace(/ध्यान दें:/g, 'ध्यान दीजिए:').replace(/आवेदन करें या विज्ञापन देखें/g, 'आवेदन कीजिए या विज्ञापन देखिए');
  return KEEP_DASH.test(f) ? t : t.replace(/(?<=[\u0900-\u097f0-9)%"”।]) [—–] (?=["“‘(₹]?[\u0900-\u097f0-9])/g, ', ');
};
// One spelling for common words, also in the daily news text. Exam papers and answer keys keep the commission's own spelling.
const KEEP_WORDS = /^(pyq|answer-key|mock-test|exams|hindi|notices)\//;
const WORDS = { 'उत्तराखण्ड': 'उत्तराखंड', 'कुमाऊं': 'कुमाऊँ', 'गांव': 'गाँव', 'गांवों': 'गाँवों', 'चम्पावत': 'चंपावत', 'योजनाएं': 'योजनाएँ', 'परियोजनाएं': 'परियोजनाएँ', 'महिलाएं': 'महिलाएँ', 'आंकड़ा': 'आँकड़ा', 'आंकड़े': 'आँकड़े', 'बंटवारा': 'बँटवारा', 'फंसे': 'फँसे', 'पूंजी': 'पूँजी', 'तांबा': 'ताँबा', 'तांबे': 'ताँबे', 'हिमाद्री': 'हिमाद्रि', 'रवांई': 'रवाँई', 'रवाईं': 'रवाँई', 'रवांल्टी': 'रवाँल्टी', 'भ्युंडार': 'भ्यूंडार', 'दंपति': 'दंपती', 'बुराँस': 'बुरांश', 'बुरांस': 'बुरांश', 'टौंस': 'टोंस', 'स्थाई': 'स्थायी', 'सम्बन्धित': 'संबंधित', 'सम्बंधित': 'संबंधित', 'केन्द्र': 'केंद्र', 'हिन्दी': 'हिंदी', 'सितम्बर': 'सितंबर', 'मुख्यमन्त्री': 'मुख्यमंत्री', 'काँवड़': 'कांवड़', 'अंर्तराष्ट्रीय': 'अंतरराष्ट्रीय', 'अंतर्राष्ट्रीय': 'अंतरराष्ट्रीय' };
const WORD_RE = new RegExp(`(?<![\\u0900-\\u097f])(${Object.keys(WORDS).join('|')})(?![\\u0900-\\u097f])`, 'g');
const words = (t, f) => (KEEP_WORDS.test(f) || KEEP_DOT.test(f) ? t : t.replace(WORD_RE, (w) => WORDS[w]));
const standardSpelling = { name: 'standard-hindi-spelling', hooks: { 'astro:build:done': ({ dir }) => {
  const root = fileURLToPath(dir);
  for (const f of readdirSync(root, { recursive: true })) {
    if (!/\.(html|js|xml)$/.test(f)) continue;
    const s = readFileSync(root + f, 'utf8'), t = words(stops(KEEP_DOT.test(f) ? s : plain(s), f), f);
    if (t !== s) writeFileSync(root + f, t);
  }
} } };

export default defineConfig({
  site: 'https://pahadpariksha.in',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
  integrations: [
    standardSpelling,
    sitemap({
      filter: (page) => !page.includes('/404') && !page.includes('/search/') && !page.includes('/embed/') && !THIN.has(page) && !MOVED.has(page),
      // the daily current-affairs page changes every night: tell crawlers when
      serialize: (item) => {
        if (item.url === 'https://pahadpariksha.in/current-affairs/' && digestUpdated) return { ...item, lastmod: digestUpdated, changefreq: 'daily' };
        const lastmod = lastmodOf(item.url);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],
});
