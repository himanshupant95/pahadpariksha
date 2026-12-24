// PYQ Series: every Uttarakhand question from UKPSC and UKSSSC papers in one subject-wise bank.
// Sources: data/pyq/*.json (official keys), data/pyq-archive.json (older UKPSC papers 2002–2025; answers verified by us, explanations our own), (official answer keys) + data/upper-pcs-2026.ts (29 Nov 2026; UKPSC provisional key of 22 Dec 2026).
import { PAPERS } from './pyq';
import { QS } from './upper-pcs-2026';
import ARCH from './pyq-archive.json';

export type GroupId = 'itihas' | 'sanskriti' | 'bhugol' | 'rajvyavastha' | 'arth' | 'samsamayik';
export interface Group { id: GroupId; t: string; short: string; icon: string; c: string; d: string; read: [string, string][] }

export const GROUPS: Group[] = [
  { id: 'itihas', t: 'इतिहास', short: 'इतिहास', icon: '🏯', c: '#b45309', d: 'प्रागैतिहासिक काल, कुणिंद, कत्यूरी, चंद, परमार, गोरखा, ब्रिटिश काल, स्वतंत्रता संग्राम और राज्य आंदोलन',
    read: [['/history/', 'इतिहास के सभी अध्याय']] },
  { id: 'sanskriti', t: 'कला, संस्कृति और जनजातियाँ', short: 'संस्कृति', icon: '🪔', c: '#be185d', d: 'मेले, लोक नृत्य, लोक-देवता, शिल्प, साहित्य, पाँच जनजातियाँ और उनकी उप-जातियाँ',
    read: [['/gk/uttarakhand-sanskriti-janjatiyan/', 'जनजातियाँ और लोक-संस्कृति']] },
  { id: 'bhugol', t: 'भूगोल, पर्यावरण और जनसंख्या', short: 'भूगोल', icon: '🏔️', c: '#0f766e', d: 'नदियाँ, परियोजनाएँ, वन, राष्ट्रीय उद्यान, आपदा, कृषि, जनगणना और ज़िलों के तथ्य',
    read: [['/geography/', 'भूगोल के सभी अध्याय'], ['/gk/districts/', '13 ज़िले']] },
  { id: 'rajvyavastha', t: 'राजव्यवस्था और प्रशासन', short: 'राजव्यवस्था', icon: '🏛️', c: '#4338ca', d: 'राज्य गठन, विधानसभा, उच्च न्यायालय, लोकायुक्त, पंचायती राज, नगर निकाय और विशेष क़ानून',
    read: [['/polity/', 'राजव्यवस्था के सभी अध्याय']] },
  { id: 'arth', t: 'अर्थव्यवस्था और योजनाएँ', short: 'अर्थव्यवस्था', icon: '💹', c: '#15803d', d: 'बजट, GSDP, मानव विकास, उद्योग, सूचकांक और राज्य की योजनाएँ',
    read: [['/gk/uttarakhand-arthvyavastha/', 'अर्थव्यवस्था'], ['/gk/uttarakhand-yojanayen/', 'योजनाएँ']] },
  { id: 'samsamayik', t: 'करेंट अफेयर्स और विविध', short: 'करेंट अफेयर्स', icon: '📰', c: '#0369a1', d: 'हाल की घटनाएँ, पुरस्कार, खेल, सम्मेलन और परियोजनाएँ',
    read: [['/gk/uttarakhand-varsh-2025-26/', 'वर्ष 2025–26'], ['/current-affairs/', 'करेंट अफेयर्स']] },
];

const TAG2G: Record<string, GroupId> = {
  'इतिहास': 'itihas',
  'संस्कृति': 'sanskriti', 'जनजाति': 'sanskriti', 'साहित्य': 'sanskriti',
  'भूगोल': 'bhugol', 'पर्यावरण': 'bhugol', 'आपदा': 'bhugol', 'वन': 'bhugol', 'जनगणना': 'bhugol', 'परियोजना': 'bhugol', 'कृषि': 'bhugol',
  'राजव्यवस्था': 'rajvyavastha', 'पंचायती राज': 'rajvyavastha',
  'अर्थव्यवस्था': 'arth', 'उद्योग': 'arth', 'योजनाएँ': 'arth', 'योजना': 'arth', 'सूचकांक': 'arth', 'शिक्षा': 'samsamayik',
  'करेंट अफेयर्स': 'samsamayik', 'विविध': 'samsamayik', 'खेल': 'samsamayik', 'पुरस्कार': 'samsamayik',
};

// Paper dates for sorting (newest first).
const ISO: Record<string, string> = {
  'uksssc-kanishth-sahayak-2026': '2026-12-20', 'upper-pcs-2026': '2026-11-29', 'hc-aro-2025': '2026-05-19', 'aps-2024-main': '2026-03-14', 'dso-2025': '2025-11-02',
  'sec-ro-2024-main': '2025-09-25', 'ag-ro-aro-2024': '2025-07-27', 'upper-pcs-2025-pre': '2025-06-29',
  'acf-fro-2025': '2025-05-18', 'sec-ro-2024-pre': '2025-05-04', 'patwari-lekhpal-2022': '2023-02-12', 'uttarakhand-si-2025': '2025-01-12', 'uttarakhand-constable-2025': '2025-08-03', 'uttarakhand-constable-2022': '2022-12-18',
  'lower-pcs-2024-pre': '2025-05-11', 'ro-aro-accounts-2024': '2025-03-01', 'dsp-telecom-2024': '2024-12-18', 'vet-officer-2023': '2024-02-21',
  'agri-groupc-2023': '2024-01-07', 'ro-aro-2023-pre': '2023-12-17', 'eo-tri-2023': '2023-11-26', 'draftsman-2023': '2023-11-05',
  'jail-warders-2022': '2023-10-15', 'rakshak-2023': '2023-08-06', 'deo-2023': '2023-06-07', 'forest-guard-2022': '2023-04-09',
  'ri-technical-2022': '2023-03-01', 'junior-assistant-2022': '2023-03-05', 'geology-groupc-2021': '2022-06-01', 'cfo-2021': '2022-05-01',
  'ag-ro-aro-2021': '2022-03-27', 'apo-2021': '2022-02-01', 'aps-ag-2021': '2022-01-30', 'lower-pcs-2021-pre': '2021-12-12', 'ro-aro-accounts-2021': '2021-08-01',
};

export interface Src { slug: string; short: string; date: string; iso: string; href: string; official: boolean; keyNote: string }
export interface SQ {
  id: string; src: Src; n: number; g: GroupId; t: string; q: string;
  st?: [string, string][]; m?: { h: string[]; a: string[]; b: string[] }; tail?: string;
  o: string[]; a: number | null; status: 'official' | 'confirmed' | 'probable'; e: string; link?: string; lbl?: string;
}

export const SOURCES: Src[] = [
  { slug: 'upper-pcs-2026', short: 'Upper PCS प्रारंभिक 2026', date: '29 नवंबर 2026', iso: ISO['upper-pcs-2026'],
    href: '/exams/upper-pcs-2026-prelims-analysis/', official: true, keyNote: 'आयोग की औपबंधिक उत्तर कुंजी (22 दिसंबर 2026)' },
  ...PAPERS.map((p) => ({ slug: p.slug, short: p.short, date: p.examDate, iso: ISO[p.slug] ?? '2025-01-01', href: `/pyq/${p.slug}/`, official: p.official !== false, keyNote: p.keyType })),
  ...Object.entries(ARCH.sources as Record<string, string>).map(([slug, short]) => ({ slug, short,
    date: short.match(/\d{4}$/)![0], iso: `${short.match(/\d{4}$/)![0]}-01-01`, href: '/pyq/series/', official: false,
    keyNote: 'पुराना प्रश्नपत्र; उत्तर हमारे शोध से सत्यापित, व्याख्या हमारी' })),
].sort((a, b) => b.iso.localeCompare(a.iso));
const srcOf = (slug: string) => SOURCES.find((s) => s.slug === slug)!;

// Upper PCS 2026: area → group, with per-question overrides where the subject is clearer.
const AREA2G = { arth: 'arth', samsamayik: 'samsamayik', itihas: 'itihas', bhugol: 'bhugol', prashasan: 'rajvyavastha' } as const;
const OVR: Record<number, [GroupId, string]> = {
  2: ['bhugol', 'जनगणना'], 11: ['sanskriti', 'संस्कृति'], 58: ['sanskriti', 'धरोहर'], 81: ['sanskriti', 'संस्कृति'],
  99: ['sanskriti', 'जनजाति'], 105: ['sanskriti', 'जनजाति'], 117: ['sanskriti', 'जनजाति'], 104: ['bhugol', 'जनगणना'],
  107: ['rajvyavastha', 'नगर निकाय'], 112: ['bhugol', 'आपदा'], 100: ['bhugol', 'परियोजना'], 106: ['bhugol', 'परियोजना'],
  10: ['arth', 'योजनाएँ'], 16: ['arth', 'योजनाएँ'], 138: ['rajvyavastha', 'पंचायती राज'],
};
const AREA_T = { arth: 'अर्थव्यवस्था', samsamayik: 'करेंट अफेयर्स', itihas: 'इतिहास', bhugol: 'भूगोल', prashasan: 'राजव्यवस्था' } as const;
const L = ['a', 'b', 'c', 'd'];

const NEW: SQ[] = QS.map((q) => {
  const [g, t] = OVR[q.p] ?? [AREA2G[q.area] as GroupId, AREA_T[q.area]];
  const st: [string, string][] | undefined = q.ar
    ? [['अभिकथन (A) :', q.ar[0]], ['कारण (R) :', q.ar[1]]]
    : q.st?.map((s, i) => [`${i + 1}.`, s]);
  return {
    id: `upcs26-${q.p}`, src: srcOf('upper-pcs-2026'), n: q.sb ?? q.p, g, t, q: q.q, st,
    m: q.m && { h: q.m.h, a: q.m.a.map((x, i) => `${'ABCD'[i]}. ${x}`), b: q.m.b.map((x, i) => `${i + 1}. ${x}`) },
    tail: q.tail, o: q.o, a: q.ans ? L.indexOf(q.ans) : null,
    status: 'official' as const, e: q.why ?? '', link: q.href, lbl: q.lbl,
  };
});

const OLD: SQ[] = PAPERS.flatMap((p) => p.questions.map((q) => ({
  id: `${p.slug}-${q.n}`, src: srcOf(p.slug), n: q.n, g: TAG2G[q.t] ?? 'samsamayik', t: q.t, q: q.q,
  st: q.st as [string, string][] | undefined, m: q.m, tail: q.tail, o: q.o, a: q.a, status: (p.official === false ? 'confirmed' : 'official') as SQ['status'], e: q.e, link: q.link,
})));

const cnt: Record<string, number> = {};
const PAST: SQ[] = (ARCH.questions as any[]).map((q) => {
  const n = (cnt[q.src] = (cnt[q.src] ?? 0) + 1) + (q.src === 'upper-pcs-2025-pre' ? 1000 : 0);
  return { id: `${q.src}-x${n}`, src: srcOf(q.src), n, g: q.g as GroupId, t: q.t, q: q.q, st: q.st, o: q.o, a: q.a,
    status: (q.s === 'c' ? 'confirmed' : 'probable') as SQ['status'], e: q.e, link: q.link };
});

export const ALL: SQ[] = [...NEW, ...OLD, ...PAST].sort((x, y) => y.src.iso.localeCompare(x.src.iso) || x.n - y.n);
export const byGroup = (g: GroupId) => ALL.filter((q) => q.g === g);
export const STATS = {
  total: ALL.length, papers: SOURCES.length, official: ALL.filter((q) => q.status === 'official').length, fresh: NEW.length, past: PAST.length,
  perGroup: GROUPS.map((g) => ({ ...g, n: byGroup(g.id).length, n26: NEW.filter((q) => q.g === g.id).length })),
};
export const seriesHref = (g: GroupId) => `/pyq/series/${g}/`;
