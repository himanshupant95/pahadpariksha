// What stage a recruitment is in today, so "apply now" text retires itself. Pages are rebuilt every night (and the
// morning report forces a rebuild if the night one was missed), so this runs at build time.
// Dates: src/data/exam-dates.json. If the UKSSSC portal (recruitments.json, scraped twice a day) shows a LATER last date,
// that one wins, so an extension never shows as "closed". The morning report flags the difference.
// Test any day with: PP_TODAY=2027-01-20 npm run build
import dates from '../data/exam-dates.json';
import recruitments from '../data/recruitments.json';

export interface ExamDates { advt: string; name: string; page: string; apply_start?: string; apply_end?: string; corr_start?: string; corr_end?: string; exam?: string; tentative?: boolean; /** set true once the exam is held, to switch pages the same day */ done?: boolean }
export type Phase = 'open' | 'correction' | 'closed' | 'over';
const env = (globalThis as any).process?.env?.PP_TODAY as string | undefined;
export const today = env || new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);

const MONTHS = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
export const hiDate = (iso: string, year = true) => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MONTHS[m - 1]}${year ? ` ${y}` : ''}`; };
export const hiRange = (a: string, b: string) => (a.slice(0, 7) === b.slice(0, 7) ? `${Number(a.slice(8))} से ${hiDate(b)}` : `${hiDate(a)} से ${hiDate(b)}`);

export function examDates(advt: string): ExamDates {
  const d = { ...(dates as ExamDates[]).find((x) => x.advt === advt)! };
  const portal = (recruitments as any[]).find((r) => String(r.advt || '').match(/^(\d+)/)?.[1] === advt);
  if (d.apply_end && portal?.end && portal.end > d.apply_end) d.apply_end = portal.end;
  return d;
}
export function phase(advt: string): Phase {
  const d = examDates(advt);
  if (d.done || (d.exam && today > d.exam)) return 'over';
  if (d.apply_end && today <= d.apply_end) return 'open';
  if (d.corr_start && d.corr_end && today >= d.corr_start && today <= d.corr_end) return 'correction';
  return 'closed';
}
// one short status line for cards, e.g. "आवेदन चालू, अंतिम तिथि 10 जनवरी 2027"
export function statusLine(advt: string): string {
  const d = examDates(advt), p = phase(advt);
  if (p === 'open') return `आवेदन चालू, अंतिम तिथि ${hiDate(d.apply_end!)}`;
  if (p === 'correction') return `आवेदन बंद, फ़ॉर्म में सुधार ${hiDate(d.corr_end!)} तक`;
  if (d.corr_start && today < d.corr_start) return `आवेदन बंद, फ़ॉर्म में सुधार ${hiRange(d.corr_start, d.corr_end!)}`;
  return 'आवेदन बंद';
}
// main button on an exam page: apply → correct the form → plain "closed" label
export function applyButton(advt: string, portal: string): { href?: string; label: string; small: string } {
  const d = examDates(advt), p = phase(advt);
  if (p === 'open') return { href: portal, label: 'ऑनलाइन आवेदन करें', small: `ukssscrecruitment.in · ${hiDate(d.apply_end!)} तक` };
  if (p === 'correction') return { href: portal, label: 'फ़ॉर्म में सुधार करें', small: `ukssscrecruitment.in · ${hiDate(d.corr_end!)} तक` };
  return { label: 'आवेदन बंद', small: d.corr_start && today < d.corr_start ? `फ़ॉर्म में सुधार ${hiRange(d.corr_start, d.corr_end!)}` : `अंतिम तिथि ${hiDate(d.apply_end!)} थी` };
}
