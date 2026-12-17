"""1200x630 share images for the asset pages: title on the left, the sheet itself on the right."""
import os
from kit_base import CSS_F, LOGO, KIT, chrome
P = [('blank-map', 'उत्तराखंड का<br>रिक्त मानचित्र', 'ज़िले, नदियाँ और उत्तर · मुफ़्त PDF', ['districts-blank-hi', 'rivers-blank-hi']), ('rivers', 'उत्तराखंड का<br>नदी मानचित्र', '14 नदियाँ और पंच प्रयाग · A3 PDF', ['river-hi']),
     ('timeline', 'उत्तराखंड का<br>इतिहास', 'एक पन्ने पर 29 घटनाएँ · A3 PDF', ['timeline-hi']), ('interactive', 'उत्तराखंड के<br>13 ज़िले', 'इंटरैक्टिव मानचित्र और डेटा', ['districts-hi']),
     ('resources', 'मुफ़्त मानचित्र,<br>पोस्टर और डेटा', 'उत्तराखंड · शिक्षकों और वेबसाइटों के लिए', ['districts-hi', 'timeline-hi'])]
for n, t, s, im in P:
    pics = ''.join(f'<img class="s" src="file://{os.path.abspath("out/kit")}/{x}.png" style="right:{40 + i * 250}px;top:{48 + i * 46}px;z-index:{2 - i}">' for i, x in enumerate(im))
    h = os.path.abspath(f'out/kit/og-{n}.html')
    open(h, 'w').write(f'<!doctype html><meta charset=utf-8><style>{CSS_F}body{{margin:0;width:1200px;height:630px;overflow:hidden;background:#0f3b2c;color:#fff;font-family:K;position:relative}}.s{{position:absolute;width:{440 if len(im) == 1 else 370}px;border-radius:10px;box-shadow:0 14px 40px #0008}}.t{{position:absolute;left:56px;top:150px;width:560px}}b{{font-size:{62 if n != "resources" else 54}px;line-height:1.32}}p{{font-size:27px;color:#ffe08a;margin:18px 0 0;max-width:500px}}.l{{position:absolute;left:56px;top:52px;display:flex;gap:14px;align-items:center;font-size:27px;font-weight:700}}.l img{{width:58px;border-radius:10px}}</style><div class=l><img src="data:image/png;base64,{LOGO}">पहाड़ परीक्षा</div><div class=t><b>{t}</b><p>{s}</p></div>{pics}')
    chrome([f'--screenshot={os.path.abspath("out/kit")}/og-{n}.png', '--window-size=1200,630', 'file://' + h]); os.system(f'convert out/kit/og-{n}.png -quality 86 {KIT}/og-{n}.jpg')
