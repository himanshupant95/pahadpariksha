// Cloudflare Worker — instant Telegram webhook for the Pahad Pariksha review bot.
// Receives the owner's Telegram messages, answers /help at once, acknowledges commands within a second
// and starts the GitHub workflow (.github/workflows/telegram.yml), which applies the change, rebuilds the
// site and replies "✅ साइट अपडेट हो गई".
//
// Worker secrets/variables (Settings → Variables and Secrets):
//   BOT_TOKEN       Telegram bot token (from @BotFather)                         — secret
//   CHAT_ID         your Telegram chat id (the only chat obeyed)                  — variable
//   GH_TOKEN        GitHub fine-grained token: repo pahadpariksha, Contents: Read and write — secret
//   WEBHOOK_SECRET  any long random text (protects the webhook and /setup)        — secret
//   GH_REPO         himanshupant95/pahadpariksha                                 — variable
//   CONTEST         KV namespace binding (Settings → Bindings → KV namespace)    — stores quiz-contest answers
// One-time: open https://<your-worker>.workers.dev/setup?key=<WEBHOOK_SECRET> to connect Telegram.
//
// Quiz contest (scripts/contest.mjs): the bot posts non-anonymous quiz polls in the discussion group;
// Telegram sends each answer here as a poll_answer update and it is kept in KV (60 days).
// GET /contest?key=<sha256(BOT_TOKEN + ':contest')>&polls=<id,id,…> returns the answers; &ensure=1 first
// makes sure the webhook also receives poll_answer updates (no manual /setup needed after this change).
//
// On-time scheduler (added 6 Dec 2026): GitHub runs scheduled workflows hours late (notices tracker ran hours late; the 6 Dec contest started at 7:22 PM instead of 10:07 AM). Cloudflare Cron Triggers fire
// on the minute, so this Worker now starts those workflows itself with repository_dispatch (same GH_TOKEN, no new
// secret). The GitHub cron lines stay as safety nets; every job is already a no-op when repeated.
// One-time: Worker → Settings → Triggers → Cron Triggers → add  * * * * *  (every minute).
// GET /cron?key=<WEBHOOK_SECRET> lists today's IST schedule and what fires now (nothing is started).
//
// Score collector for the answer-key / cutoff pages (/answer-key/<exam>/, added 6 Dec 2026). Needs a D1 database bound as SCORES
// (Settings → Bindings → D1); the table is created on first use. Without the binding the pages simply hide the live section.
//   POST /scores  body {exam, score, cat}  → one anonymous entry per exam per device (a hash, no IP is stored); resubmitting replaces it
//   GET  /scores?exam=<id>                 → {n, hist, cats, mean, median, p90} (cached 60 s at the edge)

const HELP = 'सुधार के आदेश (एक पंक्ति में एक; एक संदेश में कई भी चलेंगे):\n' +
  '/remove P2 — पूरा बिंदु हटाएँ\n/remove P2.3 — तथ्य हटाएँ\n/remove P2.Q — प्रश्न हटाएँ\n/edit P2 नया शीर्षक\n/edit P2.3 नया पाठ\n' +
  '/edit P2.S … — "क्या हुआ"\n/edit P2.Q … — प्रश्न\n/edit P2.A … — उत्तर\n/add P2 बजट: 450 करोड़ रुपये — नया तथ्य (कोई भी शीर्षक)\n/add P2 स्थायी पिरान कलियर: हरिद्वार ज़िला — 📚 स्थायी ज्ञान\n/ok — सब ठीक है\n' +
  'साइट लगभग 1–2 मिनट में अपडेट होती है; पूरा होने पर बॉट बताएगा।';

// IST clock times (HH:MM) → repository_dispatch event_type (+ optional client_payload).
// Each workflow file lists its event_type under on.repository_dispatch.types.
const SCHEDULE = [
  { at: (h, m) => (h === 12 || h === 22) && m === 0, event: 'cron-notices' },            // exam notices: 12 PM and 10 PM only (commission sites rarely change)
  { at: (h, m) => h === 12 && m === 11, event: 'cron-news', payload: { mode: 'collect' } }, // headlines only
  { at: (h, m) => h === 0 && m === 5, event: 'cron-news', payload: { mode: 'edition' } },   // AI daily edition + deploy
  { at: (h, m) => (h === 8 && m === 7) || (h === 12 && m === 37) || (h === 18 && m === 13), event: 'cron-channel' }, // morning, PYQ, evening quiz
  { at: (h, m, d) => d === 0 && ((h === 10 && m === 7) || (h === 21 && m === 7)), event: 'cron-contest' }, // Sunday start / results
];
const istNow = (t = Date.now()) => { const d = new Date(t + 330 * 60e3); return { h: d.getUTCHours(), m: d.getUTCMinutes(), d: d.getUTCDay(), date: d.toISOString().slice(0, 10) }; };
const due = (t) => { const { h, m, d } = istNow(t); return SCHEDULE.filter((s) => s.at(h, m, d)); };

async function dispatch(env, event, payload = {}) {
  const r = await fetch(`https://api.github.com/repos/${env.GH_REPO}/dispatches`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.GH_TOKEN}`, Accept: 'application/vnd.github+json', 'User-Agent': 'pahadpariksha-cron-worker', 'Content-Type': 'application/json' },
    body: JSON.stringify({ event_type: event, client_payload: { ...payload, source: 'cloudflare-cron' } }),
  });
  return r.status;
}


// ---- answer-key score collector (D1 binding SCORES) ----
const SCORE_ORIGINS = ['https://pahadpariksha.in', 'https://www.pahadpariksha.in'];
const CATS = ['UR', 'OBC', 'SC', 'ST', 'EWS'];
const cors = (req) => {
  const o = req.headers.get('Origin') || '';
  return { 'Access-Control-Allow-Origin': SCORE_ORIGINS.includes(o) ? o : SCORE_ORIGINS[0], 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', Vary: 'Origin' };
};
const sjson = (req, o, status = 200, extra = {}) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', ...cors(req), ...extra } });
let scoreTable = false;
async function scoresDb(env) {
  if (!env.SCORES) return null;
  if (!scoreTable) {
    await env.SCORES.prepare('CREATE TABLE IF NOT EXISTS scores (exam TEXT NOT NULL, voter TEXT NOT NULL, score REAL NOT NULL, cat TEXT NOT NULL, ts INTEGER NOT NULL, PRIMARY KEY (exam, voter))').run();
    scoreTable = true;
  }
  return env.SCORES;
}
async function handleScores(req, env, url, ctx) {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
  const db = await scoresDb(env).catch(() => null);
  if (!db) return sjson(req, { ok: false, error: 'not configured' }, 503);
  if (req.method === 'POST') {
    const b = await req.json().catch(() => ({}));
    const exam = String(b.exam || ''), score = Number(b.score), cat = CATS.includes(b.cat) ? b.cat : 'UR';
    if (!/^[a-z0-9-]{3,60}$/.test(exam) || !Number.isFinite(score) || score < -200 || score > 1000) return sjson(req, { ok: false, error: 'bad input' }, 400);
    const ip = req.headers.get('CF-Connecting-IP') || '', ua = req.headers.get('User-Agent') || '';
    const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${exam}|${ip}|${ua}|${env.WEBHOOK_SECRET || 'pp'}`));
    const voter = [...new Uint8Array(h)].slice(0, 12).map((x) => x.toString(16).padStart(2, '0')).join('');
    await db.prepare('INSERT INTO scores (exam, voter, score, cat, ts) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT(exam, voter) DO UPDATE SET score = excluded.score, cat = excluded.cat, ts = excluded.ts')
      .bind(exam, voter, Math.round(score * 100) / 100, cat, Date.now()).run();
    return sjson(req, { ok: true });
  }
  const exam = url.searchParams.get('exam') || '';
  if (!/^[a-z0-9-]{3,60}$/.test(exam)) return sjson(req, { ok: false, error: 'bad exam' }, 400);
  const cache = caches.default, ck = new Request(`https://cache.local/scores?exam=${exam}`);
  const hit = await cache.match(ck);
  if (hit) { const r = new Response(hit.body, hit); Object.entries(cors(req)).forEach(([k, v]) => r.headers.set(k, v)); return r; }
  const rows = (await db.prepare('SELECT score, cat FROM scores WHERE exam = ?1 ORDER BY score').bind(exam).all()).results || [];
  const all = rows.map((r) => r.score);
  const q = (arr, p) => (arr.length ? arr[Math.min(arr.length - 1, Math.floor(p * arr.length))] : null);
  const hist = {}; for (const s of all) { const k = Math.floor(s / 5) * 5; hist[k] = (hist[k] || 0) + 1; }
  const cats = {};
  for (const c of CATS) { const a = rows.filter((r) => r.cat === c).map((r) => r.score); if (a.length) cats[c] = { n: a.length, median: q(a, 0.5), p90: q(a, 0.9) }; }
  const body = { ok: true, n: all.length, hist, cats, mean: all.length ? Math.round((all.reduce((x, y) => x + y, 0) / all.length) * 100) / 100 : null, median: q(all, 0.5), p75: q(all, 0.75), p90: q(all, 0.9), scores: all.length <= 5000 ? all : undefined, at: Date.now() };
  const res = sjson(req, body, 200, { 'Cache-Control': 'public, max-age=60' });
  ctx?.waitUntil?.(cache.put(ck, res.clone()));
  return res;
}

export default {
  async scheduled(controller, env0, ctx) {
    const env = Object.fromEntries(Object.entries(env0).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v]));
    const jobs = due(controller.scheduledTime);
    if (!jobs.length) return;
    const failed = [];
    for (const j of jobs) {
      let status = await dispatch(env, j.event, j.payload).catch(() => 0);
      if (status !== 204) status = await dispatch(env, j.event, j.payload).catch(() => 0); // one retry
      console.log(`${j.event} ${JSON.stringify(j.payload || {})} -> ${status}`);
      if (status !== 204) failed.push(`${j.event} (HTTP ${status})`);
    }
    // tell the owner, at most once a day, if GitHub refuses (expired GH_TOKEN etc.)
    if (failed.length && env.BOT_TOKEN && env.CHAT_ID) {
      const key = `cronerr:${istNow(controller.scheduledTime).date}`;
      if (!env.CONTEST || !(await env.CONTEST.get(key))) {
        if (env.CONTEST) await env.CONTEST.put(key, '1', { expirationTtl: 2 * 864e2 });
        await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: env.CHAT_ID, text: `⚠️ Cloudflare शेड्यूलर GitHub वर्कफ़्लो शुरू नहीं कर पाया: ${failed.join(', ')}। GH_TOKEN की समय-सीमा जाँचें। (GitHub के अपने cron बैकअप के रूप में चलते रहेंगे।)` }),
        }).catch(() => {});
      }
    }
  },

  async fetch(req, env0, ctx) {
    // values pasted into the dashboard often carry a stray space/newline — trim them all
    const env = Object.fromEntries(Object.entries(env0).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v]));
    const url = new URL(req.url);
    const tg = (method, body) => fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    }).then((r) => r.json());
    const UPDATES = ['message', 'poll_answer'];

    // quiz contest: read stored answers (called by GitHub Actions)
    if (url.pathname === '/contest') {
      const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json' } });
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${env.BOT_TOKEN}:contest`));
      const want = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
      if (url.searchParams.get('key') !== want) return json({ ok: false, error: 'bad key' }, 403);
      if (!env.CONTEST) return json({ ok: false, error: 'KV binding CONTEST missing' }, 500);
      if (url.searchParams.get('ensure')) {
        const info = await tg('getWebhookInfo', {});
        const have = info.result?.allowed_updates || [];
        if (info.result?.url && !UPDATES.every((u) => have.includes(u))) {
          const r = await tg('setWebhook', { url: info.result.url, secret_token: env.WEBHOOK_SECRET, allowed_updates: UPDATES });
          if (!r.ok) return json({ ok: false, error: `setWebhook: ${r.description}` }, 500);
        }
        if (!info.result?.url) return json({ ok: false, error: 'webhook not set — open /setup first' }, 500);
      }
      const answers = {};
      for (const poll of (url.searchParams.get('polls') || '').split(',').filter(Boolean)) {
        answers[poll] = [];
        let cursor;
        do {
          const page = await env.CONTEST.list({ prefix: `a:${poll}:`, cursor });
          for (const k of page.keys) answers[poll].push({ uid: k.name.split(':')[2], ...(k.metadata || {}) });
          cursor = page.list_complete ? undefined : page.cursor;
        } while (cursor);
      }
      return json({ ok: true, answers });
    }

    if (url.pathname === '/scores') return handleScores(req, env, url, ctx);

    // scheduler check: shows what the cron would start, without starting anything
    if (url.pathname === '/cron') {
      if (!env.WEBHOOK_SECRET || url.searchParams.get('key') !== env.WEBHOOK_SECRET) return new Response('forbidden', { status: 403 });
      const now = istNow(); const day = [];
      for (let i = 0; i < 1440; i++) {
        const t = Date.parse(`${now.date}T00:00:00+05:30`) + i * 60e3;
        for (const j of due(t)) day.push(`${String(Math.floor(i / 60)).padStart(2, '0')}:${String(i % 60).padStart(2, '0')} ${j.event}${j.payload ? ' ' + JSON.stringify(j.payload) : ''}`);
      }
      const lines = [`IST now: ${now.date} ${String(now.h).padStart(2, '0')}:${String(now.m).padStart(2, '0')}`, `GH_TOKEN set: ${!!env.GH_TOKEN} · GH_REPO: ${env.GH_REPO || '(missing)'}`, '', 'Today (IST):', ...day];
      return new Response(lines.join('\n'), { headers: { 'content-type': 'text/plain; charset=utf-8' } });
    }

    // one-time setup: point Telegram at this Worker
    if (url.pathname === '/setup') {
      const key = (url.searchParams.get('key') || '').trim();
      const plain = { 'content-type': 'text/plain; charset=utf-8' };
      if (!env.WEBHOOK_SECRET) return new Response('❌ WEBHOOK_SECRET सेट नहीं है (Settings → Variables and Secrets)।', { status: 403, headers: plain });
      if (!/^[A-Za-z0-9_-]+$/.test(env.WEBHOOK_SECRET)) return new Response('❌ WEBHOOK_SECRET में केवल अंग्रेज़ी अक्षर, अंक, _ और - हो सकते हैं।', { status: 403, headers: plain });
      if (key !== env.WEBHOOK_SECRET) return new Response(`❌ key मेल नहीं खाती — लिंक में ${key.length} अक्षर हैं, सेव किए गए WEBHOOK_SECRET में ${env.WEBHOOK_SECRET.length}।`, { status: 403, headers: plain });
      const missing = ['BOT_TOKEN', 'CHAT_ID', 'GH_TOKEN', 'GH_REPO'].filter((k) => !env[k]);
      if (missing.length) return new Response(`❌ ये सेटिंग्स नहीं मिलीं: ${missing.join(', ')}`, { status: 500, headers: plain });
      const r = await tg('setWebhook', { url: `${url.origin}/hook`, secret_token: env.WEBHOOK_SECRET, allowed_updates: UPDATES, drop_pending_updates: true });
      return new Response(r.ok ? '✅ Telegram webhook जुड़ गया। अब बॉट को /help भेजें।' : `❌ Telegram: ${r.description} (BOT_TOKEN जाँचें)`, { headers: plain });
    }

    if (url.pathname !== '/hook' || req.method !== 'POST') return new Response('ok');
    if (req.headers.get('X-Telegram-Bot-Api-Secret-Token') !== env.WEBHOOK_SECRET) return new Response('forbidden', { status: 403 });

    const update = await req.json().catch(() => ({}));
    const pa = update.poll_answer;
    if (pa?.user && env.CONTEST) {
      const key = `a:${pa.poll_id}:${pa.user.id}`;
      if (!pa.option_ids?.length) await env.CONTEST.delete(key);
      else {
        const n = [pa.user.first_name, pa.user.last_name].filter(Boolean).join(' ').slice(0, 60);
        await env.CONTEST.put(key, '', { expirationTtl: 60 * 864e2, metadata: { o: pa.option_ids, t: Date.now(), n, u: pa.user.username || '' } });
      }
      return new Response('ok');
    }
    const m = update.message;
    if (!m?.text) return new Response('ok');
    if (m.chat.type !== 'private') return new Response('ok'); // group/channel messages: stay silent
    if (String(m.chat.id) !== String(env.CHAT_ID)) {
      await tg('sendMessage', { chat_id: m.chat.id, text: `यह निजी बॉट है। (आपकी Chat ID: ${m.chat.id})` });
      return new Response('ok');
    }
    const text = m.text.trim();
    if (/^\/(start|help)\b/i.test(text)) { await tg('sendMessage', { chat_id: m.chat.id, text: HELP }); return new Response('ok'); }
    if (!text.startsWith('/')) { await tg('sendMessage', { chat_id: m.chat.id, text: 'आदेश / से शुरू करें — /help देखें।' }); return new Response('ok'); }

    const gh = await fetch(`https://api.github.com/repos/${env.GH_REPO}/dispatches`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.GH_TOKEN}`, Accept: 'application/vnd.github+json', 'User-Agent': 'pahadpariksha-telegram-worker', 'Content-Type': 'application/json' },
      body: JSON.stringify({ event_type: 'telegram', client_payload: { text, message_id: m.message_id } }),
    });
    await tg('sendMessage', {
      chat_id: m.chat.id, reply_to_message_id: m.message_id,
      text: gh.status === 204 ? '⏳ मिला — लागू हो रहा है (1–2 मिनट)…' : `❌ GitHub ने मना किया (HTTP ${gh.status}) — GH_TOKEN जाँचें।`,
    });
    return new Response('ok'); // always 200 so Telegram doesn't resend
  },
};
