# Quiz-style 9:16 Short (YouTube Shorts + Instagram Reels).
# Usage: python3 make_short.py <spec_key>   -> shorts/<key>.mp4
import sys, os, json, wave, struct, math, subprocess, shutil
from playwright.sync_api import sync_playwright

src = open(os.path.join(os.path.dirname(__file__) or '.', 'make.py')).read(); ns = {}
exec("FF = " + src.split("FF = ", 1)[1].split("CSS = ")[0], ns)
FF = ns['FF']

SPECS = {
 'rajya-pratik': dict(
   kick='उत्तराखंड GK · UKSSSC / UKPSC', hook='उत्तराखंड के 7 राज्य प्रतीक', sub='उत्तर आने से पहले बोलो, कितने याद हैं?',
   items=[('राज्य पशु','कस्तूरी मृग'),('राज्य पक्षी','मोनाल'),('राज्य वृक्ष','बुराँस'),('राज्य पुष्प','ब्रह्मकमल'),
          ('राज्य तितली','कॉमन पीकॉक'),('राज्य मछली','गोल्डन महसीर'),('राज्य खेल','फुटबॉल')],
   tip='राज्य तितली घोषित करने वाला उत्तराखंड देश का दूसरा राज्य है।',
   link='pahadpariksha.in/gk', cta='7 में से कितने सही? कमेंट में स्कोर लिखो'),
 'panch-prayag': dict(
   kick='उत्तराखंड भूगोल · ऊपर से नीचे के क्रम में', hook='पंच प्रयाग: किस नदी का संगम?', sub='अलकनंदा किससे मिलती है, पहले खुद बोलो',
   items=[('विष्णुप्रयाग','धौलीगंगा'),('नंदप्रयाग','नंदाकिनी'),('कर्णप्रयाग','पिंडर'),('रुद्रप्रयाग','मंदाकिनी'),('देवप्रयाग','भागीरथी')],
   tip='देवप्रयाग के बाद अलकनंदा और भागीरथी मिलकर गंगा कहलाती हैं।',
   link='pahadpariksha.in/gk', cta='5 में से कितने सही? कमेंट में स्कोर लिखो'),
}

T0, STEP, REVEAL = 1.6, 1.6, 0.75

def build(key):
    s = SPECS[key]; n = len(s['items'])
    t_tip = T0 + n*STEP + 0.4; t_end = t_tip + 2.2; dur = t_end + 3.2
    rows = ''.join(
        f'<div class=r style="animation-delay:{T0+i*STEP:.2f}s"><span>{i+1}</span><em>{q}</em>'
        f'<div class=a><b style="animation-delay:{T0+i*STEP+REVEAL:.2f}s">{a}</b><i style="animation-delay:{T0+i*STEP:.2f}s"></i></div></div>'
        for i, (q, a) in enumerate(s['items']))
    rowh = 112 if n > 5 else 132
    html = f"""<html><head><meta charset=utf-8><style>{FF}
@font-face{{font-family:A;src:url(anek-display.woff2);font-weight:700}}
*{{box-sizing:border-box;margin:0;padding:0}}
body{{width:1080px;height:1920px;overflow:hidden;font-family:N,sans-serif;background:#0f3b2c;color:#142019;position:relative}}
.top{{position:absolute;left:0;right:0;top:0;height:470px;padding:200px 60px 0;color:#fff}}
.k{{font-weight:600;font-size:34px;color:#f4b400;animation:up .5s .1s both}}
h1{{font-family:A,N;font-size:84px;line-height:1.1;margin-top:14px;animation:up .6s .25s both}}
.sub{{font-size:36px;color:#dcefea;margin-top:16px;animation:up .6s .5s both}}
.card{{position:absolute;left:40px;right:40px;top:500px;background:#f7f3ea;border-radius:36px;padding:26px 34px;animation:up .6s .7s both}}
.card:before{{content:"";position:absolute;left:0;right:0;top:-12px;height:12px;border-radius:12px 12px 0 0;background:repeating-linear-gradient(90deg,#f4b400 0 60px,#a3301c 60px 120px)}}
.r{{display:grid;grid-template-columns:76px 1fr 1.25fr;align-items:center;gap:20px;height:{rowh}px;border-bottom:2px solid #e3ddcf;position:relative;animation:fin .4s both}}
.r:last-child{{border-bottom:0}}
.r span{{width:68px;height:68px;border-radius:50%;background:#0f3b2c;color:#f4b400;font-weight:700;font-size:34px;display:flex;align-items:center;justify-content:center}}
.r em{{font-style:normal;font-size:40px;color:#4b5b54;font-weight:600}}
.r b{{font-size:46px;color:#0f3b2c;font-weight:700;animation:pop .45s both}}
.a{{position:relative}}.r i{{position:absolute;left:0;top:50%;margin-top:-29px;width:170px;height:58px;border-radius:14px;background:repeating-linear-gradient(45deg,#e7e0cf 0 12px,#efe9db 12px 24px);animation:qm {REVEAL:.2f}s both}}
.r i:after{{content:"?";position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:40px;font-weight:700;color:#a3301c}}
.tip{{margin-top:18px;background:#fff4d1;border-left:12px solid #f4b400;border-radius:18px;padding:20px 24px;font-size:34px;line-height:1.4;animation:up .5s {t_tip:.2f}s both}}
.brand{{position:absolute;left:60px;right:60px;top:70px;display:flex;align-items:center;gap:18px;color:#fff;animation:up .5s 0s both}}
.brand img{{width:84px;height:84px;border-radius:20px}}
.brand b{{font-size:38px;display:block;line-height:1.2}}.brand small{{font-size:27px;color:#dcefea}}
.end{{position:absolute;inset:0;background:rgba(9,38,28,.94);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#fff;padding:0 80px;animation:fade .5s {t_end:.2f}s both}}
.end h2{{font-family:A,N;font-size:84px;line-height:1.15}}
.end p{{font-size:40px;color:#dcefea;margin-top:26px;line-height:1.45}}
.end .u{{margin-top:40px;background:#f4b400;color:#0f3b2c;font-weight:700;font-size:46px;padding:16px 40px;border-radius:999px}}
.bar{{position:absolute;left:0;top:0;height:10px;background:#f4b400;animation:bar {dur:.2f}s linear both}}
@keyframes up{{from{{opacity:0;transform:translateY(40px)}}to{{opacity:1;transform:none}}}}
@keyframes fin{{from{{opacity:.25}}to{{opacity:1}}}}
@keyframes pop{{0%{{opacity:0;transform:scale(.6)}}70%{{opacity:1;transform:scale(1.12)}}100%{{opacity:1;transform:scale(1)}}}}
@keyframes qm{{0%,99%{{opacity:1}}100%{{opacity:0}}}}
@keyframes fade{{from{{opacity:0}}to{{opacity:1}}}}
@keyframes bar{{from{{width:0}}to{{width:100%}}}}
</style></head><body><div class=bar></div>
<div class=top><div class=k>{s['kick']}</div><h1>{s['hook']}</h1><div class=sub>{s['sub']}</div></div>
<div class=card>{rows}<div class=tip><b>परीक्षा तथ्य:</b> {s['tip']}</div></div>
<div class=brand><img src=logo.png><div><b>पहाड़ परीक्षा</b><small>पूरा अध्याय: {s['link']}</small></div></div>
<div class=end><h2>{s['cta']}</h2><p>उत्तराखंड GK रोज़ एक Short में।<br>फ़ॉलो करो, परीक्षा तक साथ चलो।</p><div class=u>{s['link']}</div></div>
</body></html>"""
    # .r i (question mask) must hide when answer pops; rows start dim until their turn
    open(f'short-{key}.html', 'w').write(html)
    return dur, [T0 + i*STEP + REVEAL for i in range(n)], t_tip, t_end

def audio(path, dur, pops, extra):
    sr = 44100; N = int(dur*sr); buf = [0.0]*N
    def blip(t, f, d=0.18, a=0.35):
        st = int(t*sr)
        for k in range(int(d*sr)):
            if st+k < N:
                x = k/sr; buf[st+k] += a*math.exp(-x*22)*math.sin(2*math.pi*f*x)*(1+0.5*math.sin(2*math.pi*f*2*x))
    blip(0.25, 523, .3, .25); blip(0.45, 784, .35, .25)
    for t in pops: blip(t, 880, .2, .32)
    for t in extra: blip(t, 659, .3, .25); blip(t+.12, 988, .35, .25)
    with wave.open(path, 'w') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes(b''.join(struct.pack('<h', int(max(-1, min(1, v))*30000)) for v in buf))

def render(key, fps=30):
    dur, pops, t_tip, t_end = build(key)
    fr = f'/tmp/frames-{key}'; shutil.rmtree(fr, ignore_errors=True); os.makedirs(fr)
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1080, 'height': 1920})
        pg.goto(f'file://{os.path.abspath(f"short-{key}.html")}'); pg.wait_for_timeout(800)
        pg.evaluate("document.getAnimations().forEach(a=>a.pause())")
        for i in range(int(dur*fps)):
            pg.evaluate(f"document.getAnimations().forEach(a=>a.currentTime={i*1000/fps})")
            pg.screenshot(path=f'{fr}/{i:04d}.jpg', type='jpeg', quality=88)
        b.close()
    audio(f'/tmp/{key}.wav', dur, pops, [t_tip, t_end])
    os.makedirs('shorts', exist_ok=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(fps), '-i', f'{fr}/%04d.jpg', '-i', f'/tmp/{key}.wav',
                    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k',
                    '-shortest', '-movflags', '+faststart', f'shorts/{key}.mp4'], check=True)
    print(key, f'{dur:.1f}s', os.path.getsize(f'shorts/{key}.mp4')//1024, 'KB')

if __name__ == '__main__':
    render(sys.argv[1])
