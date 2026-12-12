// UKPSC सम्मिलित राज्य सिविल/अवर अधीनस्थ सेवा (लोअर PCS) प्रारंभिक परीक्षा 2026, 27 दिसंबर 2026.
// EXAM-DAY FILE. Empty until the paper is in hand; /exams/lower-pcs-2026-prelims-analysis/ is built only when QS has questions
// (no empty page goes live). Same shape as src/data/upper-pcs-2026.ts:
//   p = question number in the series named in SERIES; ans = our researched answer (official key awaited);
//   c: 'h' = matched with an official or primary source, 'm' = best answer, sources may differ; href/lbl = our chapter.
// Then: add `analysis: '/exams/lower-pcs-2026-prelims-analysis/'` (and, if prepared, the full expected key) in answer-keys.ts,
// add the paper to pyq-series.ts like upper-pcs-2026, and post the link on Telegram.
export type Area = 'arth' | 'samsamayik' | 'itihas' | 'bhugol' | 'prashasan';
export interface PQ {
  p: number; area: Area; q: string;
  st?: string[];
  m?: { h: [string, string]; a: string[]; b: string[] };
  ar?: [string, string];
  tail?: string;
  o: [string, string, string, string];
  ans?: 'a' | 'b' | 'c' | 'd'; c?: 'h' | 'm'; why?: string; href?: string; lbl?: string;
}

export const SERIES = 'A';                 // booklet series the question numbers refer to
export const PUBLISHED = '';               // YYYY-MM-DD when the analysis goes live
export const PATTERNS: [string, string][] = []; // [heading, one paragraph]: what the examiner tested, filled after the paper

export const QS: PQ[] = [];

export const AREAS: { id: Area; name: string; color: string }[] = [
  { id: 'itihas', name: 'इतिहास और संस्कृति', color: '#b45309' },
  { id: 'bhugol', name: 'भूगोल और जनांकिकी', color: '#15803d' },
  { id: 'arth', name: 'अर्थव्यवस्था, बजट और योजनाएँ', color: '#0f766e' },
  { id: 'prashasan', name: 'राजव्यवस्था, प्रशासन और कानून', color: '#4338ca' },
  { id: 'samsamayik', name: 'उत्तराखंड से जुड़ी सामयिक घटनाएँ', color: '#c2410c' },
];
