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
// Student bot (added 6 Dec 2026): anyone can talk to the bot. Content comes from https://pahadpariksha.in/bot.json
// (src/data/bot-menu.ts + the exam calendar), cached 1 hour, so the replies change with a normal site deploy.
//   private /start, /menu, any text → welcome + exam buttons (UKSSSC, UKPSC, करेंट अफेयर्स, तिथियाँ); a button → that exam's links
//     and its next dates. /start <key> deep links (t.me/<bot>?start=uksssc) open a track directly.
//   discussion group: a new member gets one welcome with buttons that open the bot (the previous welcome is deleted, so the
//     group stays tidy). Needs the bot to be an admin of the group.
//   channel join requests (only through an invite link that asks for approval; owner sends /joinlink to make one):
//     approved at once and the person gets the welcome privately. Plain joins of a public channel can't be greeted:
//     Telegram does not let a bot message anyone who has not started it.
//   The owner (CHAT_ID) keeps every review command; owner /start shows the student menu too.
// Free AI for the nightly current affairs (added 6 Dec 2026): POST /ai with header X-Key = sha256(BOT_TOKEN + ':ai'),
// body {model, messages, max_tokens, temperature, json} → {ok, content}. Uses the Workers AI binding AI (free 10,000 neurons/day).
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
  { at: (h, m) => h === 19 && m === 45, event: 'cron-live-quiz' }, // daily live quiz: job waits and starts exactly at 8 PM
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

// ---- Workers AI relay for scripts/digest-news.mjs ----
const AI_MODELS = ['@cf/openai/gpt-oss-120b', '@cf/openai/gpt-oss-20b', '@cf/qwen/qwen3.8-27b', '@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/google/gemma-4-26b-a4b-it', '@cf/mistralai/mistral-small-3.1-24b-instruct'];
async function handleAI(req, env) {
  const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json' } });
  if (req.method !== 'POST') return json({ ok: false, error: 'POST only' }, 405);
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${env.BOT_TOKEN}:ai`));
  const want = [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
  if (!env.BOT_TOKEN || req.headers.get('X-Key') !== want) return json({ ok: false, error: 'bad key' }, 403);
  if (!env.AI) return json({ ok: false, error: 'AI binding missing' }, 503);
  const b = await req.json().catch(() => ({}));
  const model = AI_MODELS.includes(b.model) ? b.model : AI_MODELS[0];
  const messages = (b.messages || []).filter((m) => m && typeof m.content === 'string').slice(0, 20);
  if (!messages.length) return json({ ok: false, error: 'no messages' }, 400);
  const input = { messages, max_tokens: Math.min(Number(b.max_tokens) || 4000, 8000), temperature: Number.isFinite(b.temperature) ? b.temperature : 0.1 };
  if (b.json) input.response_format = { type: 'json_object' };
  let r;
  try { r = await env.AI.run(model, input); }
  catch (e) {
    if (input.response_format) { try { delete input.response_format; r = await env.AI.run(model, input); } catch (e2) { return json({ ok: false, error: String(e2.message || e2) }, 502); } } // some models reject JSON mode
    else return json({ ok: false, error: String(e.message || e) }, 502);
  }
  let content = r?.response ?? r?.choices?.[0]?.message?.content ?? r?.output_text ?? (Array.isArray(r?.output) ? r.output.flatMap((o) => o.content || []).map((c) => c.text || '').join('') : '');
  if (content && typeof content === 'object') content = JSON.stringify(content);
  return json({ ok: true, model, content: String(content || ''), usage: r?.usage || null });
}

// ---- student bot ----
const SITE_URL = 'https://pahadpariksha.in';
const CHANNEL = '@pahadpariksha';
const ALL_UPDATES = ['message', 'poll_answer', 'callback_query', 'chat_join_request', 'chat_member'];
let botMe = null;
const BOT_PROFILE = {
  description: 'पहाड़ परीक्षा: UKSSSC और UKPSC की मुफ़्त तैयारी, हिंदी में 🏔️\n\nStart दबाइए और अपनी परीक्षा चुनिए: उसके अध्याय, मॉक टेस्ट, पिछले प्रश्न और आगे की तिथियाँ यहीं मिलेंगी।\n\nवेबसाइट: pahadpariksha.in · चैनल: @pahadpariksha',
  short: 'UKSSSC, UKPSC की मुफ़्त तैयारी: उत्तराखंड GK, करेंट अफेयर्स, PYQ, मॉक टेस्ट। pahadpariksha.in',
  commands: [{ command: 'start', description: 'परीक्षा चुनें और तैयारी शुरू करें' }, { command: 'menu', description: 'UKSSSC / UKPSC / करेंट अफेयर्स / तिथियाँ' }],
};
const escH = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
async function menuData() {
  try {
    const r = await fetch(`${SITE_URL}/bot.json`, { cf: { cacheTtl: 3600, cacheEverything: true } });
    if (r.ok) return await r.json();
  } catch {}
  return { site: SITE_URL, channel: 'https://t.me/pahadpariksha', welcome: 'पहाड़ परीक्षा में आपका स्वागत है 🏔️\nआप किसकी तैयारी कर रहे हैं?', tracks: [], events: [] };
}
const todayIST = () => new Date(Date.now() + 330 * 60e3).toISOString().slice(0, 10);
function menuKeyboard(M) {
  const b = M.tracks.map((t) => ({ text: t.button, callback_data: `t:${t.key}` }));
  const rows = []; for (let i = 0; i < b.length; i += 2) rows.push(b.slice(i, i + 2));
  rows.push([{ text: '🌐 वेबसाइट खोलें', url: M.site }, { text: '📢 चैनल जॉइन करें', url: M.channel }]);
  return { inline_keyboard: rows };
}
function trackView(M, key) {
  const t = M.tracks.find((x) => x.key === key);
  if (!t) return null;
  const today = todayIST();
  const next = (M.events || []).filter((e) => e.end >= today && (key === 'dates' || (t.source && e.s === t.source))).slice(0, key === 'dates' ? 6 : 4);
  const lines = [`<b>${escH(t.title)}</b>`, '', escH(t.intro)];
  if (next.length) lines.push('', '<b>आगे की तिथियाँ:</b>', ...next.map((e) => `• ${escH(e.hi)}: ${escH(e.t.replace(/^(UKSSSC|UKPSC):\s*/, ''))}${e.tent ? ' (संभावित)' : ''}`));
  lines.push('', '📢 रोज़ 10 असली PYQ, करेंट अफेयर्स और क्विज़ के लिए चैनल से जुड़े रहें।');
  const kb = t.links.map((l) => [{ text: l.t, url: l.u }]);
  kb.push([{ text: '📢 चैनल', url: M.channel }, { text: '⬅️ दूसरी परीक्षा', callback_data: 'menu' }]);
  return { text: lines.join('\n'), reply_markup: { inline_keyboard: kb } };
}
async function rememberChoice(env, user, key) {
  if (!env.CONTEST || !user) return;
  await env.CONTEST.put(`u:${user.id}`, '', { metadata: { p: key, t: Date.now() } }).catch(() => {});
}
async function sendWelcome(tg, M, chatId, name) {
  const hello = name ? `नमस्ते ${escH(name)}! ` : '';
  return tg('sendMessage', { chat_id: chatId, text: hello + escH(M.welcome), parse_mode: 'HTML', reply_markup: menuKeyboard(M), disable_web_page_preview: true });
}
async function sendTrack(tg, env, M, chatId, key, user) {
  const v = trackView(M, key);
  if (!v) return sendWelcome(tg, M, chatId);
  await rememberChoice(env, user, key);
  return tg('sendMessage', { chat_id: chatId, ...v, parse_mode: 'HTML', disable_web_page_preview: true });
}
// group welcome: one message per new member, previous welcome removed so the chat stays clean
async function groupWelcome(tg, env, M, chat, user) {
  if (!user || user.is_bot) return;
  if (env.CONTEST) {
    const seen = `w:${chat.id}:${user.id}`;
    if (await env.CONTEST.get(seen)) return;
    await env.CONTEST.put(seen, '1', { expirationTtl: 3 * 864e2 });
  }
  if (!botMe) botMe = await tg('getMe', {}).then((r) => r.result).catch(() => null);
  const deep = (k) => `https://t.me/${botMe?.username}?start=${k}`;
  const name = [user.first_name, user.last_name].filter(Boolean).join(' ').slice(0, 40) || 'साथी';
  const text = `🏔️ <a href="tg://user?id=${user.id}">${escH(name)}</a>, पहाड़ परीक्षा समूह में स्वागत है!\nयहाँ रविवार को क्विज़ प्रतियोगिता और रोज़ अभ्यास प्रश्नों पर चर्चा होती है।\n\nआप किसकी तैयारी कर रहे हैं? बटन दबाइए, आपकी परीक्षा के अध्याय, मॉक टेस्ट और तिथियाँ बॉट भेज देगा:`;
  const kb = botMe?.username
    ? { inline_keyboard: [M.tracks.slice(0, 2).map((t) => ({ text: t.button, url: deep(t.key) })), [{ text: '🌐 वेबसाइट', url: M.site }, { text: '📢 चैनल', url: M.channel }]] }
    : menuKeyboard(M);
  const sent = await tg('sendMessage', { chat_id: chat.id, text, parse_mode: 'HTML', reply_markup: kb, disable_web_page_preview: true });
  if (env.CONTEST && sent?.ok) {
    const prev = await env.CONTEST.get(`gw:${chat.id}`);
    if (prev) await tg('deleteMessage', { chat_id: chat.id, message_id: Number(prev) }).catch(() => {});
    await env.CONTEST.put(`gw:${chat.id}`, String(sent.result.message_id));
  }
}
async function studentUpdate(update, env, tg) {
  // channel join request (invite link with approval): approve and greet privately
  const jr = update.chat_join_request;
  if (jr) {
    await tg('approveChatJoinRequest', { chat_id: jr.chat.id, user_id: jr.from.id }).catch(() => {});
    const M = await menuData();
    await sendWelcome(tg, M, jr.user_chat_id || jr.from.id, jr.from.first_name).catch(() => {});
    return true;
  }
  // button presses
  const cq = update.callback_query;
  if (cq) {
    const M = await menuData();
    await tg('answerCallbackQuery', { callback_query_id: cq.id }).catch(() => {});
    const chatId = cq.message?.chat?.id; if (!chatId) return true;
    const data = String(cq.data || '');
    if (data === 'menu') await sendWelcome(tg, M, chatId);
    else if (data.startsWith('t:')) await sendTrack(tg, env, M, chatId, data.slice(2), cq.from);
    return true;
  }
  // someone joined the discussion group (chat_member update; also the classic service message)
  const cm = update.chat_member;
  if (cm && (cm.chat.type === 'supergroup' || cm.chat.type === 'group')) {
    const was = cm.old_chat_member?.status, now = cm.new_chat_member?.status;
    if (['left', 'kicked'].includes(was) && ['member', 'restricted'].includes(now)) await groupWelcome(tg, env, await menuData(), cm.chat, cm.new_chat_member.user);
    return true;
  }
  if (cm) return true;
  const m = update.message;
  if (m?.new_chat_members && m.chat.type !== 'private') {
    const M = await menuData();
    for (const u of m.new_chat_members) await groupWelcome(tg, env, M, m.chat, u);
    return true;
  }
  return false;
}

export default {
  async scheduled(controller, env0, ctx) {
    const env = Object.fromEntries(Object.entries(env0).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v]));
    // once an hour: make sure Telegram sends every update type the bot needs (button presses, joins)
    if (new Date(controller.scheduledTime).getUTCMinutes() === 3 && env.BOT_TOKEN && env.WEBHOOK_SECRET) {
      const api = (m, b) => fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${m}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then((r) => r.json()).catch(() => ({}));
      const info = await api('getWebhookInfo', {});
      const have = info.result?.allowed_updates || [];
      if (info.result?.url && !ALL_UPDATES.every((u) => have.includes(u))) {
        const r = await api('setWebhook', { url: info.result.url, secret_token: env.WEBHOOK_SECRET, allowed_updates: ALL_UPDATES });
        console.log('webhook allowed_updates fixed:', r.ok);
      }
      // the bot's profile: text people see before they press Start, and the "/" command list
      const want = BOT_PROFILE.description;
      if ((await api('getMyDescription', {})).result?.description !== want) {
        await api('setMyDescription', { description: want });
        await api('setMyShortDescription', { short_description: BOT_PROFILE.short });
        await api('setMyCommands', { commands: BOT_PROFILE.commands });
      }
    }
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
    const UPDATES = ALL_UPDATES;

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
    if (url.pathname === '/ai') return handleAI(req, env);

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
    if (await studentUpdate(update, env, tg).catch((e) => { console.log('student bot:', e.message); return true; })) return new Response('ok');
    const m = update.message;
    if (!m?.text) return new Response('ok');
    if (m.chat.type !== 'private') return new Response('ok'); // other group/channel messages: stay silent
    const text = m.text.trim();
    const start = text.match(/^\/start(?:@\w+)?(?:\s+(\w+))?/i);
    const isOwner = String(m.chat.id) === String(env.CHAT_ID);
    if (!isOwner || start || /^\/menu\b/i.test(text)) { // students (and the owner's /start): the exam menu
      const M = await menuData();
      if (start?.[1]) await sendTrack(tg, env, M, m.chat.id, start[1].toLowerCase(), m.from);
      else await sendWelcome(tg, M, m.chat.id, m.from?.first_name);
      if (isOwner && start && !start[1]) await tg('sendMessage', { chat_id: m.chat.id, text: 'ऊपर छात्रों वाला मेन्यू है। समीक्षा आदेशों के लिए /help। चैनल का जॉइन-रिक्वेस्ट लिंक बनाने के लिए /joinlink।' });
      return new Response('ok');
    }
    if (/^\/help\b/i.test(text)) { await tg('sendMessage', { chat_id: m.chat.id, text: HELP }); return new Response('ok'); }
    if (/^\/joinlink\b/i.test(text)) { // owner: invite link that asks to join → bot approves and greets privately
      const r = await tg('createChatInviteLink', { chat_id: CHANNEL, name: 'Website (welcome)', creates_join_request: true });
      await tg('sendMessage', { chat_id: m.chat.id, text: r.ok ? `चैनल का स्वागत-लिंक:\n${r.result.invite_link}\n\nइस लिंक से आने वालों को बॉट तुरंत जोड़ेगा और निजी स्वागत संदेश भेजेगा। इसे वेबसाइट पर लगाना हो तो Claude को यह लिंक दें।` : `❌ लिंक नहीं बना: ${r.description} (बॉट चैनल का एडमिन हो और उसे "Invite users" अधिकार हो)` });
      return new Response('ok');
    }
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
