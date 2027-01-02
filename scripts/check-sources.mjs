// Stops the build if a page or data file cites a competitor (Himanshu, 2 Jan 2027: official sources, PIB, ANI/PTI or national press only).
// news.json and digest.json are filled by the daily run, so they are not checked here: src/lib/digest.ts drops such links when a page is built.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
const BAD = /https?:\/\/[^\s"'<>)]*(gktoday|affairscloud|drishtiias|utkarsh\.com|samvegias|adda247|testbook|vajiram|nextias|visionias|insightsonindia|chronicleindia|ssbcrack|manoramayearbook|govtschemes\.in|devbhoomidarshan|uttarakhandhub|jagranjosh|unacademy|byjus|myexamdata|bharatnotes|ukpariksha|samanyagyan|edurev|collegedunia|careers360|pubadmin\.institute|ukexamalert|sarkari)[^\s"'<>)]*/gi;
const SKIP = new Set(['news.json', 'digest.json']);
const hits = [];
const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (/\.(astro|ts|json|md|mjs)$/.test(f) && !SKIP.has(f)) for (const m of readFileSync(p, 'utf8').matchAll(BAD)) hits.push(`${p}: ${m[0]}`); } };
walk('src');
if (hits.length) { console.error(`Competitor sources found (${hits.length}). Replace them with a government source, PIB, ANI/PTI or national press:\n` + hits.join('\n')); process.exit(1); }
console.log('check-sources: no competitor links');
