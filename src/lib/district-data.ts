// One joined table for the 13 districts: used by the interactive map, the embed and the open-data files.
import { CENSUS } from '../data/census';
import { DISTRICTS } from '../data/districts';
import map from '../data/uk-map.json';

// year the district came into being + the fact behind it (same dates as /gk/districts/)
const FORMED: Record<string, [number, string, string]> = {
  dehradun: [1871, '1871 (पृथक ज़िला)', 'separate district'], haridwar: [1988, '28 दिसंबर 1988', '28 December 1988'],
  'tehri-garhwal': [1949, '1 अगस्त 1949', '1 August 1949, merger of Tehri State'], uttarkashi: [1960, '24 फ़रवरी 1960', '24 February 1960'],
  chamoli: [1960, '24 फ़रवरी 1960', '24 February 1960'], rudraprayag: [1997, '16 सितंबर 1997', '16 September 1997'],
  'pauri-garhwal': [1839, '1839-40 (गढ़वाल ज़िला)', '1839-40, as Garhwal district'], nainital: [1891, '1891', '1891'],
  almora: [1815, '1815 (कुमाऊँ ज़िला)', '1815, as Kumaon district'], pithoragarh: [1960, '24 फ़रवरी 1960', '24 February 1960'],
  bageshwar: [1997, '15 सितंबर 1997', '15 September 1997'], champawat: [1997, '15 सितंबर 1997', '15 September 1997'],
  'udham-singh-nagar': [1995, 'सितंबर 1995', 'September 1995'],
};
const HQ_LL: Record<string, [number, number]> = {
  uttarkashi: [30.727, 78.443], chamoli: [30.41, 79.32], rudraprayag: [30.287, 78.981], 'tehri-garhwal': [30.378, 78.48], dehradun: [30.316, 78.032],
  'pauri-garhwal': [30.15, 78.78], haridwar: [29.946, 78.164], pithoragarh: [29.583, 80.218], bageshwar: [29.838, 79.771], almora: [29.597, 79.659],
  champawat: [29.336, 80.091], nainital: [29.38, 79.463], 'udham-singh-nagar': [28.98, 79.4],
};
export const ROWS = map.d.map((m) => {
  const c = CENSUS.find((x) => x.s === m.s)!, d = DISTRICTS.find((x) => x.slug === m.s)!;
  return {
    slug: m.s, hi: d.name, en: d.nameEn, division: d.division, divisionEn: m.dv === 'G' ? 'Garhwal' : 'Kumaon', hq: m.hq, hqEn: m.hqEn, hqLat: HQ_LL[m.s][0], hqLon: HQ_LL[m.s][1],
    area: c.area, pop: c.pop, density: Math.round(c.pop / c.area), sr: c.sr, lit: c.lit, gr: c.gr, formedYear: FORMED[m.s][0], formed: FORMED[m.s][1], formedEn: FORMED[m.s][2],
    path: m.p, x: m.x, y: m.y,
  };
});
export const VIEW = { w: map.w, h: map.h };
export const PLAIN = ROWS.map((r) => ({
  id: r.slug, district_en: r.en, district_hi: r.hi, division_en: r.divisionEn, division_hi: r.division, headquarters_en: r.hqEn, headquarters_hi: r.hq,
  hq_latitude: r.hqLat, hq_longitude: r.hqLon, area_km2: r.area, population_2011: r.pop, density_per_km2_2011: r.density, sex_ratio_2011: r.sr, literacy_rate_2011: r.lit,
  decadal_growth_percent_2001_2011: r.gr, formed_year: r.formedYear, formed_note: r.formedEn, page: `https://pahadpariksha.in/gk/districts/${r.slug}/`,
}));
export const LICENSE = 'https://creativecommons.org/licenses/by/4.0/';
