// Exam calendar: every dated milestone the site knows about, in one list.
// Sources (all rebuilt on every deploy, so the notices bot keeps this current):
//   1. src/data/recruitments.json: open/recent UKSSSC applications scraped from the commission site (start, last date)
//   2. UKPSC_CAL in src/data/exams.ts: UKPSC's official exam calendar
//   3. MANUAL below: dates read from advertisements that the scraper does not carry (corrections, exam dates)
// Used by /calendar.ics (subscribe once, phone reminds) and /exams/calendar/ (the page).
import recruitments from '../data/recruitments.json';
import { UKPSC_CAL } from '../data/exams';
import { liveAdverts } from './adverts';

export interface CalEvent {
  id: string;            // stable, used as the iCalendar UID
  date: string;          // YYYY-MM-DD (start)
  end?: string;          // YYYY-MM-DD inclusive, for ranges
  title: string;         // short Hindi title
  kind: 'apply-start' | 'apply-end' | 'correction' | 'exam' | 'other';
  source: 'UKSSSC' | 'UKPSC';
  href?: string;         // page on this site
  official?: string;     // commission link
  tentative?: boolean;   // "संभावित"
}

const HI_MONTHS = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
const advtNo = (s: string) => (s.match(/(\d{2,3})\s*\//) || [])[1] || '';

// Dates read from the official advertisements (see each exam page for the source note).
const MANUAL: (CalEvent & { advt?: string })[] = [
  { id: 'uksssc-87-start', advt: '87', date: '2026-12-11', title: 'UKSSSC स्नातक स्तरीय 2026: ऑनलाइन आवेदन शुरू', kind: 'other', source: 'UKSSSC', href: '/exams/uksssc-snatak-star-2026/aavedan-kaise-karen/', official: 'https://ukssscrecruitment.in/' },
  { id: 'uksssc-87-end', advt: '87', date: '2027-01-10', title: 'UKSSSC स्नातक स्तरीय 2026: आवेदन की अंतिम तिथि', kind: 'apply-end', source: 'UKSSSC', href: '/exams/uksssc-snatak-star-2026/aavedan-kaise-karen/', official: 'https://ukssscrecruitment.in/' },
  { id: 'uksssc-87-corr', advt: '87', date: '2027-01-13', end: '2027-01-15', title: 'UKSSSC स्नातक स्तरीय 2026: आवेदन में सुधार', kind: 'correction', source: 'UKSSSC', href: '/exams/uksssc-snatak-star-2026/' },
  { id: 'uksssc-87-exam', advt: '87', date: '2027-05-23', title: 'UKSSSC स्नातक स्तरीय 2026: लिखित परीक्षा', kind: 'exam', source: 'UKSSSC', href: '/exams/uksssc-snatak-star-2026/', tentative: true },
  { id: 'uksssc-84-corr', advt: '84', date: '2026-12-31', end: '2027-01-02', title: 'उत्तराखंड पुलिस कांस्टेबल 2026: आवेदन में सुधार', kind: 'correction', source: 'UKSSSC', href: '/exams/uttarakhand-police-constable/' },
  { id: 'uksssc-84-exam', advt: '84', date: '2027-04-04', title: 'उत्तराखंड पुलिस कांस्टेबल 2026: लिखित परीक्षा', kind: 'exam', source: 'UKSSSC', href: '/exams/uttarakhand-police-constable/', tentative: true },
  { id: 'uksssc-85-corr', advt: '85', date: '2027-01-04', end: '2027-01-06', title: 'उत्तराखंड पुलिस SI 2026: आवेदन में सुधार', kind: 'correction', source: 'UKSSSC', href: '/exams/uttarakhand-police-si/' },
  { id: 'uksssc-85-exam', advt: '85', date: '2027-04-18', title: 'उत्तराखंड पुलिस SI 2026: लिखित परीक्षा', kind: 'exam', source: 'UKSSSC', href: '/exams/uttarakhand-police-si/', tentative: true },
  // Advt 79: notice 2091 (3 Dec 2026). Advt 86: advertisement of 30 Nov 2026, page 1. Both read on 24 Dec 2026.
  { id: 'uksssc-79-exam', advt: '79', date: '2027-01-17', title: 'UKSSSC लेखाकार, सहायक लेखाकार, कार्यालय सहायक तृतीय (विज्ञापन 79, 379 पद): लिखित परीक्षा', kind: 'exam', source: 'UKSSSC', href: '/exams/uksssc/#tithiyan', official: 'https://cdnbbsr.s3waas.gov.in/s34ffd0e19d2069412274bd3025b0e176c/uploads/2026/12/20261203979874631.pdf' },
  { id: 'uksssc-86-corr', advt: '86', date: '2027-01-11', end: '2027-01-13', title: 'UKSSSC प्रारूपकार, सर्वेयर, मानचित्रकार (विज्ञापन 86): आवेदन में सुधार', kind: 'correction', source: 'UKSSSC', href: '/exams/uksssc/#tithiyan', official: 'https://cdnbbsr.s3waas.gov.in/s34ffd0e19d2069412274bd3025b0e176c/uploads/2026/11/202611301784057487.pdf' },
  { id: 'uksssc-86-exam', advt: '86', date: '2027-05-02', title: 'UKSSSC प्रारूपकार, सर्वेयर, मानचित्रकार (विज्ञापन 86, 186 पद): लिखित परीक्षा', kind: 'exam', source: 'UKSSSC', href: '/exams/uksssc/#tithiyan', official: 'https://cdnbbsr.s3waas.gov.in/s34ffd0e19d2069412274bd3025b0e176c/uploads/2026/11/202611301784057487.pdf', tentative: true },
  { id: 'ukpsc-ap21-interview', date: '2027-01-12', title: 'UKPSC असिस्टेंट प्रोफ़ेसर (राजकीय महाविद्यालय) चयन 2021: साक्षात्कार, सुबह 10 बजे', kind: 'other', source: 'UKPSC', href: '/notices/', official: 'https://psc.uk.gov.in/public/uploads/interview/836327322.pdf' },
  { id: 'ukpsc-lpcs-ph', date: '2026-12-13', end: '2026-12-18', title: 'लोअर PCS 2026: दिव्यांग SD/SI उपश्रेणी के लिए ऑनलाइन आवेदन', kind: 'other', source: 'UKPSC', href: '/exams/lower-pcs-2026/', official: 'https://psc.uk.gov.in/public/uploads/recruitment/1694144536.pdf' },
  { id: 'uksssc-78-admit', advt: '78', date: '2026-12-14', title: 'HC कनिष्ठ सहायक/आशुलिपिक ग्रेड-1 (सिविल/कुटुंब न्यायालय): प्रवेश पत्र जारी', kind: 'other', source: 'UKSSSC', href: '/notices/', official: 'https://sssc.uk.gov.in/' },
  { id: 'uksssc-78-exam', advt: '78', date: '2026-12-20', title: 'HC कनिष्ठ सहायक/आशुलिपिक ग्रेड-1 (सिविल/कुटुंब न्यायालय): लिखित परीक्षा, सुबह 11 से 1:30', kind: 'exam', source: 'UKSSSC', href: '/notices/', official: 'https://sssc.uk.gov.in/' },
  { id: 'ukpsc-lpcs-scribe', date: '2026-12-18', title: 'लोअर PCS 2026: श्रुतलेखक संबंधी विवरण भेजने की अंतिम तिथि', kind: 'other', source: 'UKPSC', href: '/exams/lower-pcs-2026/', official: 'https://psc.uk.gov.in/public/uploads/admitcard/1645744262.pdf' },
  { id: 'ukpsc-pa-hc-admit', date: '2026-12-23', title: 'UKPSC वैयक्तिक सहायक (उच्च न्यायालय) 2025: प्रवेश पत्र जारी', kind: 'other', source: 'UKPSC', href: '/notices/', official: 'https://psc.uk.gov.in/public/uploads/admitcard/608266167.pdf' },
  { id: 'ukpsc-lpcs-admit', date: '2026-12-19', title: 'लोअर PCS 2026: प्रवेश पत्र डाउनलोड शुरू', kind: 'other', source: 'UKPSC', href: '/exams/lower-pcs-2026/', official: 'https://psc.uk.gov.in/public/uploads/admitcard/1645744262.pdf' },
  { id: 'uksssc-78-objection', date: '2026-12-23', end: '2026-12-27', title: 'HC कनिष्ठ सहायक 2026: औपबंधिक उत्तर कुंजी पर आपत्ति (27 दिसंबर शाम 5 बजे तक)', kind: 'other', source: 'UKSSSC', href: '/answer-key/uksssc-junior-assistant-answer-key-2026/', official: 'https://sssc.uk.gov.in/' },
  { id: 'ukpsc-upcs26-objection', date: '2026-12-23', end: '2026-12-29', title: 'अपर PCS 2026 प्रारंभिक: औपबंधिक उत्तर कुंजी पर आपत्ति', kind: 'other', source: 'UKPSC', href: '/exams/upper-pcs-2026-prelims-analysis/', official: 'https://psc.uk.gov.in/public/uploads/answerkey/1119934112.pdf' },
  // Notice of 28 Dec 2026, read as PDF on 29 Dec: series A paper online on 30 Dec, free objections till 5 Jan 23:59
  { id: 'ukpsc-lpcs26-objection', date: '2026-12-30', end: '2027-01-05', title: 'लोअर PCS 2026 प्रारंभिक: प्रश्नों और विकल्पों की संरचना पर ऑनलाइन आपत्ति (बिना शुल्क)', kind: 'other', source: 'UKPSC', href: '/exams/lower-pcs-2026/#aage', official: 'https://psc.uk.gov.in/public/uploads/answerkey/485463271.pdf' },
  { id: 'ukpsc-lpcs-corr', date: '2026-12-03', end: '2026-12-12', title: 'लोअर PCS 2026: आवेदन में सुधार (एक बार)', kind: 'correction', source: 'UKPSC', href: '/exams/lower-pcs-2026/' },
];

// UKPSC calendar rows whose date is fixed by an admit-card notice (or already held): add the date when the admit card is out
const CONFIRMED = new Set(['2026-11-29', '2026-12-06', '2026-12-27', '2027-01-06']);

const short = (t: string) => t.replace(/\s*के रिक्त पदों पर चयन हेतु\s*$/, '').replace(/\s+/g, ' ').trim();
const clip = (t: string, n = 70) => (t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t);

export function calendarEvents(): CalEvent[] {
  const out: CalEvent[] = [];
  const seen = new Set<string>();
  const add = (e: CalEvent, advt = '') => {
    const key = `${e.kind}|${advt || e.title}`;
    if (seen.has(key)) return;
    seen.add(key); out.push(e);
  };
  for (const m of MANUAL) { const { advt, ...e } = m; add(e, advt); }
  // published recruitment pages (advert drafts approved on Telegram): every date read from the advertisement
  for (const a of liveAdverts()) {
    const no = advtNo(a.advt_no || '') || a.slug; const name = a.short || clip(short(a.title));
    const href = `/bharti/${a.slug}/`, d = a.dates || ({} as any), src = a.commission;
    if (d.apply_start) add({ id: `${a.slug}-start`, date: d.apply_start, title: `${name}: आवेदन शुरू`, kind: 'apply-start', source: src, href, official: a.pdf }, no);
    if (d.apply_end) add({ id: `${a.slug}-end`, date: d.apply_end, title: `${name}: आवेदन की अंतिम तिथि`, kind: 'apply-end', source: src, href, official: a.pdf }, no);
    if (d.correction_start) add({ id: `${a.slug}-corr`, date: d.correction_start, end: d.correction_end || undefined, title: `${name}: आवेदन में सुधार`, kind: 'correction', source: src, href }, no);
    if (d.exam) add({ id: `${a.slug}-exam`, date: d.exam, title: `${name}: परीक्षा`, kind: 'exam', source: src, href, tentative: !!d.exam_tentative }, no);
  }
  for (const r of recruitments as any[]) {
    const no = advtNo(r.advt || '') || (r.url?.match(/id=(\d+)/) || [])[1] || '';
    const name = clip(short(r.title));
    const src = r.source || 'UKSSSC';
    const label = no ? `${src} विज्ञापन ${no}: ${name}` : `${src}: ${name}`;
    if (r.start) add({ id: `${src.toLowerCase()}-${no || r.url.split('/').pop()}-start`, date: r.start, title: `${label}, आवेदन शुरू`, kind: 'apply-start', source: src, official: r.url }, no);
    if (r.end) add({ id: `${src.toLowerCase()}-${no || r.url.split('/').pop()}-end`, date: r.end, title: `${label}, अंतिम तिथि`, kind: 'apply-end', source: src, official: r.url }, no);
  }
  for (const [iso, disp, exam] of UKPSC_CAL) {
    const t = exam.replace(/^सम्मिलित राज्य सिविल या अवर अधीनस्थ सेवा \(लोअर PCS\)/, 'लोअर PCS').replace(/^सम्मिलित राज्य सिविल या प्रवर अधीनस्थ सेवा \(अपर PCS\)/, 'अपर PCS');
    const range = disp.match(/^(\d+)\s*-\s*(\d+)\s+(\S+)\s+(\d{4})/);
    let end: string | undefined;
    if (range) { const [y, m] = iso.split('-'); end = `${y}-${m}-${String(Number(range[2])).padStart(2, '0')}`; }
    const span = disp.match(/^\d+\s+\S+\s*[:–-]\s*(\d+)\s+(\S+)\s+(\d{4})/); // "26 जून: 1 जुलाई 2027"
    if (!range && span) { const mi = HI_MONTHS.indexOf(span[2]); if (mi >= 0) end = `${span[3]}-${String(mi + 1).padStart(2, '0')}-${span[1].padStart(2, '0')}`; }
    add({ id: `ukpsc-${iso}-${t.slice(0, 12)}`, date: iso, end, title: `UKPSC: ${t}`, kind: 'exam', source: 'UKPSC', href: t.startsWith('लोअर PCS') ? '/exams/lower-pcs-2026/' : t.includes('(RO/ARO) 2026') ? '/exams/ukpsc-ro-aro-2026/' : '/exams/ukpsc/#tithiyan', tentative: !CONFIRMED.has(iso) });
  }
  return out.sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title));
}

export const KIND_HI: Record<CalEvent['kind'], string> = {
  'apply-start': 'आवेदन शुरू', 'apply-end': 'अंतिम तिथि', correction: 'सुधार', exam: 'परीक्षा', other: 'सूचना',
};

// iCalendar (RFC 5545) text. All-day events, reminder one day before (and on the morning of the last date).
export function toICS(events: CalEvent[], site: string): string {
  const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  const d8 = (iso: string) => iso.replace(/-/g, '');
  const next = (iso: string) => { const t = new Date(iso + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + 1); return t.toISOString().slice(0, 10); };
  // fold lines at 75 octets (UTF-8 safe)
  const fold = (line: string) => {
    const enc = new TextEncoder(); const parts: string[] = []; let cur = '';
    for (const ch of line) { if (enc.encode(cur + ch).length > (parts.length ? 74 : 75)) { parts.push(cur); cur = ch; } else cur += ch; }
    parts.push(cur); return parts.join('\r\n ');
  };
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const L: string[] = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//pahadpariksha.in//Exam Calendar//HI', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'X-WR-CALNAME:पहाड़ परीक्षा: UKSSSC UKPSC तिथियाँ', 'X-WR-TIMEZONE:Asia/Kolkata',
    'X-WR-CALDESC:उत्तराखंड भर्ती परीक्षाओं की आवेदन, सुधार और परीक्षा तिथियाँ। pahadpariksha.in से अपने आप अपडेट।',
    'REFRESH-INTERVAL;VALUE=DURATION:PT12H', 'X-PUBLISHED-TTL:PT12H',
  ];
  for (const e of events) {
    const desc = [
      e.tentative ? 'तिथि संभावित है; आयोग बदलाव कर सकता है।' : '',
      e.href ? `पूरी जानकारी: ${site}${e.href}` : '',
      e.official ? `आधिकारिक: ${e.official}` : '',
      'हमेशा आयोग की आधिकारिक सूचना को अंतिम मानिए।',
    ].filter(Boolean).join('\n');
    L.push('BEGIN:VEVENT', `UID:${e.id.replace(/[^\w.-]+/g, '-')}@pahadpariksha.in`, `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${d8(e.date)}`, `DTEND;VALUE=DATE:${d8(next(e.end || e.date))}`,
      `SUMMARY:${esc(e.title + (e.tentative ? ' (संभावित)' : ''))}`, `DESCRIPTION:${esc(desc)}`,
      ...(e.href ? [`URL:${site}${e.href}`] : []), 'TRANSP:TRANSPARENT',
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc('कल: ' + e.title)}`, 'TRIGGER:-PT15H', 'END:VALARM',
      'END:VEVENT');
  }
  L.push('END:VCALENDAR');
  return L.map(fold).join('\r\n') + '\r\n';
}

// "Add to Google Calendar" link for one event.
export function gcalLink(e: CalEvent, site: string): string {
  const d8 = (iso: string) => iso.replace(/-/g, '');
  const t = new Date((e.end || e.date) + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + 1);
  const q = new URLSearchParams({
    action: 'TEMPLATE', text: e.title + (e.tentative ? ' (संभावित)' : ''),
    dates: `${d8(e.date)}/${d8(t.toISOString().slice(0, 10))}`,
    details: `${e.href ? site + e.href : site + '/exams/calendar/'}\nहमेशा आयोग की आधिकारिक सूचना को अंतिम मानिए।`,
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}
