from playwright.sync_api import sync_playwright
src=open('make.py').read(); ns={}
exec("FF = "+src.split("FF = ",1)[1].split("CSS = ")[0], ns)
html=f"""<html><head><meta charset=utf-8><style>{ns['FF']}@font-face{{font-family:A;src:url(anek-display.woff2);font-weight:700}}
*{{margin:0;box-sizing:border-box}}
body{{width:1640px;height:624px;position:relative;overflow:hidden;font-family:N;color:#fff;background:#000 url(bg.jpg) center/cover}}
.fade{{position:absolute;inset:0;background:linear-gradient(90deg,rgba(6,34,24,.92) 0%,rgba(8,40,28,.86) 22%,rgba(10,45,32,.55) 48%,rgba(10,45,32,0) 70%),linear-gradient(0deg,rgba(0,0,0,.35),rgba(0,0,0,0) 30%)}}
.st{{position:absolute;left:0;right:0;bottom:0;height:12px;background:repeating-linear-gradient(90deg,#f4b400 0 80px,#a3301c 80px 160px)}}
.wrap{{position:absolute;left:300px;top:118px;width:760px}}
.k{{color:#f4b400;font-weight:700;font-size:32px;text-shadow:0 2px 8px rgba(0,0,0,.6)}}
h1{{font-family:A;font-size:112px;line-height:1.04;margin:8px 0 10px;text-shadow:0 4px 18px rgba(0,0,0,.55)}}
p{{font-size:33px;font-weight:600;color:#e6f2ee;text-shadow:0 2px 8px rgba(0,0,0,.6)}}
.chips{{margin-top:22px;display:flex;gap:12px;flex-wrap:wrap}}
.chips span{{background:rgba(15,59,44,.75);border:2px solid #f4b400;border-radius:999px;padding:5px 18px;font-size:25px;font-weight:600}}
.url{{display:inline-block;margin-top:24px;background:#f4b400;color:#0f3b2c;font-weight:700;font-size:30px;border-radius:999px;padding:8px 26px}}
.loc{{position:absolute;right:285px;bottom:30px;font-size:22px;color:#fff;background:rgba(0,0,0,.45);padding:5px 14px;border-radius:999px}}
</style></head><body><div class=fade></div>
<div class=wrap><div class=k>उत्तराखंड की सरकारी परीक्षाओं की मुफ़्त तैयारी</div><h1>पहाड़ परीक्षा</h1>
<p>UKSSSC · UKPSC · उत्तराखंड पुलिस · पटवारी · VDO</p>
<div class=chips><span>उत्तराखंड GK</span><span>रोज़ करेंट अफेयर्स</span><span>PYQ हल सहित</span><span>मॉक टेस्ट</span></div>
<div class=url>pahadpariksha.in</div></div>
<div class=loc>नैनी झील, नैनीताल</div><div class=st></div></body></html>"""
open('cover2.html','w').write(html)
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1640,'height':624}); pg.goto('file:///home/claude/pins/cover2.html'); pg.wait_for_timeout(500)
    pg.screenshot(path='cover-nainital.jpg',type='jpeg',quality=92); b.close()
