import { PLAIN } from '../../lib/district-data';
const q = (v: unknown) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
const keys = Object.keys(PLAIN[0]);
// BOM so Excel opens the Hindi columns correctly
export const GET = () => new Response('\uFEFF' + [keys.join(','), ...PLAIN.map((r) => keys.map((k) => q((r as any)[k])).join(','))].join('\r\n') + '\r\n', { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
