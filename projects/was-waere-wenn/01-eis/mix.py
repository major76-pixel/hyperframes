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
for f,g,P in((41.2,.5,[(0,.7),(3,1),(17,.8),(30,.9),(61,1)]),(61.7,.28,[(0,.3),(9,1),(16,.4),(26,.9),(34,.4),(61,.8)]),(82.4,.2,[(0,.6),(6,.2),(12,1),(17,.3),(28,1),(40,.3),(46,.9),(54.5,1),(61,.5)]),(98.0,.13,[(0,0),(9,.8),(17,.1),(29,.1),(33,.9),(38.5,.1),(61,.1)]),(87.3,.17,[(0,0),(41,0),(42,1),(47,.5),(54.6,1.3),(55.2,.3),(61,.2)])):
    mus+=drone(f,.004,f)*g*(env(P)*(.8+.2*np.sin(2*np.pi*.11*t+f)))[:,None]
air=flt(rs.randn(N,2),[220,900],"band")*(.10*(1+.7*np.sin(2*np.pi*.09*t)))[:,None];mus+=air
r=np.clip((t-47)/7.5,0,1)**2*(t<54.75);ph=2*np.pi*np.cumsum(220+110*r)/SR
cl=sum(np.sin(ph*k+i) for i,k in enumerate((1,1.059,1.498,1.587)))*r*.05;mus+=np.stack([cl,np.roll(cl,300)],1)
def boom(at,g,f0=70,L=2.2):
    u=np.arange(int(L*SR))/SR;x=np.sin(2*np.pi*(34*u+(f0-34)*.09*(1-np.exp(-u/.09))))*np.exp(-u*2.2)+.35*np.sin(4*np.pi*34*u)*np.exp(-u*3);x+=flt(rs.randn(len(u)),180,"low")*np.exp(-u*14)*2;return np.stack([x,x],1)*g
hits=np.zeros((N,2))
for a,g in((1.2,.8),(9.9,.4),(17.35,.45),(27.4,.7),(41.0,.65),(47.2,.35),(51.7,.5),(54.42,1.0)):put(hits,boom(a,g),a)
mus=np.tanh(mus*.6)+hits*.55;mus=mus*.75+rev(mus)*.5
# heartbeat under water and near the end
hb=np.zeros((N,2));u=np.arange(int(.22*SR))/SR;b=np.sin(2*np.pi*(52*u+2.2*(1-np.exp(-u*30))))*np.exp(-u*17)
def beats(a,z,b0,b1,g):
    x=a
    while x<z:
        for d,q in((0,1),(.19,.7)):put(hb,np.stack([b,b],1),x+d,g*q,.002,.03)
        x+=60/np.interp(x,[a,z],[b0,b1])
beats(3.6,17.1,118,152,.8);beats(41.6,54.3,96,140,.6)
# --- effects
S={f[:-4]:norm(load("sfx/"+f)) for f in os.listdir("sfx") if f.endswith(".mp3")}
fx=np.zeros((N,2));uw=((t>2.5)&(t<17.38))*1.0+((t>27.6)&(t<28.08));uw=np.convolve(uw,np.ones(1500)/1500,"same")[:,None]
wind=loop(S["wind"],TL["dur"])*.30*env([(0,1),(17,.8),(46,1),(54.7,1.1),(55.1,.5),(61.5,.2)])[:,None]*(1-uw);fx+=wind
put(fx,loop(S["under"],15),2.45,.55,.1,.15);put(fx,S["under"][:int(.5*SR)],27.6,.6,.03,.05)
def onset(x):e=np.abs(x).max(1);return max(0,int(np.argmax(e>.5*e.max()))/SR)
put(fx,S["crack"],0,.75);k=S["icebreak"];o=onset(k);put(fx,k[int(max(o-.05,0)*SR):],1.12,1.0)
put(fx,S["bubbles"],2.6,.7);put(fx,S["bubbles"],5.7,.45);put(fx,S["bubbles"],13.6,.4)
put(fx,S["splash"][:int(1.3*SR)],17.33,.7);put(fx,S["gasp"],17.5,.62,.01,.6)
put(fx,loop(S["pant"],4),21.6,.26,.4,.6);put(fx,S["creak"],25.9,.55,.05,.3);put(fx,k[int(max(o-.05,0)*SR):],27.36,.8);put(fx,S["gasp"][:int(1.6*SR)],28.05,.5,.01,.4);put(fx,loop(S["pant"],5),29.8,.2,.4,.6)
for q in TL["kicks"]:put(fx,S["splash"][int(.1*SR):int(.85*SR)],q-.05,.6,.01,.2)
put(fx,S["drag"][:int(1.6*SR)],38.0,.6,.05,.4);put(fx,loop(S["pant"],4.8),41.9,.24,.3,.8)
put(fx,S["creak"][:int(1.5*SR)],41.3,.35,.1,.5);put(fx,S["crack"][int(onset(S["crack"])*SR):],40.98,.95,.002)
put(fx,S["drag"],42.9,.55,.1,.5);put(fx,S["creak"],44.0,.4,.2,.5)
rn=loop(S["run"],6.7,.2);rn*=(np.linspace(.04,.75,len(rn))**1.2)[:,None];put(fx,rn,47.75,1,.1,.02)
put(fx,S["crack"][int(onset(S["crack"])*SR):],52.88,.6,.002);put(fx,S["creak"],52.4,.4,.1,.1);put(fx,k[int(max(o-.05,0)*SR):],54.38,1.1,.002,1.2)
m=((t>2.5)&(t<17.38))[:,None]
# --- voice
vo=np.zeros((N,2))
for name,a in TL["vo"].items():
    x=load(f"audio/{name}.mp3");x=flt(x,85,"high");x/=np.sqrt((x[np.abs(x)>.02]**2).mean());put(vo,x*.13,a,1,.005,.03)
vo=np.tanh(vo*1.5)/1.35;vo+=rev(vo)*.035
e=np.convolve(np.abs(vo[:,0]),np.ones(4410)/4410,"same");duck=1/(1+np.clip(e/.04,0,1)*1.7);duck=np.convolve(duck,np.ones(6000)/6000,"same")[:,None]
master=vo*1.45+fx*.36*duck+(mus*.20+hb*.42)*(.5+.5*duck)
f=env([(0,1),(60,1),(61.5,0)]);cut=1-.97*np.clip((t-54.95)/.05,0,1)*np.clip((55.35-t)/.1,0,1)
master*=(f)[:,None]
master.astype(np.float32).tofile("out/m.f32")
af="acompressor=threshold=-20dB:ratio=2.2:attack=8:release=160,loudnorm=I=-14:TP=-1.2:LRA=9,aresample=44100"
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar","44100","-ac","2","-i","out/m.f32","-af",af,"out/mix.wav"],check=True);os.remove("out/m.f32")
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
for n,a in TL["vo"].items():
    s=slice(int(a*SR),int((a+1.5)*SR));print(n,"vo-bed dB",round(rms(1.45*vo[s])-rms((master-1.45*vo*f[:,None])[s]),1))
