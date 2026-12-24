// Reads the "एक नज़र में" facts straight from the chapter pages at build time, so revision pages never drift from the chapters.
// Rows built from live variables (current office-holders) are left out; the hub shows those with a check date.
import fs from 'node:fs';
import path from 'node:path';
export interface Fact { k: string; v: string }
export function chapterFacts(section: 'polity' | 'geography', slug: string): Fact[] {
  const src = fs.readFileSync(path.join(process.cwd(), 'src/pages', section, `${slug}.astro`), 'utf8');
  const block = src.match(/const facts[^=]*= \[\n([\s\S]*?)\n\];/)?.[1] ?? '';
  const out = [...block.matchAll(/^\s*\{ k: '([^']*)', v: '((?:[^'\\]|\\.)*)' \},?\s*$/gm)].map((m) => ({ k: m[1], v: m[2].replace(/\\'/g, "'") }));
  if (!out.length) throw new Error(`no facts found in ${section}/${slug}`);
  return out;
}
