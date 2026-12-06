// Answer-key score calculator + live score spread + cutoff estimate, one page per exam: /answer-key/<slug>/.
// Add an exam here as soon as its date is known (the page ranks early and opens score entry from examDate).
// When the commission publishes the answer key, paste it into `key` (one string per booklet series, one letter per question,
// '-' for a deleted question) and set keyUrl/keyStatus: the page then lets students tap their answers and get exact marks.
// `cutoff` is filled by hand once enough scores (a few hundred) are in, or from the official result; leave it out until then.
export interface AnswerKeyExam {
  slug: string;
  exam: string;            // display name
  commission: 'UKSSSC' | 'UKPSC';
  examDate: string;        // YYYY-MM-DD, score entry opens on this day (IST)
  questions: number;
  right: number;           // marks per right answer
  wrong: number;           // marks per wrong answer (negative)
  maxMarks: number;
  posts?: number;
  examPage: string;        // our prep page for this exam
  pattern: string;         // one line, from the official advertisement
  key?: Record<string, string>; // booklet series → answers, e.g. { A: 'BCAD…' }
  keyStatus?: 'provisional' | 'final';
  keyUrl?: string;
  cutoff?: { note: string; rows: [string, string][] }; // [category, marks]
}

export const ANSWER_KEYS: AnswerKeyExam[] = [
  {
    slug: 'lower-pcs-2026',
    exam: 'UKPSC लोअर PCS 2026 प्रारंभिक',
    commission: 'UKPSC',
    examDate: '2026-12-27',
    questions: 150, right: 1, wrong: -0.25, maxMarks: 150, posts: 54,
    examPage: '/exams/lower-pcs-2026/',
    pattern: '150 प्रश्न, 150 अंक, 2 घंटे: सामान्य अध्ययन 100 + सामान्य बुद्धि परीक्षण 50। हर ग़लत उत्तर पर ¼ अंक कटता है।',
  },
];

export const CAT_HI: Record<string, string> = { UR: 'सामान्य (अनारक्षित)', OBC: 'OBC', SC: 'SC', ST: 'ST', EWS: 'EWS' };
