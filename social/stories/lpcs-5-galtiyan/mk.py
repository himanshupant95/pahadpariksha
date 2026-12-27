import numpy as np,wave,subprocess,sys
from playwright.sync_api import sync_playwright
F,sr=30,44100
stills=sys.argv[1:]==['s']
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--allow-file-access-from-files']);g=b.new_page(viewport={'width':1080,'height':1920});g.goto('file:///home/claude/reel/r.html');g.evaluate('draw(0)');g.evaluate('document.fonts.ready');
    for t in (4,8,13,18,23): g.evaluate(f'draw({t})')
    g.evaluate('Promise.all([...document.fonts].map(f=>f.load()))');g.wait_for_timeout(400)
    D=g.evaluate('D');T=g.evaluate('T')
    if stills:
        from PIL import Image;import io
        ts=[1.5]+[T['HK']+i*T['S']+x for i,x in ((0,1.2),(0,4.2),(1,4.2),(2,4.2),(3,4.2),(4,4.2))]+[D-1];c=Image.new('RGB',(4*440,2*782))
        for i,t in enumerate(ts): g.evaluate(f'draw({t})');c.paste(Image.open(io.BytesIO(g.screenshot(type='jpeg'))).resize((436,775)),(i%4*440,i//4*782))
        c.save('st.jpg');sys.exit()
    N=int(D*sr);a=np.zeros(N);R=np.random.default_rng(4)
    def add(t,x): i=int(t*sr);x=x[:max(0,N-i)];a[i:i+len(x)]+=x
    tone=lambda f,d,v,k:v*np.sin(2*np.pi*f*np.arange(int(d*sr))/sr)*np.exp(-k*np.arange(int(d*sr))/sr)*np.minimum(1,np.arange(int(d*sr))/150)
    def noise(d,v,lo=9):
        x=R.standard_normal(int(d*sr));x=x-np.convolve(x,np.ones(lo)/lo,'same');return v*x*np.sin(np.pi*np.linspace(0,1,len(x)))**.6
    beat=.5875;seq=[146.8,146.8,174.6,130.8]
    for i in range(int(D/beat)):
        n=int(.22*sr);u=np.arange(n)/sr;add(i*beat,.42*np.sin(2*np.pi*(48*u+4*(1-np.exp(-30*u))))*np.exp(-14*u))
        add(i*beat+beat/2,noise(.04,.05));f=seq[i//4%4]
        for m in (1,1.5,2): add(i*beat,tone(f*m*(2 if i%2 else 1),.6,.045,5))
    add(.35,noise(.5,.10,5))
    for i in range(5):
        s=T['HK']+i*T['S'];add(s,noise(.18,.07,30))
        for j in range(3): add(s+j*T['TH']/3,tone(1250,.06,.16,60))
        add(s+T['TH'],noise(.2,.2,5));add(s+T['TH']+.2,noise(.2,.17,5));add(s+T['TH']+.45,noise(.35,.09,6))
        add(s+T['TH']+.8,tone(880,.5,.13,7)+0);add(s+T['TH']+.9,tone(1318.5,.6,.12,6))
    for q,f in enumerate((587,740,880,1175)): add(D-3.8+q*.11,tone(f,.9,.1,4))
    x=np.arange(N)/sr;a*=np.minimum(1,(D-x)/.8);a=np.tanh(a*1.3);a=a/abs(a).max()*.85
    w=wave.open('a.wav','wb');w.setparams((1,2,sr,0,'NONE',''));w.writeframes((a*32767).astype('<i2').tobytes());w.close()
    ff=subprocess.Popen('ffmpeg -y -loglevel error -f image2pipe -c:v mjpeg -r 30 -i - -i a.wav -c:v libx264 -crf 19 -preset medium -pix_fmt yuv420p -c:a aac -b:a 160k -shortest -movflags +faststart out.mp4'.split(),stdin=subprocess.PIPE)
    for k in range(round(D*F)): g.evaluate(f'draw({k/F})');ff.stdin.write(g.screenshot(type='jpeg',quality=93))
    ff.stdin.close();ff.wait();print(D)
