#!/usr/bin/env python3
"""python3 scripts/ca200/build.py → store-out/Uttarakhand-2026-Free-20-Topics.pdf (free sample of the 200-topic book). Layout is shared: the paid book passes its own topic list."""
import sys, json, pathlib, base64
H = pathlib.Path(__file__).resolve().parent; ROOT = H.parents[1]; sys.path[:0] = [str(H), str(ROOT / 'scripts/store')]
from render import FONTCSS, to_pdf
MAP = json.load(open(ROOT / 'src/data/uk-map.json'))
def uri(p): p = pathlib.Path(p); return f"data:image/{'png' if p.suffix=='.png' else 'jpeg'};base64," + base64.b64encode(p.read_bytes()).decode()
LOGO = uri(ROOT / 'public/logo.png'); IMG = {p.stem: uri(p) for p in (H / 'img').glob('*.jpg')}
HI = {'uttarkashi':'उत्तरकाशी','dehradun':'देहरादून','tehri-garhwal':'टिहरी','rudraprayag':'रुद्रप्रयाग','chamoli':'चमोली','haridwar':'हरिद्वार','pauri-garhwal':'पौड़ी','pithoragarh':'पिथौरागढ़','bageshwar':'बागेश्वर','almora':'अल्मोड़ा','champawat':'चंपावत','nainital':'नैनीताल','udham-singh-nagar':'ऊधम सिंह नगर'}
L4 = 'कखगघ'
def ukmap(d):
    s = ''.join(f'<path d="{x["p"]}" fill="{"#ea7a12" if x["s"] in d else ("#cfe3d6" if d else "#14532d")}" stroke="#fff" stroke-width="3"/>' for x in MAP['d'])
    return f'<svg viewBox="0 0 {MAP["w"]} {MAP["h"]}">{s}</svg>'
def topic(i, t):
    m = f'<figure class="map">{ukmap(t["d"])}<figcaption>{"<b>"+", ".join(HI[x] for x in t["d"])+"</b>" if t["d"] and len(t["d"])<3 else ("<b>5 जिले</b>" if t["d"] else "<b>पूरा राज्य</b>")}{"<br>"+t["place"] if t["place"] else ""}</figcaption></figure>'
    pic = f'<img class="pic" src="{IMG[t["img"]]}">' if t.get('img') else ''
    q, o, a, e = t['mcq']
    py = f'<div class="pyq"><b>पहले पूछा जा चुका है</b> {t["pyq"][0]} <span>उत्तर: <b>{t["pyq"][1]}</b></span> <i>{t["pyq"][2]}</i></div>' if t['pyq'] else ''
    return f'''<section class="pg tp {'haspic' if pic else ''}"><header><span class="no">{i}</span><span class="cat">{t["cat"]}</span><span class="when">{t["when"]}</span><span class="st">{"★"*t["star"]}<i>{"★"*(3-t["star"])}</i></span></header>
<h2>{t["title"]}</h2>{pic}
<h3>खबर क्या है</h3><p>{t["news"]}</p>
<div class="why">{m}<div><h3>{"यह जगह क्यों खास है" if t["d"] and t["place"] else "पीछे की कहानी"}</h3><p>{t["why"]}</p></div></div>
<h3>परीक्षक यहाँ से भी पूछ सकता है</h3><ul>{"".join(f"<li>{x}</li>" for x in t["angles"])}</ul>
<div class="trap"><b>यहाँ लोग फँसते हैं</b> {t["trap"]}</div>{py}
<div class="mcq"><p><b>अब आपकी बारी:</b> {q}</p><ol>{"".join(f"<li><b>{L4[k]}</b> {x}</li>" for k, x in enumerate(o))}</ol></div></section>'''
CSS = FONTCSS + '''@page{size:160mm 240mm;margin:0}*{box-sizing:border-box;margin:0;padding:0}body{font:11.9pt/1.52 NSD,NS;color:#1c2b22;-webkit-print-color-adjust:exact}
.pg{width:160mm;height:240mm;padding:11mm 12mm 15mm;page-break-after:always;position:relative;overflow:hidden;background:#fffdf7}
.pg::after{content:"पहाड़ परीक्षा  ·  pahadpariksha.in";position:absolute;left:19mm;bottom:6.2mm;font-size:8pt;color:#4b6355}.pg::before{content:"";position:absolute;left:12mm;bottom:5.4mm;width:5.6mm;height:5.6mm;background:url("%s") center/cover;border-radius:1.4mm}
.pn{position:absolute;right:12mm;bottom:6mm;font-size:8.5pt;color:#4b6355}
header{display:flex;align-items:center;gap:7px;font-size:9pt;color:#475f51}.no{background:#14532d;color:#fff;font-weight:700;border-radius:8px;min-width:30px;text-align:center;font-size:12pt;padding:1px 7px}.cat{background:#fdebd3;color:#8a3f04;font-weight:700;border-radius:20px;padding:1px 10px}.st{margin-left:auto;color:#d97706;font-size:11pt}.st i{color:#e5ded0;font-style:normal}
h2{font-size:19.5pt;line-height:1.28;color:#0f3f24;margin:6px 0 6px}h3{font-size:11.6pt;color:#a94b05;margin:7px 0 1px}p b,li b{color:#0f3f24}
.pic{width:100%%;height:39mm;object-fit:cover;object-position:50%% 45%%;border-radius:9px;display:block;margin-bottom:3px}
.why{display:flex;gap:11px;background:#eef6f0;border-radius:11px;padding:8px 11px;margin:8px 0 3px;align-items:center}.why h3{margin-top:0}.map{flex:0 0 31mm;text-align:center;font-size:8.4pt;line-height:1.35;color:#33493d}.map svg{width:29mm;display:block;margin:0 auto 2px}.map b{color:#a94b05}
ul{list-style:none}ul li{padding-left:14px;position:relative}ul li::before{content:"";position:absolute;left:2px;top:.62em;width:5px;height:5px;border-radius:50%%;background:#ea7a12}
.trap{background:#fff1f0;border-left:4px solid #c2410c;border-radius:0 9px 9px 0;padding:5px 10px;margin-top:9px}.trap>b:first-child{color:#b3340a}.pyq{border:1.3px dashed #3f7d58;border-radius:9px;padding:6px 10px;margin-top:9px;font-size:11pt}.pyq>b:first-child{color:#fff;background:#14532d;border-radius:5px;padding:0 7px;margin-right:3px;font-size:9pt}.pyq i{font-style:normal;color:#4b6355;font-size:9pt}
.mcq{background:#0f3f24;color:#fff;border-radius:11px;padding:7px 12px 8px;margin-top:8px}.mcq p b{color:#fbbf24}.mcq ol{list-style:none;display:grid;grid-template-columns:1fr 1fr;gap:1px 12px}.mcq li b{color:#fbbf24;margin-right:4px}
.haspic{font-size:11pt;line-height:1.46}.haspic h2{font-size:18pt;margin:4px 0}.haspic .pyq{font-size:10.2pt;margin-top:7px}.haspic h3{font-size:11pt;margin-top:5px}.haspic .map{flex-basis:27mm}.haspic .map svg{width:25mm}
.cover{padding:0;background:#f6c777}.cover::before,.cover::after,.ad::before,.ad::after{display:none}.cover>img{position:absolute;left:0;bottom:0;width:160mm;height:213mm;object-fit:cover}.cover .top{position:absolute;inset:0 0 auto;height:112mm;background:linear-gradient(#fbe3b5 0,#fbe3b5 52%%,rgba(251,227,181,0));padding:11mm 12mm}
.lg{display:flex;align-items:center;gap:9px;font-weight:700;font-size:14pt;color:#0f3f24}.lg img{width:13mm;border-radius:3mm}.lg small{display:block;font-size:8.5pt;font-weight:600;color:#8a3f04}.cover h1{font-size:37pt;line-height:1.12;color:#0f3f24;margin-top:7mm}.cover h1 span{color:#b3440a}.cover .sub{font-size:13pt;font-weight:600;color:#33291a;margin-top:3mm;line-height:1.42}
.cover .bar{position:absolute;left:0;right:0;bottom:0;background:#0f3f24;color:#fff;padding:5mm 12mm;display:flex;justify-content:space-between;align-items:center;font-weight:600;font-size:11pt}.cover .bar b{background:#fbbf24;color:#0f3f24;border-radius:20px;padding:2px 13px}
.big{font-size:20pt;color:#0f3f24;line-height:1.25;margin:0 0 8px}.how{display:grid;gap:7px;margin-top:8px}.how div{background:#eef6f0;border-radius:10px;padding:8px 12px}.how b{color:#a94b05}.desk{width:100%%;height:52mm;object-fit:cover;border-radius:12px;margin-bottom:9px}
.facts{font-size:10.4pt;line-height:1.4}.facts h3{background:#14532d;color:#fff;border-radius:7px;padding:2px 10px;margin:8px 0 4px;display:inline-block}.facts ol{list-style:none}.facts li{padding:1.5px 0 1.5px 27px;position:relative;border-bottom:1px solid #eee5d3}.facts li i{position:absolute;left:0;font-style:normal;font-weight:700;color:#b3440a}
.ans{font-size:10.6pt;line-height:1.42}.ans div{padding:3px 0;border-bottom:1px solid #eee5d3}.ans em::after{content:"।";font-weight:400}.ans div>b:first-child{display:inline-block;min-width:23px;color:#b3440a}.ans em{font-style:normal;font-weight:700;color:#0f3f24}
.ad{background:#0f3f24;color:#fff;padding:14mm 13mm}.ad .lg{color:#fff}.ad .lg small{color:#fbbf24}.ad h2{color:#fff;font-size:26pt;line-height:1.22;margin:9mm 0 4mm}.ad h2 span{color:#fbbf24}.ad li{font-size:12pt;padding:4px 0 4px 20px}.ad li::before{top:.95em;background:#fbbf24}.ad .box{background:#fbbf24;color:#0f3f24;border-radius:12px;padding:10px 14px;margin-top:7mm;font-weight:600;font-size:12pt}.ad>small{display:block;margin-top:7mm;color:#cfe3d6;font-size:8.8pt;line-height:1.5}
''' % LOGO
def lg(sub): return f'<div class="lg"><img src="{LOGO}"><div>पहाड़ परीक्षा<small>{sub}</small></div></div>'
def build_sample(out):
    from sample20 import T, F
    P = [f'<section class="pg cover"><img src="{IMG["cover"]}"><div class="top">{lg("उत्तराखंड की परीक्षाओं का साथी")}<h1>उत्तराखंड <span>2026</span></h1><p class="sub">साल की 20 सबसे काम की खबरें, जगह की कहानी के साथ<br>+ 50 फैक्ट, आखिरी दिन के लिए</p></div><div class="bar"><span>SI · कांस्टेबल · समूह ग · RO/ARO · PCS</span><b>मुफ्त</b></div></section>']
    P.append(f'''<section class="pg"><img class="desk" src="{IMG["desk"]}"><h2 class="big">चाय रखिए, 10 मिनट दीजिए</h2><p>नमस्ते! अखबार हम सब पढ़ते हैं, पर परीक्षा में अक्सर खबर नहीं, <b>खबर के पीछे की जगह</b> पूछी जाती है। जमरानी बाँध की लागत याद हो या न हो, "जमरानी किस जिले में है" यह तीन परीक्षाओं में आ चुका है। इसलिए यहाँ हर खबर के साथ उसकी जगह, नदी, इतिहास और फँसाने वाली बात भी है।</p>
<div class="how"><div><b>★★★</b> का मतलब सबसे पहले पढ़िए। समय कम हो तो बस यही।</div><div><b>नक्शा</b> देखकर जिला याद कीजिए। नारंगी रंग वाला जिला खबर वाला है।</div><div><b>पहले पूछा जा चुका है</b> वाले डिब्बे में आयोग के असली पिछले प्रश्न हैं।</div><div><b>अब आपकी बारी</b> का उत्तर पहले खुद सोचिए, फिर आखिर के उत्तर पेज से मिलाइए।</div></div>
<p style="margin-top:9px">परीक्षा से एक दिन पहले सीधे <b>"50 फैक्ट"</b> वाले पेज खोलिए।</p><p style="margin-top:9px;font-size:9pt;color:#4b6355">तथ्य 24 दिसंबर 2026 तक जाँचे गए हैं। तिथि और आँकड़े बदल सकते हैं, इसलिए अंतिम जानकारी के लिए आयोग और सरकार की सूचना देखें। चित्र सांकेतिक हैं, कुछ AI से बने हैं और उनमें दिखे लोग काल्पनिक हैं।</p></section>''')
    P += [topic(i + 1, t) for i, t in enumerate(T)]
    n = 0; blocks = []
    for h, xs in F:
        s = ''
        for x in xs: n += 1; s += f'<li><i>{n}</i>{x}</li>'
        blocks.append(f'<h3>{h}</h3><ol>{s}</ol>')
    P.append(f'<section class="pg facts"><h2 class="big">आखिरी दिन: 2026 के 50 फैक्ट</h2>{"".join(blocks[:3])}</section>')
    P.append(f'<section class="pg facts">{"".join(blocks[3:])}</section>')
    P.append('<section class="pg ans"><h2 class="big">उत्तर मिलाइए</h2>' + ''.join(f'<div><b>{i+1}</b> <em>{L4[t["mcq"][2]]} · {t["mcq"][1][t["mcq"][2]]}</em> {t["mcq"][3]}</div>' for i, t in enumerate(T)) + '</section>')
    P.append(f'''<section class="pg ad">{lg("pahadpariksha.in")}<h2>ये तो <span>20</span> थीं।<br>पूरी किताब में <span>200</span> हैं।</h2><ul><li>2026 की 200 खबरें, इसी अंदाज में</li><li>हर खबर के साथ जगह, नदी, इतिहास और नक्शा</li><li>200 MCQ, व्याख्या सहित</li><li>आखिरी दिन की रिवीजन किट: कौन, कहाँ, कब, पहली बार</li><li>सबसे जरूरी 50 खबरों पर अलग निशान</li></ul><div class="box">जनवरी 2027 में आ रही है।<br>सबसे पहले खबर Telegram पर: t.me/pahadpariksha</div><small>रोज का करेंट अफेयर्स, मॉक टेस्ट और पिछले प्रश्नपत्र मुफ्त: pahadpariksha.in<br>यह PDF मुफ्त है। दोस्तों को भेज सकते हैं, पर इसे बेचना या बदलकर अपने नाम से छापना मना है।</small></section>''')
    P = [p.replace('</section>', f'<span class="pn">{i+1}</span></section>') if 0 < i < len(P) - 1 else p for i, p in enumerate(P)]
    to_pdf('<!doctype html><html lang="hi"><meta charset="utf-8"><title>उत्तराखंड 2026: 20 खबरें और 50 फैक्ट | पहाड़ परीक्षा</title><style>' + CSS + '</style>' + ''.join(P) + '</html>', out)
    return len(P)
if __name__ == '__main__':
    out = str(ROOT / 'store-out/Uttarakhand-2026-Free-20-Topics.pdf'); print(build_sample(out), out)
