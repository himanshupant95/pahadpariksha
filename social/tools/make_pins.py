import sys, html
from playwright.sync_api import sync_playwright
FF = ''.join(f"@font-face{{font-family:N;src:url({s}-{w}-normal.woff2);font-weight:{w};unicode-range:{r}}}"
  for s,r in [('noto-sans-devanagari-devanagari','U+0900-097F,U+1CD0-1CF9,U+200C-200D,U+20A8,U+20B9,U+25CC,U+A830-A839,U+A8E0-A8FF'),('noto-sans-devanagari-latin','U+0000-00FF,U+2013-2014,U+2018-201D,U+2022,U+2026,U+20B9,U+2192')] for w in (400,600,700))
CSS = FF + """@font-face{font-family:A;src:url(anek-display.woff2);font-weight:700}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1000px;height:1500px;font-family:N,sans-serif;background:#f7f3ea;color:#142019;display:flex;flex-direction:column}
.top{background:#0f3b2c;color:#fff;padding:64px 64px 56px;position:relative}
.top:after{content:"";position:absolute;left:0;right:0;bottom:-14px;height:14px;background:repeating-linear-gradient(90deg,#f4b400 0 60px,#a3301c 60px 120px)}
.kick{font-weight:600;font-size:30px;color:#f4b400;letter-spacing:.5px}
h1{font-family:A,N;font-weight:700;font-size:96px;line-height:1.12;margin-top:14px}
.sub{font-size:32px;color:#dcefea;margin-top:14px;line-height:1.4}
.body{flex:1;padding:40px 56px 22px}
.foot{background:#0f3b2c;color:#fff;display:flex;align-items:center;gap:22px;padding:30px 56px}
.foot img{width:84px;height:84px;border-radius:18px}
.foot b{font-size:40px;display:block;font-weight:700}
.foot span{font-size:26px;color:#dcefea}
.foot .url{margin-left:auto;background:#f4b400;color:#0f3b2c;font-weight:700;font-size:32px;padding:12px 26px;border-radius:999px}
"""
def page(kick,title,sub,body,extra_css=''):
    return f"""<html><head><meta charset=utf-8><style>{CSS}{extra_css}</style></head><body>
<div class=top><div class=kick>{kick}</div><h1>{title}</h1>{f'<div class=sub>{sub}</div>' if sub else ''}</div>
<div class=body>{body}</div>
<div class=foot><img src=logo.png><div><b>पहाड़ परीक्षा</b><span>UKSSSC · UKPSC की मुफ़्त तैयारी</span></div><div class=url>pahadpariksha.in</div></div></body></html>"""

PINS = {}
# 1. districts
G=[('देहरादून','देहरादून'),('हरिद्वार','हरिद्वार'),('पौड़ी गढ़वाल','पौड़ी'),('टिहरी गढ़वाल','नई टिहरी'),('चमोली','गोपेश्वर'),('उत्तरकाशी','उत्तरकाशी'),('रुद्रप्रयाग','रुद्रप्रयाग')]
K=[('नैनीताल','नैनीताल'),('अल्मोड़ा','अल्मोड़ा'),('ऊधम सिंह नगर','रुद्रपुर'),('पिथौरागढ़','पिथौरागढ़'),('बागेश्वर','बागेश्वर'),('चंपावत','चंपावत')]
def col(name,hq,rows,c):
    li=''.join(f'<li><b>{d}</b><i>{h}</i></li>' for d,h in rows)
    return f'<div class=col style="--c:{c}"><div class=ch>{name}<small>{len(rows)} जिले · मुख्यालय {hq}</small></div><ol>{li}</ol></div>'
PINS['01-13-jile']=page('उत्तराखंड GK · UKSSSC / UKPSC','उत्तराखंड के 13 जिले','2 मंडल, हर जिले का मुख्यालय',
 '<div class=cols>'+col('गढ़वाल मंडल','पौड़ी',G,'#0f3b2c')+col('कुमाऊँ मंडल','नैनीताल',K,'#a3301c')+'</div><div class=tip><b>याद रखें:</b> सबसे बड़ा जिला चमोली, सबसे छोटा चंपावत। 1997 में बने: रुद्रप्रयाग, बागेश्वर, चंपावत।</div>',
 """.cols{display:grid;grid-template-columns:1fr 1fr;gap:26px}.col{background:#fff;border-radius:22px;overflow:hidden;border:2px solid #dcefea}
 .ch{background:var(--c);color:#fff;font-weight:700;font-size:38px;padding:20px 24px}.ch small{display:block;font-size:23px;font-weight:400;color:#f4e6c8;margin-top:2px}
 ol{list-style:none;counter-reset:n}li{counter-increment:n;padding:11px 22px 11px 74px;position:relative;border-top:1.5px solid #eef3f0}
 li:before{content:counter(n);position:absolute;left:20px;top:16px;width:38px;height:38px;border-radius:50%;background:var(--c);color:#fff;font-weight:700;font-size:22px;display:flex;align-items:center;justify-content:center}
 li b{display:block;font-size:31px;font-weight:700}li i{font-style:normal;font-size:22px;color:#4b5b54}
 .tip{margin-top:26px;background:#fff4d1;border-left:10px solid #f4b400;border-radius:14px;padding:20px 24px;font-size:28px;line-height:1.45}""")

# 2. symbols
S=[('राज्य पशु','कस्तूरी मृग'),('राज्य पक्षी','मोनाल'),('राज्य वृक्ष','बुराँस'),('राज्य पुष्प','ब्रह्मकमल'),('राज्य तितली','कॉमन पीकॉक (2016)'),('राज्य मछली','गोल्डन महसीर'),('राज्य खेल','फुटबॉल (2011)')]
rows=''.join(f'<div class=r><span>{i+1}</span><em>{k}</em><b>{v}</b></div>' for i,(k,v) in enumerate(S))
PINS['02-rajya-pratik']=page('उत्तराखंड GK · परीक्षा में बार-बार पूछे जाते हैं','उत्तराखंड के राज्य प्रतीक','पशु, पक्षी, वृक्ष, पुष्प और बाकी',
 f'<div class=list>{rows}</div><div class=tip><b>परीक्षा तथ्य:</b> राज्य तितली घोषित करने वाला उत्तराखंड देश का दूसरा राज्य है।</div>',
 """.list{display:flex;flex-direction:column;gap:13px}.r{display:grid;grid-template-columns:64px 1fr 1.25fr;align-items:center;gap:20px;background:#fff;border:2px solid #dcefea;border-radius:22px;padding:16px 26px}
 .r span{width:64px;height:64px;border-radius:50%;background:#0f3b2c;color:#f4b400;font-weight:700;font-size:32px;display:flex;align-items:center;justify-content:center}
 .r em{font-style:normal;font-size:30px;color:#4b5b54;font-weight:600}.r b{font-size:40px;color:#0f3b2c}
 .tip{margin-top:26px;background:#fff4d1;border-left:10px solid #f4b400;border-radius:14px;padding:20px 24px;font-size:28px;line-height:1.45}""")

# 3. panch prayag
P=[('विष्णुप्रयाग','धौलीगंगा','चमोली'),('नंदप्रयाग','नंदाकिनी','चमोली'),('कर्णप्रयाग','पिंडर','चमोली'),('रुद्रप्रयाग','मंदाकिनी','रुद्रप्रयाग'),('देवप्रयाग','भागीरथी','टिहरी गढ़वाल')]
steps=''.join(f'<div class=s><div class=n>{i+1}</div><div class=t><b>{p}</b><span>अलकनंदा + {r}</span><i>{d}</i></div></div>' for i,(p,r,d) in enumerate(P))
PINS['03-panch-prayag']=page('उत्तराखंड भूगोल · ऊपर से नीचे के क्रम में','पंच प्रयाग','अलकनंदा पर पाँच संगम',
 f'<div class=flow>{steps}</div><div class=end>देवप्रयाग के बाद नदी <b>गंगा</b> कहलाती है</div>',
 """.flow{position:relative;display:flex;flex-direction:column;gap:20px;padding-left:10px}.flow:before{content:"";position:absolute;left:50px;top:30px;bottom:30px;width:8px;background:linear-gradient(#5aa9d6,#1d6fa5);border-radius:8px}
 .s{display:flex;gap:28px;align-items:center;position:relative}.n{width:88px;height:88px;flex:none;border-radius:50%;background:#1d6fa5;color:#fff;font-weight:700;font-size:42px;display:flex;align-items:center;justify-content:center;border:6px solid #f7f3ea;z-index:1}
 .t{flex:1;background:#fff;border:2px solid #dcefea;border-radius:22px;padding:18px 26px;display:grid;grid-template-columns:1fr auto;row-gap:2px}
 .t b{font-size:42px;color:#0f3b2c}.t span{grid-column:1;font-size:30px;color:#142019;font-weight:600}.t i{grid-row:1/3;grid-column:2;align-self:center;font-style:normal;font-size:24px;background:#dcefea;color:#0f3b2c;padding:6px 16px;border-radius:999px}
 .end{margin-top:28px;text-align:center;font-size:36px;background:#0f3b2c;color:#fff;border-radius:22px;padding:22px}.end b{color:#f4b400}""")

# 4. at a glance
F=[('राज्य गठन','9 नवंबर 2000 (27वाँ राज्य)'),('पुराना नाम','उत्तरांचल (2007 तक)'),('राजधानी','देहरादून, ग्रीष्मकालीन गैरसैंण'),('उच्च न्यायालय','नैनीताल'),('विधानसभा सीटें','70'),('लोकसभा / राज्यसभा','5 / 3'),('सबसे ऊँची चोटी','नंदा देवी (7,816 मी)'),('सबसे बड़ा हिमनद','गंगोत्री'),('पहला राष्ट्रीय उद्यान','कॉर्बेट (1936)'),('वन आवरण','45.44% (ISFR 2023)'),('सबसे बड़ी जनजाति','थारू'),('UCC लागू','27 जनवरी 2025 (पहला राज्य)')]
rows=''.join(f'<tr><th>{k}</th><td>{v}</td></tr>' for k,v in F)
PINS['04-ek-nazar']=page('100 तथ्यों में से सबसे ज़रूरी 12','उत्तराखंड एक नज़र में','UKSSSC · UKPSC · पुलिस परीक्षाओं के लिए',
 f'<table>{rows}</table><div class=more>पूरे 100 तथ्य वेबसाइट पर →</div>',
 """table{width:100%;border-collapse:separate;border-spacing:0;background:#fff;border:2px solid #dcefea;border-radius:22px;overflow:hidden}
 th,td{text-align:left;padding:15px 24px;font-size:30px;border-top:1.5px solid #eef3f0}tr:first-child th,tr:first-child td{border-top:0}
 th{width:44%;color:#4b5b54;font-weight:600;background:#f3f8f6}td{font-weight:700;color:#0f3b2c}
 .more{margin-top:24px;text-align:center;font-size:32px;font-weight:700;color:#a3301c}""")

with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1000,'height':1500})
    for name,h in PINS.items():
        open(f'{name}.html','w').write(h)
        pg.goto(f'file:///home/claude/pins/{name}.html'); pg.wait_for_timeout(400)
        over=pg.evaluate('document.body.scrollHeight')
        pg.screenshot(path=f'{name}.png'); print(name,'height',over)
    b.close()
