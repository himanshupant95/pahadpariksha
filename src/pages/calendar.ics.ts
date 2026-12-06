// Subscribable exam calendar. Phones that subscribe re-fetch it, so new dates added by the notices bot reach them on their own.
import type { APIRoute } from 'astro';
import { calendarEvents, toICS } from '../lib/calendar';
import { SITE } from '../data/site';

export const GET: APIRoute = () => {
  const cutoff = new Date(Date.now() - 60 * 864e5).toISOString().slice(0, 10); // keep two months of history
  const events = calendarEvents().filter((e) => (e.end || e.date) >= cutoff);
  return new Response(toICS(events, SITE.url), { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } });
};
