import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { thinPaths, digestUpdated } from './src/lib/digest.ts';

const THIN = new Set(thinPaths().map((p) => `https://pahadpariksha.in${p}`));
// old URLs merged into stronger pages (21 Nov 2026). They are src/pages stubs using components/Moved.astro
// (meta refresh + canonical, no noindex) so ranking passes to the new URL. Kept out of the sitemap.
const MOVED = new Set(['/gk/uttarakhand-rivers/', '/gk/uttarakhand-districts/', '/quiz/uttarakhand-districts-rivers/'].map((p) => `https://pahadpariksha.in${p}`));

export default defineConfig({
  site: 'https://pahadpariksha.in',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/404') && !page.includes('/search/') && !page.includes('/embed/') && !THIN.has(page) && !MOVED.has(page),
      // the daily current-affairs page changes every night: tell crawlers when
      serialize: (item) => (item.url === 'https://pahadpariksha.in/current-affairs/' && digestUpdated ? { ...item, lastmod: digestUpdated, changefreq: 'daily' } : item),
    }),
  ],
});
