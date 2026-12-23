import json,gzip,glob,sys,numpy as np
from PIL import Image,ImageDraw,ImageFilter
D="ven/lib/python3.13/site-packages/anny/data/"; M=D+"mpfb2/"; T=M+"targets/"
V=[];VT=[];F={};cur=None
for l in open(M+"3dobjs/base.obj"):
    p=l.split()
    if not p: continue
    if p[0]=='v':V.append([float(x) for x in p[1:4]])
    elif p[0]=='vt':VT.append([float(x) for x in p[1:3]])
    elif p[0]=='g':cur=p[1];F.setdefault(cur,[])
    elif p[0]=='f':
        q=[tuple(int(z) if z else 0 for z in (a.split('/')+['0'])[:2]) for a in p[1:]]
        F[cur].append([(a-1,b-1) for a,b in q])
V=np.array(V);VT=np.array(VT)
def tgt(p):
    f=glob.glob(p)
    if not f: print("MISSING",p); return None
    f=f[0]; o=np.zeros_like(V)
    for l in (gzip.open(f,'rt') if f.endswith('gz') else open(f)):
        if l[0]=='#' or not l.strip():continue
        i,x,y,z=l.split()[:4]; o[int(i)]=[float(x),float(y),float(z)]
    return o
ARKIT=['jawOpen','mouthSmileLeft','mouthSmileRight','mouthFrownLeft','mouthFrownRight','mouthStretchLeft','mouthStretchRight','mouthFunnel','mouthPucker','mouthClose','mouthUpperUpLeft','mouthUpperUpRight','mouthLowerDownLeft','mouthLowerDownRight','mouthPressLeft','mouthPressRight','browInnerUp','browDownLeft','browDownRight','browOuterUpLeft','browOuterUpRight','eyeBlinkLeft','eyeBlinkRight','eyeWideLeft','eyeWideRight','eyeSquintLeft','eyeSquintRight','cheekSquintLeft','cheekSquintRight','noseSneerLeft','noseSneerRight']
AK={k:tgt(D+f"faceunits01/targets/faceunits/{k}.target") for k in ARKIT}
PAIR={}
for k in ARKIT:
    b=k.replace('Left','').replace('Right','')
    PAIR[b]=PAIR.get(b,0)+AK[k]
MORPH=list(PAIR)
rig=json.load(open(M+"rigs/standard/rig.game_engine.json"));rig=rig.get('bones',rig)
W=json.load(open(M+"rigs/standard/weights.game_engine.json"))['weights']
order=[]
def add(n):
    if n in order:return
    if rig[n]['parent']:add(rig[n]['parent'])
    order.append(n)
for n in rig:add(n)
WM=np.zeros((len(V),len(order)))
for n,l in W.items():
    if n in order:
        for i,w in l: WM[i,order.index(n)]+=w
jv={g:sorted({a for f in fs for a,_ in f}) for g,fs in F.items() if g.startswith('joint')}
def pos(P,d):
    s=d['strategy']
    if s=='CUBE':return P[jv[d['cube_name']]].mean(0)
    if s=='VERTEX':return P[d['vertex_index']]
    return P[d['vertex_indices']].mean(0)
def normals(P,faces):
    N=np.zeros_like(P)
    for f in faces:
        i=[a for a,_ in f]
        n=np.cross(P[i[2]]-P[i[0]],P[i[3%len(i)]]-P[i[1]]) if len(i)>3 else np.cross(P[i[1]]-P[i[0]],P[i[2]]-P[i[0]])
        for a in i:N[a]+=n
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
eyeW=set()
def char(name,targets,coat):
    P=V.copy()
    for t,w in targets:
        o=tgt(T+t+".target.gz")
        if o is not None:P=P+w*o
    ground=P[:13380,1].min()
    J=np.array([pos(P,rig[n]['head']) for n in order]);JT=np.array([pos(P,rig[n]['tail']) for n in order])
    head=order.index('head')
    WW=WM.copy()
    out={'bones':[],'meshes':{},'morphs':MORPH};blob=bytearray()
    def put(a):
        nonlocal blob
        while len(blob)%4:blob.append(0)
        o=len(blob);blob+=a.tobytes();return [o,a.size]
    def mesh(key,faces,P2,morph=False,forcehead=False,N=None):
        if N is None:N=normals(P2,faces)
        mp={};idx=[];vi=[];uv=[]
        for f in faces:
            r=[]
            for a,b in f:
                if (a,b) not in mp:
                    mp[(a,b)]=len(vi);vi.append(a);uv.append(VT[b] if b>=0 else [0,0])
                r.append(mp[(a,b)])
            for k in range(1,len(r)-1):idx+= [r[0],r[k],r[k+1]]
        vi=np.array(vi)
        w=WW[vi].copy()
        if forcehead:w[:]=0;w[:,head]=1
        top=np.argsort(-w,axis=1)[:,:4];tw=np.take_along_axis(w,top,1);s=tw.sum(1,keepdims=True);bad=s[:,0]<1e-6
        if bad.any():top[bad,0]=head;tw[bad,0]=1;s=tw.sum(1,keepdims=True)
        tw=tw/s
        m={'pos':put(((P2[vi]-[0,ground,0])*.1).astype('f4')),'nor':put(N[vi].astype('f4')),'uv':put(np.array(uv).astype('f4')),'idx':put(np.array(idx).astype('u4')),'ji':put(top.astype('u2')),'jw':put(tw.astype('f4'))}
        if morph:
            m['morph']={}
            for k in MORPH:
                d=(PAIR[k][vi]*.1)
                if np.abs(d).max()<1e-6:continue
                n2=normals(P2+PAIR[k],faces)[vi]-N[vi]
                m['morph'][k]=[put(d.astype('f4')),put(n2.astype('f4'))]
        out['meshes'][key]=m
    for i,n in enumerate(order):
        out['bones'].append({'n':n,'p':order.index(rig[n]['parent']) if rig[n]['parent'] else -1,'h':((J[i]-[0,ground,0])*.1).round(5).tolist(),'t':((JT[i]-[0,ground,0])*.1).round(5).tolist()})
    jp=lambda n:J[order.index(n)]
    neckY=jp('neck_01')[1]; wx=abs(jp('hand_l')[0]); hipY=jp('thigh_l')[1]; ank=jp('foot_l')[1]
    ti=[order.index(n) for n in order if n.startswith('hand') or n[:5] in('index','middl','pinky','ring_','thumb')]
    hand=WM[:,ti].sum(1); hd=WM[:,head]+WM[:,order.index('neck_01')]
    fi=[order.index(n) for n in('foot_l','foot_r','ball_l','ball_r')];foot=WM[:,fi].sum(1)
    body=F['body']
    keep=[f for f in body if min(hand[a] for a,_ in f)>.25 or min(hd[a] for a,_ in f)>.25 or np.mean([P[a,1] for a,_ in f])>neckY+.05]
    mesh('skin',keep,P,morph=True)
    # drop inner cavities handled by material
    TP=P.copy()
    if name=='mila':TP[:,0]*=.84;TP[:,2]-=.05
    mesh('teeth',F['helper-upper-teeth'],TP,forcehead=True)
    mesh('teethL',F['helper-lower-teeth'],TP,morph=True,forcehead=True)
    mesh('tongue',F['helper-tongue'],P,morph=True,forcehead=True)
    L=F['helper-l-eyelashes-1']+F['helper-l-eyelashes-2']+F['helper-r-eyelashes-1']+F['helper-r-eyelashes-2'];mesh('lash',L,P,morph=True,forcehead=True)
    tg=F['helper-tights'];N=normals(P,tg)
    arm=WM[:,[order.index(n) for n in('upperarm_l','upperarm_r','lowerarm_l','lowerarm_r')]].sum(1)
    hem=hipY-coat['hem']
    rng=np.random.default_rng(3)
    PJ=P.copy();off=coat['body']*(1-arm)+coat['arm']*arm
    # loose drape: smooth offset + low-frequency folds
    q=P*1.0;fold=np.sin(q[:,1]*4.1+q[:,0]*2.3+np.sin(q[:,2]*3))*np.sin(q[:,0]*3.7-q[:,1]*1.9)
    off=off+coat['fold']*fold
    low=np.clip((hipY+2.2-P[:,1])/(2.2+coat['hem']),0,1)*(1-arm);off=off+low*coat['flare']
    n2=N.copy();PJ=P+n2*off[:,None]
    # smooth jacket (Laplacian) so anatomy disappears
    adj={}
    for f in tg:
        i=[a for a,_ in f]
        for k in range(len(i)):
            adj.setdefault(i[k],set()).add(i[(k+1)%len(i)]);adj.setdefault(i[(k+1)%len(i)],set()).add(i[k])
    ks=list(adj)
    for _ in range(coat['smooth']):
        Q=PJ.copy()
        for a in ks:
            Q[a]=PJ[a]*.45+PJ[list(adj[a])].mean(0)*.55
        PJ=Q
    PJ=PJ+N*coat['post']
    top=[f for f in tg if min(P[a,1] for a,_ in f)>hem or min(arm[a] for a,_ in f)>.3]
    top=[f for f in top if max(hand[a] for a,_ in f)<.75]
    sv=WW.copy();pi=order.index('pelvis')
    for n in('thigh_l','thigh_r','calf_l','calf_r'):WW[:,pi]+=WW[:,order.index(n)];WW[:,order.index(n)]=0
    mesh('jacket',top,PJ);WW[:]=sv
    PP=P+N*(.12+.05*fold)[:,None]
    for _ in range(3):
        Q=PP.copy()
        for a in ks:Q[a]=PP[a]*.5+PP[list(adj[a])].mean(0)*.5
        PP=Q
    PP=PP+N*.1
    mesh('pants',[f for f in tg if max(P[a,1] for a,_ in f)<hipY+1.2 and max(foot[a] for a,_ in f)<.85 and max(arm[a] for a,_ in f)<.2],PP)
    PS=P+normals(P,body)*.12
    sh=[f for f in body if min(foot[a] for a,_ in f)>.3]
    for _ in range(22):
        Q=PS.copy();ad={}
        for f in sh:
            i=[a for a,_ in f]
            for k in range(len(i)):ad.setdefault(i[k],set()).update((i[k-1],))or None;ad.setdefault(i[k-1],set()).add(i[k])
        for a in ad:Q[a]=PS[a]*.4+PS[list(ad[a])].mean(0)*.6
        PS=Q
    mesh('shoes',sh,PS+normals(PS,sh)*.2)
    ex=np.array([P[i] for i in sorted({a for f in F['helper-l-eye'] for a,_ in f})]).mean(0)
    BN=normals(P,body);cy=ex[1];cz=ex[2]
    zmid=(P[hv0:=np.where(WM[:13380,head]>.6)[0],2].min()+P[hv0,2].max())/2
    def line(p):  # hairline: high at front, low at back
        t=np.clip((p[2]-(zmid-.9))/(1.75),0,1);return cy-.75+t**1.5*1.45+(.0 if abs(p[0])<.5 else -.12)
    earx=np.percentile(np.abs(P[hv0,0]),97)
    sc=[f for f in body if min(hd[a] for a,_ in f)>.6 and np.mean([P[a,1]-line(P[a]) for a,_ in f])>0 and np.mean([BN[a].dot(P[a]-np.array([0,cy,zmid])) for a,_ in f])>0]
    SP=P.copy();sadj={}
    for f in sc:
        i=[a for a,_ in f]
        for k in range(len(i)):sadj.setdefault(i[k],set()).add(i[k-1]);sadj.setdefault(i[k-1],set()).add(i[k])
    for _ in range(6):
        Q=SP.copy()
        for a in sadj:Q[a]=SP[a]*.5+SP[list(sadj[a])].mean(0)*.5
        SP=Q
    mesh('scalp',sc,SP+BN*(.2 if name=='du' else .09),forcehead=True)
    def ctr(g):
        i=sorted({a for f in F[g] for a,_ in f});c=P[i];return (((c.min(0)+c.max(0))/2-[0,ground,0])*.1).tolist(),float((c.max(0)-c.min(0)).max()*.05)
    out['eyeL']=ctr('helper-l-eye');out['eyeR']=ctr('helper-r-eye')
    hv=np.array([i for i in range(13380) if WM[i,head]>.6]);H=(P[hv]-[0,ground,0])*.1
    out['headBox']=[H.min(0).tolist(),H.max(0).tolist()];out['height']=float((P[:13380,1].max()-ground)*.1)
    open(f"app/assets/{name}.bin","wb").write(blob);json.dump(out,open(f"app/assets/{name}.json","w"))
    print(name,out['height'],len(blob)//1024,'KB',{k:v['pos'][1]//3 for k,v in out['meshes'].items()},out['eyeL'],out['headBox'])
if __name__=="__main__":
    m='macrodetails/'
    char('mila',[(m+'caucasian-female-young',1),(m+'universal-female-young-averagemuscle-averageweight',.6),(m+'universal-female-young-averagemuscle-minweight',.4),('eyes/l-eye-scale-incr',.35),('eyes/r-eye-scale-incr',.35),('mouth/mouth-upperlip-volume-incr',.4),('mouth/mouth-lowerlip-volume-incr',.4),('nose/nose-scale-horiz-decr',.35),('head/head-oval',.4)],dict(body=.32,arm=.22,fold=.05,flare=.35,smooth=5,post=.18,hem=.6))
    char('du',[(m+'caucasian-male-young',1),(m+'universal-male-young-averagemuscle-averageweight',1)],dict(body=.3,arm=.22,fold=.05,flare=.2,smooth=5,post=.15,hem=.5))
    char('foto',[(m+'caucasian-male-old',.8),(m+'universal-male-old-minmuscle-minweight',1),('head/head-scale-vert-incr',1),('head/head-age-incr',1),('head/head-fat-decr',1),('neck/measure-neck-height-incr',1),('neck/measure-neck-circ-decr',.8),('arms/measure-upperarm-length-incr',1),('arms/measure-lowerarm-length-incr',1),('mouth/mouth-scale-horiz-incr',1),('chin/chin-height-incr',.8),('nose/nose-scale-vert-incr',.6),('cheek/l-cheek-volume-decr',1),('cheek/r-cheek-volume-decr',1),('eyes/l-eye-scale-incr',.6),('eyes/r-eye-scale-incr',.6)],dict(body=.22,arm=.16,fold=.03,flare=.3,smooth=4,post=.1,hem=.5))
