import numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
SR=48000;D=68.0;N=int(SR*D);o=np.zeros((N,2));r=np.random.default_rng(1)
def put(x,t,g=1,pan=0):
    i=int(t*SR);x=x[:max(0,N-i)];o[i:i+len(x),0]+=x*g*(1-max(pan,0));o[i:i+len(x),1]+=x*g*(1+min(pan,0))
T=lambda d:np.arange(int(d*SR))/SR
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
def whoosh(d=.45,a=300,b=2500): t=T(d);return bp(r.normal(size=len(t)),a,b)*np.sin(np.pi*t/d)**2.2
def ding(f=1320): t=T(1.1);return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(4+3*k))/k for k in(1,2,3.01))*.5
def zap():
    t=T(.8);b=np.sign(np.sin(2*np.pi*110*t))*.35+np.sign(np.sin(2*np.pi*116.5*t))*.35;b=sosfilt(butter(2,1400,'low',fs=SR,output='sos'),b)*np.exp(-t*4.5)
    c=bp(r.normal(size=len(t)),1500,6000)*np.exp(-t*14)*(np.sin(2*np.pi*28*t)>0);return b+c*.6+np.sin(2*np.pi*(70*t-20*t*t))*np.exp(-t*5)*.6
def boom(d=2.2,f=52): t=T(d);return np.sin(2*np.pi*(f*t+ 14*(1-np.exp(-t*9))))*np.exp(-t*2.2)+sosfilt(butter(2,220,'low',fs=SR,output='sos'),r.normal(size=len(t)))*np.exp(-t*5)*.6
def step(): t=T(.09);return bp(r.normal(size=len(t)),150,900)*np.exp(-t*55)
def riser(d): t=T(d);return bp(r.normal(size=len(t)),500,5000)*(t/d)**3*.7+np.sin(2*np.pi*(120*t+160*t*t/d))*(t/d)**3*.3
def heart(): t=T(.5);b=lambda s:np.where(t>s,np.sin(2*np.pi*50*(t-s))*np.exp(-(t-s)*18),0);return b(0)+.7*b(.18)
put(whoosh(1.6,200,1800),0,.5)
for c in(2.85,4.86,8.8,13.15,17.98,23.72,34.28,39.35,43.24,44.68,49.48,55.93,57.22):put(whoosh(),c-.2,.32,r.uniform(-.4,.4))
for c in(7.86,12.14,20.78,25.1,30.45,41.62,45.58,51.5,52.3,59.24,61.94):put(whoosh(.25,600,3500),c-.12,.16)
for t in(4.2,7.93,12.2,38.58,63.58):put(zap(),t,.55)
t=T(1.1);put((np.sin(2*np.pi*(190*t+9*np.sin(2*np.pi*7*t)))+np.sin(2*np.pi*(387*t+6*np.sin(2*np.pi*5*t))))*bp(r.normal(size=len(t)),50,300)*2,6.75,.12)
put(whoosh(1.3,300,3000),14.9,.35);t=T(.5);put(np.sin(2*np.pi*(400*t+900*t*t))*np.exp(-t*3),15.6,.12)
put(ding(990),19.4,.1);put(whoosh(.5,1500,6000),30.75,.3);put(boom(),32.36,.75);put(boom(1.4,60),26.6,.25)
for i in range(6):put(bp(r.normal(size=int(.06*SR)),2000,6000)*.5,22.42+i*.17+r.uniform(0,.06),.16)
for i in range(16):put(step(),39.5+i*.5,.5,.3*(-1)**i)
put(boom(3,44),47.02,.8);put(whoosh(1.8,80,500),53.1,.8);put(riser(.8),54.65,.35);put(zap(),55.45,.35);put(boom(1.5,48),55.45,.7)
t=T(9);put((np.sin(2*np.pi*55*t)+.5*np.sin(2*np.pi*110.6*t))*np.sin(np.pi*t/9)**.5,47,.1)
for i in range(6):put(step(),56+i*.21,.9,.3*(-1)**i)
put(ding(1320),61.45,.38)
for i in range(6):put(heart(),59.4+i*.95-(0),.45+i*.05)
for i in range(3):put(heart(),64.9+i*.45,.75)
for i in range(7):put(bp(r.normal(size=int(.05*SR)),2000,6000),65.45+i*.1+r.uniform(0,.04),.18)
put(zap(),66.2,1.0);put(boom(1.8,46),66.2,1.1)
o=np.tanh(o);wavfile.write('sfx.wav',SR,(o*.9*32767).astype(np.int16))
