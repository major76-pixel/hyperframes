import json,subprocess,numpy as np
from scipy.signal import fftconvolve,butter,sosfilt
SR=48000;D=60.6;N=int(SR*D);rng=np.random.default_rng(1)
def load(f,af=None):
    c=["ffmpeg","-v","error","-i",f]+(["-af",af] if af else [])+["-f","f32le","-ac","2","-ar",str(SR),"-"];return np.frombuffer(subprocess.run(c,capture_output=True,check=True).stdout,'f4').reshape(-1,2).copy()
def lin(d):return 10**(d/20)
def lp(x,f):return sosfilt(butter(4,f,fs=SR,output='sos'),x,axis=0)
def hp(x,f):return sosfilt(butter(2,f,'high',fs=SR,output='sos'),x,axis=0)
def ir(T,f):n=int(SR*T);x=rng.standard_normal((n,2))*np.exp(-np.arange(n)/SR/T*5)[:,None];x=lp(x,f);return x/np.sqrt((x**2).sum(0))
ROOM,HALL=ir(.45,4500),ir(1.6,3200)
def verb(x,i,w):x=np.vstack([x,np.zeros((len(i),2))]);y=fftconvolve(x,i,axes=0)[:len(x)];return x+y*w
def rms(x):
    m=np.abs(x).max(1);a=x[m>m.max()*.08];return np.sqrt((a**2).mean())+1e-9
def norm(x,db):return x*lin(db)/rms(x)
def peak(x,db):return x*lin(db)/np.abs(x).max()
def fade(x,a,b):
    x=x.copy();n=int(a*SR);m=int(b*SR)
    if n:x[:n]*=np.linspace(0,1,n)[:,None]
    if m:x[-m:]*=np.linspace(1,0,m)[:,None]
    return x
vo=np.zeros((N,2));bed=np.zeros((N,2));fx=np.zeros((N,2))
def put(b,x,t):
    i=int(t*SR)
    if i<0:x=x[-i:];i=0
    e=min(N,i+len(x))
    if e>i:b[i:e]+=x[:e-i]
def clip(k,a,d,fi=.05,fo=.1):x=load(f"sfx/{k}.mp3")[int(a*SR):int((a+d)*SR)];return fade(x,min(fi,len(x)/SR/3),min(fo,len(x)/SR/3))
def onset(x):m=np.abs(x).max(1);return int(np.argmax(m>m.max()*.5))
LV=dict(m5=-21,d3=-21,d4=-20,m6=-20,f1=-18,f2=-17,m11=-20,m7=-17,d5=-17,m8=-17,d6=-17)
for l in json.load(open('app/assets/tl.json')):
    k=l['id'];x=load(f"vo/{k}.mp3",("asetrate=44100*0.86,aresample=48000" if l['who']=='F' else None))
    x=x[int(l['lead']*SR):];x=hp(x,60 if l['who']=='F' else 90);x=norm(x,LV.get(k,-18.5))
    t=l['start'];
    if l['who']=='F':x=verb(x,HALL,.35)
    elif t<18.9:x=verb(x,ROOM,.16)
    elif t<42.4:x=verb(x,HALL,.16)
    else:x=verb(x,ROOM,.05)
    put(vo,x,t)
# beds
dr=load("sfx/drone.mp3");dr=np.vstack([fade(dr,1.5,1.5)]*1)
for t0,g in((0,-31),(18.5,-29)):put(bed,norm(dr,g),t0)
put(bed,norm(clip("tension",0,11.4,2,.02),-29),18.9)
put(bed,norm(clip("breath",0,5,.3,.5),-33),24.9)
put(fx,peak(clip("creak",0,5,.05,.4),-15),25.6);put(fx,peak(clip("creak",0,2.4,.05,.4),-17),14.95+.4)
def thump(f=52,d=.22,g=-13):n=int(SR*d);t=np.arange(n)/SR;y=np.sin(2*np.pi*(f*t+14*np.exp(-t*30)/30))*np.exp(-t*16);return peak(np.stack([y,y],1),g)
t=21.6
while t<31.2:
    g=-20+7*(t-21.6)/9.6;put(fx,thump(g=g),t);put(fx,thump(46,g=g-3),t+.2);t+=1.02-.4*(t-21.6)/9.6
fl=load("sfx/flash.mp3");fl=fl[max(0,onset(fl)-int(.012*SR)):];ch=load("sfx/charge.mp3")
for tt,g,w in((8.95,-7,.2),(20.9,-7,.4),(23.7,-7,.4),(26.95,-6,.9),(31.5,-6,.5),(37.75,-9,.8),(38.12,-8,.7),(38.48,-6,.5),(43.45,-16,1.),(59.75,-5,.2)):put(fx,verb(peak(fl,g),HALL,w),tt)
for tt,g in((8.95,-23),(20.9,-22),(23.7,-23)):c=fade(ch,.2,.05);put(fx,peak(c,g),tt-len(c)/SR-.03)
ej=load("sfx/eject.mp3");o=max(0,onset(ej)-int(.05*SR));put(fx,peak(ej[o:o+int(1.3*SR)],-15),9.25);put(fx,peak(ej[o:o+int(1.3*SR)],-11),50.95)
put(fx,peak(clip("whoosh",0,1),-19),14.5);put(fx,peak(clip("whoosh",0,1),-20),37.5);put(fx,peak(clip("whoosh",0,1),-19),58.2)
st=load("sfx/sting.mp3");so=onset(st);put(fx,peak(fade(st[max(0,so-int(.01*SR)):],0,.6),-4.5),31.5);put(fx,peak(fade(st[max(0,so-int(.01*SR)):][:int(.62*SR)],0,.02),-3.5),59.74)
for tt in(31.5,59.75):put(fx,thump(40,.6,-5),tt)
cd=load("sfx/chase.mp3");put(bed,norm(fade(cd[:int(10.3*SR)],.05,.7),-26),32.25)
sp=clip("steps",0,3.7,.02,.3);put(fx,peak(sp,-12),32.3);put(fx,peak(clip("rattle",0,1.9,.02,.1),-13),35.75)
sl=load("sfx/slam.mp3");put(fx,peak(fade(sl[max(0,onset(sl)-int(.02*SR)):],0,.4),-8),38.8);put(fx,peak(clip("slam",0,1.0,.01,.4),-15),42.15);put(fx,peak(clip("steps",.5,1.3,.05,.3),-17),42.3)
car=load("sfx/car.mp3");n=int(1.*SR);rain=lp(car[:int(3*SR)],2500);put(bed,norm(fade(rain,.3,.5),-28),42.2)
put(fx,peak(clip("carstart",.2,2.3,.02,1.2),-17),44.3);put(bed,norm(fade(car[:int(15.9*SR)],.3,.05),-31),44.6)
put(bed,norm(fade(dr[:int(9.2*SR)],2.,.02),-27),51.2);put(bed,norm(clip("tension",3.2,8.1,1.5,.02),-30),51.55)
t=54.0
while t<59.5:put(fx,thump(g=-18+(t-54)*.8),t);put(fx,thump(46,g=-21+(t-54)*.8),t+.2);t+=.95-.05*(t-54)
# silence before the scares, ducking under speech
T=np.arange(N)/SR
g=np.interp(T,[0,.4,29.6,30.1,31.48,31.5,58.5,58.9,59.73,59.75],[0,1,1,.22,.12,1,1,.35,.2,1]);bed*=g[:,None]
e=np.abs(vo).max(1);k=int(.02*SR);e=np.convolve(e,np.ones(k)/k,'same');e=lp(e,6);duck=1-.5*np.clip(e/.06,0,1);bed*=duck[:,None]
m=vo+bed*1.4+fx
def lim(x,c=.89):
    a=np.abs(x).max(1);from scipy.ndimage import maximum_filter1d,uniform_filter1d
    p=maximum_filter1d(a,int(.006*SR));q=np.minimum(1,c/np.maximum(p,1e-9));q=uniform_filter1d(q,int(.006*SR));return x*q[:,None]
cut=int(60.36*SR);m[cut:]*=np.exp(-np.arange(N-cut)/SR*60)[:,None]
m=lim(m*lin(3.6))
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ac","2","-ar",str(SR),"-i","-","mix.wav"],input=m.astype('f4').tobytes(),check=True)
r=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
for a,b in((0,9),(9,19),(19,30),(30,31.4),(31.5,33),(33,42),(42,45),(45,53),(53,59.7),(59.7,60.4)):
    s=slice(int(a*SR),int(b*SR));print(a,b,"vo %.1f bed %.1f fx %.1f mix %.1f"%tuple(map(r,(vo[s],bed[s],fx[s],m[s]))))
