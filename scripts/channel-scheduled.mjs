// One message to the Telegram channel at an exact time. Usage: node scripts/channel-scheduled.mjs wait|post <file.json>
// {at, until, text(HTML), photo?: repo path of a JPG sent with the text as its caption (max 1024 characters), delete?: message_id removed after the new message is sent}. `wait` sleeps at most 5 h (a GitHub job may run 6 h), `post` waits for the time and sends once.
import { readFile } from 'node:fs/promises';
const [mode, file] = process.argv.slice(2);
const m = JSON.parse(await readFile(file, 'utf8'));
const at = Date.parse(m.at), until = Date.parse(m.until);
if (!(at > 0 && until > at && m.text)) throw new Error('bad file');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
if (process.env.DRY) { console.log(mode, 'minutes left:', Math.round((at - Date.now()) / 6e4), '\n' + m.text); process.exit(0); }
const cap = mode === 'wait' ? Date.now() + 5 * 36e5 : Infinity;
while (Date.now() < Math.min(at, cap)) await sleep(Math.min(3e4, Math.max(200, Math.min(at, cap) - Date.now())));
if (mode === 'wait') process.exit(0);
if (Date.now() > until) { console.log('Too late, not posting.'); process.exit(0); }
for (let i = 0; ; i++) {
  try {
    const api = `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/`;
    let r;
    if (m.photo) {
      const f = new FormData();
      f.set('chat_id', process.env.TELEGRAM_CHANNEL); f.set('caption', m.text); f.set('parse_mode', 'HTML');
      f.set('photo', new Blob([await readFile(m.photo)], { type: 'image/jpeg' }), 'photo.jpg');
      r = await fetch(api + 'sendPhoto', { method: 'POST', body: f, signal: AbortSignal.timeout(60000) });
    } else r = await fetch(api + 'sendMessage', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(30000),
      body: JSON.stringify({ chat_id: process.env.TELEGRAM_CHANNEL, text: m.text, parse_mode: 'HTML', link_preview_options: { is_disabled: true } }),
    });
    const j = await r.json(); if (!j.ok) throw new Error(`Telegram: ${j.description}`);
    console.log('posted', j.result.message_id, new Date().toISOString());
    if (m.delete) {
      const d = await (await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/deleteMessage`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(30000),
        body: JSON.stringify({ chat_id: process.env.TELEGRAM_CHANNEL, message_id: m.delete }),
      })).json();
      if (!d.ok) { console.log(`delete ${m.delete} failed: ${d.description}`); process.exitCode = 1; } else console.log('deleted', m.delete);
    }
    break;
  } catch (e) { // retry only when the connection was never made, so it cannot be sent twice
    if (i >= 5 || !/^(ETIMEDOUT|ENETUNREACH|ECONNREFUSED|EAI_AGAIN|UND_ERR_CONNECT_TIMEOUT)$/.test(e.cause?.code || '')) throw e;
    await sleep(10000);
  }
}
