import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFileSync } from 'node:fs';
import { thinPaths, digestUpdated, months } from './src/lib/digest.ts';

const THIN = new Set(thinPaths().map((p) => `https://pahadpariksha.in${p}`));
// old URLs merged into stronger pages (21 Nov 2026). They are src/pages stubs using components/Moved.astro
// (meta refresh + canonical, no noindex) so ranking passes to the new URL. Kept out of the sitemap.
const MOVED = new Set(['/gk/uttarakhand-rivers/', '/gk/uttarakhand-districts/', '/quiz/uttarakhand-districts-rivers/'].map((p) => `https://pahadpariksha.in${p}`));

// lastmod = the page's own dateModified (JSON-LD), read from the built HTML; monthly pages use their latest point.
// Pages without a real date get none: a made-up or build-time date teaches Google to ignore lastmod.
const monthLast = new Map(months().map((m) => [`https://pahadpariksha.in/current-affairs/month/${m.key}/`, m.items.map((p) => p.date).sort().at(-1)]));
function lastmodOf(url) {
  if (monthLast.has(url)) return monthLast.get(url);
  try {
    const html = readFileSync(new URL(`./dist${new URL(url).pathname}index.html`, import.meta.url), 'utf8');
    return html.match(/"dateModified":"(\d{4}-\d{2}-\d{2})/)?.[1];
  } catch { return undefined; }
}

export default defineConfig({
  site: 'https://pahadpariksha.in',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/404') && !page.includes('/search/') && !page.includes('/embed/') && !THIN.has(page) && !MOVED.has(page),
      // the daily current-affairs page changes every night: tell crawlers when
      serialize: (item) => {
        if (item.url === 'https://pahadpariksha.in/current-affairs/' && digestUpdated) return { ...item, lastmod: digestUpdated, changefreq: 'daily' };
        const lastmod = lastmodOf(item.url);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],
});
