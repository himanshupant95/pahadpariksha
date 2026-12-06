// Telegram review bot for the current-affairs feed.
//   node scripts/telegram.mjs send  — after the nightly edition: send the new points + numbered pointers
//                                      to the owner's chat; saves the P-number map to .review/latest.json.
//                                      Exits 3 if Telegram is not configured (caller falls back to a GitHub issue).
//   node scripts/telegram.mjs apply — instant path: one message forwarded by the Cloudflare Worker
//                                      (env TG_TEXT, TG_MSG_ID); applies it and replies in the chat.
//   node scripts/telegram.mjs poll  — fallback (no-op once the Worker webhook is set): read the owner's replies (/remove, /edit, /ok, /help), apply them to
//                                      src/data/digest.json, reply in the chat. Writes review-changed (1/0).
// Env: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID (only this chat is obeyed).
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { applyCommands } from './review-lib.mjs';

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT = String(process.env.TELEGRAM_CHAT_ID || '').trim();
const DIGEST = 'src/data/digest.json';
const MAP = '.review/latest.json';
const SITE = 'https://pahadpariksha.in';
const mode = process.argv[2];

const tg = async (method, payload) => {
  let r;
  for (let i = 0; ; i++) { // retry network timeouts to api.telegram.org (seen on GitHub runners, 23 Nov)
    try {
      r = await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: AbortSignal.timeout(30000),
      });
      break;
    } catch (e) { // only connect-phase errors: the message cannot have been sent, so a retry never double-posts
      const code = e.cause?.code || e.cause?.errors?.[0]?.code;
      if (i >= 3 || !/^(ETIMEDOUT|ENETUNREACH|ECONNREFUSED|EAI_AGAIN|UND_ERR_CONNECT_TIMEOUT)$/.test(code || '')) throw e; console.log(`${method}: network error (${e.cause?.code || e.message}), retry ${i + 1}`); await new Promise((s) => setTimeout(s, 15000 * (i + 1))); }
  }
  const j = await r.json().catch(() => ({}));
  if (!j.ok) throw new Error(`${method}: ${j.description || r.status}`);
  return j.result;
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// Telegram limit is 4096 chars per message: split on block boundaries
async function sendLong(blocks) {
  let buf = '';
  for (const b of blocks) {
    if ((buf + b).length > 3800 && buf) { await tg('sendMessage', { chat_id: CHAT, text: buf, parse_mode: 'HTML', disable_web_page_preview: true }); buf = ''; }
    buf += b;
  }
  if (buf) await tg('sendMessage', { chat_id: CHAT, text: buf, parse_mode: 'HTML', disable_web_page_preview: true });
}
const HELP = 'सुधार के आदेश (एक पंक्ति में एक; एक संदेश में कई भी चलेंगे):\n' +
  '<code>/remove P2</code> — पूरा बिंदु हटाएँ · <code>/remove P2.3</code> — तथ्य हटाएँ · <code>/remove P2.Q</code> — प्रश्न हटाएँ\n' +
  '<code>/edit P2 नया शीर्षक</code> · <code>/edit P2.3 नया पाठ</code>\n' +
  '<code>/edit P2.S …</code> — "क्या हुआ" · <code>/edit P2.Q …</code> — प्रश्न · <code>/edit P2.A …</code> — उत्तर\n' +
  '<code>/add P2 बजट: 450 करोड़ रुपये</code> — नया तथ्य (कोलन से पहले कोई भी शीर्षक)\n' +
  '<code>/add P2 स्थायी पिरान कलियर: हरिद्वार ज़िला</code> — 📚 स्थायी ज्ञान जोड़ें\n<code>/ok</code> — सब ठीक है\n' +
  'आदेश तुरंत पढ़े जाते हैं; साइट 2–3 मिनट बाद अपडेट होती है।';

if (!TOKEN || !CHAT) { console.log('telegram: TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID not set'); if (mode === 'poll' && TOKEN) await reportChatIds(); process.exit(mode === 'send' || mode === 'test' ? 3 : 0); }

// test: re-send the last reviewed batch (same P-numbers as .review/latest.json) to check the setup
if (mode === 'test') {
  const last = JSON.parse(await readFile(MAP, 'utf8').catch(() => '{"map":{}}'));
  await writeFile('new-digest.json', JSON.stringify({ ids: Object.values(last.map || {}), errors: [] }));
  await tg('sendMessage', { chat_id: CHAT, text: '🧪 टेस्ट: समीक्षा बॉट जुड़ गया है। नीचे पिछले संस्करण के बिंदु उसी रूप में हैं जैसे हर रात आएँगे।' });
}

if (mode === 'send' || mode === 'test') {
  const run = JSON.parse(await readFile('new-digest.json', 'utf8').catch(() => '{}'));
  const dg = JSON.parse(await readFile(DIGEST, 'utf8'));
  const pts = (run.ids || []).map((id) => dg.points.find((p) => p.id === id)).filter(Boolean);
  const errors = run.errors || [];
  if (!pts.length && !errors.length) { console.log('telegram: nothing new'); process.exit(0); }
  const map = Object.fromEntries(pts.map((p, i) => [`P${i + 1}`, p.id]));
  await mkdir('.review', { recursive: true });
  if (pts.length) await writeFile(MAP, JSON.stringify({ sent: new Date().toISOString(), map }, null, 1) + '\n');
  const ist = new Date().toLocaleDateString('hi-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'long' });
  const risky = pts.reduce((n, p) => n + (p.details || []).filter((d) => d.k === 'पृष्ठभूमि').length, 0);
  const blocks = [`📰 <b>करेंट अफेयर्स समीक्षा — ${esc(ist)}</b>\n${pts.length} नए बिंदु साइट पर लाइव हैं: ${SITE}/current-affairs/\n` +
    (risky ? `⚠ = पृष्ठभूमि (AI का सामान्य ज्ञान, ख़बर से नहीं) — ${risky} जाँचें\n` : '') +
    (errors.length ? `🔴 रन में त्रुटि: ${esc(errors.map((e) => e.slice(0, 160)).join(' | '))}\n` : '')];
  pts.forEach((p, i) => {
    let b = `\n<b>P${i + 1}</b> ${p.imp >= 3 ? '★ ' : ''}<b>${esc(p.fact)}</b>\n<i>${esc(p.cat)} · #${esc(p.tag)}` +
      `${p.depth ? ` · ${p.depth === 'article' ? 'पूरी ख़बर से' : 'सिर्फ़ शीर्षकों से'}` : ''}</i>\n` +
      (p.unverified ? `🔴 जाँच नहीं हो सकी — ध्यान से देखें\n` : '') +
      (p.sum ? `📰 P${i + 1}.S ${esc(p.sum)}\n` : '');
    (p.details || []).forEach((d, j) => { b += `${d.t === 'g' ? '📚 ' : d.k === 'पृष्ठभूमि' ? '⚠ ' : '• '}P${i + 1}.${j + 1} <b>${esc(d.k)}:</b> ${esc(d.v)}\n`; });
    if (p.quiz) b += `❓ P${i + 1}.Q ${esc(p.quiz.q)}\n   P${i + 1}.A → ${esc(p.quiz.a)}\n`;
    const srcs = p.refs.filter((r, k, a) => a.findIndex((x) => x.source === r.source) === k).slice(0, 2);
    b += `स्रोत: ${srcs.map((r) => `<a href="${esc(r.read || r.link)}">${esc(r.source || 'समाचार')}</a>`).join(' · ')}\n`;
    blocks.push(b);
  });
  if (pts.length) blocks.push('\n' + HELP);
  await sendLong(blocks);
  console.log(`telegram: sent ${pts.length} points`);
}

if (mode === 'apply') {
  await writeFile('review-changed', '0');
  const text = (process.env.TG_TEXT || '').replace(/^\/(\w+)@\w+/gm, '/$1');
  // New-recruitment page drafts (scripts/advert-draft.mjs): /publish CODE or /reject CODE
  const adv = text.match(/^\/(publish|reject)\s+([A-Za-z0-9]{3,8})\b/i);
  if (adv) {
    const { readdir, unlink } = await import('node:fs/promises');
    const dir = 'src/data/adverts/'; const code = adv[2].toUpperCase();
    let hit = null;
    for (const f of (await readdir(dir).catch(() => [])).filter((x) => x.endsWith('.json'))) { const j = JSON.parse(await readFile(dir + f, 'utf8')); if (String(j.code).toUpperCase() === code) hit = { f, j }; }
    let reply;
    if (!hit) reply = `कोड ${code} का कोई ड्राफ़्ट नहीं मिला।`;
    else if (adv[1].toLowerCase() === 'reject') { await unlink(dir + hit.f); reply = `🗑 ड्राफ़्ट हटा दिया: ${hit.j.short || hit.j.title}`; await writeFile('review-changed', '1'); }
    else if (hit.j.status === 'live') reply = `यह पेज पहले से लाइव है: ${SITE}/bharti/${hit.j.slug}/`;
    else {
      hit.j.status = 'live'; hit.j.publishedOn = new Date().toISOString();
      await writeFile(dir + hit.f, JSON.stringify(hit.j, null, 1) + '\n');
      await writeFile('review-changed', '1');
      // channel post goes out after the deploy (notify step), so the link works when people tap it
      const d = hit.j.dates || {}; const dmy = (x) => (x ? x.split('-').reverse().join('/') : '');
      await writeFile('advert-channel.txt', [`🆕 <b>${esc(hit.j.short || hit.j.title)}</b>${hit.j.advt_no ? ` (विज्ञापन ${esc(hit.j.advt_no)})` : ''}`,
        hit.j.total_vacancies ? `कुल पद: <b>${hit.j.total_vacancies}</b>` : '',
        d.apply_start || d.apply_end ? `आवेदन: ${dmy(d.apply_start)}${d.apply_end ? ` से ${dmy(d.apply_end)}` : ''}` : '',
        `\nपद, योग्यता, आयु, शुल्क, पैटर्न और तैयारी, एक पेज पर:\n${SITE}/bharti/${hit.j.slug}/`, '#UKSSSC #UKPSC #उत्तराखंड_भर्ती'].filter(Boolean).join('\n'));
      reply = `✅ पेज लाइव हो रहा है: ${SITE}/bharti/${hit.j.slug}/\nसाइट कुछ मिनट में अपडेट हो जाएगी।`;
    }
    await writeFile('review-reply.txt', reply);
    console.log(reply);
    process.exit(0);
  }
  const dg = JSON.parse(await readFile(DIGEST, 'utf8'));
  const { map = {} } = JSON.parse(await readFile(MAP, 'utf8').catch(() => '{}'));
  const reply_to = Number(process.env.TG_MSG_ID) || undefined;
  if (!Object.keys(map).length) { await tg('sendMessage', { chat_id: CHAT, text: 'अभी समीक्षा के लिए कोई बैच नहीं है।', reply_to_message_id: reply_to }); process.exit(0); }
  const { reply, changed } = applyCommands(dg, map, text);
  if (changed) await writeFile(DIGEST, JSON.stringify(dg, null, 1) + '\n');
  await writeFile('review-changed', changed ? '1' : '0');
  await writeFile('review-reply.txt', reply || 'कोई आदेश नहीं मिला — /help देखें।');
  // the reply is sent after the deploy finishes (see telegram.yml), so "done" really means live
  console.log(reply);
}

if (mode === 'notify') { // send review-reply.txt once the site is rebuilt
  const post = await readFile('advert-channel.txt', 'utf8').catch(() => '');
  if (post) await tg('sendMessage', { chat_id: process.env.TELEGRAM_CHANNEL || '@pahadpariksha', text: post, parse_mode: 'HTML' }).catch((e) => console.log('channel post failed:', e.message));
  const reply = await readFile('review-reply.txt', 'utf8').catch(() => '');
  if (reply) await tg('sendMessage', { chat_id: CHAT, text: reply.replace(/साइट कुछ मिनट में अपडेट हो जाएगी।/, '✅ साइट अपडेट हो गई।'), reply_to_message_id: Number(process.env.TG_MSG_ID) || undefined });
}

if (mode === 'poll') {
  if ((await tg('getWebhookInfo', {})).url) { console.log('telegram: webhook (Cloudflare Worker) is set — polling not needed'); await writeFile('review-changed', '0'); process.exit(0); }
  const updates = await tg('getUpdates', { timeout: 0, allowed_updates: ['message'] });
  await writeFile('review-changed', '0');
  if (!updates.length) { console.log('telegram: no messages'); process.exit(0); }
  const dg = JSON.parse(await readFile(DIGEST, 'utf8'));
  const { map = {} } = JSON.parse(await readFile(MAP, 'utf8').catch(() => '{}'));
  let anyChange = false;
  for (const u of updates) {
    const m = u.message; if (!m?.text) continue;
    if (String(m.chat.id) !== CHAT) { await tg('sendMessage', { chat_id: m.chat.id, text: 'यह निजी बॉट है।' }).catch(() => {}); continue; }
    const text = m.text.replace(/^\/(\w+)@\w+/gm, '/$1');
    if (/^\/(start|help)\b/i.test(text)) { await tg('sendMessage', { chat_id: CHAT, text: HELP, parse_mode: 'HTML' }); continue; }
    if (!Object.keys(map).length) { await tg('sendMessage', { chat_id: CHAT, text: 'अभी समीक्षा के लिए कोई बैच नहीं है।' }); continue; }
    const { reply, changed } = applyCommands(dg, map, text);
    anyChange ||= changed;
    await tg('sendMessage', { chat_id: CHAT, text: reply || 'कोई आदेश नहीं मिला — /help देखें।', reply_to_message_id: m.message_id }).catch((e) => console.log(e.message));
  }
  if (anyChange) await writeFile(DIGEST, JSON.stringify(dg, null, 1) + '\n');
  await writeFile('review-changed', anyChange ? '1' : '0');
  // confirm: Telegram drops everything up to this update id, so nothing is applied twice
  await tg('getUpdates', { offset: updates.at(-1).update_id + 1, timeout: 0 });
  console.log(`telegram: ${updates.length} message(s), changed=${anyChange}`);
}

// Before TELEGRAM_CHAT_ID is set: tell whoever messaged the bot their chat id (and print it in the log).
async function reportChatIds() {
  const me = await tg('getMe', {});
  console.log(`bot: @${me.username} -> https://t.me/${me.username}`);
  const updates = await tg('getUpdates', { timeout: 0 });
  if (!updates.length) console.log('no messages yet — open the bot link and press Start');
  for (const u of updates) {
    const c = u.message?.chat; if (!c) continue;
    console.log(`chat id: ${c.id} (${c.first_name || ''} @${c.username || ''})`);
    await tg('sendMessage', { chat_id: c.id, text: `आपकी Chat ID: ${c.id}\nइसे GitHub में TELEGRAM_CHAT_ID secret के रूप में जोड़ें।` }).catch(() => {});
  }
  if (updates.length) await tg('getUpdates', { offset: updates.at(-1).update_id + 1, timeout: 0 });
}
