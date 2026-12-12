// Daily live quiz in the channel's discussion group: 20 questions at 8 PM IST, each open for a short timer,
// then the winners are announced in the group and the channel. No AI: questions come from the site's own
// practice quizzes (src/data/quizzes/*.json), answers are recorded by the Cloudflare Worker (same KV as contest.mjs).
//   node scripts/live-quiz.mjs live      — waits until 8 PM IST (if started earlier that evening), runs the quiz, posts results
//   node scripts/live-quiz.mjs announce  — one-time post in the channel explaining the daily quiz (pinned)
//   node scripts/live-quiz.mjs selftest  — TEST=1: 3 questions to the owner chat, then the result there
// Env: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID (test only). DRY=1 prints instead of sending. NOW=1 skips the 8 PM wait.
// Settings: src/data/contests/config.json → "live": { "time": "20:00", "count": 20, "open": 10, "gap": 2, "paused": true }
// PAUSED 12 Dec 2026 (owner): restart when the channel has a few hundred members — set paused false, restore the triggers in
// live-quiz.yml, run mode=announce once.
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const CFG = JSON.parse(await readFile('src/data/contests/config.json', 'utf8'));
const L = { time: '20:00', count: 20, open: 10, gap: 2, ...(CFG.live || {}) };
const STATE = 'src/data/live-quiz-state.json';
const RESULTS = 'src/data/live-quiz-results.json';
const SITE = 'https://pahadpariksha.in';
const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const DRY = !!process.env.DRY;
const TEST = !!process.env.TEST;
const GROUP = TEST ? process.env.TELEGRAM_CHAT_ID : CFG.group;
const CHANNEL = TEST ? process.env.TELEGRAM_CHAT_ID : CFG.channel;
const KEY = createHash('sha256').update(`${TOKEN}:contest`).digest('hex');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const h6 = (t) => createHash('sha1').update(t).digest('hex').slice(0, 8);
let changed = false;

if (!TOKEN && !DRY && process.argv[2] !== 'pool') { console.log('live-quiz: TELEGRAM_BOT_TOKEN not set'); process.exit(0); }

async function tg(method, payload) {
  if (DRY) { console.log(`--- ${method} ${JSON.stringify(payload).slice(0, 260)}`); return { message_id: 1, poll: { id: `dry${Math.random()}` } }; }
  for (let i = 0; i < 4; i++) {
    const r = await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: AbortSignal.timeout(30000),
    });
    const j = await r.json().catch(() => ({}));
    if (j.ok) return j.result;
    if (j.parameters?.retry_after) { await sleep((j.parameters.retry_after + 1) * 1000); continue; }
    throw new Error(`${method}: ${j.description || r.status}`);
  }
  throw new Error(`${method}: rate limited`);
}
async function worker(params) {
  if (DRY) return { ok: true, answers: {} };
  const r = await fetch(`${CFG.worker.replace(/\/$/, '')}/contest?key=${KEY}&${params}`, { signal: AbortSignal.timeout(30000) });
  const j = await r.json().catch(() => ({ ok: false, error: `HTTP ${r.status}` }));
  if (!j.ok) throw new Error(`worker: ${j.error}`);
  return j;
}
const ist = (t = Date.now()) => { const d = new Date(t + 330 * 60e3); return { date: d.toISOString().slice(0, 10), min: d.getUTCHours() * 60 + d.getUTCMinutes(), sec: d.getUTCSeconds() }; };
const load = async (f, dflt) => JSON.parse(await readFile(f, 'utf8').catch(() => JSON.stringify(dflt)));
const save = async (f, o) => { if (!DRY && !TEST) { await writeFile(f, JSON.stringify(o, null, 1) + '\n'); changed = true; } };

// Question pool: the site's practice quizzes, only ones short enough to read within the timer.
async function pool() {
  const out = [];
  for (const f of (await readdir('src/data/quizzes')).filter((x) => x.endsWith('.json')).sort()) {
    const d = JSON.parse(await readFile(`src/data/quizzes/${f}`, 'utf8'));
    for (const q of Array.isArray(d) ? d : d.questions || []) {
      if (!q?.q || q.options?.length !== 4 || typeof q.answer !== 'number') continue;
      if (q.q.length > 160 || q.options.some((o) => !o || o.length > 90)) continue;
      out.push({ ...q, id: h6(q.q), src: f.replace('.json', '') });
    }
  }
  return out;
}
function shuffled(options, answer, seed) {
  let s = seed >>> 0 || 1; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const idx = options.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  return { options: idx.map((i) => options[i]), correct: idx.indexOf(answer) };
}
const seedOf = (t) => parseInt(createHash('sha1').update(t).digest('hex').slice(0, 8), 16);

async function pick(st, n, day) {
  const all = await pool();
  let used = new Set(st.used || []);
  let fresh = all.filter((q) => !used.has(q.id));
  if (fresh.length < n) { used = new Set(); fresh = all; } // whole bank played: start again
  // spread across subjects: order by a daily seed, then take at most 2 from one quiz file
  fresh.sort((a, b) => seedOf(day + a.id) - seedOf(day + b.id));
  const per = {}; const out = [];
  for (const q of fresh) { if ((per[q.src] = (per[q.src] || 0) + 1) <= 2) out.push(q); if (out.length === n) break; }
  for (const q of fresh) { if (out.length === n) break; if (!out.includes(q)) out.push(q); }
  return { qs: out, used };
}

const RULES = (n) => `• ${n} प्रश्न, हर प्रश्न के लिए <b>${L.open} सेकंड</b>\n• एक प्रश्न का एक ही प्रयास, उत्तर बदला नहीं जा सकता\n` +
  `• विजेता: सबसे अधिक सही उत्तर; बराबरी पर जिसने कम समय में उत्तर दिए\n• परिणाम: क्विज़ ख़त्म होते ही, चैनल और समूह में`;

async function announce() {
  const link = CFG.groupLink ? `\n\n👉 क्विज़ समूह से जुड़ें: ${CFG.groupLink}` : '';
  const t = `📢 <b>रोज़ रात 8 बजे: लाइव क्विज़ प्रतियोगिता</b>\n\nअब हर दिन रात 8 बजे हमारे चर्चा समूह में उत्तराखंड GK की लाइव क्विज़ होगी।\n\n${RULES(L.count)}\n\n` +
    `प्रश्न UKSSSC, UKPSC और लोअर PCS के पाठ्यक्रम से हैं, हर प्रश्न के साथ सही उत्तर और व्याख्या।\nध्यान दें: क्विज़ में आपका नाम और उत्तर दूसरों को दिख सकते हैं।${link}\n\nरोज़ मिलते हैं, रात 8 बजे! 🏔️`;
  const m = await tg('sendMessage', { chat_id: CHANNEL, text: t, parse_mode: 'HTML', link_preview_options: { is_disabled: true } });
  if (!TEST) await tg('pinChatMessage', { chat_id: CHANNEL, message_id: m.message_id, disable_notification: false }).catch((e) => console.log('pin failed:', e.message));
  console.log('live-quiz: announced');
}

// `unannounce`: removes the pinned "रोज़ रात 8 बजे" channel post (used when the quiz is paused)
async function unannounce() {
  const chat = await tg('getChat', { chat_id: CHANNEL });
  const pin = chat.pinned_message;
  if (!pin || !/लाइव क्विज़/.test(pin.text || '')) return console.log('unannounce: pinned post is not the quiz announcement, nothing removed');
  await tg('unpinChatMessage', { chat_id: CHANNEL, message_id: pin.message_id }).catch((e) => console.log('unpin failed:', e.message));
  await tg('deleteMessage', { chat_id: CHANNEL, message_id: pin.message_id })
    .then(() => console.log('unannounce: deleted message', pin.message_id))
    .catch((e) => console.log('delete failed (unpinned only):', e.message));
}

async function live() {
  if (L.paused && !TEST) return console.log('live-quiz: paused (config.json live.paused)');
  const st = await load(STATE, { used: [] });
  const [hh, mm] = L.time.split(':').map(Number); const at = hh * 60 + mm;
  const now = ist();
  if (!TEST && st.last === now.date) return console.log('live-quiz: already played today');
  if (!TEST && !process.env.NOW) {
    if (now.min < at - 150 || now.min > at + 30) return console.log(`live-quiz: outside the window (IST ${Math.floor(now.min / 60)}:${now.min % 60})`);
    // 5 minutes before: reminder in the channel; then wait for the exact start time
    const wait = (at * 60 - (now.min * 60 + now.sec)) * 1000;
    if (wait > 5 * 60e3) { console.log(`waiting ${Math.round(wait / 60e3)} min`); await sleep(wait - 5 * 60e3); }
    if (wait > 60e3) {
      const link = CFG.groupLink ? `\n👉 ${CFG.groupLink}` : '';
      await tg('sendMessage', { chat_id: CHANNEL, text: `⏰ <b>5 मिनट में लाइव क्विज़!</b> ${L.count} प्रश्न, हर प्रश्न ${L.open} सेकंड। समूह में आ जाइए।${link}`, parse_mode: 'HTML', link_preview_options: { is_disabled: true } });
      await sleep(Math.min(wait, 5 * 60e3) - 1000);
      while (ist().min < at) await sleep(1000);
    }
  }
  const day = ist().date;
  const n = TEST ? 3 : L.count;
  const { qs, used } = await pick(st, n, day);
  await worker('ensure=1');
  const head = await tg('sendMessage', { chat_id: GROUP, text: `🏆 <b>लाइव क्विज़ शुरू: ${day.split('-').reverse().join('.')}</b>\n\n${RULES(n)}\n\nपहला प्रश्न 10 सेकंड में… 👇`, parse_mode: 'HTML' });
  await sleep(10000);
  const polls = [];
  for (const [i, q] of qs.entries()) {
    const sh = shuffled(q.options, q.answer, seedOf(day + q.id));
    const sent = Date.now();
    const m = await tg('sendPoll', {
      chat_id: GROUP, question: `प्रश्न ${i + 1}/${n}: ${q.q}`.slice(0, 300), options: sh.options.map((t) => ({ text: t.slice(0, 100) })),
      type: 'quiz', correct_option_id: sh.correct, is_anonymous: false, open_period: L.open,
      explanation: String(q.explain || '').slice(0, 200), protect_content: true,
    });
    polls.push({ poll_id: m.poll.id, message_id: m.message_id, correct: sh.correct, sent, id: q.id });
    if (!DRY) await sleep((L.open + L.gap) * 1000 - (Date.now() - sent));
  }
  await tg('sendMessage', { chat_id: GROUP, text: '⌛ क्विज़ समाप्त! परिणाम 1–2 मिनट में…' });
  if (!DRY) await sleep(75000); // the Worker's answer store needs a moment to settle
  const { answers } = await worker(`polls=${polls.map((p) => p.poll_id).join(',')}`);
  const users = {};
  for (const p of polls) {
    for (const a of answers[p.poll_id] || []) {
      const u = (users[a.uid] ||= { n: a.n || 'प्रतिभागी', u: a.u || '', score: 0, time: 0 });
      u.time += Math.max(0, Math.min((a.t || p.sent) - p.sent, L.open * 1000));
      if ((a.o || [])[0] === p.correct) u.score++;
    }
  }
  const ranked = Object.values(users).sort((a, b) => b.score - a.score || a.time - b.time);
  const medal = ['🥇', '🥈', '🥉'];
  const name = (u) => esc(u.n) + (u.u ? ` (@${esc(u.u)})` : '');
  let t = `🏆 <b>लाइव क्विज़ परिणाम: ${day.split('-').reverse().join('.')}</b>\nकुल प्रतिभागी: ${ranked.length}\n\n`;
  if (!ranked.length) t += 'आज किसी ने भाग नहीं लिया। कल रात 8 बजे फिर मिलते हैं!\n';
  else t += `🎉 <b>आज के विजेता: ${name(ranked[0])}</b> (${ranked[0].score}/${n})\n\n`;
  ranked.slice(0, 10).forEach((u, i) => { t += `${medal[i] || `${i + 1}.`} ${name(u)}: ${u.score}/${n} · ${(u.time / 1000).toFixed(1)} से.\n`; });
  if (ranked.length) t += `\nबराबर अंक पर कम समय वाला ऊपर है। सही उत्तर और व्याख्या हर प्रश्न में देखें।`;
  t += `\nअभ्यास जारी रखें: ${SITE}/quiz/\nअगली क्विज़: कल रात 8 बजे। 🙏`;
  await tg('sendMessage', { chat_id: GROUP, text: t, parse_mode: 'HTML', reply_to_message_id: head.message_id, allow_sending_without_reply: true, link_preview_options: { is_disabled: true } });
  if (!TEST) {
    await tg('sendMessage', { chat_id: CHANNEL, text: t, parse_mode: 'HTML', link_preview_options: { is_disabled: true } });
    const res = await load(RESULTS, []);
    res.unshift({ date: day, participants: ranked.length, total: n, top: ranked.slice(0, 10).map((u) => ({ name: u.n, score: u.score, sec: +(u.time / 1000).toFixed(1) })) });
    await save(RESULTS, res.slice(0, 60));
    await save(STATE, { last: day, used: [...used, ...qs.map((q) => q.id)] });
  }
  console.log('live-quiz: done', day, polls.length, 'questions,', ranked.length, 'participants');
}

const mode = process.argv[2];
try {
  if (mode === 'live') await live();
  else if (mode === 'announce') await announce();
  else if (mode === 'unannounce') await unannounce();
  else if (mode === 'selftest') { if (!TEST) throw new Error('selftest needs TEST=1'); await live(); }
  else if (mode === 'pool') { const p = await pool(); console.log(p.length, 'eligible questions'); }
  else { console.log('usage: live-quiz.mjs live|announce|unannounce|selftest|pool'); process.exit(1); }
} finally { await writeFile('live-quiz-changed', changed ? '1' : '0'); }
