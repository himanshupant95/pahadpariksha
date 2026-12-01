// Monthly Uttarakhand CA practice sets: src/data/ca-practice/<YYYY-MM>.json (+ magazine PDF public/pdf/uttarakhand-ca-<YYYY-MM>.pdf)
export interface CaSet { month: string; label: string; range: string; questions: any[] }
const files = import.meta.glob('../data/ca-practice/*.json', { eager: true }) as Record<string, { default: CaSet }>;
export const caSets: CaSet[] = Object.values(files).map((f) => f.default).sort((a, b) => b.month.localeCompare(a.month));
export const caSet = (m: string) => caSets.find((s) => s.month === m);
export const caPdf = (m: string) => `/pdf/uttarakhand-ca-${m}.pdf`;
