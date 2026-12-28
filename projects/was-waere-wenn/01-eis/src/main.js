import * as THREE from 'three'
import {clamp,lerp,ss,rng,nz,track,NOISE,flat} from './util.js'
import * as W from './world.js'
import {person,run,hand} from './figure.js'
import TL from '../timeline.json'
import SCRIPT from '../script.json'
import WORDS from '../words.json'
import g6 from '@fontsource/gelasio/files/gelasio-latin-600-normal.woff2'
import g4 from '@fontsource/gelasio/files/gelasio-latin-500-normal.woff2'
import i7 from '@fontsource/inter/files/inter-latin-700-normal.woff2'
const Q=new URLSearchParams(location.search),SC=+(Q.get('s')||1),VW=1080*SC,VH=1920*SC,D=Math.PI/180
const cv=document.createElement('canvas');const R=new THREE.WebGLRenderer({canvas:cv,antialias:false,preserveDrawingBuffer:true});R.setSize(VW,VH,false);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.autoClear=true
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(68,VW/VH,.03,1200);cam.rotation.order='YXZ'
scene.fog=new THREE.FogExp2(0x000000,.006)
// ---- build
const sky=W.sky(),im=W.iceMat(),sheetA=W.sheet(W.rim,im),sheetB=W.sheet(W.rimB,im),wat=W.water(),ceil=W.ceiling(),rays=W.rays(),land=W.landscape(),feet=W.footprints()
const shA=W.shards(im),shB=W.edgeShards(im)
scene.add(sky,sheetA,sheetB,wat,ceil,rays,land,feet,...shA,...shB)
const cr=[[W.crack(0,0,21,{n:11,len:4.2,w:.034}),-.22,2.3],[W.crack(0,-1,5,{n:5,len:2.6,w:.026,dir:-Math.PI/2,spread:2.6}),25.9,1.9],[W.crack(0,2.3,9,{n:9,len:3.4,w:.03}),41.0,5.5],[W.crack(0,3.4,14,{n:7,len:4.2,w:.026}),43.6,1.3],[W.crack(.25,10.6,31,{n:12,len:7,w:.05}),52.9,5.2]]
cr.forEach(c=>scene.add(c[0]))
const P1=person(),P2=person({jacket:0xf2a51a,pants:0x2b3340,hat:0xc8283a});scene.add(P1.root,P2.root)
const skin=flat(0xe0a98a,{roughness:.7}),slv=flat(0xc91c2b),cuf=flat(0x2a1016)
const HL=hand(-1,skin,slv,cuf),HR=hand(1,skin,slv,cuf);for(const h of[HL,HR])scene.add(h.g,h.arm)
const hemi=new THREE.HemisphereLight(0x9cc6ea,0x20303c,1.5),sun=new THREE.DirectionalLight(0xffc7a0,2.0),fill=new THREE.PointLight(0xbfe0ff,.25,3,1.5),lamp=new THREE.PointLight(0xffa040,34,30,1.6),cabL=new THREE.PointLight(0xff9a3c,75,40,1.6),torch=new THREE.PointLight(0xfff0d0,3.5,9,1.4)
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:1,far:60});sun.shadow.bias=-.0008;sun.shadow.normalBias=.01
lamp.position.set(3.9,3.1,28);cabL.position.set(W.HOME[0],3.5,W.HOME[1]-6);scene.add(hemi,sun,sun.target,fill,lamp,cabL,torch)
// glow sprites
const glowT=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.2,'rgba(255,255,255,.45)');g.addColorStop(.5,'rgba(255,255,255,.1)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})()
const spr=(col,s,add=true,o=1)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:col,transparent:true,opacity:o,depthWrite:false,fog:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));m.scale.setScalar(s);scene.add(m);return m}
const gl1=spr(new THREE.Color(1.6,.7,.2),7,true,.32);gl1.position.set(W.HOME[0],2.4,W.HOME[1]-3.2);const gl2=spr(new THREE.Color(2,1,.35),3,true,.6);gl2.position.set(3.95,3.25,28.2)
const tg=spr(new THREE.Color(3,2.8,2.2),2.2),tg2=spr(new THREE.Color(1.2,1.1,.8),7,true,.35)
const puffs=[...Array(10)].map(()=>spr(0xbfd4e4,1,false,0))
const smoke=[...Array(9)].map(()=>spr(0x5a7084,3,false,.2))
// snow, bubbles, droplets
const mkPts=(N,box,seed,frag,size)=>{const r=rng(seed),p=new Float32Array(N*3),k=new Float32Array(N);for(let i=0;i<N;i++){p.set([r()*box[0],r()*box[1],r()*box[2]],i*3);k[i]=r()}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('k',new THREE.BufferAttribute(k,1))
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},c:{value:new THREE.Vector3()},b:{value:new THREE.Vector3(...box)},v:{value:new THREE.Vector3()},px:{value:VH*size},o:{value:1},w:{value:.2}},
  vertexShader:`attribute float k;uniform float t,px,w;uniform vec3 c,b,v;varying float a;void main(){vec3 p=position+v*t*(.6+.8*k)+w*vec3(sin(t*1.3+k*40.),0.,cos(t*1.1+k*70.));p=mod(p-c+b*.5,b)-b*.5+c;vec4 q=viewMatrix*vec4(p,1.);vec3 e=abs(p-c)/(b*.5);a=(1.-smoothstep(.75,1.,max(e.x,max(e.y,e.z))))*smoothstep(.15,.6,-q.z);gl_PointSize=min(px*(.5+k)/max(-q.z,.1),px*3.);gl_Position=projectionMatrix*q;}`,
  fragmentShader:`uniform float o;varying float a;void main(){vec2 q=gl_PointCoord-.5;float r=length(q);${frag}}`});const o=new THREE.Points(g,m);o.frustumCulled=false;scene.add(o);return o}
const SN=mkPts(2600,[16,9,16],2,`float s=smoothstep(.5,.1,r);gl_FragColor=vec4(vec3(.85,.93,1.)*.9,s*a*.8*o);`,.011);SN.material.uniforms.v.value.set(.9,-.85,.5)
const BB=mkPts(520,[2.6,3,2.6],8,`float s=smoothstep(.5,.46,r)*(.12+.9*smoothstep(.32,.47,r))+smoothstep(.09,.03,length(q+vec2(.16,.16)));gl_FragColor=vec4(vec3(.55,.95,1.),s*a*o);`,.014);BB.material.uniforms.v.value.set(0,.9,0)
const DU=mkPts(500,[5,4,5],6,`gl_FragColor=vec4(vec3(.35,.75,.78),smoothstep(.5,.0,r)*a*.35*o);`,.007);DU.material.uniforms.v.value.set(.03,-.05,.02)
const dg=new THREE.IcosahedronGeometry(1,0),EV=[[1.3,0,0,150,3.6,1],[17.4,0,-.1,90,2.6,.7],[27.5,0,-1.1,120,2.9,.8],[28.2,0,-.2,60,2,.6],...TL.kicks.map(t=>[t,0,-.35,75,2.7,.6]),[54.42,.25,10.6,200,4.6,1.6]]
const drops=EV.map((e,i)=>{const r=rng(100+i),m=new THREE.InstancedMesh(dg,new THREE.MeshStandardMaterial({color:0xd8f0ff,flatShading:true,roughness:.2,emissive:0x26475a}),e[3]);m.frustumCulled=false;m.userData.p=[...Array(e[3])].map(()=>{const a=r()*6.28,s=r();return{a,h:(.12+s*.5)*e[4]*.5,v:e[4]*(.45+r()*.75),r0:r()*.55*e[5],s:(.006+Math.pow(r(),3)*.03)*Math.max(e[5],.8)}});scene.add(m);return m})
const dark=new THREE.Mesh(new THREE.CircleGeometry(1.1,11).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x02141c}));dark.position.set(.25,.02,10.6);scene.add(dark)
// ---- camera path [t,x,y,z,yaw,pitch,roll,fov]
const K=[
[0,1.05,1.75,3.55,17,-4,0,60],[1.1,.9,1.72,2.95,17,-9,0,60],[1.65,.55,1.75,1.6,16,-48,4,66],[2.15,.15,1.0,.35,10,-80,14,74],[2.5,.04,-.12,.05,4,-78,22,78],[3.2,0,-1.0,.1,-20,-38,20,76],
[4.6,.1,-1.75,.7,-62,-4,10,72],[6.6,.15,-2.1,1.5,-108,4,-8,70],[8.2,.2,-2.05,2.1,-135,8,-4,69],[9.2,.2,-1.7,2.4,-140,22,3,68],[10.5,.2,-.72,2.65,-136,56,3,68],[12.3,.2,-.74,2.75,-112,50,-4,68],[13.7,.15,-1.45,2.95,-6,30,-5,68],[15,.1,-1.4,2.15,0,35,3,68],[16.3,.03,-.95,1.05,0,48,-3,70],
[17.2,0,-.2,.35,0,46,4,72],[17.6,0,.34,.25,0,8,-4,70],[18.3,0,.15,.25,-3,1,2,68],[20.4,0,.18,.25,-16,2,-2,68],[22,0,.17,.22,8,0,2,68],[23,0,.18,.22,0,-14,0,66],[24.6,0,.18,.2,0,-13,1,66],[25.4,0,.17,.1,0,-6,0,68],[26.2,0,.19,-.28,0,-12,-1,68],[27.3,0,.24,-.36,0,-14,2,68],
[27.75,0,-.32,-.25,0,24,9,72],[28.25,0,.26,-.08,0,8,-5,70],[29.2,0,.17,0,0,1,1,68],[29.8,0,.17,.02,8,1,0,68],[31.2,0,.18,.15,182,2,2,68],[32.4,0,.18,.38,180,2,0,68],[33.4,0,.17,.52,180,-7,0,68],[35.5,0,.17,.56,180,-6,1,68],[36.2,0,.22,.68,180,-7,-3,69],[36.9,0,.21,.80,180,-6,3,69],[37.6,0,.25,.98,180,-7,-3,70],[38.2,0,.30,1.35,180,-6,2,70],[38.9,0,.27,2.05,180,-3,0,68],
[40.1,0,.27,2.1,180,-2,-3,68],[40.95,0,.92,2.0,180,-26,0,68],[41.4,0,.95,2.0,180,-38,2,68],[41.8,0,.25,2.05,180,-14,-7,70],[42.7,0,.24,2.1,180,-6,0,68],[43.6,.03,.27,2.5,178,-7,-4,68],[44.5,-.03,.27,3.2,182,-7,4,68],[45.4,.03,.27,3.9,178,-7,-4,68],[46.4,0,.27,4.5,180,-3,2,68],[47.4,0,.30,4.6,178,3,0,62],[50,0,.33,4.62,179,2,1,50],[53,0,.36,4.65,181.5,1.5,-1,50],[54.3,0,.36,4.65,182,1,0,54],[56,0,.36,4.65,182,1,0,54]]
const AMP=[[0,.5,.5],[2,1,1],[2.6,.7,.4],[8.3,.25,.3],[10,.6,.5],[17.2,.8,.5],[18,2,1.6],[21.5,1.0,1],[25,.8,1],[27.3,2,2],[28.5,1.8,1.5],[33,.8,1],[35.6,2,1.6],[38.6,1,1],[40.9,.7,.9],[41.6,3,2],[42.4,.8,1],[47,.6,.8],[52.8,1.2,1],[54.4,3,2.4],[55,.4,.3]]
const RA=W.rimR(W.rim),RB=W.rimR(W.rimB)
function setCam(c,t){const k=track(K,t),a=track(AMP,t),s=a[0]*.011,q=1+a[1]*.6
  c.position.set(k[0]+nz(t*q,1)*s,k[1]+nz(t*q,2)*s*1.3+(t>17.6&&t<33?Math.sin(t*2.3)*.022:0),k[2]+nz(t*q,3)*s)
  c.rotation.set((k[4]+nz(t*q,4)*a[0]*.8)*D,(k[3]+nz(t*q,5)*a[0]*.8)*D,(k[5]+nz(t*q,6)*a[0]*.9)*D)
  if(c.fov!==k[6]){c.fov=k[6];c.updateProjectionMatrix()}c.updateMatrixWorld(true)}
// ---- hand choreography
const E=new THREE.Euler(),v3=(x,y,z)=>new THREE.Vector3(x,y,z)
const C=(x,y,z,rx=0,ry=0,rz=0)=>(s,t)=>{const p=v3(s*x+nz(t*1.3,s+2)*.008,y+nz(t*1.5,s*2+5)*.01,z),q=new THREE.Quaternion().setFromEuler(E.set(rx*D,s*ry*D,s*rz*D,'YXZ'));return{p:p.applyMatrix4(cam.matrixWorld),q:cam.quaternion.clone().multiply(q)}}
const WD=(x,y,z,yaw,o={})=>(s,t)=>{const f=yaw==180?-1:1;return{p:v3(f*s*x,y,z+(o.z?o.z(s,t):0)),q:new THREE.Quaternion().setFromEuler(E.set((o.rx||0)*D,yaw*D+s*(o.ry||0)*D,(o.rz||0)*D,'YXZ'))}}
const off=C(.42,-.75,-.3,20),flail=(s,t)=>C(.2+.05*Math.sin(t*2.3+s),-.10+.06*Math.sin(t*1.9+s*1.5),-.46+.04*Math.sin(t*2.7+s),74+10*Math.sin(t*2.1+s),-8,-10+12*Math.sin(t*1.7+s*2))(s,t)
const push=(s,t)=>{const f=v3(0,0,-1).applyQuaternion(cam.quaternion);f.y=0;f.normalize();const r=v3(-f.z,0,f.x),hit=Math.max(0,Math.sin(t*4.4+(s>0?1.6:0)));const p=cam.position.clone().addScaledVector(f,.34).addScaledVector(r,s*.15);p.y=-.19-hit*.06;return{p,q:new THREE.Quaternion().setFromEuler(E.set(Math.PI,Math.atan2(-f.x,-f.z)-s*.12,0,'YXZ'))}}
const stroke=(s,t)=>{const u=((t-13.5)/1.2)%1,k=u<.55?ss(0,.55,u):1-ss(.55,1,u);return C(lerp(.055,.36,k),lerp(-.06,-.20,k),lerp(-.52,-.30,k),lerp(12,30,k),lerp(-6,-50,k),lerp(-25,-70,k))(s,t)}
const tread=(s,t)=>C(.25+.05*Math.sin(t*3+s),-.21+.025*Math.sin(t*3.4+s*1.6),-.46,14,18,-8)(s,t)
const look=(s,t)=>{const j=.004;const o=C(.115,-.10,-.40,64,-14,10)(s,t);o.p.x+=Math.sin(t*61+s)*j;o.p.y+=Math.sin(t*53+s*2)*j;return o}
const crawl=(s,t)=>{const u=(t-42.9)/.9+(s>0?.5:0),n=Math.floor(u),f=u-n,k=ss(.0,.5,f);const z=2.72+(n+k)*.70-(s>0?.35:0);return WD(.20,.022+Math.sin(Math.min(f*2,1)*Math.PI)*.07,Math.min(z,5.42),180,{ry:6})(s,t)}
const wave=(s,t)=>s<0?WD(.2,.022,5.3,180)(s,t):C(.155+.02*Math.sin(t*7),-.07,-.47,84,-6,6+7*Math.sin(t*7))(s,t)
// [start,blend,fn,curl,spread]
const HK=[[0,.1,off,.2,0],[3.1,.8,flail,.18,1],[8.2,.35,C(.075,-.20,-.30,58,48,20),.45,0],[9.6,.7,push,.06,.8],[12.9,.6,stroke,.05,-.3],[17.0,.4,tread,.25,.5],[22.4,.6,look,.32,.4],[25.45,.5,WD(.2,.02,-1.0,0,{ry:6}),.16,.5],[27.42,.25,flail,.3,1],[28.6,.6,tread,.25,.4],[32.7,.6,WD(.23,.022,1.3,180,{ry:8,z:(s,t)=>t>35.7?.04*Math.sin(t*9+s):0}),.12,.6],[38.1,.5,WD(.22,.022,2.55,180,{ry:10}),.2,.4],[41.6,.4,WD(.2,.022,2.72,180,{ry:6}),.12,.7],[42.9,.25,crawl,.14,.5],[46.6,.5,WD(.2,.022,5.3,180,{ry:6}),.2,.4],[52.0,.4,wave,.02,.9]]
function hands(t,vis){for(const[h,s]of[[HL,-1],[HR,1]]){
  let i=HK.length-1;while(HK[i][0]>t)i--;const a=HK[i],b=HK[Math.max(i-1,0)],k=ss(a[0],a[0]+a[1],t),A=a[2](s,t),B=b[2](s,t);B.p.lerp(A.p,k);B.q.slerp(A.q,k)
  h.g.position.copy(B.p);h.g.quaternion.copy(B.q);h.curl(lerp(b[3],a[3],k)+.05*nz(t*1.4,s+9),lerp(b[4],a[4],k));h.g.visible=h.arm.visible=vis
  const e=v3(s*.30,-.42,.02).applyMatrix4(cam.matrixWorld);if(cam.position.y>0&&cam.position.y<.6)e.y=Math.max(e.y,-.12);const w=v3(0,0,.045).applyQuaternion(B.q).add(B.p),L=w.distanceTo(e);h.arm.position.copy(w);h.arm.up.set(0,1,0);h.arm.lookAt(e);h.arm.userData.sl.scale.z=Math.max(L-.04,.05)}}
// ---- post
const RT=(w,h,o={})=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,...o}),main=RT(VW,VH,{samples:4,depthTexture:new THREE.DepthTexture(VW,VH,THREE.UnsignedIntType)})
const LV=[4,8,16,32].map(k=>[RT(VW/k|0,VH/k|0),RT(VW/k|0,VH/k|0)])
const fq=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),fc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);fq.frustumCulled=false
const FS=(f,u)=>new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`varying vec2 u;${f}`})
const mD=FS(`uniform sampler2D s;uniform vec2 p;uniform float th;void main(){vec3 c=vec3(0);for(int i=0;i<4;i++){vec2 o=vec2(i%2,i/2)*2.-1.;vec3 q=texture2D(s,u+o*p).rgb;c+=min(q,vec3(6.));}c*=.25;if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th,th*2.2,l);}gl_FragColor=vec4(c,1.);}`,{s:{value:null},p:{value:new THREE.Vector2()},th:{value:0}})
const mB=FS(`uniform sampler2D s;uniform vec2 d;void main(){vec3 c=texture2D(s,u).rgb*.227;c+=(texture2D(s,u+d*1.385).rgb+texture2D(s,u-d*1.385).rgb)*.316;c+=(texture2D(s,u+d*3.23).rgb+texture2D(s,u-d*3.23).rgb)*.0703;gl_FragColor=vec4(c,1.);}`,{s:{value:null},d:{value:new THREE.Vector2()}})
const mF=FS(`uniform sampler2D s,dp,b0,b1,b2,b3;uniform mat4 iv,pv;uniform float t,un,wet,flash,black,blurk,dangr,expo,asp;${NOISE}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 q=u;
 if(un>0.)q+=un*.0035*vec2(sin(q.y*17.+t*2.3)+.5*sin(q.y*41.-t*3.),cos(q.x*13.+t*1.9));
 if(wet>0.)for(int i=0;i<16;i++){float f=float(i);vec2 c=vec2(h21(vec2(f,1.7)),h21(vec2(f,8.3)));float r=.018+.05*h21(vec2(f,4.1));c.y-=(1.-wet)*.25*h21(vec2(f,6.6));vec2 d=(u-c)*vec2(1.,asp);d.y*=.75;float l=length(d);if(l<r){float k=l/r;q=u-d*vec2(1.,1./asp)*(1.-k*k)*1.7*smoothstep(0.,.25,wet);}}
 q=clamp(q,.001,.999);
 float z=texture2D(dp,q).r;vec4 h=iv*vec4(vec3(q,z)*2.-1.,1.);h/=h.w;vec4 pr=pv*vec4(h.xyz,1.);vec2 v=(q-(pr.xy/pr.w*.5+.5))*blurk;float zl=.03*1200./(1200.-z*(1200.-.03));v*=smoothstep(.62,1.1,zl);float ml=length(v);if(ml>.07)v*=.07/ml;
 float j=h21(u*913.+t)-.5;vec3 c=vec3(0);for(int i=0;i<9;i++)c+=min(texture2D(s,clamp(q+v*((float(i)+j)/9.-.5),.001,.999)).rgb,vec3(8.));c/=9.;
 vec3 b=texture2D(b0,q).rgb*.35+texture2D(b1,q).rgb*.4+texture2D(b2,q).rgb*.5+texture2D(b3,q).rgb*.5;c+=b*mix(.55,.8,un);
 vec2 e=(u-.5)*vec2(.95,1.05);float vg=1.-smoothstep(.28,.80,length(e))*.72;c*=vg*expo;c+=dangr*vec3(.35,.0,.01)*smoothstep(.36,.75,length(e));
 c=aces(c*1.12);c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.12);c=mix(c,vec3(.93,.98,1.),flash);c+=(h21(u*vec2(811.,1433.)+fract(t*7.13))-.5)*.022;gl_FragColor=vec4(c*(1.-black),1.);}`,
 Object.fromEntries(['s','dp','b0','b1','b2','b3','iv','pv','t','un','wet','flash','black','blurk','dangr','expo','asp'].map(k=>[k,{value:0}])))
const pass=(m,rt)=>{fq.material=m;R.setRenderTarget(rt);R.render(fq,fc)}
// ---- overlay
const oc=document.createElement('canvas');oc.width=VW;oc.height=VH;const X=oc.getContext('2d');document.body.append(oc);oc.style.height='100vh'
const RED='#ff4148'
function rich(parts,size,x,y,{align='center',font='Gelasio',w=600,lh=1.24,max=860,a=1,sh=1}={}){ // parts: text with *key*
  X.font=`${w} ${size}px ${font}`;const words=[];let red=false;parts.split(' ').forEach(o=>{let q=o;if(q.startsWith('*')){red=true;q=q.slice(1)}const end=q.includes('*');q=q.replace('*','');words.push([q,red]);if(end)red=false})
  const sp=X.measureText(' ').width,lines=[[]];let W0=0;words.forEach(o=>{const m=X.measureText(o[0]).width;if(o[0]==='|'){lines.push([]);W0=0;return}if(W0+m>max){lines.push([]);W0=0}lines.at(-1).push([...o,m]);W0+=m+sp})
  lines.forEach((l,i)=>{const tw=l.reduce((s,o)=>s+o[2]+sp,-sp);let cx=align=='center'?x-tw/2:x;l.forEach(([q,r,m])=>{const tail=r?(q.match(/[?!.,]+$/)||[''])[0]:'',body=q.slice(0,q.length-tail.length);X.globalAlpha=a;X.textAlign='left';
    for(let pass=0;pass<3;pass++){X.shadowColor=`rgba(0,8,14,${[.95,.8,0][pass]})`;X.shadowBlur=size*[.5,.16,0][pass]*SC;X.shadowOffsetY=size*.05*SC;X.fillStyle=r?RED:'#fff';X.fillText(body,cx,y+i*size*lh);if(tail){const bw=X.measureText(body).width;X.fillStyle='#fff';X.fillText(tail,cx+bw,y+i*size*lh)}}cx+=m+sp})});X.shadowColor='transparent';X.globalAlpha=1;return lines.length}
function label(s,x,y,size,ls,a=1,col='#fff',al='left'){X.font=`700 ${size}px Inter`;X.letterSpacing=ls+'px';X.textAlign=al;X.globalAlpha=a;X.shadowColor='rgba(0,8,14,.9)';X.shadowBlur=10*SC;X.fillStyle=col;X.fillText(s,x,y);X.shadowColor='transparent';X.letterSpacing='0px';X.globalAlpha=1}
const CAP={cold:[['Das Wasser hat *zwei Grad.*',0,.36],['Der Kälteschock zwingt dich, sofort *einzuatmen.*',.38,1]],hold:[['Tu es *nicht.*',0,1.5]],up:[['Du schaust nach oben.',0,.5],['Überall *Eis.*',.52,1.15]],light:[['Das *helle Loch* ist dein einziger Ausgang.',0,1.2]],breath:[['Du tauchst auf.',0,.30],['*Eine Minute,* um deinen Atem zu beruhigen.',.32,1.05]],ten:[['*Zehn Minuten,* bis deine Hände versagen.',0,1.15]],edge:[['Du greifst nach der Kante.',0,.60],['Sie *bricht.*',.62,1.1]],turn:[['Also *dreh dich um.*',0,.36],['Wo du herkamst, hat das Eis dich *getragen.*',.38,1.15]],kick:[['Arme flach aufs Eis.',0,.36],['Beine nach hinten.',.38,.66],['Und jetzt *tritt!*',.68,1.2]],out:[['Du bist draußen.',0,.46],['Steh *nicht* auf!',.48,1.15]],roll:[['Robbe *flach* zurück.',0,.42],['Nur so verteilst du dein Gewicht.',.44,1.1]],help:[['Dann siehst du ein *Licht* am Ufer.',0,.48],['Jemand rennt los, um dir zu helfen.',.5,1.06]],twist:[['Direkt auf das *Eis.*',0,1.5]]}
let DUR={};export const setDur=d=>DUR=d
const HV=[[3.4,72],[6,88],[8.2,94],[9.4,84],[12.2,97],[14.5,86],[17.2,99],[18.6,95],[22.2,58],[25,61],[27.3,70],[27.9,98],[29.4,90],[32.5,55],[35.5,63],[37.8,86],[40,52],[40.9,57],[41.5,96],[43,78],[47,49],[50.5,46],[51.8,68],[53,91],[54.3,100]]
const SUB=[[0,'WASSER 2 °C'],[9.6,'UNTER DEM EIS'],[17.4,'MINUTE 1: ATMEN'],[22.6,'NOCH 10 MINUTEN'],[29,'ZURÜCK, WO DU HERKAMST'],[38.4,'AUF DEM EIS'],[47.2,'JEMAND KOMMT']]
function overlay(t){X.setTransform(SC,0,0,SC,0,0)
  if(t<3.5){const a=1-ss(3.05,3.5,t);rich('Was wäre, wenn du | im *Eis* *einbrichst?*',86,540,500,{a,max:1000,lh:1.2})}
  const ha=ss(3.5,3.9,t)*(1-ss(54.5,54.7,t));if(ha>0){const v=Math.round(track(HV,t)[0]);const low=v>=85;{const g=X.createRadialGradient(0,0,0,0,0,1);for(let i=0;i<=10;i++)g.addColorStop(i/10,`rgba(0,10,16,${.36*ha*(1-ss(15.9,16.3,t)*(1-ss(17.5,17.8,t)))*(1-ss(27.45,27.6,t)*(1-ss(28.15,28.4,t)))*Math.pow(Math.cos(i/10*Math.PI/2),2)})`);X.save();X.translate(190,808);X.scale(520,260);X.fillStyle=g;X.fillRect(-1,-1,2,2);X.restore()}label('PANIK',72,748,25,3,ha);X.font='600 82px Gelasio';X.textAlign='left';X.globalAlpha=ha;X.shadowColor='rgba(0,8,14,.9)';X.shadowBlur=22*SC;X.fillStyle=low?RED:'#fff';X.fillText(v+' %',70,828);X.shadowColor='transparent';X.globalAlpha=1;let s='';SUB.forEach(q=>{if(t>=q[0])s=q[1]});label(s,72,870,22,2.4,ha*.92)}
  for(const[k]of SCRIPT){if(!CAP[k])continue;const t0=TL.vo[k],w=WORDS[k],nx=Math.min(...Object.values(TL.vo).filter(q=>q>t0));let n=0;CAP[k].forEach(([s],i)=>{const A=t0+w[n][0]-.04;n+=s.split(' ').length;const B=Math.min(i+1<CAP[k].length?t0+w[n][0]-.05:t0+w.at(-1)[1]+.35,nx-.05);if(t>A&&t<B)rich(s,58,540,1300,{a:ss(A,A+.1,t)*(1-ss(B-.1,B,t)),max:820})})}
  const c=ss(TL.card,TL.card+.5,t);if(c>0){label('SIMULATION',540,690,23,5,c,'#fff','center');rich('Im *Eis* eingebrochen',92,540,800,{a:c,max:1000});rich('Stehendes Gewässer: Eis trägt erst ab 15\u00a0cm Dicke. Im Notfall 112\u00a0rufen und an Land bleiben.',42,540,905,{a:c*ss(TL.card+.3,TL.card+.8,t),w:500,max:800,lh:1.35});rich('Was *rufst* du der Person zu?',58,540,1165,{a:ss(TL.card+.9,TL.card+1.4,t),max:900})}
}
// ---- frame
const M=new THREE.Matrix4(),pc=cam.clone(),qI=new THREE.Quaternion(),fogA=new THREE.Color(.034,.085,.13),fogU=new THREE.Color(.004,.040,.055),warm=new THREE.Color(0xe6ac8c),cold=new THREE.Color(0xa3a9c4)
function update(t){
  setCam(cam,t);const un=cam.position.y<-.05,y=cam.position.y
  W.uUn.value=un?1:0;sky.position.copy(cam.position);sky.visible=land.visible=feet.visible=!un;ceil.visible=rays.visible=un;ceil.material.uniforms.t.value=t
  scene.fog.color.copy(un?fogU:fogA);scene.fog.density=un?.16:.0055;scene.background=un?fogU:null
  const broke=t>=1.2,B=t>=27.42
  sheetA.visible=!un&&!B;sheetB.visible=!un&&B
  wat.visible=broke;wat.material.uniforms.t.value=t;wat.material.uniforms.a.value=1+2.6*[1.3,17.4,27.6,...TL.kicks].reduce((s,q)=>s+(t>q?Math.exp(-(t-q)*2.2):0),0);wat.material.uniforms.under.value=un?1:0
  rays.userData.mats.forEach((m,i)=>m.uniforms.k.value=.75+.35*Math.sin(t*.9+i*2))
  const r=rng(9);shA.forEach((m,i)=>{const a=r(),b=r(),c=r(),d=r(),t0=1.15+a*.14,u=Math.max(t-t0,0),k=1-Math.exp(-u*3.2),{cx,cz}=m.userData,sink=i%3==0||i>7,an=Math.atan2(cz,cx)
    const bob=Math.sin(t*2.1+i)*.014;m.position.set(cx+Math.cos(an)*k*.05,-k*.05+(u>0?bob:0)-(sink?Math.pow(u,1.25)*.42:0),cz+Math.sin(an)*k*(.05+(sink?u*.28:0)));if(sink)m.position.x+=Math.cos(an)*u*.28;m.rotation.set((b-.5)*k*(sink?1.7:.5)*(1+.3*Math.sin(u*7)*Math.exp(-u*2))+(sink?u*.25*(b-.5):0),0,(c-.5)*k*(sink?1.7:.5));m.visible=!(sink&&m.position.y<-7)&&!(i<8&&B&&cz<-.3)})
  shB.forEach((m,i)=>{const u=Math.max(t-27.4-i*.03,0),k=1-Math.exp(-u*4),{cx,cz}=m.userData;m.position.set(cx*(1+k*.12),-k*.06+(u>0?Math.sin(t*2+i)*.014:0),cz-k*.05);m.rotation.set(k*(.42-.2*(i%2)),0,k*(i%2?.3:-.34));m.visible=!un})
  cr.forEach(([m,t0,v],i)=>{const u=Math.max(0,t-t0);m.material.uniforms.g.value=u*v*(i==0?1+u:1);m.visible=u>0&&!un&&!(i==1&&t>40);m.material.uniforms.cut.value=t>1.22?1:0;if(i<3)m.material.uniforms.rm.value=B?RB:RA})
  // hook figure
  P1.root.visible=t<2.3;if(P1.root.visible){const u=Math.max(t-1.2,0),j=P1,f=ss(1.05,1.5,t);const st=t*5.2;run(j,st,.42*(1-ss(.15,.45,t)));j.spine.rotation.x=lerp(-.04,.22,f);const sc=ss(.3,.6,t);
    j.armL.rotation.set(lerp(j.armL.rotation.x,-.2,sc),0,-sc*(.9+f*1.4+.1*Math.sin(t*19)));j.armR.rotation.set(lerp(j.armR.rotation.x,-.2,sc),0,sc*(.8+f*1.5+.1*Math.sin(t*17)));j.armL2.rotation.x=.5;j.armR2.rotation.x=.6;j.head.rotation.x=-lerp(.1,.55,sc)*(1-f)+f*.4;
    j.root.position.set(.02,-Math.min(2.4*u*u*1.9,3.2),lerp(.12,0,sc));j.root.rotation.set(f*.12,0,f*.22)}
  // helper on the shore
  P2.root.visible=t>46&&!un;if(P2.root.visible){const k=clamp((t-47.8)/6.55),z=lerp(37,10.6,Math.pow(k,.92)),x=lerp(-3.2,.25,ss(0,.8,k)),fall=Math.max(t-54.4,0);run(P2,t*11.2,t>47.8?1:.1);P2.armR.rotation.x=1.35;P2.armR2.rotation.x=.35;P2.armL.rotation.set(2.6,0,-.35+.4*Math.sin(t*9));P2.armL2.rotation.x=.3
    P2.root.position.set(x,Math.max(W.hill(x,z),0)+.02-Math.min(fall*fall*16,2.4),z);P2.root.rotation.set(fall?.2:0,Math.sin(t*5.6)*.05,fall*1.2);P2.root.updateMatrixWorld(true);const h=P2.hand.getWorldPosition(v3(0,0,0));tg.position.copy(h);tg.position.z-=.12;tg2.position.copy(tg.position);torch.position.copy(h);torch.position.z-=.6
    const fl=.75+.25*Math.sin(t*9+1);tg.scale.setScalar(lerp(2.6,.42,Math.sqrt(k))*fl);tg2.scale.setScalar(lerp(7,1.5,Math.sqrt(k)))}
  tg.visible=tg2.visible=torch.visible=P2.root.visible&&t<54.55;dark.visible=t>54.43
  gl1.visible=gl2.visible=!un;smoke.forEach((s,i)=>{const u=((t*.11+i/9)%1);s.visible=!un;s.position.set(W.HOME[0]+1.7+u*7,W.hill(...W.HOME)+6.6+u*8,W.HOME[1]+.6);s.scale.setScalar(1.2+u*6);s.material.opacity=.26*(1-u)*ss(0,.1,u)})
  // breath vapour
  puffs.forEach((s,i)=>{const per=t<22?1.0:t<33?1.7:1.35,n=Math.floor(t/per),kk=i%5,u=(t-n*per)/per,g=u*1.15;s.visible=!un&&t>17.8&&t<54.5&&g<1;if(!s.visible)return;const p=v3((kk-2)*.02+nz(n+i,2)*.03+g*.08,-.10+g*.10+(i%3)*.012,-.28-g*.45-kk*.02).applyMatrix4(cam.matrixWorld);s.position.copy(p);s.scale.setScalar(.10+g*.42);s.material.opacity=.085*Math.sin(Math.PI*Math.min(g*1.05,1))})
  drops.forEach((m,i)=>{const e=EV[i],u=t-e[0];m.visible=u>0&&u<1.6&&!un;if(!m.visible)return;m.userData.p.forEach((p,n)=>{const h=p.h*u+p.r0,near=Math.hypot(e[1]+Math.cos(p.a)*h-cam.position.x,e[2]+Math.sin(p.a)*h-cam.position.z)<.42&&t>3,yy=p.v*u-4.9*u*u-.05;M.compose(v3(e[1]+Math.cos(p.a)*h,yy,e[2]+Math.sin(p.a)*h),qI,v3(1,1+Math.abs(p.v-9.8*u)*.22,1).multiplyScalar(yy<-.12||near?0:p.s));m.setMatrixAt(n,M)});m.instanceMatrix.needsUpdate=true})
  SN.visible=!un;SN.material.uniforms.t.value=t;SN.material.uniforms.c.value.copy(cam.position);BB.visible=DU.visible=un;BB.material.uniforms.t.value=t;BB.material.uniforms.c.value.copy(cam.position);DU.material.uniforms.t.value=t;DU.material.uniforms.c.value.copy(cam.position)
  BB.material.uniforms.o.value=clamp(1.15-ss(2.6,5.5,t)*.9+(t>5.6&&t<7.8?.45*Math.max(0,Math.sin((t-5.6)*3)):0)-ss(7.9,8.5,t)*.25+ss(13.4,14,t)*.45+(t>27&&t<29?.6:0))
  hemi.color.setRGB(...(un?[.62,.86,.88]:[.36,.58,.86]));hemi.groundColor.setRGB(...(un?[.01,.09,.12]:[.07,.12,.17]));hemi.intensity=un?1.5:.95;sun.intensity=un?0:1.75;fill.intensity=un?.12:.10;fill.position.copy(v3(0,.15,.1).applyMatrix4(cam.matrixWorld))
  const fx=clamp(cam.position.x,-1,1),fz=cam.position.z-Math.cos(cam.rotation.y)*1.6;sun.target.position.set(fx,0,fz);sun.position.set(fx-13,11,fz-17);sun.shadow.camera.updateProjectionMatrix()
  skin.color.copy(warm).lerp(cold,ss(8,40,t)*.8)
  hands(t,t>2.6);return un}
let ready=(async()=>{for(const[f,s,w]of[['Gelasio',g6,600],['Gelasio',g4,500],['Inter',i7,700]]){const q=new FontFace(f,`url(${s})`,{weight:w});await q.load();document.fonts.add(q)}})()
window.initFilm=async d=>{DUR=d;await ready}
window.renderAt=(t,fmt)=>{
  const ts=Math.min(t,TL.black),un=update(ts);setCam(pc,ts-1/60);const pv=new THREE.Matrix4().multiplyMatrices(pc.projectionMatrix,pc.matrixWorldInverse.copy(pc.matrixWorld).invert())
  R.setRenderTarget(main);R.render(scene,cam)
  let src=main.texture,sw=VW,sh=VH;LV.forEach(([a,b],i)=>{mD.uniforms.s.value=src;mD.uniforms.p.value.set(1/sw,1/sh);mD.uniforms.th.value=i?0:.75;pass(mD,a);sw=a.width;sh=a.height;mB.uniforms.s.value=a.texture;mB.uniforms.d.value.set(1/sw,0);pass(mB,b);mB.uniforms.s.value=b.texture;mB.uniforms.d.value.set(0,1/sh);pass(mB,a);src=a.texture})
  const U=mF.uniforms,iv=new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).invert();const fl=(c,a,b)=>Math.max(0,ss(c-a,c,ts)*(1-ss(c,c+b,ts)))
  Object.entries({s:main.texture,dp:main.depthTexture,b0:LV[0][0].texture,b1:LV[1][0].texture,b2:LV[2][0].texture,b3:LV[3][0].texture,iv,pv,t:ts,un:un?1:0,wet:Math.max(ts>17.4?1-ss(17.6,21.5,ts):0,ts>28?1-ss(28.3,31,ts):0),flash:Math.max(fl(2.47,.10,.28),fl(17.38,.12,.22)*.8,fl(27.6,.06,.14)*.6,fl(28.05,.06,.14)*.5),black:t>=TL.black?lerp(1,.90,ss(TL.card-.1,TL.card+.6,t)):0,blurk:.5*2,dangr:.2*ss(43,54,ts)*(.6+.4*Math.sin(ts*9))+ .5*fl(41.3,.1,.7),expo:un?1.12:.98,asp:VH/VW}).forEach(([k,v])=>U[k].value=v)
  pass(mF,null);X.setTransform(1,0,0,1,0,0);X.drawImage(cv,0,0);overlay(t);return fmt===0?'':oc.toDataURL('image/jpeg',fmt||.96)}
