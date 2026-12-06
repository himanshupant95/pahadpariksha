// Content for the Telegram bot (Cloudflare Worker reads it). Upcoming dates come from the exam calendar, so they stay current.
import type { APIRoute } from 'astro';
import { BOT_TRACKS, BOT_WELCOME } from '../data/bot-menu';
import { calendarEvents, KIND_HI } from '../lib/calendar';
import { SITE } from '../data/site';

const MONTHS = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
const hi = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };

export const GET: APIRoute = () => {
  const ev = calendarEvents().map((e) => ({ d: e.date, end: e.end || e.date, s: e.source, t: e.title, k: KIND_HI[e.kind], hi: hi(e.date), tent: !!e.tentative, u: e.href ? SITE.url + e.href : undefined }));
  const body = {
    site: SITE.url, channel: SITE.telegram, welcome: BOT_WELCOME,
    tracks: BOT_TRACKS.map((t) => ({ ...t, links: t.links.map((l) => ({ t: l.t, u: SITE.url + l.u })) })),
    events: ev, built: new Date().toISOString(),
  };
  return new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
