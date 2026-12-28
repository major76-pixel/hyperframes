# Soundtrack: own dark-ambient score (synth) + sound effects + voice-over -> out/mix.wav
import json,os,subprocess,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SR=44100;TL=json.load(open("timeline.json"));N=int(TL["dur"]*SR);t=np.arange(N)/SR;rs=np.random.RandomState(4)
def load(p):
    x=np.frombuffer(subprocess.check_output(["ffmpeg","-v","error","-i",p,"-f","f32le","-ac","2","-ar",str(SR),"-"]),np.float32).reshape(-1,2).astype(float);return x
def flt(x,f,k,o=2): return sosfilt(butter(o,np.array(f)/(SR/2),k,output="sos"),x,axis=0)
def env(P): return np.interp(t,[p[0] for p in P],[p[1] for p in P])
def put(b,x,at,g=1,fi=.01,fo=.15):
    i=int(at*SR);x=x[:max(0,N-i)].copy()
    n=len(x);a,c=min(int(fi*SR),n),min(int(fo*SR),n);x[:a]*=np.linspace(0,1,a)[:,None];x[n-c:]*=np.linspace(1,0,c)[:,None];b[i:i+n]+=x*g
def norm(x,p=.7): return x/np.abs(x).max()*p
def loop(x,s,xf=.8):
    k=int(xf*SR);n=int(s*SR);o=np.zeros((n+len(x),2));w=np.linspace(0,1,k)[:,None]**.5;y=x.copy();y[:k]*=w;y[-k:]*=w[::-1];i=0
    while i<n:o[i:i+len(y)]+=y;i+=len(y)-k
    return o[:n]
ir=rs.randn(int(4.5*SR),2)*np.exp(-np.arange(int(4.5*SR))/SR*1.5)[:,None];ir=flt(ir,2600,"low");ir/=np.sqrt((ir**2).sum(0))
rev=lambda x:np.stack([fftconvolve(x[:,c],ir[:,c])[:len(x)] for c in(0,1)],1)
# --- music: beating drones, slow swells, sub hits, rising cluster at the end
def drone(f,sp,ph):
    o=np.zeros((N,2))
    for h,a in((1,1),(2,.55),(3,.30),(4,.16),(5,.10),(6.02,.05)):
        for c in(0,1):o[:,c]+=a*np.sin(2*np.pi*f*h*t*(1+(c-.5)*sp)+ph*h+.6*np.sin(2*np.pi*.07*h*t+c))
    return o
mus=np.zeros((N,2))
for f,g,P in((41.2,.5,[(0,.8),(3,1),(9.4,.9),(13,.35),(17.5,.6),(23.5,1.1),(35.6,1),(36,.2),(41,.3),(41.2,1),(61,1)]),(61.7,.28,[(0,.3),(9,1),(13,.3),(22.5,.8),(27.5,1),(35.6,.9),(36,.2),(41,1),(61,.8)]),(82.4,.2,[(0,.5),(6,.8),(12,.5),(13,1),(17,.6),(29,1),(35.6,.6),(36.5,.9),(41,.5),(46,.9),(54.4,1),(61,.5)]),(98.0,.13,[(0,0),(9,.8),(13,.7),(22,.2),(29,.9),(35.6,.3),(38,.9),(41,.1),(47,.8),(51,.2),(61,.1)]),(87.3,.17,[(0,0),(1.2,0),(1.4,1),(8,.3),(22.6,.2),(27,1),(35.6,1.1),(36,0),(41,.4),(50,.5),(54.4,1.3),(55.1,.3),(61,.2)])):
    mus+=drone(f,.004,f)*g*(env(P)*(.8+.2*np.sin(2*np.pi*.11*t+f)))[:,None]
air=flt(rs.randn(N,2),[220,900],"band")*(.10*(1+.7*np.sin(2*np.pi*.09*t)))[:,None];mus+=air
r=(np.clip((t-47)/7.4,0,1)**2+.6*np.clip((t-30)/5.7,0,1)**2*(t<35.8))*(t<54.45);ph=2*np.pi*np.cumsum(220+110*r)/SR
cl=sum(np.sin(ph*k+i) for i,k in enumerate((1,1.059,1.498,1.587)))*r*.05;mus+=np.stack([cl,np.roll(cl,300)],1)
def boom(at,g,f0=70,L=2.2):
    u=np.arange(int(L*SR))/SR;x=np.sin(2*np.pi*(34*u+(f0-34)*.09*(1-np.exp(-u/.09))))*np.exp(-u*2.2)+.35*np.sin(4*np.pi*34*u)*np.exp(-u*3);x+=flt(rs.randn(len(u)),180,"low")*np.exp(-u*14)*2;return np.stack([x,x],1)*g
hits=np.zeros((N,2))
for a,g in((1.3,1.0),(9.4,.4),(22.7,.5),(27.2,.45),(29.6,.5),(35.0,.6),(41.0,.55),(44.5,1.0),(51.0,.5),(54.4,1.1)):put(hits,boom(a,g),a)
mus=np.tanh(mus*.6)+hits*.55;mus=mus*.75+rev(mus)*.5
# heartbeat
hb=np.zeros((N,2));u=np.arange(int(.22*SR))/SR;b=np.sin(2*np.pi*(52*u+2.2*(1-np.exp(-u*30))))*np.exp(-u*17)
def beats(a,z,b0,b1,g):
    x=a
    while x<z:
        for d,q in((0,1),(.19,.7)):put(hb,np.stack([b,b],1),x+d,g*q,.002,.03)
        x+=60/np.interp(x,[a,z],[b0,b1])
beats(4,13,112,140,.45);beats(13,22.6,100,112,.8);beats(45.5,54.3,110,165,.8)
# --- effects
S={f[:-4]:norm(load("sfx/"+f)) for f in os.listdir("sfx") if f.endswith(".mp3")}
fx=np.zeros((N,2));
def onset(x):e=np.abs(x).max(1);return max(0,int(np.argmax(e>.5*e.max()))/SR)
def from_hit(k):x=S[k];return x[int(max(onset(x)-.04,0)*SR):]
bed=lambda k,P,g:loop(S[k],TL["dur"])*g*env(P)[:,None]
fx+=bed("float",[(0,.25),(1.3,.3),(4,1),(13,1),(22,.9),(27.1,.9),(27.3,0),(41,0),(41.1,.8),(44.4,.8),(46,.8),(54.4,.9),(54.5,.15),(61.5,.1)],.5)
put(fx,from_hit("glass"),1.30,1.0,.002,.5);put(fx,from_hit("impact"),1.32,.5,.002,.8);put(fx,S["quake"],1.3,.75,.01,1.5)
put(fx,S["gasp"],2.3,.5,.01,.4);put(fx,S["whoosh"],2.2,.5,.05,.3);put(fx,S["cars"],5.6,.28,1,1.5);put(fx,S["collapse"],7.6,.32,1,2)
put(fx,S["whoosh"],10.2,.95,.1,.4) # the wind that never comes: near silence follows
put(fx,S["cars"],19.6,.45,.8,1.2);put(fx,S["collapse"],19.8,.6,.6,2)
put(fx,S["whoosh"],22.4,.6,.1,.3);put(fx,S["metal"],23.0,.8,.1,.8)
put(fx,S["whoosh"],28.7,.6,.1,.2);wv=loop(S["wave"],6.25);wv*=(np.linspace(.3,1.15,len(wv)))[:,None];put(fx,wv,29.6,.95,.1,.03)
put(fx,S["polar"][:int(5.25*SR)],35.8,.35,.15,.05);put(fx,from_hit("bear"),39.55,.6,.02,.2)
put(fx,S["quake"],41.0,.5,.05,.2);put(fx,S["whoosh"],42.6,.8,.1,.3);put(fx,from_hit("impact"),44.5,.9,.002,.8);put(fx,S["quake"],44.5,.5,.01,2)
put(fx,S["cars"],45.0,.3,.3,1);fw=S["fallwind"][:int(6.6*SR)];put(fx,fw*np.linspace(.15,1,len(fw))[:,None],47.8,.8,.3,.03)
put(fx,S["gasp"],51.55,.55,.01,.4);put(fx,S["metal"][:int(3.2*SR)],51.2,.7,.2,.05);put(fx,from_hit("impact"),54.38,1.2,.002,1.4)
# --- voice
vo=np.zeros((N,2))
for name,a in TL["vo"].items():
    x=load(f"audio/{name}.mp3");x=flt(x,85,"high");x/=np.sqrt((x[np.abs(x)>.02]**2).mean());put(vo,x*.13,a,1,.005,.03)
vo=np.tanh(vo*1.5)/1.35;vo+=rev(vo)*.035
e=np.convolve(np.abs(vo[:,0]),np.ones(4410)/4410,"same");duck=1/(1+np.clip(e/.04,0,1)*1.7);duck=np.convolve(duck,np.ones(6000)/6000,"same")[:,None]
master=vo*1.45+fx*.36*duck+(mus*.20+hb*.42)*(.5+.5*duck)
f=env([(0,1),(60,1),(61.5,0)]);cut=1-.97*np.clip((t-54.95)/.05,0,1)*np.clip((55.35-t)/.1,0,1)
master*=(f)[:,None]
nomus=(vo*1.45+(fx*.36+hits*.05)*duck)*f[:,None]
af="acompressor=threshold=-20dB:ratio=2.2:attack=8:release=160,loudnorm=I=-14:TP=-1.2:LRA=9,aresample=44100"
for x,o in((master,"mix"),(nomus,"mix-ohne-musik")):
    subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar","44100","-ac","2","-i","-","-af",af,f"out/{o}.wav"],input=x.astype(np.float32).tobytes(),check=True)
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
for n,a in TL["vo"].items():
    s=slice(int(a*SR),int((a+1.5)*SR));print(n,"vo-bed dB",round(rms(1.45*vo[s])-rms((master-1.45*vo*f[:,None])[s]),1))
