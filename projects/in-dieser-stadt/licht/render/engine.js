import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export {THREE};
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const mix=(a,b,k)=>a+(b-a)*k;
export const eo=x=>1-Math.pow(1-cl(x),3);
export const back=x=>{x=cl(x);const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const C=new THREE.Color();
const geoCache={};
function rb(w,h,d,r){const k=[w,h,d,r].join();return geoCache[k]??=(()=>{const g=new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.01,h/2.01,d/2.01));return g.index?g.toNonIndexed():g})()}
export class Batch{
  constructor(){this.g=[];this.e=[];this.st=[new THREE.Matrix4()]}
  push(x,y,z,ry=0,s=1){const m=new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromAxisAngle(V(0,1,0),ry),V(s,s,s));this.st.push(this.st.at(-1).clone().multiply(m));return this}
  pop(){this.st.pop();return this}
  add(geo,x,y,z,col,o={}){let g=geo.index?geo.toNonIndexed():geo.clone();for(const k in g.attributes)if(k!='position'&&k!='normal')g.deleteAttribute(k);
    const m=new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx||0,o.ry||0,o.rz||0)),V(o.sx||1,o.sy||1,o.sz||1));
    g.applyMatrix4(this.st.at(-1).clone().multiply(m));C.set(col);const k=o.em||1,n=g.attributes.position.count,a=new Float32Array(n*3);
    for(let i=0;i<n;i++){a[i*3]=C.r*k;a[i*3+1]=C.g*k;a[i*3+2]=C.b*k}
    g.setAttribute('color',new THREE.BufferAttribute(a,3));(o.em?this.e:this.g).push(g);return this}
  box(w,h,d,x,y,z,col,o={}){return this.add(o.r?rb(w,h,d,o.r):new THREE.BoxGeometry(w,h,d),x,y,z,col,o)}
  cyl(r1,r2,h,x,y,z,col,o={}){return this.add(new THREE.CylinderGeometry(r1,r2,h,o.n||20,1,!!o.open),x,y,z,col,o)}
  sph(r,x,y,z,col,o={}){return this.add(new THREE.IcosahedronGeometry(r,o.det??2),x,y,z,col,o)}
  prism(w,h,d,x,y,z,col,o={}){const s=new THREE.Shape([new THREE.Vector2(-w/2,0),new THREE.Vector2(w/2,0),new THREE.Vector2(0,h)]);const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return this.add(g,x,y,z,col,o)}
  geo(){return mergeGeometries(this.g)}
  build(mat,cast=true){const G=new THREE.Group();if(this.g.length){const m=new THREE.Mesh(this.geo(),mat||vmat);m.castShadow=cast;m.receiveShadow=true;G.add(m)}
    if(this.e.length)G.add(new THREE.Mesh(mergeGeometries(this.e),emat));return G}
}
export const vmat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82});
export const emat=new THREE.MeshBasicMaterial({vertexColors:true});
// ---- textures
export function canv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
export function text(str,w,h,fg,bg,o={}){const t=canv(Math.round(512*w/Math.max(w,h)),Math.round(512*h/Math.max(w,h)),(x,W,H)=>{if(bg){x.fillStyle=bg;x.fillRect(0,0,W,H)}x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';const L=str.split('\n');let s=H/L.length*.8;x.font=`600 ${s}px ${o.font||'Fredoka'}`;const m=Math.max(...L.map(l=>x.measureText(l).width));if(m>W*.9)s*=W*.9/m;x.font=`600 ${s}px ${o.font||'Fredoka'}`;L.forEach((l,i)=>x.fillText(l,W/2,H/2+(i-(L.length-1)/2)*s*1.15))});
  const M=o.em?new THREE.MeshBasicMaterial({map:t,transparent:!bg}):new THREE.MeshStandardMaterial({map:t,transparent:!bg,roughness:.8});if(o.em)M.color.setScalar(o.em);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),M);return m}
const R=rng(5);
export const planks=(a,b)=>{const t=canv(512,512,(x)=>{for(let i=0;i<8;i++)for(let j=0;j<2;j++){C.set(a).lerp(new THREE.Color(b),R());x.fillStyle='#'+C.getHexString();const o=(i%2)*128;x.fillRect(i*64,j*256+o-0,64,256);x.fillRect(i*64,j*256+o-512,64,256);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(i*64,0,3,512);x.fillRect(i*64,j*256+o,64,3);for(let k=0;k<9;k++){x.fillStyle=`rgba(0,0,0,${R()*.09})`;x.fillRect(i*64+R()*60,0,1.5,512)}}});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
export const bricks=(a,b,m)=>{const t=canv(512,512,(x)=>{x.fillStyle=m;x.fillRect(0,0,512,512);for(let i=0;i<16;i++)for(let j=-1;j<8;j++){C.set(a).lerp(new THREE.Color(b),R());x.fillStyle='#'+C.getHexString();x.fillRect(j*64+(i%2)*32+2,i*32+2,60,28)}});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
export const cobble=(a,b,m,n=8)=>{const t=canv(512,512,(x)=>{x.fillStyle=m;x.fillRect(0,0,512,512);const s=512/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){C.set(a).lerp(new THREE.Color(b),R());x.fillStyle='#'+C.getHexString();x.beginPath();x.roundRect(j*s+3,i*s+3,s-6,s-6,s*.14);x.fill()}});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
export function plane(w,h,tex,rep,o={}){const m=new THREE.MeshStandardMaterial({roughness:.8,...(tex?{map:tex.clone()}:{}),...o});if(tex){m.map.repeat.set(w/rep,h/rep);m.map.needsUpdate=true}const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);p.receiveShadow=true;return p}
export const glowTex=canv(128,128,(x)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.18,'rgba(255,255,255,.5)');g.addColorStop(.45,'rgba(255,255,255,.13)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
export function sprite(col,s,op=1){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:col,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:op,fog:false}));m.scale.setScalar(s);return m}
export function pool(col,s,op=1){const m=new THREE.Mesh(new THREE.PlaneGeometry(s,s),new THREE.MeshBasicMaterial({map:glowTex,color:col,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:op,polygonOffset:true,polygonOffsetFactor:-2}));m.rotation.x=-Math.PI/2;m.position.y=.06;m.userData.noref=1;return m}
// ---- faces
const faceC={};
export function faceTex(e,brow='#5a2a12',fre=0){return faceC[e+brow+fre]??=canv(256,256,(x)=>{
  const eye=(cx,o)=>{if(o=='closed'||o=='happy'){x.strokeStyle='#1b1016';x.lineWidth=9;x.lineCap='round';x.beginPath();o=='happy'?x.arc(cx,122,17,Math.PI*1.1,Math.PI*1.9):x.arc(cx,104,17,Math.PI*.12,Math.PI*.88);x.stroke();return}
    if(o=='wide'){x.fillStyle='#fff';x.strokeStyle='#1b1016';x.lineWidth=5;x.beginPath();x.arc(cx,108,27,0,7);x.fill();x.stroke();x.fillStyle='#1b1016';x.beginPath();x.arc(cx,108,10,0,7);x.fill();return}
    if(o=='red'){x.fillStyle='#ff2a1a';x.beginPath();x.ellipse(cx,110,17,22,0,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(cx,110,7,0,7);x.fill();return}
    x.fillStyle='#1b1016';x.beginPath();x.ellipse(cx,110,15,21,0,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(cx+5,101,6,0,7);x.fill();x.beginPath();x.arc(cx-5,118,3,0,7);x.fill();
    if(o=='half'){x.clearRect(cx-20,85,40,18);x.fillStyle='#1b1016';x.fillRect(cx-19,101,38,6)}};
  const br=(cx,dy,a)=>{x.save();x.translate(cx,68+dy);x.rotate(a);x.fillStyle=brow;x.beginPath();x.roundRect(-24,-6,48,12,6);x.fill();x.restore()};
  const E={ok:['n',0,0],talk:['n',-4,0],talk2:['n',-4,0],shock:['wide',-22,-.25],shocktalk:['wide',-22,-.25],sad:['n',-4,-.35],worry:['wide',-14,-.35],sly:['half',12,.12],cold:['half',14,.18],coldtalk:['half',14,.18],happy:['happy',-8,0],closed:['closed',0,0],blink:['closed',0,0],open:['red',8,.25],smile:['n',-6,0]}[e];
  eye(82,E[0]);eye(174,E[0]);br(82,E[1],E[2]);br(174,E[1],-E[2]);
  if(fre){x.fillStyle='rgba(190,85,40,.75)';for(const[a,b]of[[52,150],[66,158],[48,166],[204,150],[190,158],[208,166]]){x.beginPath();x.arc(a,b,4.5,0,7);x.fill()}}
  else{x.fillStyle='rgba(255,90,80,.22)';for(const a of[52,204]){x.beginPath();x.ellipse(a,158,20,12,0,0,7);x.fill()}}
  x.strokeStyle='#4a1512';x.lineWidth=8;x.lineCap='round';x.fillStyle='#6b1a1a';x.beginPath();
  const m=e;if(m=='ok'||m=='closed'||m=='blink'||m=='open'){x.moveTo(112,180);x.lineTo(144,180);x.stroke()}
  else if(m=='smile'||m=='sly'){x.arc(128,160,28,.35,Math.PI-.35);x.stroke()}
  else if(m=='happy'){x.arc(128,162,30,0,Math.PI);x.closePath();x.fill();x.fillStyle='#ff8d86';x.beginPath();x.ellipse(128,184,14,7,0,0,7);x.fill()}
  else if(m=='talk'||m=='coldtalk'){x.ellipse(128,182,19,15,0,0,7);x.fill()}
  else if(m=='talk2'){x.ellipse(128,182,22,6,0,0,7);x.fill()}
  else if(m=='shock'){x.ellipse(128,190,13,18,0,0,7);x.fill()} else if(m=='shocktalk'){x.ellipse(128,188,18,9,0,0,7);x.fill()}
  else if(m=='cold'){x.moveTo(110,184);x.lineTo(146,184);x.stroke()}
  else{x.arc(128,204,24,Math.PI+.4,-.4);x.stroke()}})}
// ---- character material with own lamp light
function cmat(p,u){const m=new THREE.MeshStandardMaterial({roughness:.75,...p});m.onBeforeCompile=s=>{s.uniforms.uLP=u.p;s.uniforms.uLC=u.c;s.uniforms.uRim=u.rim;
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uLP;uniform vec3 uLC;uniform vec3 uRim;').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
  {vec3 lp=(viewMatrix*vec4(uLP,1.)).xyz+vViewPosition;float d2=dot(lp,lp);vec3 ld=lp/sqrt(d2);float nl=max(dot(normal,ld)*.6+.4,0.);totalEmissiveRadiance+=diffuseColor.rgb*uLC*nl*3.2/(1.+d2*.45);
  float fr=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),3.);totalEmissiveRadiance+=uRim*fr*(.5+.5*normal.y)*diffuseColor.rgb;}`)};m.customProgramCacheKey=()=>'c'+(p.map?1:0);return m}
export const BLUE=new THREE.Color(.16,.72,1.6),RED=new THREE.Color(2.2,.05,.03);
const W0=new THREE.Color(1.15,.95,.85);
const darker=(c,k)=>'#'+new THREE.Color(c).multiplyScalar(k).getHexString();
export class Char{
  constructor(o){this.o=o;const u=this.u={p:{value:V(0,7,0)},c:{value:new THREE.Color(0,0,0)},rim:{value:new THREE.Color(.25,.3,.55)}};
    this.mat=cmat({vertexColors:true},u);const root=this.root=new THREE.Group(),body=this.body=new THREE.Group();root.add(body);
    const part=(f,x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);const b=new Batch();f(b);g.add(b.build(this.mat));body.add(g);return g};
    const sk=o.skin||'#f2c19a',sh=o.shirt,pa=o.pants||'#24345e',so=o.shoe||'#e8e8ee',sl=o.sleeve||sh;
    const leg=b=>{b.box(.96,1.62,.98,0,-.82,0,pa,{r:.07}).box(.99,.14,1.01,0,-1.52,0,darker(pa,1.5),{r:.04}).box(.98,.34,1.12,0,-1.76,.06,so,{r:.08}).box(1.0,.13,1.16,0,-1.93,.06,o.sole||'#ffffff',{r:.03});if(o.skirt)0};
    this.lL=part(leg,-.5,2,0);this.lR=part(leg,.5,2,0);
    this.torso=part(b=>{b.box(2,2,1,0,1,0,sh,{r:.09}).box(2.03,.16,1.03,0,.1,0,darker(sh,.75),{r:.04});
      if(o.hoodie){b.box(1.5,.38,1.2,0,1.92,-.12,darker(sh,.9),{r:.16}).box(.06,.55,.05,-.22,1.5,.52,'#fff',{r:.02}).box(.06,.55,.05,.22,1.5,.52,'#fff',{r:.02}).box(1.2,.55,.06,0,.5,.51,darker(sh,.86),{r:.03})}
      if(o.jacket){b.box(.5,1.9,.07,-.72,1.02,.5,o.jacket,{r:.03}).box(.5,1.9,.07,.72,1.02,.5,o.jacket,{r:.03})}
      if(o.tie)b.box(.26,1.2,.06,0,1.25,.53,o.tie,{r:.03}).box(.32,.24,.08,0,1.85,.53,o.tie,{r:.04});
      if(o.buttons)for(let i=0;i<3;i++)b.sph(.07,0,.5+i*.5,.52,o.buttons);
      if(o.stripes)for(let i=0;i<4;i++)b.box(2.02,.18,1.02,0,.4+i*.42,0,o.stripes,{r:.03});
      if(o.apron)b.box(1.5,1.7,.08,0,.72,.52,o.apron,{r:.03}).box(.7,.45,.09,0,.5,.55,darker(o.apron,.85),{r:.03});
      if(o.sash)b.box(.42,2.5,1.06,0,1,0,o.sash,{rz:.75,r:.04}).cyl(.24,.24,.1,.45,.6,.58,'#ffd23a',{rx:Math.PI/2});
      if(o.scarf)b.box(1.6,.4,1.25,0,1.95,0,o.scarf,{r:.16}).box(.4,1.1,.12,.4,1.35,.56,o.scarf,{r:.06});
      if(o.pack)b.box(1.4,1.5,.6,0,1.1,-.75,o.pack,{r:.16}).box(1,.6,.2,0,.75,-1.05,darker(o.pack,.8),{r:.08}).box(.2,1.7,.06,-.62,1.1,.51,darker(o.pack,.8),{r:.02}).box(.2,1.7,.06,.62,1.1,.51,darker(o.pack,.8),{r:.02});
      if(o.skirt)b.box(2.12,.95,1.14,0,-.32,0,o.skirt,{r:.12});},0,2,0);
    const arm=b=>b.box(.94,1.5,.96,0,-.55,0,sl,{r:.1}).box(.98,.16,1,0,-1.2,0,darker(sl,.8),{r:.05}).box(.88,.52,.9,0,-1.5,0,sk,{r:.13});
    this.aL=part(arm,-1.49,3.78,0);this.aR=part(arm,1.49,3.78,0);
    this.head=part(b=>{b.box(1.42,1.3,1.3,0,.68,0,sk,{r:.17});const h=o.hair;const s=o.style;
      if(s=='messy'){b.box(1.54,.5,1.42,0,1.28,-.03,h,{r:.14}).box(1.54,.9,.4,0,.9,-.55,h,{r:.12});const r=rng(o.seed||3);for(let i=0;i<9;i++)b.box(.5,.42,.55,-.55+(i%3)*.55,1.5+r()*.14,-.4+((i/3)|0)*.42,h,{r:.12,rx:r()-.5,rz:(r()-.5)*.9,ry:r()});for(let i=0;i<4;i++)b.box(.36,.34,.2,-.52+i*.35,1.16-r()*.1,.64,h,{r:.08,rz:(r()-.5)*.7})
        ;b.box(.14,.5,.5,-.74,1.0,.1,h,{r:.05}).box(.14,.5,.5,.74,1.0,.1,h,{r:.05})}
      if(s=='long')b.box(1.58,.42,1.46,0,1.32,-.02,h,{r:.15}).box(1.6,1.75,.46,0,.6,-.55,h,{r:.15}).box(.24,1.35,1.0,-.78,.7,-.1,h,{r:.09}).box(.24,1.35,1.0,.78,.7,-.1,h,{r:.09}).box(.85,.3,.2,-.28,1.2,.64,h,{r:.08,rz:.2}).box(.6,.28,.2,.42,1.22,.64,h,{r:.08,rz:-.3});
      if(s=='bun')b.sph(.42,0,1.75,-.25,h);
      if(s=='short')b.box(1.52,.4,1.4,0,1.33,-.04,h,{r:.13}).box(1.52,.8,.36,0,.95,-.56,h,{r:.1}).box(1.3,.2,.2,.05,1.25,.64,h,{r:.07,rz:-.08});
      if(s=='sides')b.box(.2,.5,.9,-.75,.85,-.2,h,{r:.08}).box(.2,.5,.9,.75,.85,-.2,h,{r:.08}).box(1.5,.6,.3,0,.85,-.58,h,{r:.1});
      if(o.must)b.box(.42,.17,.14,-.2,.44,.68,o.must,{r:.06,rz:.18}).box(.42,.17,.14,.2,.44,.68,o.must,{r:.06,rz:-.18});
      if(o.glasses){for(const s of[-1,1]){b.box(.56,.07,.08,s*.36,1.02,.7,'#15151c',{r:.02}).box(.56,.07,.08,s*.36,.62,.7,'#15151c',{r:.02}).box(.07,.45,.08,s*.62,.82,.7,'#15151c',{r:.02}).box(.07,.45,.08,s*.1,.82,.7,'#15151c',{r:.02}).box(.05,.08,.7,s*.73,.95,.36,'#15151c')}b.box(.16,.07,.08,0,.9,.7,'#15151c')}
      if(o.hat=='chef')b.cyl(.72,.72,.5,0,1.5,0,'#fafafa').sph(.62,-.3,1.98,.1,'#fff').sph(.62,.35,2.0,-.1,'#fff').sph(.6,0,2.15,.1,'#fff');
      if(o.hat=='cap')b.box(1.52,.42,1.42,0,1.36,0,o.hatc,{r:.16}).box(1.2,.12,.7,0,1.22,.95,o.hatc,{r:.05});
      if(o.hat=='tall')b.cyl(1.1,1.1,.12,0,1.36,0,'#17151f',{n:32}).cyl(.72,.7,9,0,5.8,0,'#17151f',{n:32,open:true}).cyl(.745,.735,.5,0,1.75,0,'#c22536',{n:32}).cyl(.735,.735,.1,0,10.25,0,'#c22536',{n:32,open:true});
      if(o.hat=='beanie')b.box(1.52,.6,1.42,0,1.36,0,o.hatc,{r:.22}).box(1.58,.26,1.48,0,1.12,0,darker(o.hatc,.8),{r:.1});
    },0,4,0);
    this.fm=cmat({map:faceTex('ok',o.hair,o.fre),transparent:true},u);const f=new THREE.Mesh(new THREE.PlaneGeometry(1.3,1.3),this.fm);f.position.set(0,.68,.665);f.renderOrder=1;this.head.add(f);
    const L=this.lampG=new THREE.Group();this.orb=new THREE.Mesh(new THREE.SphereGeometry(.3,20,14),new THREE.MeshBasicMaterial());this.ring=new THREE.Mesh(new THREE.TorusGeometry(.5,.035,8,36),new THREE.MeshBasicMaterial());this.halo=sprite('#fff',4);L.add(this.orb,this.ring,this.halo);root.add(L);
    this.pool=pool('#fff',9,.6);root.add(this.pool);this.nolamp=o.nolamp;this.lampY=o.lampY||6.75;this.lc=BLUE.clone();this.li=1}
  reset(){this.root.visible=false;this.body.position.set(0,0,0);this.body.rotation.set(0,0,0);for(const p of[this.lL,this.lR,this.torso,this.aL,this.aR,this.head])p.rotation.set(0,0,0);this.lamp(0);this.face('ok');this.root.scale.setScalar(this.o.scale||1);this.lampOff=null}
  at(x,z,ry=0,y=0){this.root.visible=true;this.root.position.set(x,y,z);this.root.rotation.y=ry;return this}
  face(e){const t=faceTex(e,this.o.hair,this.o.fre);this.fm.map=t;return this}
  blink(t,e){return this.face((t+(this.o.seed||0)*.37)%2.7<.11?'blink':e)}
  walk(p,a=.65){const s=Math.sin(p);this.lL.rotation.x=s*a;this.lR.rotation.x=-s*a;this.aL.rotation.x=-s*a*.9;this.aR.rotation.x=s*a*.9;this.body.position.y=Math.abs(Math.cos(p))*.12*a/.65;this.body.rotation.z=s*.03;return this}
  arms(lx,lz,rx,rz){this.aL.rotation.set(lx,0,-lz);this.aR.rotation.set(rx,0,rz);return this}
  look(x,y=0,z=0){this.head.rotation.set(x,y,z);return this}
  sit(){this.lL.rotation.x=this.lR.rotation.x=-1.5;this.body.position.y=-1.3;return this}
  lamp(k,i=1){this.lc.copy(BLUE).lerp(RED,k);this.li=this.nolamp?0:i;return this}
  tick(t){if(!this.root.visible)return;const i=this.li,c=this.lc;this.lampG.visible=i>.01;this.pool.visible=i>.01&&!this.o.nopool;const s=this.o.seed||0;
    this.lampG.position.set(0,this.lampY+this.body.position.y+Math.sin(t*2+s)*.09,0);this.ring.rotation.set(1.2+Math.sin(t+s)*.25,t*1.5+s,0);
    this.orb.material.color.copy(c).multiplyScalar(1.25*i).addScalar(.28*i);this.ring.material.color.copy(c).multiplyScalar(1.3*i);this.halo.material.color.copy(c).multiplyScalar(.36*i);this.pool.material.color.copy(c).multiplyScalar(.42*i);this.pool.position.y=.06;
    this.root.updateMatrixWorld();this.u.p.value.setFromMatrixPosition(this.lampG.matrixWorld);this.u.c.value.copy(c).lerp(W0,c.b>c.r?.5:.12).multiplyScalar(i)}
}
// ---- set (scene)
export const sets=[];
export class Set3{
  constructor(o){const s=this.scene=new THREE.Scene();this.o=o;this.chars=[];this.hero=[];
    if(o.fog)s.fog=new THREE.FogExp2(o.fog[0],o.fog[1]);s.background=new THREE.Color(o.bg||'#000');
    s.add(this.hemi=new THREE.HemisphereLight(o.hemi[0],o.hemi[1],o.hemi[2]));const d=this.sun=new THREE.DirectionalLight(o.sun[0],o.sun[1]);d.castShadow=true;d.shadow.mapSize.set(2048,2048);d.shadow.bias=-.0006;d.shadow.normalBias=.05;d.shadow.radius=3;const e=o.shadow||22;Object.assign(d.shadow.camera,{left:-e,right:e,top:e,bottom:-e,near:1,far:130});this.sd=V(...o.sun[2]).normalize();s.add(d,d.target);
    this.pl=[0,1].map(()=>{const p=new THREE.PointLight('#fff',0,26,1.7);s.add(p);return p});this.fp=new THREE.PointLight('#fff',0,22,1.6);s.add(this.fp);this.exp=o.exp||1;sets.push(this)}
  add(...m){this.scene.add(...m);return this}
  char(o){const c=new Char(o);this.chars.push(c);this.scene.add(c.root);return c}
  put(m,x,y,z,ry=0,rx=0){m.position.set(x,y,z);m.rotation.set(rx,ry,0);this.scene.add(m);return m}
  fl(x,y,z,c,i){this.fp.position.set(x,y,z);this.fp.color.set(c);this.fp.intensity=i}
  begin(t){this.fp.intensity=0;this.chars.forEach(c=>c.reset());this.hero=[];this.focus=V(0,0,0);this.scene.userData.t=t}
  end(t){this.chars.forEach(c=>c.tick(t));this.sun.target.position.copy(this.focus);this.sun.position.copy(this.focus).addScaledVector(this.sd,60);
    this.pl.forEach((p,i)=>{const h=this.hero[i];if(h&&h.root.visible){p.position.copy(h.u.p.value);p.color.copy(h.lc);p.intensity=(this.o.pl||26)*h.li}else p.intensity=0})}
}
export function wetFloor(w,h,tex,rep,o={}){const p=plane(w,h,tex,rep,{roughness:.6});p.rotation.x=-Math.PI/2;const u=p.userData.u={tRef:{value:null},uRM:{value:new THREE.Matrix4()},uK:{value:o.k||.55}};
  p.material.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 uRM;varying vec4 vRP;varying vec3 vWP;').replace('#include <project_vertex>','#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;vRP=uRM*vec4(vWP,1.);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
  uniform sampler2D tRef;uniform float uK;varying vec4 vRP;varying vec3 vWP;float h2(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`)
  .replace('#include <emissivemap_fragment>',`{vec2 uv=vRP.xy/vRP.w;float a=n2(vWP.xz*3.)-.5;uv.x+=a*.012;vec3 r=vec3(0.);for(int i=-3;i<=3;i++)r+=min(texture2D(tRef,uv+vec2(0.,float(i)*.011+a*.02)).rgb,vec3(3.));r/=7.;float pd=smoothstep(.3,.65,n2(vWP.xz*.22)*.7+n2(vWP.xz*.9)*.3);vec3 vd=normalize(vViewPosition);float fr=.25+.75*pow(1.-max(dot(normal,vd),0.),2.);totalEmissiveRadiance+=r*uK*fr*(.35+.65*pd);}`)};
  p.userData.wet=1;return p}
// ---- post
const fsv='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const fs=(f,u)=>new THREE.ShaderMaterial({vertexShader:fsv,fragmentShader:'varying vec2 v;\n'+f,uniforms:Object.fromEntries(Object.entries(u).map(([k,x])=>[k,{value:x}])),depthTest:false,depthWrite:false});
export class Post{
  constructor(W,H,canvas){this.W=W;this.H=H;const r=this.r=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});r.setSize(W,H,false);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.toneMapping=THREE.NoToneMapping;
    const rt=(w,h,o={})=>new THREE.WebGLRenderTarget(w|0,h|0,{type:THREE.HalfFloatType,...o});this.main=rt(W,H,{samples:4});this.main.depthTexture=new THREE.DepthTexture(W,H,THREE.UnsignedIntType);this.ref=rt(W/3,H/3);this.ao=rt(W/2,H/2);this.ao2=rt(W/2,H/2);this.bl=[0,1,2,3,4].map(i=>rt(W/4/2**i,H/4/2**i));this.up=[0,1,2,3].map(i=>rt(W/4/2**i,H/4/2**i));
    this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.q.frustumCulled=false;this.qs=new THREE.Scene();this.qs.add(this.q);this.qc=new THREE.Camera();
    this.mAO=fs(`uniform sampler2D tD;uniform mat4 uPI;uniform mat4 uP;uniform vec2 px;vec3 P(vec2 u){vec4 c=uPI*vec4(u*2.-1.,texture2D(tD,u).r*2.-1.,1.);return c.xyz/c.w;}
    void main(){vec3 p=P(v);if(p.z<-160.){gl_FragColor=vec4(1.);return;}vec3 a=P(v+vec2(px.x,0.))-p,a2=p-P(v-vec2(px.x,0.)),b=P(v+vec2(0.,px.y))-p,b2=p-P(v-vec2(0.,px.y));vec3 dx=abs(a.z)<abs(a2.z)?a:a2,dy=abs(b.z)<abs(b2.z)?b:b2;vec3 n=normalize(cross(dx,dy));
    float rnd=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))));float o=0.;for(int i=0;i<10;i++){float f=(float(i)+.5)/10.;float an=6.2832*(f*3.+rnd);float R=1.3*sqrt(f);vec2 d=vec2(cos(an),sin(an))*R*uP[1][1]*.5/-p.z;d.x*=uP[0][0]/uP[1][1];vec3 s=P(v+d)-p;float l=length(s);o+=max(dot(s,n)/l-.08,0.)*smoothstep(2.4,.6,l);}
    gl_FragColor=vec4(vec3(clamp(1.-o/10.*1.9,0.,1.)),1.);}`,{tD:this.main.depthTexture,uPI:new THREE.Matrix4(),uP:new THREE.Matrix4(),px:new THREE.Vector2(1/W,1/H)});
    this.mB=fs(`uniform sampler2D t;uniform vec2 px;void main(){float s=0.;for(int i=-2;i<2;i++)for(int j=-2;j<2;j++)s+=texture2D(t,v+(vec2(float(i),float(j))+.5)*px).r;gl_FragColor=vec4(vec3(s/16.),1.);}`,{t:null,px:new THREE.Vector2(2/W,2/H)});
    this.mD=fs(`uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.);c+=min(texture2D(t,v+o*px).rgb,vec3(12.));}c*=.25;if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th*.6,th*1.6,l);}gl_FragColor=vec4(c,1.);}`,{t:null,px:new THREE.Vector2(),th:0});
    this.mU=fs(`uniform sampler2D t;uniform sampler2D t2;uniform vec2 px;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){float k=(i==0?2.:1.)*(j==0?2.:1.);c+=k*texture2D(t,v+vec2(float(i),float(j))*px).rgb;w+=k;}gl_FragColor=vec4(texture2D(t2,v).rgb+c/w,1.);}`,{t:null,t2:null,px:new THREE.Vector2()});
    this.mF=fs(`uniform sampler2D t,b,a;uniform float ex,bs,time,sat,fade;uniform vec3 tint;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
    vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    void main(){vec3 c=texture2D(t,v).rgb;float ao=texture2D(a,v).r;float l0=max(c.r,max(c.g,c.b));c*=mix(ao,1.,smoothstep(.9,2.,l0));c+=texture2D(b,v).rgb*bs;c*=ex*tint;c=aces(c*.9);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);vec2 q=v-.5;c*=1.-dot(q,q)*.62;c=pow(max(c,0.),vec3(1./2.2));c+=(h(v*vec2(1080.,1920.)+time)-.5)*.022;gl_FragColor=vec4(c*fade,1.);}`,{t:this.main.texture,b:this.up[0].texture,a:this.ao2.texture,ex:1,bs:.2,time:0,sat:1.18,fade:1,tint:V(1,1,1)});
    this.vc=new THREE.PerspectiveCamera()}
  pass(m,rt){this.q.material=m;this.r.setRenderTarget(rt);this.r.render(this.qs,this.qc)}
  render(set,cam,t,o={}){const r=this.r,s=set.scene;cam.updateMatrixWorld();
    if(set.wet){const v=this.vc;v.fov=cam.fov;v.aspect=cam.aspect;v.near=.3;v.far=cam.far;v.updateProjectionMatrix();const d=new THREE.Vector3();cam.getWorldDirection(d);v.position.set(cam.position.x,-cam.position.y,cam.position.z);v.up.set(0,1,0);v.lookAt(v.position.x+d.x,v.position.y-d.y,v.position.z+d.z);v.updateMatrixWorld();
      const hid=[];s.traverse(m=>{if((m.userData.noref||m.userData.wet)&&m.visible){m.visible=false;hid.push(m)}});r.setRenderTarget(this.ref);r.clear();r.render(s,v);hid.forEach(m=>m.visible=true);
      const M=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);const u=set.wet.userData.u;u.uRM.value.copy(M);u.tRef.value=this.ref.texture;r.shadowMap.autoUpdate=false}
    r.setRenderTarget(this.main);r.clear();r.render(s,cam);r.shadowMap.autoUpdate=true;
    const A=this.mAO.uniforms;A.uPI.value.copy(cam.projectionMatrixInverse);A.uP.value.copy(cam.projectionMatrix);this.pass(this.mAO,this.ao);this.mB.uniforms.t.value=this.ao.texture;this.pass(this.mB,this.ao2);
    let src=this.main.texture,w=this.W,h=this.H;const D=this.mD.uniforms;this.bl.forEach((b,i)=>{D.t.value=src;D.px.value.set(1/w,1/h);D.th.value=i?0:.9;this.pass(this.mD,b);src=b.texture;w=b.width;h=b.height});
    const U=this.mU.uniforms;let x=this.bl[4];for(let i=3;i>=0;i--){U.t.value=x.texture;U.t2.value=this.bl[i].texture;U.px.value.set(1/x.width,1/x.height);this.pass(this.mU,this.up[i]);x=this.up[i]}
    const F=this.mF.uniforms;F.ex.value=set.exp*(o.exp||1);F.bs.value=o.bloom??.26;F.time.value=t%7;F.fade.value=o.fade??1;F.sat.value=o.sat??1.18;this.pass(this.mF,null)}
}
