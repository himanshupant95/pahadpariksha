// Which days get a Web Story (/web-stories/<date>/). Keep STORY_DAYS / STORY_MIN_POINTS in step with scripts/web-stories.mjs,
// which draws the poster image for exactly these days.
import { byDay, points, type Point } from './digest';

export const STORY_DAYS = 45;
export const STORY_MIN_POINTS = 3;

export function storyDays(): [string, Point[]][] {
  const days = byDay(points());
  if (!days.length) return [];
  const latest = days[0][0];
  const cutoff = new Date(Date.parse(latest + 'T00:00:00Z') - (STORY_DAYS - 1) * 864e5).toISOString().slice(0, 10);
  return days.filter(([d, l]) => d >= cutoff && l.length >= STORY_MIN_POINTS);
}
