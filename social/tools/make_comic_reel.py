import cv2,numpy as np,subprocess,wave,random
from playwright.sync_api import sync_playwright
W,H,F,sr=1080,1920,30,44100
# Usage: python3 social/tools/make_comic_reel.py social/stories/<slug>/story.json out.mp4
# story.json: {"series","panels":[{"img","sec","zoom":[start,end],"focus":[x,y],"subs":[[start_sec,"html, <b>gold</b>"]]}]}
import sys,json,os,tempfile,urllib.request
story=os.path.abspath(sys.argv[1]);out=os.path.abspath(sys.argv[2]);here=os.path.dirname(os.path.abspath(__file__))
J=json.load(open(story,encoding='utf-8'));base=os.path.dirname(story)
S=[(os.path.join(base,q['img']),q['sec'],q['zoom'],q['focus'],0,[tuple(x) for x in q['subs']]) for q in J['panels']]
os.chdir(tempfile.mkdtemp());import shutil;shutil.copy(here+'/logo-238.png','logo.png')
for f in ('mukta/Mukta-Bold','khand/Khand-Bold'): urllib.request.urlretrieve('https://raw.githubusercontent.com/google/fonts/main/ofl/%s.ttf'%f,f.split('/')[1]+'.ttf')
css='''@font-face{font-family:M;src:url(Mukta-Bold.ttf)}@font-face{font-family:K;src:url(Khand-Bold.ttf)}*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;position:relative;font-family:M}
.s{position:absolute;left:70px;right:70px;top:1350px;text-align:center;font-size:70px;line-height:1.3;color:#fff;-webkit-text-stroke:14px #0a1512;paint-order:stroke fill;text-wrap:balance}.s b{color:#ffc02e}.s i{display:block;font-style:normal;font-size:42px;color:#ffc02e;margin-bottom:4px}
.h{position:absolute;left:50px;top:70px;display:flex;gap:18px;align-items:center;background:#0d382bee;border-radius:24px;padding:12px 28px 12px 14px;color:#fff}.h img{width:76px;border-radius:14px}.h b{font:44px/1.05 K;display:block;color:#ffc02e}.h span{font-size:25px}'''
def rgba(p):
    a=cv2.imread(p,-1);al=a[...,3:].astype(np.uint16);ys,xs=np.where(a[...,3]>0);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    return a[y0:y1,x0:x1,:3].astype(np.uint16),al[y0:y1,x0:x1],y0,x0
def blend(f,o,k):
    c,al,y,x=o;h,w=c.shape[:2];A=(al*int(k*256))>>8;r=f[y:y+h,x:x+w];r[:]=((c*A+r.astype(np.uint16)*(255-A))//255).astype(np.uint8)
subs=[]
with sync_playwright() as p:
    g=p.chromium.launch().new_page(viewport={'width':W,'height':H});open('t.html','w').write('')
    def shot(b,n):
        open('t.html','w').write(f'<meta charset=utf-8><style>{css}</style><body>{b}');g.goto('file://'+os.path.abspath('t.html'));g.evaluate('document.fonts.ready');g.wait_for_timeout(150);g.screenshot(path=n,omit_background=True);return rgba(n)
    head=shot('<div class=h><img src=logo.png><div><b>'+J.get('series','पहाड़ की अनसुनी')+'</b><span>pahadpariksha.in</span></div></div>','h.png')
    for i,s in enumerate(S): subs.append([(t,shot(f'<div class=s>{x}</div>',f's{i}{j}.png')) for j,(t,x) in enumerate(s[5])])
D=sum(s[1] for s in S)
# original score: soft drone + plucks + bead clicks
N=int(D*sr);x=np.arange(N)/sr;a=np.zeros(N)
for f,v in((73.4,.10),(110,.07),(146.8,.05),(220,.02)): a+=v*np.sin(2*np.pi*f*x+.6*np.sin(2*np.pi*.11*x*f/110))*(.75+.25*np.sin(2*np.pi*.13*x))
def add(t,f,d,v,k,h=(1,.4,.2)):
    n=min(int(d*sr),N-int(t*sr));u=np.arange(n)/sr;i=int(t*sr)
    for m,w in enumerate(h,1): a[i:i+n]+=v*w*np.sin(2*np.pi*f*m*u)*np.exp(-k*m*u)*np.minimum(1,u*300)
random.seed(3);sc=[293.7,349.2,392,440,523.3,587.3];seq=[0,2,3,1,0,4,3,2,5,4,3,1,2,0]
t=.4;i=0
while t<D-1.5: add(t,sc[seq[i%14]],1.8,.10,2.6);t+=1.2;i+=1
t=.1
while t<D-1: add(t,1900,.05,.09,90,(1,.7));t+=.6
c=0
for s in S: add(c,55,1.6,.4,3,(1,.5));c+=s[1]
a*=np.minimum(1,np.minimum(x/.3,(D-x)/1.5));a=a/abs(a).max()*.8
w=wave.open('a.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((a*32767).astype('<i2').tobytes());w.close()
ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(F),'-i','-','-i','a.wav','-c:v','libx264','-crf','21','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',out],stdin=subprocess.PIPE)
prev=None;e=lambda q:q*q*(3-2*q)
for si,(im,d,(z0,z1),(fx,fy),snow,_) in enumerate(S):
    src=cv2.imread(im);h,wd=src.shape[:2]
    if h<1500: src=cv2.resize(src,(1080,1920),interpolation=cv2.INTER_LANCZOS4);b=cv2.GaussianBlur(src,(0,0),2.2);src=cv2.addWeighted(src,1.6,b,-.6,0)
    h,wd=src.shape[:2];n=round(d*F)
    for k in range(n):
        q=e(k/n);z=(z0+(z1-z0)*q);s=max(W/wd,H/h)*z;ox=(wd*s-W)*fx;oy=(h*s-H)*fy
        f=cv2.warpAffine(src,np.float32([[s,0,-ox],[0,s,-oy]]),(W,H),flags=cv2.INTER_LINEAR if s<1.6 else cv2.INTER_CUBIC)
        if prev is not None and k<8: f=cv2.addWeighted(f,(k+1)/9,prev,1-(k+1)/9,0)
        last=f.copy();blend(f,head,1)
        tt=k/F;cur=[o for o in subs[si] if o[0]<=tt][-1];blend(f,cur[1],min(1,(tt-cur[0])/.2+.15))
        ff.stdin.write(f.tobytes())
    prev=last
ff.stdin.close();ff.wait()
