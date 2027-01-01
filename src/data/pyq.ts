// Previous-year question bank (Uttarakhand-related questions only), answers from the commissions' official keys,
// except papers marked official:false (our source-backed key, shown with a clear notice until the official key is out).
export interface PyqQ { n: number; t: string; q: string; o: string[]; a: number | null; e: string; link?: string; st?: string[][]; tail?: string; now?: string; gov?: { a: string; s: string; u: string; l?: string }; src?: { s: string; u: string }; m?: { h: string[]; a: string[]; b: string[] } }
export interface PyqPaper {
  slug: string; title: string; short: string; paper: string; examDate: string; code: string; series: string;
  keyType: string; keyDate: string; keyUrl: string; order?: number;
  by?: string; official?: boolean; // by defaults to 'UKPSC'; official:false = our source-backed key until the commission's key is out questions: PyqQ[];
}
const files = import.meta.glob('./pyq/*.json', { eager: true }) as Record<string, { default: PyqPaper }>;
export const PAPERS: PyqPaper[] = Object.values(files).map((m) => m.default).sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
export const TOTAL = PAPERS.reduce((s, p) => s + p.questions.length, 0);
export const LETTER = ['A', 'B', 'C', 'D'];
