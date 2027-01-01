# Tribute reel + pin, 11 January. Usage: python3 social/stories/kirtinagar-1948/mk.py out_prefix
import os,sys,shutil,subprocess,tempfile,urllib.request,wave,numpy as np
from playwright.sync_api import sync_playwright
here=os.path.dirname(os.path.abspath(__file__));out=os.path.abspath(sys.argv[1]);os.chdir(tempfile.mkdtemp());shutil.copy(here+'/r.html','.')
for f in ('mukta/Mukta-Regular','mukta/Mukta-SemiBold','khand/Khand-Bold'): urllib.request.urlretrieve(f'https://raw.githubusercontent.com/google/fonts/main/ofl/{f}.ttf',f.split('/')[1]+'.ttf')
D,F,sr=35,30,44100;n=D*sr;t=np.arange(n)/sr;a=np.zeros(n)
def pad(s,e,fs,v):
    env=np.clip((t-s)/2.5,0,1)*np.clip((e-t)/2.5,0,1)
    for f in fs: a[:]+=v*env*(np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*1.003*t)+.2*np.sin(4*np.pi*f*t))
def bell(s,f,v):
    x=np.maximum(t-s,0);a[:]+=(t>=s)*v*np.exp(-1.1*x)*(np.sin(2*np.pi*f*x)+.5*np.sin(2*np.pi*f*2.01*x)*np.exp(-x)+.2*np.sin(2*np.pi*f*2.99*x)*np.exp(-2*x))*np.minimum(1,x*200)
pad(-3,14,(146.8,220,174.6),.055);pad(12,22,(146.8,220),.05);pad(20,31,(146.8,233.1,174.6),.055);pad(28,37.5,(146.8,220,185,293.7),.055)
bell(16.4,293.7,.22);bell(17.2,220,.22);bell(30.4,293.7,.18)
a*=np.clip((D-t)/2,0,1);a*=.8/max(.8,abs(a).max())
w=wave.open('a.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((a*32767).astype('<i2').tobytes());w.close()
url='file://'+os.path.abspath('r.html')
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1000,'height':1500});g.goto(url+'#pin');g.evaluate('document.fonts.ready');g.wait_for_timeout(500);g.screenshot(path=out+'-pin.png')
    g=b.new_page(viewport={'width':1080,'height':1920});g.goto(url);g.evaluate('document.fonts.ready');g.wait_for_timeout(500)
    if len(sys.argv)>2:
        for s in map(float,sys.argv[2].split(',')): g.evaluate(f'draw({s})');g.screenshot(path=f'{out}-{s}.png')
        sys.exit()
    ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate',str(F),'-i','-','-i','a.wav','-c:v','libx264','-crf','22','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-shortest','-movflags','+faststart',out+'-reel.mp4'],stdin=subprocess.PIPE)
    for i in range(D*F): g.evaluate(f'draw({i/F})');ff.stdin.write(g.screenshot(type='jpeg',quality=92))
    ff.stdin.close();ff.wait()
