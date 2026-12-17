"""Print-ready Uttarakhand map kit (Hindi + English): outline, district and river practice sheets with answer sheets, A3 river poster,
plus the light vector files used by the interactive map and the open-data page.
  python3 kit.py   -> public/maps/kit/*, src/data/uk-map.json, public/data/uttarakhand-districts.geojson
Boundaries: Census 2011 districts (DataMeet, CC BY 4.0). Rivers: OpenStreetMap (ODbL). Relief: NASA SRTM."""
import sys, os, io, json, base64, subprocess, math, re
sys.argv = [sys.argv[0], 'none']
from geo_ch345 import *
import qrcode, shapely
from pypdf import PdfReader, PdfWriter

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'))
KIT = ROOT + '/public/maps/kit'; DATA = ROOT + '/public/data'
os.makedirs(KIT, exist_ok=True); os.makedirs(DATA, exist_ok=True); os.makedirs('out/kit', exist_ok=True)
F = FONT_DIR; LAT = '/home/claude/maps/node_modules/@fontsource/noto-sans/files/'

# n, census name, slug, hi, en, HQ hi, HQ en, HQ lon/lat, division, label offset (px on 1120-wide map)
D = [(1, 'Uttarkashi', 'uttarkashi', 'उत्तरकाशी', 'Uttarkashi', 'उत्तरकाशी', 'Uttarkashi', 78.443, 30.727, 'G'),
     (2, 'Dehradun', 'dehradun', 'देहरादून', 'Dehradun', 'देहरादून', 'Dehradun', 78.032, 30.316, 'G'),
     (3, 'Tehri Garhwal', 'tehri-garhwal', 'टिहरी गढ़वाल', 'Tehri Garhwal', 'नई टिहरी', 'New Tehri', 78.480, 30.378, 'G'),
     (4, 'Rudraprayag', 'rudraprayag', 'रुद्रप्रयाग', 'Rudraprayag', 'रुद्रप्रयाग', 'Rudraprayag', 78.981, 30.287, 'G'),
     (5, 'Chamoli', 'chamoli', 'चमोली', 'Chamoli', 'गोपेश्वर', 'Gopeshwar', 79.320, 30.410, 'G'),
     (6, 'Hardwar', 'haridwar', 'हरिद्वार', 'Haridwar', 'हरिद्वार', 'Haridwar', 78.164, 29.946, 'G'),
     (7, 'Garhwal', 'pauri-garhwal', 'पौड़ी गढ़वाल', 'Pauri Garhwal', 'पौड़ी', 'Pauri', 78.780, 30.150, 'G'),
     (8, 'Pithoragarh', 'pithoragarh', 'पिथौरागढ़', 'Pithoragarh', 'पिथौरागढ़', 'Pithoragarh', 80.218, 29.583, 'K'),
     (9, 'Bageshwar', 'bageshwar', 'बागेश्वर', 'Bageshwar', 'बागेश्वर', 'Bageshwar', 79.771, 29.838, 'K'),
     (10, 'Almora', 'almora', 'अल्मोड़ा', 'Almora', 'अल्मोड़ा', 'Almora', 79.659, 29.597, 'K'),
     (11, 'Champawat', 'champawat', 'चंपावत', 'Champawat', 'चंपावत', 'Champawat', 80.091, 29.336, 'K'),
     (12, 'Nainital', 'nainital', 'नैनीताल', 'Nainital', 'नैनीताल', 'Nainital', 79.463, 29.380, 'K'),
     (13, 'Udham Singh Nagar', 'udham-singh-nagar', 'ऊधम सिंह नगर', 'Udham Singh Nagar', 'रुद्रपुर', 'Rudrapur', 79.400, 28.980, 'K')]
LABPOS = {1: (78.45, 30.98), 2: (77.97, 30.50), 3: (78.58, 30.49), 4: (79.03, 30.60), 5: (79.60, 30.55), 6: (77.98, 29.83), 7: (78.80, 29.86), 8: (80.36, 30.12), 9: (79.86, 30.02), 10: (79.42, 29.68), 11: (80.00, 29.20), 12: (79.36, 29.25), 13: (79.80, 28.93)}
FILL = {1: '#cfe8d5', 2: '#e3efc0', 3: '#f6e7b4', 4: '#ddd6f3', 5: '#c4e1f2', 6: '#f3cfd0', 7: '#cbd9f4', 8: '#f9dcc0', 9: '#e6f2bd', 10: '#f8cfa9', 11: '#cfe6e0', 12: '#f7e6a3', 13: '#efc6b4'}
# n, hi, en, lon, lat, system, source hi/en, joins hi/en   (facts: /geography/rivers-drainage/)
R = [(1, 'यमुना', 'Yamuna', 78.12, 30.66, 'yam', 'यमुनोत्री (चंपासर) हिमनद, बंदरपूँछ', 'Yamunotri (Champasar) Glacier, Bandarpunch', 'प्रयागराज में गंगा से', 'the Ganga at Prayagraj'),
     (2, 'टोंस', 'Tons', 77.88, 30.93, 'yam', 'सुपिन और रूपिन का संगम, नैटवार', 'Supin and Rupin meet near Naitwar', 'कालसी के पास यमुना से', 'the Yamuna near Kalsi'),
     (3, 'भागीरथी', 'Bhagirathi', 78.62, 30.86, 'bha', 'गोमुख, गंगोत्री हिमनद', 'Gaumukh, Gangotri Glacier', 'देवप्रयाग में अलकनंदा से', 'the Alaknanda at Devprayag'),
     (4, 'भिलंगना', 'Bhilangana', 78.70, 30.50, 'bha', 'खतलिंग हिमनद', 'Khatling Glacier', 'टिहरी में भागीरथी से', 'the Bhagirathi at Tehri'),
     (5, 'अलकनंदा', 'Alaknanda', 79.43, 30.43, 'ala', 'सतोपंथ और भागीरथ खरक हिमनद', 'Satopanth and Bhagirath Kharak glaciers', 'देवप्रयाग में भागीरथी से', 'the Bhagirathi at Devprayag'),
     (6, 'धौलीगंगा', 'Dhauliganga', 79.75, 30.62, 'ala', 'नीति दर्रे के पास', 'Near Niti Pass', 'विष्णुप्रयाग में अलकनंदा से', 'the Alaknanda at Vishnuprayag'),
     (7, 'मंदाकिनी', 'Mandakini', 79.03, 30.47, 'ala', 'चोराबाड़ी हिमनद, केदारनाथ', 'Chorabari Glacier, Kedarnath', 'रुद्रप्रयाग में अलकनंदा से', 'the Alaknanda at Rudraprayag'),
     (8, 'पिंडर', 'Pindar', 79.55, 30.07, 'ala', 'पिंडारी हिमनद', 'Pindari Glacier', 'कर्णप्रयाग में अलकनंदा से', 'the Alaknanda at Karnaprayag'),
     (9, 'गंगा', 'Ganga', 78.22, 30.03, 'gan', 'देवप्रयाग: भागीरथी और अलकनंदा', 'Devprayag: Bhagirathi and Alaknanda', 'हरिद्वार के बाद मैदान में', 'flows into the plains after Haridwar'),
     (10, 'रामगंगा (पश्चिमी)', 'Ramganga (West)', 79.22, 29.93, 'ram', 'दूधातोली श्रेणी', 'Dudhatoli range', 'कन्नौज के पास गंगा से', 'the Ganga near Kannauj'),
     (11, 'कोसी', 'Kosi', 79.36, 29.52, 'ram', 'धारपानी धार, कौसानी के पास', 'Dharpani ridge near Kausani', 'उत्तर प्रदेश में रामगंगा से', 'the Ramganga in Uttar Pradesh'),
     (12, 'सरयू', 'Saryu', 79.88, 29.70, 'kal', 'सरमूल, बागेश्वर', 'Sarmul, Bageshwar', 'पंचेश्वर में काली से', 'the Kali at Pancheshwar'),
     (13, 'गोरी गंगा', 'Goriganga', 80.25, 30.08, 'kal', 'मिलम हिमनद', 'Milam Glacier', 'जौलजीबी में काली से', 'the Kali at Jauljibi'),
     (14, 'काली', 'Kali', 80.68, 29.78, 'kal', 'कालापानी, लिपुलेख के पास', 'Kalapani near Lipulekh', 'टनकपुर से शारदा, फिर घाघरा में', 'called Sharda from Tanakpur, joins the Ghaghara')]
SYS_EN = {'yam': 'Yamuna–Tons', 'bha': 'Bhagirathi', 'ala': 'Alaknanda', 'gan': 'Ganga (after Devprayag)', 'ram': 'Ramganga–Kosi–Gaula', 'kal': 'Kali (Sharda)–Saryu–Gori'}
SYS_HI = {'yam': 'यमुना–टोंस', 'bha': 'भागीरथी', 'ala': 'अलकनंदा', 'gan': 'गंगा (देवप्रयाग के बाद)', 'ram': 'रामगंगा–कोसी–गौला', 'kal': 'काली (शारदा)–सरयू–गोरी'}
PRA = [('विष्णुप्रयाग', 'Vishnuprayag', 'धौलीगंगा', 'Dhauliganga'), ('नंदप्रयाग', 'Nandprayag', 'नंदाकिनी', 'Nandakini'), ('कर्णप्रयाग', 'Karnaprayag', 'पिंडर', 'Pindar'), ('रुद्रप्रयाग', 'Rudraprayag', 'मंदाकिनी', 'Mandakini'), ('देवप्रयाग', 'Devprayag', 'भागीरथी', 'Bhagirathi')]

# ---- simplified districts that keep shared borders ----
geoms = {r.DISTRICT: r.geometry for _, r in d.iterrows()}
# close the hair-thin gaps between neighbouring districts in the source file, so no specks appear in print
fill = lambda g: unary_union([Polygon(p.exterior) for p in (g.geoms if g.geom_type == 'MultiPolygon' else [g])])
outer = max(fill(unary_union([geoms[x[1]] for x in D]).buffer(250).buffer(-250)).geoms, key=lambda p: p.area) if fill(unary_union([geoms[x[1]] for x in D]).buffer(250).buffer(-250)).geom_type == 'MultiPolygon' else fill(unary_union([geoms[x[1]] for x in D]).buffer(250).buffer(-250))
order, used = [], None
for i, x in enumerate(D):
    others = unary_union([geoms[y[1]] for j, y in enumerate(D) if j != i])
    g = geoms[x[1]].buffer(260).intersection(outer).difference(others)
    if used is not None: g = g.difference(used)
    g = max(g.geoms, key=lambda p: p.area) if g.geom_type != 'Polygon' else g
    g = Polygon(g.exterior); used = g if used is None else used.union(g); order.append(g)
rest = outer.difference(used)
for bit in (rest.geoms if hasattr(rest, 'geoms') else [rest]):   # leftovers go to the district they touch most
    if bit.is_empty: continue
    k = max(range(13), key=lambda j: order[j].buffer(5).intersection(bit.boundary).length); order[k] = order[k].union(bit.buffer(.5)).buffer(0)
order = [max(g.geoms, key=lambda p: p.area) if g.geom_type == 'MultiPolygon' else g for g in order]
lost = outer.area - unary_union(order).area; print('gap left km2', round(lost / 1e6, 2), 'area km2', round(unary_union(order).area / 1e6))
def simp(tol): return dict(zip([x[0] for x in D], shapely.coverage_simplify(np.array(order, dtype=object), tol)))
FINE, MID, LITE = simp(120), simp(350), simp(700)
biggest = lambda g: max(g.geoms, key=lambda p: p.area) if g.geom_type == 'MultiPolygon' else g
clean = lambda dct: Polygon(biggest(unary_union([g.buffer(8) for g in dct.values()])).exterior).buffer(-8)
UKF, UKM = clean(FINE), clean(MID)

W = 1120
fr = Frame(uk.bounds, W, pad=6000); H = fr.h
view = box(fr.minx, fr.maxy - H / fr.k, fr.maxy * 0 + fr.minx + W / fr.k, fr.maxy)
sysr, minor = classify_rivers(view)
def rivers(one=None, w=2.6, names=True, lang='hi', num=False, ht='#fff'):
    o = []
    for s, items in sysr.items():
        g = unary_union([x[1] for x in items]).intersection(ukb).simplify(90)
        o.append(f'<path d="{fr.path(g)}" fill="none" stroke="{one or SYS[s][1]}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"/>')
    for n, hi, en, lo, la, s, *_ in R:
        key = 'रामगंगा' if n == 10 else hi; p = Point(*TO_UTM.transform(lo, la))
        g = min((g for hh, g in sysr[s] if hh == key), key=lambda q: q.distance(p)); sp = g.project(p)
        if num:
            x, y = fr.xy(*g.interpolate(sp).coords[0]); o.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="13" fill="#b91c1c" stroke="#fff" stroke-width="2"/>' + text(x, y + 5, n, 14, 700, '#fff', halo=None))
        elif names:
            a, c = g.interpolate(max(sp - 2500, 0)), g.interpolate(min(sp + 2500, g.length)); (ax, ay), (cx, cy) = fr.xy(a.x, a.y), fr.xy(c.x, c.y)
            ang = math.degrees(math.atan2(cy - ay, cx - ax)); ang = ang - 180 if ang > 90 else ang + 180 if ang < -90 else ang
            x, y = fr.xy(*g.interpolate(sp).coords[0])
            o.append(f'<g transform="translate({x:.1f},{y:.1f}) rotate({ang:.1f})">' + text(0, -6, (hi if lang == 'hi' else en), 15, 700, SYS[s][1], halo=ht, halo_w=4) + '</g>')
    return ''.join(o)
def dist(fill=None, stroke='#475569', sw=1.3, dash=''):
    return ''.join(f'<path d="{fr.path(FINE[x[0]])}" fill="{(fill or {}).get(x[0], "#fff")}" stroke="{stroke}" stroke-width="{sw}" {dash} stroke-linejoin="round"/>' for x in D)
OUT = lambda sw=2.6: f'<path d="{fr.path(UKF)}" fill="none" stroke="#0f172a" stroke-width="{sw}" stroke-linejoin="round"/>'
def around(lang):
    T = (((77.80, 31.22), 'हिमाचल प्रदेश', 'Himachal Pradesh'), ((78.30, 29.28), 'उत्तर प्रदेश', 'Uttar Pradesh'), ((80.62, 29.45), 'नेपाल', 'Nepal'), ((80.15, 31.08), 'तिब्बत (चीन)', 'Tibet (China)'))
    return ''.join(text(*fr.ll(*p), hi if lang == 'hi' else en, 17, 600, '#94a3b8', halo=None, extra='letter-spacing="1.5"') for p, hi, en in T)
def labels(lang, hq=True):
    o = []
    for n, _, _, hi, en, hhi, hen, lo, la, dv in D:
        x, y = fr.ll(*LABPOS[n]); nm = hi if lang == 'hi' else en
        parts = nm.split(' ') if n in (3, 7) else [nm]
        o += [text(x, y + i * 20, p, 17, 700, '#0f172a', halo='#fff', halo_w=4) for i, p in enumerate(parts)]
        if hq:
            x, y = fr.ll(lo, la); o.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="4.6" fill="#b91c1c" stroke="#fff" stroke-width="1.6"/>')
            if (hhi if lang == 'hi' else hen) != nm: o.append(text(x + (-8 if n == 13 else 8), y + 5, hhi if lang == 'hi' else hen, 13, 600, '#7f1d1d', anchor='end' if n == 13 else 'start', halo='#fff', halo_w=3))
    return ''.join(o)
nums = ''.join((lambda p: f'<circle cx="{p[0]:.1f}" cy="{p[1]:.1f}" r="17" fill="#fff" stroke="#14532d" stroke-width="2"/>' + text(p[0], p[1] + 6, n, 17, 700, '#14532d', halo=None))(fr.ll(*LABPOS[n])) for n, *_ in D)
def extras(lang):
    s = scalebar(fr, 20, H - 46, 50, (0, 25, 50)); na = north_arrow(W - 40, 90, 1.0)
    return (s if lang == 'hi' else s.replace('किमी', 'km')) + (na if lang == 'hi' else na.replace('>उ<', '><'))
svg = lambda body, w=W, h=H: f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h:.0f}" width="100%">{body}</svg>'

from kit_base import *
U = '/gk/uttarakhand-blank-map/'; UR = '/gk/uttarakhand-river-map/'
for L in ('hi', 'en'):
    hi = L == 'hi'; t = lambda a, b: a if hi else b; m = lambda b: f'<div class="map">{svg(b)}</div>'
    lines = lambda n: '<ol class="ln">' + ''.join(f'<li><b>{i}.</b><i></i></li>' for i in range(1, n + 1)) + '</ol>'
    p1 = page(L, t('उत्तराखंड: रूपरेखा मानचित्र', 'Uttarakhand: Outline Map'), t('केवल राज्य की सीमा। ज़िले, नदियाँ, चोटियाँ, जो चाहें भरिए।', 'State border only. Add districts, rivers, peaks or anything you are studying.'), m(f'<path d="{fr.path(UKF)}" fill="#fff" stroke="#0f172a" stroke-width="2.8" stroke-linejoin="round"/>' + extras(L)) + f'<div class="nt">{"".join("<i></i>" for _ in range(7))}</div>', U, True)
    p2 = page(L, t('अभ्यास 1: 13 ज़िले पहचानिए', 'Practice 1: Name the 13 Districts'), t('संख्या देखकर ज़िले का नाम लिखिए। साथ में मुख्यालय भी लिखें।', 'Write the district name for each number. Add its headquarters too.'), m(dist() + OUT() + nums + extras(L)) + lines(13), U, True)
    tb = lambda rows: f'<table><tr><th>#</th><th>{t("ज़िला", "District")}</th><th>{t("मुख्यालय", "Headquarters")}</th><th>{t("मंडल", "Division")}</th></tr>' + ''.join(f'<tr><td>{x[0]}</td><td><b>{x[3] if hi else x[4]}</b></td><td>{x[5] if hi else x[6]}</td><td>{t("गढ़वाल", "Garhwal") if x[9] == "G" else t("कुमाऊँ", "Kumaon")}</td></tr>' for x in rows) + '</table>'
    p3 = page(L, t('उत्तर 1: ज़िले और मुख्यालय', 'Answer 1: Districts and Headquarters'), t('गढ़वाल मंडल में 7 और कुमाऊँ मंडल में 6 ज़िले। लाल बिंदु: ज़िला मुख्यालय।', 'Seven districts in Garhwal division, six in Kumaon. Red dots mark district headquarters.'), m(around(L) + dist(FILL, '#fff', 2) + OUT() + labels(L) + extras(L)) + f'<div class="two">{tb(D[:7])}{tb(D[7:])}</div>', U)
    p4 = page(L, t('अभ्यास 2: 14 नदियाँ पहचानिए', 'Practice 2: Name the 14 Rivers'), t('लाल संख्या वाली नदी का नाम और उसका उद्गम लिखिए।', 'Write the name of each numbered river and where it rises.'), m(dist(stroke='#cbd5e1', sw=1) + rivers('#2563eb', 2.2, num=True) + OUT() + extras(L)) + lines(14), U, True)
    rt = lambda rows: f'<table><tr><th>#</th><th>{t("नदी", "River")}</th><th>{t("उद्गम", "Source")}</th><th>{t("कहाँ मिलती है", "Joins")}</th></tr>' + ''.join(f'<tr><td>{x[0]}</td><td><b>{x[1] if hi else x[2]}</b></td><td>{x[6] if hi else x[7]}</td><td>{x[8] if hi else x[9]}</td></tr>' for x in rows) + '</table>'
    leg = '<div class="lg">' + ''.join(f'<span style="--c:{SYS[s][1]}">{(SYS_HI if hi else SYS_EN)[s]}</span>' for s in SYS) + '</div>'
    prs = '<div class="pr">' + ''.join(f'<div><b>{a if hi else b}</b>{t("अलकनंदा", "Alaknanda")} + {c if hi else e}</div>' for a, b, c, e in PRA) + '</div>'
    dots = ''.join((lambda p: f'<circle cx="{p[0]:.1f}" cy="{p[1]:.1f}" r="5" fill="#facc15" stroke="#1d4ed8" stroke-width="2"/>')(fr.ll(lo, la)) for _, lo, la in PRAYAG)
    p5 = page(L, t('उत्तर 2: नदियाँ, उद्गम और संगम', 'Answer 2: Rivers, Sources and Confluences'), t('हर रंग एक नदी तंत्र है। पीले बिंदु: पंच प्रयाग।', 'Each colour is one river system. Yellow dots mark the Panch Prayag.'), m(around(L) + dist({i: '#f8fafc' for i in range(1, 14)}, '#cbd5e1', 1) + rivers(lang=L) + dots + OUT(2) + extras(L)).replace('class="map"', 'class="map sm"') + leg + rt(R), U)
    pdf(f'uttarakhand-blank-map-kit-{L}', [p1, p2, p3, p4, p5], title=t('उत्तराखंड अभ्यास मानचित्र किट', 'Uttarakhand Blank Map Kit: outline, districts, rivers'))
    for i, nm in enumerate(('outline', 'districts-blank', 'districts', 'rivers-blank', 'rivers'), 1):
        r = PdfReader(f'{KIT}/uttarakhand-blank-map-kit-{L}.pdf'); w = PdfWriter(); w.add_page(r.pages[i - 1]); w.compress_identical_objects(remove_duplicates=True, remove_unreferenced=True); w.add_metadata({'/Title': f'Uttarakhand map: {nm} ({L}) - pahadpariksha.in'}); w.write(f'{KIT}/uttarakhand-{nm}-{L}.pdf')
        png(f'{nm}-{L}', f'uttarakhand-blank-map-kit-{L}', i, 1800)
    # A3 river poster with relief
    rel = relief_b64(fr, W, H, mode='grey', quality=88, S=3)
    bg = f'<defs><clipPath id="c"><path d="{fr.path(UKF)}"/></clipPath></defs><image href="data:image/jpeg;base64,{rel}" width="{W}" height="{H:.1f}" preserveAspectRatio="none" clip-path="url(#c)"/>'
    mn = unary_union(minor).intersection(ukb).simplify(150)
    body = bg + f'<path d="{fr.path(mn)}" fill="none" stroke="#64748b" stroke-width=".5" opacity=".55"/>' + dist({i: 'none' for i in range(1, 14)}, '#64748b', .9, 'stroke-dasharray="4 3"') + rivers(lang=L, w=3) + dots + OUT(2.2) + ''.join(text(*fr.ll(*LABPOS[n]), x if hi else y, 12, 600, '#64748b', halo='#fff', halo_w=3) for n, _, _, x, y, *_ in D) + around(L) + extras(L)
    pdf(f'uttarakhand-river-map-{L}', [page(L, t('उत्तराखंड का नदी तंत्र', 'River Systems of Uttarakhand'), t('14 प्रमुख नदियाँ, उनका उद्गम, संगम और पंच प्रयाग', '14 major rivers with their sources, confluences and the Panch Prayag'), f'<div class="map">{svg(body)}</div>' + leg + prs + f'<div class="two">{rt(R[:7])}{rt(R[7:])}</div>', UR, size='A3')], 'A3', t('उत्तराखंड का नदी मानचित्र (A3)', 'Uttarakhand River Map (A3)'))
    png(f'river-{L}', f'uttarakhand-river-map-{L}', 1, 2000)

# ---- plain editable vectors (no text, every district has an id and a title) ----
def plain(name, g, title):
    open(f'{KIT}/{name}.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H:.0f}"><title>{title}</title><desc>CC BY 4.0 pahadpariksha.in. Boundaries: Census 2011 via DataMeet (CC BY 4.0).</desc>{g}</svg>')
plain('uttarakhand-outline', f'<path id="uttarakhand" d="{fr.path(UKF)}" fill="#fff" stroke="#111" stroke-width="2"/>', 'Uttarakhand outline map')
plain('uttarakhand-districts', ''.join(f'<path id="{x[2]}" d="{fr.path(FINE[x[0]])}" fill="#fff" stroke="#111" stroke-width="1.2"><title>{x[4]}</title></path>' for x in D), 'Uttarakhand district map (13 districts)')

# ---- light paths for the interactive map + GeoJSON ----
f2 = Frame(uk.bounds, 800, pad=5000)
num1 = lambda s: re.sub(r'(\d+\.\d)\d*', r'\1', s)
json.dump(dict(w=800, h=round(f2.h), d=[dict(s=x[2], p=num1(f2.path(MID[x[0]])), x=round(f2.ll(*LABPOS[x[0]])[0]), y=round(f2.ll(*LABPOS[x[0]])[1]), hq=x[5], hqEn=x[6], en=x[4], dv=x[9]) for x in D]), open(ROOT + '/src/data/uk-map.json', 'w'), ensure_ascii=False)
back = Transformer.from_crs(CRS, 'EPSG:4326', always_xy=True)
from shapely.ops import transform
from shapely.geometry.polygon import orient
geo = {x[2]: shapely.geometry.mapping(orient(shapely.set_precision(transform(back.transform, MID[x[0]]), 0.0001), 1.0)) for x in D}
json.dump(geo, open(ROOT + '/src/data/uk-geo.json', 'w'), separators=(',', ':'))
json.dump([dict(n=x[0], hi=x[1], en=x[2], sys=x[5], src=x[6], srcEn=x[7], to=x[8], toEn=x[9]) for x in R], open(ROOT + '/src/data/uk-rivers.json', 'w'), ensure_ascii=False, indent=0)
print('map json', os.path.getsize(ROOT + '/src/data/uk-map.json') // 1024, 'KB')
