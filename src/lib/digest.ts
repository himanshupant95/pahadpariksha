import data from '../data/digest.json';

export interface Ref { title: string; link: string; source: string; read?: string }
/** t:'g' = linked static GK (not part of today's news) */
export interface Detail { k: string; v: string; t?: 'g' }
export interface Point { id: string; date: string; fact: string; cat: string; imp: number; tag: string; refs: Ref[]; details?: Detail[];
  sum?: string; quiz?: { q: string; a: string }; depth?: 'article' | 'headlines'; unverified?: boolean }

export const CAT_ORDER = ['योजना/नीति', 'प्रशासन', 'नियुक्ति', 'पुरस्कार/सम्मान', 'खेल', 'रिपोर्ट/रैंकिंग', 'परियोजना/अवसंरचना', 'अर्थव्यवस्था', 'पर्यावरण', 'संस्कृति/धर्म', 'विज्ञान/शिक्षा', 'परीक्षा/भर्ती', 'अन्य'];
export const digestUpdated: string | undefined = (data as any).updated;
// Recruitment logistics (vacancies, calendars, admit cards, results) belong on /notices/, not in current affairs.
// Keep an exam/recruitment item only when it is a structural change: a cabinet decision, law, rules or pattern change.
const STRUCTURAL = /कैबिनेट|मंत्रिमंडल|अधिनियम|कानून|विधेयक|नियमावली|नियम में|पैटर्न|संशोधन|आयोग का गठन/;
// Google News gives only redirect links, and decoding them is not allowed. So a page shows the publisher's own link
// where a point has one; otherwise it names the publisher without a link. digest.json keeps the originals for the checker.
const isRedirect = (l?: string) => /^https?:\/\/news\.google\.com\//.test(l || '');
// Competitor sites are never shown as a source, even if the daily run picks one up (scripts/check-sources.mjs keeps the same list).
const COMPETITOR = /gk ?today|affairs ?cloud|drishti|utkarsh|samveg|adda ?247|testbook|vajiram|next ?ias|vision ?ias|insights ?on ?india|chronicle ?india|ssb ?crack|manorama ?yearbook|careers ?360|govtschemes|devbhoomi ?darshan|uttarakhandhub|jagran ?josh|unacademy|byju/i;
export function publicRefs(refs: Ref[] = []): Ref[] {
  const out = refs.filter((r) => !COMPETITOR.test(`${r.source} ${r.link} ${r.read ?? ''}`)).map((r) => ({ ...r, link: !isRedirect(r.read) && r.read ? r.read : isRedirect(r.link) ? '' : r.link, read: undefined }));
  const direct = out.filter((r) => r.link);
  return direct.length ? direct : out;
}
const isNotice = (p: Point) => p.cat === 'परीक्षा/भर्ती' && !STRUCTURAL.test(`${p.fact} ${p.tag}`);
export const points = (): Point[] => (((data as any).points ?? []) as Point[]).filter((p) => !isNotice(p)).map((p) => ({ ...p, refs: publicRefs(p.refs) })).sort((a, b) => b.date.localeCompare(a.date) || b.imp - a.imp);

const MONTHS = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
const d0 = (s: string) => new Date(s + 'T00:00:00Z');
const ymd = (d: Date) => d.toISOString().slice(0, 10);

/** ISO week: key like 2026-w47, with Monday–Sunday range. */
export function weekOf(date: string) {
  const d = d0(date); const day = (d.getUTCDay() + 6) % 7; // Mon=0
  const mon = new Date(d); mon.setUTCDate(d.getUTCDate() - day);
  const sun = new Date(mon); sun.setUTCDate(mon.getUTCDate() + 6);
  const th = new Date(mon); th.setUTCDate(mon.getUTCDate() + 3);
  const y = th.getUTCFullYear(); const jan4 = new Date(Date.UTC(y, 0, 4));
  const w = 1 + Math.round(((+th - +jan4) / 864e5 - 3 + ((jan4.getUTCDay() + 6) % 7)) / 7);
  return { key: `${y}-w${String(w).padStart(2, '0')}`, start: ymd(mon), end: ymd(sun) };
}
export const monthOf = (date: string) => date.slice(0, 7);

export const fmtDay = (s: string) => { const d = d0(s); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
export const fmtShort = (s: string) => { const d = d0(s); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()].slice(0, 3)}`; };
export const weekLabel = (start: string, end: string) => { const a = d0(start), b = d0(end);
  return a.getUTCMonth() === b.getUTCMonth() ? `${a.getUTCDate()}–${b.getUTCDate()} ${MONTHS[b.getUTCMonth()]} ${b.getUTCFullYear()}` : `${fmtShort(start)} – ${fmtDay(end)}`; };
export const monthLabel = (m: string) => `${MONTHS[Number(m.slice(5, 7)) - 1]} ${m.slice(0, 4)}`;

/** Compilation pages with too few points look thin to Google: they get noindex and stay out of the sitemap
 *  until they fill up (both flip back automatically on the next build). */
export const MIN_MONTH_POINTS = 30;
// A hand-curated month (backfilled compilations: every point has a summary and details) is substantive with fewer points.
export const MIN_CURATED_MONTH_POINTS = 10;
export const isThinMonth = (items: Point[]) => {
  if (items.length >= MIN_MONTH_POINTS) return false;
  const curated = items.filter((p) => p.sum && p.details?.length).length;
  return !(items.length >= MIN_CURATED_MONTH_POINTS && curated >= items.length * 0.8);
};
export function thinPaths(): string[] {
  return [
    // weekly pages repeat the daily and monthly pages word for word, so only the monthly page is indexed
    ...weeks().map((w) => `/current-affairs/week/${w.key}/`),
    ...months().filter((m) => isThinMonth(m.items)).map((m) => `/current-affairs/month/${m.key}/`),
  ];
}

export function weeks() {
  const map = new Map<string, { key: string; start: string; end: string; items: Point[] }>();
  for (const p of points()) { const w = weekOf(p.date); (map.get(w.key) ?? map.set(w.key, { ...w, items: [] }).get(w.key)!).items.push(p); }
  return [...map.values()].sort((a, b) => b.key.localeCompare(a.key));
}
export function months() {
  const map = new Map<string, Point[]>();
  for (const p of points()) { const m = monthOf(p.date); (map.get(m) ?? map.set(m, []).get(m)!).push(p); }
  return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0])).map(([key, items]) => ({ key, items }));
}
export function byCategory(items: Point[]) {
  const map = new Map<string, Point[]>();
  for (const p of items) (map.get(p.cat) ?? map.set(p.cat, []).get(p.cat)!).push(p);
  return [...map.entries()].sort((a, b) => CAT_ORDER.indexOf(a[0]) - CAT_ORDER.indexOf(b[0]))
    .map(([cat, list]) => [cat, list.sort((a, b) => b.imp - a.imp || a.date.localeCompare(b.date))] as const);
}
export function byDay(items: Point[]) {
  const map = new Map<string, Point[]>();
  for (const p of items) (map.get(p.date) ?? map.set(p.date, []).get(p.date)!).push(p);
  return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0]));
}

/* ---- daily current-affairs page ---- */
/** The daily page keeps this many days; older points live on in the weekly/monthly compilations. */
export const CA_WINDOW_DAYS = 30;
const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];
export const fmtDayEn = (s: string) => { const d = d0(s); return `${d.getUTCDate()} ${MONTHS_EN[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
export const weekdayHi = (s: string) => WEEKDAYS[d0(s).getUTCDay()];
/** Stable section id for a day on /current-affairs/, e.g. 18-november-2026 */
export const dayAnchor = (s: string) => fmtDayEn(s).toLowerCase().replace(/ /g, '-');
export const addDaysStr = (s: string, n: number) => ymd(new Date(+d0(s) + n * 864e5));
/** Newest-first days inside the page window: [date, points][] */
export function recentDays() {
  const days = byDay(points());
  if (!days.length) return days;
  const cutoff = addDaysStr(days[0][0], -(CA_WINDOW_DAYS - 1));
  return days.filter(([d]) => d >= cutoff);
}
