// SVG → PNG (2x) for public/diagrams/computer. Needs Noto Sans Devanagari installed locally,
// otherwise Hindi renders as boxes. Run after computer.py, then commit the PNGs.
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
const DIR = 'public/diagrams/computer';
for (const f of (await readdir(DIR)).filter((f) => f.endsWith('.svg'))) {
  const out = path.join(DIR, f.replace(/\.svg$/, '.png'));
  await sharp(path.join(DIR, f), { density: 144 }).png({ compressionLevel: 9, palette: true }).toFile(out);
  console.log('png', out);
}
