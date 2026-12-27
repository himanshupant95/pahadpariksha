// Site-wide counts, computed once from the data so every page shows the same number.
import { CHAPTERS } from './history';
import { GCHAPTERS } from './geography';
import { PCHAPTERS } from './polity';
import { HCHAPTERS } from './hindi';
import { CCHAPTERS } from './computer';
import { STATS } from './pyq-series';

const live = (a: { live?: boolean }[]) => a.filter((c) => c.live).length;
const quizFiles = import.meta.glob('./quizzes/*.json', { eager: true }) as Record<string, { default: unknown[] }>;

export const COUNTS = {
  history: live(CHAPTERS), geography: live(GCHAPTERS), polity: live(PCHAPTERS), hindi: live(HCHAPTERS), computer: live(CCHAPTERS),
  get gkChapters() { return this.history + this.geography + this.polity; }, // इतिहास + भूगोल + राजव्यवस्था
  get chapters() { return this.gkChapters + this.hindi + this.computer; }, // the one site-wide chapter count (district pages are counted apart)
  quizzes: Object.keys(quizFiles).length,
  quizQs: Object.values(quizFiles).reduce((n, m) => n + m.default.length, 0),
  pyq: STATS.total, pyqPapers: STATS.papers,
};
