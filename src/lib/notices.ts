// Single place that decides what is still "live" on the notices page and homepage.
import notices from '../data/notices.json';
import recruitments from '../data/recruitments.json';
import overrides from '../data/notice-overrides.json';

export interface Notice { id: string; source: string; title: string; url: string; category: string; firstSeen: string; expires?: string }
export interface Recruitment { source: string; advt: string; type: string; title: string; start: string; end: string; url: string; apply: string }

const DAY = 864e5;
const ADMIT_DEFAULT_DAYS = 10; // UKSSSC usually releases admit cards ~7–10 days before the exam
const OTHER_DAYS = 60;          // answer keys, results etc. stay listed for 2 months
const endOfDayIST = (d: string) => `${d}T23:59:59+05:30`;
const ov = overrides as Record<string, { expired?: boolean; examDate?: string; until?: string; category?: string; title?: string }>;

// "(अंतिम तिथि 23/11/2026)" in a title = objection/correction window; once it has passed the notice is stale
const lastDateIn = (t: string) => { const m = t.match(/अंतिम तिथि\s*(\d{2})\/(\d{2})\/(\d{4})/); return m ? `${m[3]}-${m[2]}-${m[1]}` : null; };
const earlier = (a: string, b?: string | null) => (b && Date.parse(b) < Date.parse(a) ? b : a);

export function withExpiry(raw: Notice): Notice | null {
  const o = ov[raw.id];
  if (o?.expired) return null;
  const n = { ...raw, ...(o?.category ? { category: o.category } : {}), ...(o?.title ? { title: o.title } : {}) };
  if (n.category === 'भर्ती/विज्ञापन') return null; // open applications come from the portal table (has real last dates)
  let expires: string;
  // UKPSC titles carry the download window: "(14/12/2026 – 19/12/2026)"; the admit card is stale after the second date
  const win = n.title.match(/\(\d{2}\/\d{2}\/\d{4}\s*[–-]\s*(\d{2})\/(\d{2})\/(\d{4})\)/);
  if (n.category === 'प्रवेश पत्र') expires = o?.examDate ? endOfDayIST(o.examDate) : win ? endOfDayIST(`${win[3]}-${win[2]}-${win[1]}`) : new Date(Date.parse(n.firstSeen) + ADMIT_DEFAULT_DAYS * DAY).toISOString();
  else expires = new Date(Date.parse(n.firstSeen) + OTHER_DAYS * DAY).toISOString();
  if (win && n.category !== 'प्रवेश पत्र') expires = earlier(expires, endOfDayIST(`${win[3]}-${win[2]}-${win[1]}`));
  if (o?.until) expires = earlier(expires, endOfDayIST(o.until));
  const last = lastDateIn(n.title);
  if (last && n.category !== 'प्रवेश पत्र') expires = earlier(expires, endOfDayIST(last));
  return { ...n, expires };
}

export function liveNotices(now = Date.now()) {
  return (notices as Notice[]).map(withExpiry).filter((n): n is Notice => !!n && Date.parse(n.expires!) > now);
}
export function admitCards(now = Date.now()) { return liveNotices(now).filter((n) => n.category === 'प्रवेश पत्र'); }
export function otherNotices(now = Date.now()) { return liveNotices(now).filter((n) => n.category !== 'प्रवेश पत्र'); }
export function openRecruitments(now = Date.now()) {
  return (recruitments as Recruitment[]).filter((r) => Date.parse(endOfDayIST(r.end)) > now).sort((a, b) => a.end.localeCompare(b.end));
}
export const recruitExpiry = (r: Recruitment) => endOfDayIST(r.end);
