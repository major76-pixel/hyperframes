import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import gaussian_filter as G
M="ven/lib/python3.13/site-packages/anny/data/mpfb2/textures/";N=4096;q=4
def mask(k,b=3):return G(np.asarray(Image.open(M+f"mpfb_{k}.jpg").convert('L').resize((N,N))).astype('f4')/255,b)
rng=np.random.default_rng(5)
def noise(s):
    n=rng.standard_normal((N//4,N//4)).astype('f4');n=G(n,s/4,mode='wrap');n/=n.std();return np.asarray(Image.fromarray(n).resize((N,N),3))
n1,n2,n3=noise(140),noise(34),noise(6);fine=rng.standard_normal((N,N)).astype('f4');pore=G(fine,1.6);pore/=pore.std()
yy,xx=np.mgrid[0:N,0:N].astype('f4')
def blob(x,y,sx,sy):return np.exp(-(((xx-x*q)/(sx*q))**2+((yy-y*q)/(sy*q))**2))
lips=mask('lips',4);lids=mask('eyelids',8);ins=mask('inside-mouth');nails=mask('fingernails',2)
def brows(col,w,n,L,ang=0,thick=1.0):
    im=Image.new('L',(N,N),0);d=ImageDraw.Draw(im)
    for s in(-1,1):
        for i in range(n):
            u=rng.random();y0=530+s*(17+u*37);x0=833-np.sin(u*2.3)*7*1.0+ang*(u-.5)*10+(rng.random()-.5)*w*(1-.6*u)
            a=(.9-.75*u)*1+rng.normal()*.15; l=L*(.7+.5*rng.random())
            x1=x0-np.sin(a)*l;y1=y0+s*np.cos(a)*l
            d.line([(x0*q,y0*q),(x1*q,y1*q)],fill=int(120+rng.random()*135),width=max(1,round(thick*(2+rng.random()))))
    return G(np.asarray(im).astype('f4')/255,1.1)
def make(name,base,opts):
    c=np.ones((N,N,3),'f4')*np.array(base,'f4')
    c*=(1+.035*n1+.025*n2+.02*n3+.018*pore)[...,None]
    def mix(m,col,k):
        nonlocal c;m=np.clip(m*k,0,1)[...,None];c=c*(1-m)+np.array(col,'f4')*m
    red=opts.get('red',.35)
    for s in(-1,1):mix(blob(902,530+s*52,26,24),(.78,.36,.30),red)
    mix(blob(897,530,14,14),(.80,.40,.33),red*.8)
    for s in(-1,1):mix(blob(866,530+s*145,26,22),(.80,.38,.32),red*.8)
    if opts.get('freckles'):
        im=Image.new('L',(N,N),0);d=ImageDraw.Draw(im)
        for _ in range(260):
            y=530+rng.normal()*46;x=893+rng.normal()*10;r=.8+rng.random()*2
            d.ellipse([x*q-r,y*q-r,x*q+r,y*q+r],fill=int(60+rng.random()*110))
        mix(G(np.asarray(im).astype('f4')/255,.8),(.45,.25,.15),.8)
    for s in(-1,1):mix(blob(858,530+s*36,opts['sock'][1],opts['sock'][1]*1.25),opts['sock'][0],opts['sock'][2])
    mix(lids,opts.get('lid',(.55,.30,.26)),opts.get('lidk',.35))
    if opts.get('stubble'):
        st=np.clip(blob(950,530,38,62)-blob(930,530,9,20),0,1)*(.55+.45*(pore>.3));mix(st,(.22,.16,.14),.55)
    mix(lips*(.85+.15*n3),opts['lip'],opts.get('lipk',.75))
    if opts.get('dead'):
        v=np.abs(noise(16));v=np.clip(1-v*9,0,1)*(n1>-.2);mix(G(v,1.2),(.20,.17,.26),.45)
        w=np.clip(np.sin((xx+n2*26)*.055)*1-.55,0,1)*np.clip(blob(800,530,42,80)+blob(935,530,55,85),0,1);mix(G(w,2),(.2,.16,.16),.5)
        mix(np.clip(n2-.9,0,1),(.28,.22,.17),.6);mix(blob(930,530,7,34),(.1,.03,.03),.8)
    mix(brows(None,*opts['brow']),opts['browc'],opts.get('browk',.9))
    mix(ins,(.32,.07,.07),1);mix(nails,(.85,.6,.55) if not opts.get('dead') else (.12,.1,.09),.6)
    Image.fromarray((np.clip(c,0,1)*255).astype('u1')).save(f'app/assets/{name}_skin.jpg',quality=92)
    print(name)
make('mila',(.80,.585,.485),dict(freckles=1,sock=((.55,.30,.27),13,.35),lip=(.70,.30,.29),brow=(5,900,4.6,0,1.),browc=(.16,.09,.06),lidk=.5,lid=(.40,.21,.18)))
make('du',(.74,.54,.44),dict(stubble=1,sock=((.5,.28,.25),13,.35),lip=(.62,.35,.31),brow=(8,1300,5.4,0,1.3),browc=(.12,.08,.06)))
make('foto',(.66,.645,.60),dict(dead=1,red=.0,sock=((.09,.05,.07),21,1.15),lip=(.30,.16,.18),brow=(5,350,6,4,1.),browc=(.4,.4,.4),browk=.5,lid=(.12,.06,.08),lidk=.9))
b=np.clip(.5+.10*pore+.05*n3-.0,0,1);Image.fromarray((np.clip(b,0,1)*255).astype('u1')).resize((2048,2048)).save('app/assets/skin_bump.jpg',quality=90)
