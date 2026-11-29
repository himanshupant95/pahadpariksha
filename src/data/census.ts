// Census 2011 (final), district level — same figures as /gk/uttarakhand-tulnatmak-talikayen/.
// area km², population, sex ratio, literacy %, decadal growth % 2001–11. `plain` marks the four districts
// with large plain areas (Haridwar, Udham Singh Nagar, Dehradun, Nainital) used for the hill/plain comparison.
export interface CensusRow { d: string; s: string; area: number; pop: number; sr: number; lit: number; gr: number; plain?: boolean }
export const CENSUS: CensusRow[] = [
  { d: 'हरिद्वार', s: 'haridwar', area: 2360, pop: 1890422, sr: 880, lit: 73.43, gr: 30.63, plain: true },
  { d: 'देहरादून', s: 'dehradun', area: 3088, pop: 1696694, sr: 902, lit: 84.25, gr: 32.33, plain: true },
  { d: 'ऊधम सिंह नगर', s: 'udham-singh-nagar', area: 2542, pop: 1648902, sr: 920, lit: 73.10, gr: 33.45, plain: true },
  { d: 'नैनीताल', s: 'nainital', area: 4251, pop: 954605, sr: 934, lit: 83.88, gr: 25.13, plain: true },
  { d: 'पौड़ी गढ़वाल', s: 'pauri-garhwal', area: 5329, pop: 687271, sr: 1103, lit: 82.02, gr: -1.41 },
  { d: 'अल्मोड़ा', s: 'almora', area: 3144, pop: 622506, sr: 1139, lit: 80.47, gr: -1.28 },
  { d: 'टिहरी गढ़वाल', s: 'tehri-garhwal', area: 3642, pop: 618931, sr: 1077, lit: 76.36, gr: 2.35 },
  { d: 'पिथौरागढ़', s: 'pithoragarh', area: 7090, pop: 483439, sr: 1020, lit: 82.25, gr: 4.58 },
  { d: 'चमोली', s: 'chamoli', area: 8030, pop: 391605, sr: 1019, lit: 82.65, gr: 5.74 },
  { d: 'उत्तरकाशी', s: 'uttarkashi', area: 8016, pop: 330086, sr: 958, lit: 75.81, gr: 11.89 },
  { d: 'बागेश्वर', s: 'bageshwar', area: 2241, pop: 259898, sr: 1090, lit: 80.01, gr: 4.18 },
  { d: 'चंपावत', s: 'champawat', area: 1766, pop: 259648, sr: 980, lit: 79.83, gr: 15.63 },
  { d: 'रुद्रप्रयाग', s: 'rudraprayag', area: 1984, pop: 242285, sr: 1114, lit: 81.30, gr: 6.53 },
];
export const STATE_2011 = { pop: 10086292, area: 53483, sr: 963, lit: 78.82, gr: 18.81 };
