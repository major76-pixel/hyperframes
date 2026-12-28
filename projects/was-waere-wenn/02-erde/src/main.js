import * as THREE from 'three'
import {clamp,lerp,ss,rng,nz,track,flat} from './util.js'
import * as W from './world.js'
import {person,hand} from './figure.js'
import {R,SC,VW,VH,cv,main,post,oc,X,rich,label,RED} from './engine.js'
import TL from '../timeline.json'
import SCRIPT from '../script.json'
import WORDS from '../words.json'
import g6 from '@fontsource/gelasio/files/gelasio-latin-600-normal.woff2'
import g4 from '@fontsource/gelasio/files/gelasio-latin-500-normal.woff2'
import i7 from '@fontsource/inter/files/inter-latin-700-normal.woff2'
const D=Math.PI/180,v3=(x,y,z)=>new THREE.Vector3(x,y,z),E=new THREE.Euler()
const CUT=[[27.2,'globe'],[29.6,'coast'],[35.8,'pole'],[41,'berlin'],[43,'globe'],[44.5,'berlin']]
const shot=t=>CUT.reduce((s,c)=>t>=c[0]?c[1]:s,'berlin')
// real seconds since the stop; the film runs in changing slow motion
const TAU=[[1.3,0],[1.5,.022],[3.2,.21],[6.5,.55],[9.6,.92],[10.4,1.1],[11.5,1.78],[12.4,1.95],[17.5,2.32],[22.5,2.72],[27.2,3.0],[35.8,3.55],[41,3.9],[42,4.15],[43,4.62],[44.5,5]]
const TH=[[44.5,0],[45.5,.02],[50,.16],[52,.24],[54.5,.5]]
const tauAt=t=>track(TAU,t)[0],thAt=t=>track(TH,t)[0]
const flightY=t=>{const a=tauAt(t),h=thAt(t);return 203-4.905*a*a-49*h-4.9*h*h}
const F=t=>v3(0,flightY(t)+1.65,-.35-283*tauAt(t))
// ---- scenes
const S={};for(const k of['berlin','globe','coast','pole'])S[k]=new THREE.Scene()
const B=S.berlin,cam=new THREE.PerspectiveCamera(70,VW/VH,.06,4000);cam.rotation.order='YXZ'
B.fog=new THREE.FogExp2(new THREE.Color(.50,.40,.32),.00078)
const sky=W.sky(),city=W.city(),{shaft,ball}=W.tower(),deck=W.deck(),glass=W.shards(),dust=W.dust();deck.position.y=203;B.add(sky,city,shaft,ball,deck,glass,dust);dust.material.uniforms.px.value=VH*1.1
const mkSun=(s,w,int,col=0xffc88e)=>{const l=new THREE.DirectionalLight(col,int);l.castShadow=true;l.shadow.mapSize.set(3072,3072);Object.assign(l.shadow.camera,{left:-w,right:w,top:w,bottom:-w,near:1,far:w*6});l.shadow.normalBias=w*.0012;l.shadow.bias=-.0004;s.add(l,l.target);return l}
const sun=mkSun(B,430,3.3),hemi=new THREE.HemisphereLight(0x9fc0ea,0x6a5040,1.25);B.add(hemi)
const fill=new THREE.PointLight(0xffe2c0,.35,4,1.4),room=new THREE.PointLight(0xffc890,9,12,1.4);room.position.set(0,205.6,1.6);B.add(fill,room)
// near companions, they fly as fast as you
const near=new THREE.Group();B.add(near)
const me=person(),him=person({jacket:0xf0eee8,pants:0x1c2028,hat:0x23272e});B.add(me.root);near.add(him.root)
const mesh=(g,m,x=0,y=0,z=0,p=near)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o}
const cup=new THREE.Group();near.add(cup);const wt=flat(0xf5f3ee,{roughness:.4}),cof=flat(0x4a2412,{roughness:.18})
mesh(new THREE.CylinderGeometry(.052,.036,.075,12,1,true),flat(0xf5f3ee,{side:THREE.DoubleSide}),0,0,0,cup);mesh(new THREE.CylinderGeometry(.036,.036,.006,12),wt,0,-.036,0,cup);mesh(new THREE.TorusGeometry(.024,.007,6,10),wt,.058,0,0,cup)
const sau=mesh(new THREE.CylinderGeometry(.085,.05,.013,14),wt),blobs=[.036,.021,.014,.010,.017].map((s,i)=>mesh(new THREE.IcosahedronGeometry(s,2),cof)),spoon=new THREE.Group();near.add(spoon);const mt=flat(0xc8ccd0,{metalness:.6,roughness:.25});mesh(new THREE.BoxGeometry(.008,.004,.1),mt,0,0,0,spoon);mesh(new THREE.SphereGeometry(.016,8,6),mt,0,0,-.06,spoon).scale.set(1,.35,1.4)
const chair=new THREE.Group();near.add(chair);const cw=flat(0x8c2f2a),cl=flat(0x2a2420);mesh(new THREE.BoxGeometry(.46,.08,.46),cw,0,0,0,chair);mesh(new THREE.BoxGeometry(.46,.55,.07),cw,0,.34,.2,chair);for(const a of[-.19,.19])for(const b of[-.19,.19])mesh(new THREE.CylinderGeometry(.018,.014,.45,5),cl,a,-.26,b,chair)
const birds=[0,1,2,3].map(()=>{const g=new THREE.Group(),m=flat(0x6d7682);near.add(g);mesh(new THREE.IcosahedronGeometry(.09,0),m,0,0,0,g).scale.set(.8,.75,1.6);mesh(new THREE.IcosahedronGeometry(.045,0),flat(0x3f6a5c),0,.06,-.15,g);const w=[-1,1].map(s=>{const p=new THREE.Group();p.position.x=s*.04;g.add(p);mesh(new THREE.BoxGeometry(.24,.012,.13),m,s*.13,0,0,p);return p});return{g,w}})
const skin=flat(0xe0a98a,{roughness:.7}),slv=flat(0xc91c2b),cuf=flat(0x2a1016),HL=hand(-1,skin,slv,cuf),HR=hand(1,skin,slv,cuf);for(const h of[HL,HR])B.add(h.g,h.arm)
// globe
const gl=W.globe();S.globe.add(gl);{const l=new THREE.DirectionalLight(0xfff0dc,3.2);l.position.set(5,3.5,8);S.globe.add(l,new THREE.HemisphereLight(0x4a6a9a,0x05070c,.5))}
// coast
const co=W.coast();S.coast.add(W.sky(),co,new THREE.HemisphereLight(0x9fc0ea,0x6a5a48,1.15));S.coast.fog=new THREE.FogExp2(new THREE.Color(.50,.42,.36),.0016);const sC=mkSun(S.coast,120,3.0);sC.target.position.set(0,0,20);sC.position.copy(W.SUN).multiplyScalar(260).add(sC.target.position)
const foam=(()=>{const r=rng(3),n=700,m=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),flat(0xeaf4f6,{emissive:0x33454a}),n);m.frustumCulled=false;m.userData.p=[...Array(n)].map(()=>[(r()-.5)*170,r(),r(),r(),r()]);S.coast.add(m);return m})()
// pole
const po=W.pole();S.pole.add(W.sky(),po,new THREE.HemisphereLight(0xbcd6ff,0x8a94a8,1.3));S.pole.fog=new THREE.FogExp2(new THREE.Color(.50,.46,.44),.006);const sP=mkSun(S.pole,9,2.9);sP.position.copy(W.SUN).multiplyScalar(22);sP.position.z*=-.35
const flakes=(()=>{const r=rng(5),n=260,m=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshBasicMaterial({color:0xffffff}),n);m.frustumCulled=false;m.userData.p=[...Array(n)].map(()=>[r()*9-4.5,r()*5,r()*8-3,r()]);S.pole.add(m);return m})()
// ---- camera
const KO=[[0,5,-4,0,62],[1.3,4,-5,0,61],[1.75,2,-13,-7,66],[2.4,0,-20,8,72],[3.2,0,-33,12,78],[5,6,-40,-9,76],[7.5,-8,-27,7,74],[9.4,0,-20,0,74],[10.5,0,-17,-3,94],[11.5,0,-17,3,94],[12.7,0,-13,-3,74],[14.6,14,-9,6,72],[17.2,-6,-10,-5,72],[18.3,-25,-9,3,64],[19.7,-24,-10,-2,62],[20.7,-2,-50,6,74],[22.6,3,-52,-4,76],[23.6,168,-2,8,72],[24.6,181,4,-3,66],[27.2,180,7,3,60],[40.9,4,-44,6,78],[42.1,0,-32,-4,86],[43,0,-24,0,96],[44.4,0,-24,0,92],[45.0,0,-36,-9,80],[46.4,3,-32,5,74],[47.6,0,-66,-4,76],[49.8,-6,-74,5,78],[50.9,-3,-40,-3,74],[51.9,0,50,3,74],[54.5,0,80,-4,80]]
const DB=[[0,3.55],[1.3,3.25],[1.9,6.2],[2.6,3.9],[3.15,.0]]
function setCam(c,t){const s=shot(t);let fov
  if(s=='berlin'){const k=track(KO,t),a=t<1.3?.12:t<9.4?1:t<12.5?1.5:t<17?.5:t<23?.7:t<45?1:t<51?.8:1.5,q=1+a*.5,f=F(t),jolt=Math.exp(-Math.max(t-1.3,0)*3)*(t>1.3?1:0)+Math.exp(-Math.max(t-44.5,0)*2.5)*(t>44.5?1:0)
    const d=t<3.15?track(DB,t)[0]:0;c.position.set(f.x+.35*ss(3.1,1.5,t)*(t<3.15?1:0)+nz(t*q,1)*a*.03+Math.sin(t*61)*jolt*.05,f.y+(t<3.15?.35*Math.min(d/3,1.6):0)+nz(t*q,2)*a*.03+Math.sin(t*73)*jolt*.06,f.z+d)
    c.rotation.set((k[1]+nz(t*q,5)*a*1.1+Math.sin(t*67)*jolt*1.2)*D,(k[0]+nz(t*q,4)*a*1.1)*D,(k[2]+nz(t*q,6)*a*1.3+Math.sin(t*59)*jolt*1.6)*D);fov=k[3]}
  else if(s=='globe'){if(t<35){const u=(t-27.2)/2.4,z=lerp(30,13.8,u*u*(1.6-.6*u));c.position.set(-.9*u,lerp(3,5.4,u),z);c.lookAt(-1.1*u*u,lerp(0,5.6,u*u),0);fov=52}else{const u=(t-43)/1.5;c.position.set(0,4,lerp(31,27,u));c.lookAt(0,0,0);fov=52}}
  else if(s=='coast'){const u=(t-29.6)/6.2;c.position.set(lerp(22,10,u)+nz(t,1)*.25,lerp(22,27,u)+nz(t,2)*.25,lerp(74,82,u));c.lookAt(lerp(-9,-7,u),lerp(12,19,u),0);c.rotateZ(nz(t*1.6,3)*.012*(1+u*2));fov=66}
  else{const u=(t-35.8)/5.2;c.position.set(lerp(.8,.45,u),lerp(1.75,1.8,u),lerp(8.3,6.9,u));c.lookAt(.36,lerp(2.25,2.1,u),0);fov=50}
  if(c.fov!==fov){c.fov=fov;c.updateProjectionMatrix()}c.updateMatrixWorld(true)}
// ---- hands
const HC=(x,y,z,rx=0,ry=0,rz=0)=>(s,t)=>{const p=v3(s*x+nz(t*1.3,s+2)*.01,y+nz(t*1.5,s*2+5)*.012,z),q=new THREE.Quaternion().setFromEuler(E.set(rx*D,s*ry*D,s*rz*D,'YXZ'));return{p:p.applyMatrix4(cam.matrixWorld),q:cam.quaternion.clone().multiply(q)}}
const off=HC(.42,-.75,-.3,20),flail=(s,t)=>HC(.23+.06*Math.sin(t*2.1+s),-.17+.07*Math.sin(t*1.8+s*1.5),-.48+.04*Math.sin(t*2.5+s),58+16*Math.sin(t*2.1+s),-10,-14+14*Math.sin(t*1.7+s*2))(s,t)
const glide=(s,t)=>HC(.27,-.23+.02*Math.sin(t*1.5+s),-.52,14+6*Math.sin(t*1.3+s),-16,-10)(s,t)
const reach=(s,t)=>s<0?glide(s,t):HC(.13,-.21,-.56,30,10,24)(s,t)
const look=HC(.13,-.12,-.42,66,-14,10),shield=HC(.115,.0,-.40,96,0,12)
const HK=[[0,.1,off,.2,0],[3.25,.7,flail,.15,1],[9.7,.6,glide,.1,.6],[12.9,.6,look,.22,.6],[15.6,.7,glide,.15,.5],[18.2,.6,reach,.3,.5],[20.3,.5,flail,.15,1],[23.3,.5,off,.2,0],[41.0,.01,flail,.12,1],[45.6,.6,look,.25,.5],[47.4,.5,flail,.15,1],[51.4,.5,shield,.06,.9]]
function hands(t,vis){for(const[h,s]of[[HL,-1],[HR,1]]){let i=HK.length-1;while(HK[i][0]>t)i--;const a=HK[i],b=HK[Math.max(i-1,0)],k=ss(a[0],a[0]+a[1],t),A=a[2](s,t),P=b[2](s,t);P.p.lerp(A.p,k);P.q.slerp(A.q,k)
  h.g.position.copy(P.p);h.g.quaternion.copy(P.q);h.curl(lerp(b[3],a[3],k)+.05*nz(t*1.4,s+9),lerp(b[4],a[4],k));h.g.visible=h.arm.visible=vis
  const e=v3(s*.30,-.44,.02).applyMatrix4(cam.matrixWorld),w=v3(0,0,.045).applyQuaternion(P.q).add(P.p);h.arm.position.copy(w);h.arm.up.set(0,1,.01);h.arm.lookAt(e);h.arm.userData.sl.scale.z=Math.max(w.distanceTo(e)-.04,.05)}}
const flailBody=(j,t,k=1)=>{j.armL.rotation.set(.4*Math.sin(t*3),0,-(1.5+.5*Math.sin(t*4))*k);j.armR.rotation.set(-.4*Math.sin(t*3.3),0,(1.5+.5*Math.sin(t*4.4+1))*k);j.armL2.rotation.x=.5;j.armR2.rotation.x=.4;j.legL.rotation.x=(.5+.4*Math.sin(t*3.6))*k;j.legR.rotation.x=(-.3-.4*Math.sin(t*3.6))*k;j.legL2.rotation.x=-.8*k;j.legR2.rotation.x=-.5*k}
// ---- frame
const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),pc=cam.clone()
function update(t){setCam(cam,t);const s=shot(t)
 if(s=='berlin'){
  const tau=tauAt(t),f=F(t),u=Math.max(t-1.3,0),after=t>44.5;city.userData.update(tau);dust.material.uniforms.t.value=tau+ (after?0:0);sky.position.copy(cam.position)
  sun.target.position.set(0,0,f.z-190);if(t>22.8&&t<27.3)sun.target.position.z=f.z+260;if(after)sun.target.position.z=f.z-40;sun.position.copy(W.SUN).multiplyScalar(1000).add(sun.target.position)
  deck.visible=t<2.75;room.visible=t<2.75;shaft.visible=t>2.75;deck.position.x=t>1.3?Math.sin(t*70)*.05*Math.exp(-u*2):0
  deck.userData.rail.forEach(([o,i])=>{o.visible=!(t>1.36&&i>=2&&i<=5)})
  glass.visible=t>1.34&&t<17;if(glass.visible){const q=(u<1?u*.42:.42+(u-1)*.09);glass.userData.p.forEach((p,i)=>{Q.setFromEuler(E.set(p.a+p.w*q*1.2,p.b+p.w*q,p.a));const nearCam=0;M.compose(v3(p.x+p.vx*q,p.y+p.vy*q-1.65,-1.25+p.vz*q+(i%5==0?.0:-.3)),Q,v3(1,1,1).multiplyScalar(p.s));const w=v3().setFromMatrixPosition(M);if(w.length()<.55)M.makeScale(0,0,0);glass.setMatrixAt(i,M)});glass.instanceMatrix.needsUpdate=true;glass.position.copy(f)}
  me.root.visible=t<3.02;if(me.root.visible){const k=ss(1.3,1.75,t);flailBody(me,t*1.6,k);if(k==0){me.armL.rotation.set(.35,0,-.12);me.armR.rotation.set(.35,0,.12)}me.spine.rotation.x=lerp(-.06,.25,k);me.head.rotation.x=lerp(-.15,.3,k);me.root.position.set(0,f.y-1.65+.25*k,f.z);me.root.rotation.set(-k*.75-u*.35,0,k*.25+Math.sin(u*1.4)*.25)
    const c=v3(0,.95,0).applyEuler(me.root.rotation);me.root.position.add(v3(0,.95,0).sub(c).multiplyScalar(k))}
  near.position.copy(f);near.visible=t>1.3;const w=t*.55
  him.root.visible=t>1.45;flailBody(him,t*1.5);him.root.position.set(-2.7+.3*Math.sin(w),-.7+.35*Math.sin(w*.8),-5.6-.6*Math.sin(w*.5));him.root.rotation.set(-.8+t*.16,.7+t*.1,.5*Math.sin(w))
  const cp=v3(.40+.02*Math.sin(w),-.06+.02*Math.sin(w*1.3),-.90),cv_=ss(12.8,14.5,t)*(1-ss(21.8,22.6,t));for(const o of[cup,sau,spoon,...blobs])o.visible=cv_>0;cup.position.copy(cp);cup.rotation.set(-.5+t*.22,t*.3,.7+.2*Math.sin(t));sau.position.copy(cp).add(v3(.04,-.13+.01*Math.sin(t),-.05));sau.rotation.set(.4+.15*Math.sin(t*.7),0,-.3);spoon.position.copy(cp).add(v3(-.17,-.02,-.02));spoon.rotation.set(t*.4,1+t*.5,.3)
  blobs.forEach((b,i)=>{const a=i*1.7+t*.3;b.position.copy(cp).add(v3(-.045+Math.cos(a)*.045*i*.6,.085+.022*i+.008*Math.sin(t*2+i),.02*Math.sin(a)*i));b.scale.set(1+.16*Math.sin(t*4+i),1+.16*Math.sin(t*4+i+2),1+.16*Math.sin(t*4+i+4))})
  chair.position.set(1.55+.1*Math.sin(w)+1.5*ss(16.8,18.2,t)*(1-ss(22,23,t)),.25,-3.5);chair.rotation.set(t*.25,t*.19,.5+t*.12);chair.visible=t>1.5
  birds.forEach((b,i)=>{b.g.position.set([1.0,-1.1,.35,2.1][i],[.75,.95,1.25,1.5][i]+.08*Math.sin(t*2+i),[-3.6,-4.4,-6,-5.2][i]);b.g.rotation.set(.1,Math.sin(t*.8+i*2)*.9,.2*Math.sin(t+i));b.w.forEach((q,n)=>q.rotation.z=(n?1:-1)*Math.sin(t*15+i*2)*.75);b.g.visible=t>12&&t<44.5})
  // tower ball follows you
  ball.visible=t>4;if(t<44.5){const k=ss(22.6,27.3,t);ball.position.copy(f).add(v3(lerp(16,7,k),lerp(-6,14,k),lerp(120,64,k)));ball.rotation.set(-.35-(t-22.6)*.05,t*.12,-.30+.1*Math.sin(t*.4))}
  else{const a=track([[44.5,210],[50,170],[51.8,112],[53.2,62],[54.5,17.5]],t)[0];ball.position.copy(f).add(v3(1,a,-a*.16-1));ball.rotation.set(2.75-(t-50)*.10,t*.1,.14)}
  fill.position.copy(v3(.1,.25,.1).applyMatrix4(cam.matrixWorld));hands(t,t>3.05)
 }else if(s=='globe'){const e=gl.userData.e,c=gl.userData.cl,r2=Math.max(t-43.15,0);let a=-.05;if(t>40)a=-.2+r2*r2*.42;e.rotation.y=a-.15;const st=t<40?.35+(t-27.2)*.16:1.0+(t-43)*.2;c.rotation.y=a-.15+(t<40?(t-27.2)*.13:.5);c.material.uniforms.s.value=clamp(st,0,1);gl.rotation.x=t<40?.0:.18}
 else if(s=='coast'){const u=t-29.6,f=lerp(-150,34,Math.pow(u/6.2,1.12)),m=co.userData.sm;m.uniforms.t.value=t*1.15;m.uniforms.f.value=f;const L=co.userData.lh,h=Math.max(0,f-6);L.rotation.set(Math.min(h*.035,1.2),0,Math.min(h*.012,.4));co.userData.hs.forEach((o,i)=>{const q=Math.max(0,f-(o.position.z-10));o.userData.y??=o.position.y;o.position.y=o.userData.y+Math.min(q*.4,9);o.rotation.x=Math.min(q*.05,.9);o.rotation.z=Math.min(q*.03,.5)*(i%2?1:-1)})
   foam.userData.p.forEach((p,i)=>{const life=(t*.55+p[1])%1,x=p[0],fr=f+10*Math.sin(x*.021+1)+6*Math.sin(x*.05+t*.4)+13;Q.setFromEuler(E.set(p[2]*6+t*3,p[3]*6,0));M.compose(v3(x+(p[2]-.5)*6,20+12*p[3]+life*8-life*life*30*(.6+p[4]),fr+life*17*(.4+p[4])),Q,v3(1,1,1).multiplyScalar((.12+Math.pow(p[4],3)*.75)*(1-life*.6)));foam.setMatrixAt(i,M)});foam.instanceMatrix.needsUpdate=true}
 else{const b=po.userData.b.userData,u=t-35.8;b.h.rotation.set(.05+.10*ss(39.6,40.0,t)-.05*Math.sin(u*1.2),-.42*ss(.6,1.3,u)+.62*ss(2.6,3.2,u),.10*ss(3.4,3.8,u));const d=ss(.9,1.5,u)*(1-ss(2.1,2.6,u));b.aR.rotation.set(-lerp(.95,1.75,d),0,-lerp(.0,.42,d));b.aL.rotation.set(-.5,0,.1);flakes.userData.p.forEach((p,i)=>{M.compose(v3(((p[0]+t*.25+4.5)%9)-4.5,((p[1]-t*.42)%5+5)%5,p[2]),Q.identity(),v3(1,1,1).multiplyScalar(.008+p[3]*.012));flakes.setMatrixAt(i,M)});flakes.instanceMatrix.needsUpdate=true}
 return S[s]}
// ---- overlay
const CAP={stop:['Eben standst du noch im Berliner *Fernsehturm.*','Die Erde *stoppt.*','Du nicht.'],speed:['Du fliegst mit *tausend* *Kilometern* pro Stunde nach Osten.'],wind:['Und du spürst fast *keinen Wind.*','Denn die Luft fliegt mit.'],float:['Neben dir schwebt dein *Kaffee.*','Unter dir reißt es Autos und Häuser *los.*'],ball:['Und hinter dir kommt der *Fernsehturm.*'],sea:['Auch das *Meer* stoppt nicht.','Der *Atlantik* rollt einfach weiter, direkt ins Land.'],pole:['Nur am *Nordpol* passiert fast nichts.'],back:['Dann *dreht* sie sich wieder.','Dein Tempo: *null.*'],high:['Aber du hängst noch *achtzig Meter* über Berlin.'],alone:['Und du bist *nicht allein.*']}
const de=(n,d)=>n.toFixed(d).replace('.',',')
function overlay(t){X.setTransform(SC,0,0,SC,0,0)
  if(t<3.45)rich('Was wäre, wenn die Erde | *5 Sekunden* stehen bleibt?',80,540,430,{a:1-ss(3.1,3.45,t),max:1040,lh:1.22})
  const ha=1-ss(54.3,54.5,t);if(ha>0){const s=shot(t),tau=tauAt(t);let l,v,b,red=false
    if(t<1.3){l='ERDE STOPPT IN';v=de(1.3-t,3);b='BERLIN, FERNSEHTURM, 203 METER'}
    else if(t<44.5){l='ERDE STEHT NOCH';v=de(Math.max(5-tau,0),3);b=s=='coast'?'TEMPO HIER: ÜBER 1.200 KM/H':s=='pole'?'TEMPO HIER: 0 KM/H':'DEIN TEMPO: 1.000 KM/H';red=5-tau<1.2}
    else{l='HÖHE ÜBER BERLIN';v=Math.max(0,Math.round(flightY(t)))+' m';b='ERDE DREHT SICH WIEDER';red=true}
    const g=X.createRadialGradient(0,0,0,0,0,1);for(let i=0;i<=10;i++)g.addColorStop(i/10,`rgba(8,10,16,${(shot(t)=='pole'||t<9?.2:.34)*ha*Math.pow(Math.cos(i/10*Math.PI/2),2)})`);X.save();X.translate(200,808);X.scale(560,280);X.fillStyle=g;X.fillRect(-1,-1,2,2);X.restore()
    label(l,72,748,25,3,ha);X.font='600 82px Gelasio';X.textAlign='left';X.globalAlpha=ha;X.shadowColor='rgba(0,8,14,.9)';X.shadowBlur=22*SC;X.fillStyle=red?RED:'#fff';X.fillText(v,70,828);X.shadowColor='transparent';X.globalAlpha=1;label(b,72,870,22,2.4,ha*.92)}
  for(const[k]of SCRIPT){if(!CAP[k])continue;const t0=TL.vo[k],w=WORDS[k],nx=Math.min(99,...Object.values(TL.vo).filter(q=>q>t0));let n=0;CAP[k].forEach((s,i)=>{const A=t0+w[n][0]-.04;n+=s.split(' ').length;const e=Math.min(i+1<CAP[k].length?t0+w[n][0]-.05:t0+w.at(-1)[1]+.45,nx-.05);if(t>A&&t<e)rich(s,58,540,1300,{a:ss(A,A+.1,t)*(1-ss(e-.1,e,t)),max:920})})}
  const c=ss(TL.card,TL.card+.5,t);if(c>0){label('SIMULATION',540,690,23,5,c,'#fff','center');rich('5 Sekunden *Stillstand*',88,540,800,{a:c,max:1040});rich('Berlin dreht sich mit rund 1.000 km/h. Am Äquator sind es fast 1.700, an den Polen fast null.',42,540,905,{a:c*ss(TL.card+.3,TL.card+.8,t),w:500,max:800,lh:1.35});rich('Wo wärst *du* in diesem Moment?',58,540,1165,{a:ss(TL.card+.9,TL.card+1.4,t),max:960})}}
let ready=(async()=>{for(const[f,s,w]of[['Gelasio',g6,600],['Gelasio',g4,500],['Inter',i7,700]]){const q=new FontFace(f,`url(${s})`,{weight:w});await q.load();document.fonts.add(q)}})()
window.initFilm=async()=>{await ready}
window.renderAt=(t,fmt)=>{const ts=Math.min(t,TL.black-.01),sc=update(ts),tp=ts-1/60;const cut=shot(tp)!=shot(ts);setCam(pc,cut?ts:tp);if((ts>23.2&&ts<27.2)||ts>50.6){pc.position.copy(cam.position);pc.updateMatrixWorld(true)}const pv=new THREE.Matrix4().multiplyMatrices(pc.projectionMatrix,pc.matrixWorldInverse.copy(pc.matrixWorld).invert())
  R.setRenderTarget(main);R.render(sc,cam);const iv=new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).invert(),s=shot(ts)
  const fl=(c,a,b)=>Math.max(0,ss(c-a,c,ts)*(1-ss(c,c+b,ts)))
  post({bn:s=='berlin'?34:1.1,iv,pv,t:ts,flash:fl(1.36,.05,.16)*.55+fl(44.5,.001,.3)*.7,black:t>=TL.black?lerp(1,.90,ss(TL.card-.1,TL.card+.6,t)):0,blurk:1,dangr:.22*ss(50.5,53,ts)*(.6+.4*Math.sin(ts*9)),expo:s=='berlin'?(ts<2.75?lerp(1.0,.92,ss(1.3,2.7,ts)):.92)*(1-.42*ss(50.3,51.2,ts)*(1-ss(51.5,52.2,ts))):s=='globe'?1.0:s=='coast'?.92:.86})
  X.setTransform(1,0,0,1,0,0);X.drawImage(cv,0,0);overlay(t);return fmt===0?'':oc.toDataURL('image/jpeg',fmt||.96)}
