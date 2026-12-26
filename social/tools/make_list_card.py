# Simple daily format: one JSON list of exactly 7 rows -> quiz reel (23 s, 1080x1920) + pin (1000x1500)
# Usage: python3 social/tools/make_list_card.py social/lists/<slug>.json out_prefix
import json,subprocess,numpy as np,wave
from playwright.sync_api import sync_playwright
import sys,os,shutil,tempfile,urllib.request
src=open(sys.argv[1],encoding='utf-8').read();out=os.path.abspath(sys.argv[2]);here=os.path.dirname(os.path.abspath(__file__))
html=open(here+'/list_card.html',encoding='utf-8').read().replace('/*DATA*/',src)
os.chdir(tempfile.mkdtemp());shutil.copy(here+'/logo-238.png','.');open('p.html','w',encoding='utf-8').write(html);url='file://'+os.path.abspath('p.html')
for f in ('mukta/Mukta-Bold','mukta/Mukta-Regular','mukta/Mukta-SemiBold','khand/Khand-Bold'): urllib.request.urlretrieve('https://raw.githubusercontent.com/google/fonts/main/ofl/%s.ttf'%f,f.split('/')[1]+'.ttf')
S0=json.loads(src).get('start',1.2);D=21.8+S0;F=30;sr=44100
a=np.zeros(int(D*sr))
def tone(t,f,d,v,k):
    n=int(d*sr);x=np.arange(n)/sr;i=int(t*sr);a[i:i+n]+=v*np.sin(2*np.pi*f*x)*np.exp(-k*x)*np.minimum(1,x*400)
for i in range(7):
    s=S0+i*2.5
    for j in range(3): tone(s+.3+j*.5,1100,.06,.13,70)
    tone(s+1.8,784,.6,.2,7); tone(s+1.9,1175,.6,.16,7)
for j,f in enumerate((523,659,784,1047)): tone(S0+18+j*.11,f,1,.16,4)
w=wave.open('a.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((np.clip(a,-1,1)*32767).astype('<i2').tobytes());w.close()
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':1000,'height':1500});g.goto(url+'#pin');g.evaluate('document.fonts.ready');g.wait_for_timeout(500);g.screenshot(path=out+'-pin.png')
    g=b.new_page(viewport={'width':1080,'height':1920});g.goto(url);g.evaluate('document.fonts.ready');g.wait_for_timeout(500)
    ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate',str(F),'-i','-','-i','a.wav','-c:v','libx264','-crf','20','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-ar','44100','-shortest','-movflags','+faststart',out+'-reel.mp4'],stdin=subprocess.PIPE)
    for i in range(int(D*F)):
        g.evaluate(f'draw({i/F})'); ff.stdin.write(g.screenshot(type='jpeg',quality=93))
    ff.stdin.close();ff.wait()
