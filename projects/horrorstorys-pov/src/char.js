import * as THREE from 'three';
export const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const TL=new THREE.TextureLoader();
export const tex=(u,srgb=true)=>new Promise(r=>TL.load(u,t=>{if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;r(t)}));
const NOISE=`
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return ns(p)*.5+ns(p*2.03)*.25+ns(p*4.1)*.125+ns(p*8.2)*.0625;}
`;
// cloth: colour + folds computed from the rest pose position
export function cloth(color,{rough=.85,fold=1,glsl='',metal=0}={}){
  const m=new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal,side:THREE.DoubleSide});
  m.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 vRest;varying vec3 vRN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=position;vRN=normal;');
    s.fragmentShader='varying vec3 vRest;varying vec3 vRN;\n'+NOISE+s.fragmentShader
     .replace('#include <color_fragment>',`#include <color_fragment>
       {vec3 p=vRest;float d=fbm(p*vec3(9.,5.,9.));diffuseColor.rgb*=.72+.5*d;diffuseColor.rgb*=.93+.14*ns(p*420.);${glsl}}`)
     .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
       {vec3 p=vRest*vec3(13.,8.,13.);float w=fbm(p*.6)*3.;p+=w;float a=ns(p)+.5*ns(p*2.3)+.12*ns(p*9.);
        vec3 gx=dFdx(-vViewPosition),gy=dFdy(-vViewPosition);float dx=dFdx(a),dy=dFdy(a);
        vec3 r1=cross(gy,normal),r2=cross(normal,gx);float det=dot(gx,r1);
        vec3 g=sign(det)*(dx*r1+dy*r2);normal=normalize(abs(det)*normal-${(.02*fold).toFixed(4)}*g);}`);
  };
  m.customProgramCacheKey=()=>'cl'+glsl+fold;return m}
function skinMat(map,bump,o){
  const m=new THREE.MeshPhysicalMaterial({map,bumpMap:bump,bumpScale:o.bump??.7,roughness:o.rough??.52,sheen:.25,sheenRoughness:.5,sheenColor:new THREE.Color(o.sheen??0x7a2a18)});
  m.onBeforeCompile=s=>{ // cheap subsurface: wrap red light past the terminator
    s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_pars_fragment>',THREE.ShaderChunk.lights_physical_pars_fragment.replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );','float rawNL=dot( geometryNormal, directLight.direction );float dotNL = saturate( rawNL );')
     .replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );',`vec3 wr=vec3(${o.wrap??'.30,.10,.06'});vec3 sss=clamp((vec3(rawNL)+wr)/(1.+wr),0.,1.);reflectedLight.directDiffuse += sss*sss/max(sss,vec3(.001))*directLight.color * BRDF_Lambert( material.diffuseColor );`));
  };return m}
function irisTex(col,dead){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');const R=rng(4);
  x.fillStyle=dead?'#c9c6b4':'#e9e2da';x.fillRect(0,0,512,512);
  // equirect sphere UV; we map with planar projection instead
  for(let i=0;i<46;i++){const a=R()*6.28,r=250;x.strokeStyle=`rgba(170,40,30,${dead?.35:.13})`;x.lineWidth=1+R()*1.4;x.beginPath();let px=256+Math.cos(a)*r,py=256+Math.sin(a)*r;x.moveTo(px,py);for(let k=1;k<7;k++){const q=r-k*(dead?24:16);x.lineTo(256+Math.cos(a+(R()-.5)*.14)*q,256+Math.sin(a+(R()-.5)*.14)*q)}x.stroke()}
  const ir=dead?66:112;let g=x.createRadialGradient(256,256,8,256,256,ir);g.addColorStop(0,col[0]);g.addColorStop(.6,col[1]);g.addColorStop(.88,col[2]);g.addColorStop(1,dead?'rgba(190,188,170,0)':'rgba(30,20,15,0)');x.fillStyle=g;x.beginPath();x.arc(256,256,ir,0,7);x.fill();
  if(!dead)for(let i=0;i<150;i++){const a=R()*6.28;x.strokeStyle=`rgba(${R()>.5?'255,220,160':'20,10,5'},.16)`;x.lineWidth=1.5;x.beginPath();x.moveTo(256+Math.cos(a)*44,256+Math.sin(a)*44);x.lineTo(256+Math.cos(a)*100,256+Math.sin(a)*100);x.stroke()}
  x.fillStyle=dead?'rgba(40,40,45,.9)':'#050303';x.beginPath();x.arc(256,256,dead?13:50,0,7);x.fill();
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
const _q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_m=new THREE.Matrix4();
export class Char{
  static async load(name,o){const c=new Char();c.name=name;c.o=o;
    const [j,b,sk,bp]=await Promise.all([fetch(`assets/${name}.json`).then(r=>r.json()),fetch(`assets/${name}.bin`).then(r=>r.arrayBuffer()),tex(`assets/${name}_skin.jpg`),tex('assets/skin_bump.jpg',false)]);
    c.j=j;c.root=new THREE.Group();c.B={};c.rest={};c.tail={};
    const bones=j.bones.map(d=>{const q=new THREE.Bone();q.name=d.n;const p=d.p<0?[0,0,0]:j.bones[d.p].h;q.position.set(d.h[0]-p[0],d.h[1]-p[1],d.h[2]-p[2]);c.B[d.n]=q;c.rest[d.n]=V3(...d.h);c.tail[d.n]=V3(...d.t);return q});
    j.bones.forEach((d,i)=>{if(d.p>=0)bones[d.p].add(bones[i])});c.root.add(bones[0]);c.root.updateMatrixWorld(true);
    c.skel=new THREE.Skeleton(bones);
    const F=(a,T)=>new T(b,a[0],a[1]);c.mesh={};c.morphMeshes=[];
    const mats={skin:skinMat(sk,bp,o.skin||{}),teeth:cloth(o.teeth||0xd8cbb8,{rough:.3,fold:.02,glsl:`{float an=atan(p.x,p.z-${(j.eyeL[0][2]-.012).toFixed(4)})*${o.dead?5.2:6.5};float g=abs(fract(an)-.5);diffuseColor.rgb*=mix(1.,.12,smoothstep(.40,.49,g));${o.dead?'diffuseColor.rgb*=.5+.7*h3(vec3(floor(an+.0)));':''}}`}),tongue:new THREE.MeshStandardMaterial({color:0x7a3030,roughness:.4}),lash:new THREE.MeshStandardMaterial({color:0x0c0806,roughness:.8,side:2,transparent:true,opacity:.42,depthWrite:false}),
      jacket:o.jacket,pants:o.pants,shoes:o.shoes,scalp:o.scalp};mats.teethL=o.dead?mats.teeth:cloth(o.teeth||0xd8cbb8,{rough:.3,fold:.02,glsl:`{float an=atan(p.x,p.z-${(j.eyeL[0][2]-.012).toFixed(4)});if(abs(an)>.62)discard;float g=abs(fract(an*6.5)-.5);diffuseColor.rgb*=mix(1.,.12,smoothstep(.40,.49,g))*mix(1.,.3,smoothstep(.35,.62,abs(an)));}`});
    for(const k in j.meshes){const m=j.meshes[k];const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.BufferAttribute(F(m.pos,Float32Array),3));g.setAttribute('normal',new THREE.BufferAttribute(F(m.nor,Float32Array),3));g.setAttribute('uv',new THREE.BufferAttribute(F(m.uv,Float32Array),2));
      g.setAttribute('skinIndex',new THREE.BufferAttribute(F(m.ji,Uint16Array),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(F(m.jw,Float32Array),4));g.setIndex(new THREE.BufferAttribute(F(m.idx,Uint32Array),1));
      const mat=mats[k];if(!mat)continue;
      const me=new THREE.SkinnedMesh(g,mat);
      if(m.morph){const ks=Object.keys(m.morph);g.morphAttributes.position=ks.map(q=>new THREE.BufferAttribute(F(m.morph[q][0],Float32Array),3));g.morphAttributes.normal=ks.map(q=>new THREE.BufferAttribute(F(m.morph[q][1],Float32Array),3));g.morphTargetsRelative=true;me.updateMorphTargets();me.userData.ks=ks;c.morphMeshes.push(me)}
      me.bind(c.skel,new THREE.Matrix4());me.frustumCulled=false;me.castShadow=me.receiveShadow=true;if(k=='lash'){me.castShadow=false}c.root.add(me);c.mesh[k]=me}
    // eyes
    const it=irisTex(o.iris||['#1a0d06','#5a3a1c','#24140a'],o.dead);c.eyes=[];
    for(const e of ['eyeL','eyeR']){const [p,r]=j[e];const g=new THREE.SphereGeometry(r*.985,32,24);const ps=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<ps.count;i++){const z=ps.getZ(i);uv.setXY(i,z>0?.5+ps.getX(i)/r*.5:.02,z>0?.5+ps.getY(i)/r*.5:.02)}
      const me=new THREE.Mesh(g,new THREE.MeshPhysicalMaterial({map:it,roughness:.18,clearcoat:1,clearcoatRoughness:.04}));const h=c.rest.head;me.position.set(p[0]-h.x,p[1]-h.y,p[2]-h.z);me.receiveShadow=true;c.B.head.add(me);c.eyes.push(me)}
    if(o.cuff){const jm=o.jacket,f0=jm.onBeforeCompile,k0=jm.customProgramCacheKey();const e=c.rest.lowerarm_l,h=c.rest.hand_l,d=h.clone().sub(e),L=d.length();d.normalize();const g=(v)=>`vec3(${v.x.toFixed(5)},${v.y.toFixed(5)},${v.z.toFixed(5)})`;
      jm.onBeforeCompile=(sh,r)=>{f0(sh,r);sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        {vec3 q=vec3(abs(vRest.x),vRest.yz)-${g(e)};float s=dot(q,${g(d)});if(s>${(L*.84).toFixed(5)}&&length(q-s*${g(d)})<.12)discard;}`)};jm.customProgramCacheKey=()=>k0+'cut'+g(e);
      const R=o.cuff.r,q=[[.74,R*.985],[.84,R*1.02],[.88,R*1.0],[.92,R*.84],[.965,R*.66],[1.0,R*.56],[1.03,R*.53],[1.045,R*.49],[1.04,R*.44]].map(([a,b])=>new THREE.Vector2(b,a*L));
      for(const sd of['l','r']){const m=new THREE.Mesh(new THREE.LatheGeometry(q,40),o.cuff.m);m.quaternion.setFromUnitVectors(V3(0,1,0),c.rest['hand_'+sd].clone().sub(c.rest['lowerarm_'+sd]).normalize());const dk=new THREE.Mesh(new THREE.SphereGeometry(R*.5,32,20),o.cuff.m);dk.scale.y=.75;dk.position.y=L*1.03;dk.castShadow=dk.receiveShadow=true;m.add(dk);m.castShadow=m.receiveShadow=true;c.B['lowerarm_'+sd].add(m)}}
    c.face={};return c}
  setFace(f){for(const me of this.morphMeshes)me.userData.ks.forEach((k,i)=>{me.morphTargetInfluences[i]=f[k]||0})}
  look(yaw,pitch){for(const e of this.eyes)e.rotation.set(pitch,yaw,0,'YXZ')}
  reset(){for(const k in this.B)this.B[k].quaternion.identity();if(!this.p0)this.p0=this.B.pelvis.position.clone();this.B.pelvis.position.copy(this.p0)}
  rot(n,x=0,y=0,z=0){this.B[n].quaternion.setFromEuler(new THREE.Euler(x,y,z,'YXZ'))}
  // aim bone so that its rest direction (to child) points along world dir; twist about axis
  aim(n,child,dir,twist=0){const b=this.B[n];b.parent.updateWorldMatrix(true,false);const r=this.rest[child].clone().sub(this.rest[n]).normalize();
    b.parent.getWorldQuaternion(_q).invert();const d=dir.clone().normalize().applyQuaternion(_q);b.quaternion.setFromUnitVectors(r,d);if(twist){_q2.setFromAxisAngle(d,twist);b.quaternion.premultiply(_q2)}b.updateWorldMatrix(false,true)}
  // two bone IK to world target
  ik(a,b,e,target,pole){const A=this.B[a];A.updateWorldMatrix(true,false);const p=A.getWorldPosition(V3());const s=this.root.scale.y;
    const l1=this.rest[b].distanceTo(this.rest[a])*s,l2=this.rest[e].distanceTo(this.rest[b])*s;const d=target.clone().sub(p);const L=Math.min(d.length(),(l1+l2)*.999);d.normalize();
    const po=pole.clone().sub(d.clone().multiplyScalar(pole.dot(d))).normalize();const ca=(l1*l1+L*L-l2*l2)/(2*l1*L),sa=Math.sqrt(Math.max(0,1-ca*ca));
    const mid=d.clone().multiplyScalar(ca*l1).addScaledVector(po,sa*l1);this.aim(a,b,mid);this.aim(b,e,d.clone().multiplyScalar(L).sub(mid))}
  arm(s,t,pole=V3(s=='l'?.5:-.5,-1,-.4)){this.ik('upperarm_'+s,'lowerarm_'+s,'hand_'+s,t,pole)}
  leg(s,t,pole=V3(0,0,1)){this.ik('thigh_'+s,'calf_'+s,'foot_'+s,t,pole)}
  // hand orientation: finger dir + palm normal (world)
  hand(s,fing,palm){const h=this.B['hand_'+s];h.parent.updateWorldMatrix(true,false);const R=this.rest;const rf=R['middle_01_'+s].clone().sub(R['hand_'+s]).normalize();const ac=R['index_01_'+s].clone().sub(R['pinky_01_'+s]);let rp=ac.cross(rf).normalize();if(s=='r')rp.negate();// palm normal
    if(!this['pn'+s]){this['pn'+s]=1}
    const mk=(f,p)=>{f=f.clone().normalize();p=p.clone().addScaledVector(f,-p.dot(f)).normalize();return new THREE.Quaternion().setFromRotationMatrix(_m.makeBasis(f,p,f.clone().cross(p)))};
    const q=mk(fing,palm).multiply(mk(rf,rp).invert());h.parent.getWorldQuaternion(_q).invert();h.quaternion.copy(_q.multiply(q));h.updateWorldMatrix(false,true);this.curlAxis=null}
  curl(s,a,th=a*.6,spread=0){const R=this.rest;['index','middle','ring','pinky'].forEach((f,i)=>{for(let k=1;k<4;k++){const n=`${f}_0${k}_${s}`;const d=this.tail[n].clone().sub(R[n]).normalize();const ac=R['index_01_'+s].clone().sub(R['pinky_01_'+s]).normalize();const ax=ac.addScaledVector(d,-ac.dot(d)).normalize();const v=Array.isArray(a)?a[i]:a;
      this.B[n].quaternion.setFromAxisAngle(ax,(s=='l'?1:-1)*v*(k==1?.9:1.1))}});
    for(let k=1;k<4;k++){const n=`thumb_0${k}_${s}`;const d=this.tail[n].clone().sub(R[n]).normalize();const ax=V3(0,s=='l'?-1:1,0).cross(d).cross(d).normalize();this.B[n].quaternion.setFromAxisAngle(ax,(s=='l'?1:-1)*th*.5)}}
}
// hair: ribbons from scalp points, falling with gravity around the head
export function makeHair(c,o){const R=rng(o.seed||9);const g=c.mesh.scalp.geometry,P=g.attributes.position,N=g.attributes.normal,I=g.index;const h=c.rest.head;
  const [mn,mx]=c.j.headBox;const ctr=V3(0,(mn[1]+mx[1])/2+.028,(mn[2]+mx[2])/2-.012);const rad=V3((mx[0]-mn[0])/2*.93,(mx[1]-mn[1])/2*.92,(mx[2]-mn[2])/2*.9);
  const pos=[],nor=[],col=[],idx=[];const cum=[];let tot=0;const a=V3(),b=V3(),d=V3();
  for(let i=0;i<I.count;i+=3){a.fromBufferAttribute(P,I.getX(i));b.fromBufferAttribute(P,I.getX(i+1)).sub(a);d.fromBufferAttribute(P,I.getX(i+2)).sub(a);tot+=b.cross(d).length();cum.push(tot)}
  const S=o.seg||14;const base=new THREE.Color(o.color),tip=new THREE.Color(o.tip||o.color);
  for(let n=0;n<o.count;n++){const r=R()*tot;let lo=0,hi=cum.length-1;while(lo<hi){const m=lo+hi>>1;cum[m]<r?lo=m+1:hi=m}
    const i=lo*3;let u=R(),v=R();if(u+v>1){u=1-u;v=1-v}const w=1-u-v;const p=V3(),nn=V3();[[I.getX(i),w],[I.getX(i+1),u],[I.getX(i+2),v]].forEach(([q,k])=>{p.addScaledVector(a.fromBufferAttribute(P,q),k);nn.addScaledVector(a.fromBufferAttribute(N,q),k)});nn.normalize();
    const part=o.part??.012;const sd=p.x-part>=0?1:-1;const front=THREE.MathUtils.smoothstep(p.z,ctr.z+.02,mx[2]-.03);
    if(o.keep&&!o.keep(p,R))continue;
    let L=(o.len+(R()-.5)*(o.var??.03))*(o.lenF?o.lenF(p,ctr):1);const step=L/S;
    let dir=nn.clone().multiplyScalar(.55).add(V3(sd*(.75+.3*front),.12-.3*(1-front),-.55*front*(o.back??1)+.0)).normalize();
    const pts=[p.clone()];const lift=.006+R()*.016;const wv=R()*6.28,wa=(o.wave??.004)*(.5+R()),wf=(o.wf??38)+R()*10;
    const vel=dir.clone();const q=p.clone();
    for(let k=1;k<=S;k++){const t=k/S;vel.addScaledVector(V3(0,-1,0),.34);if(o.curl&&t>.7)vel.addScaledVector(V3(-Math.sign(q.x)*.5,0,.15),o.curl);vel.normalize();q.addScaledVector(vel,step);
      // lie on a shell around the skull, then hang down
      const e=q.clone().sub(ctr);const vol=(o.vol??1)*Math.min(1,k/5);const rr=V3(rad.x+lift*vol+.004,rad.y+lift*vol*.8+.003,rad.z+lift*vol+.004);const yb=o.hang??-.02;
      if(e.y>yb){const l=Math.sqrt((e.x/rr.x)**2+(e.y/rr.y)**2+(e.z/rr.z)**2);e.multiplyScalar(THREE.MathUtils.lerp(1/l,1,o.free??0))}
      else{const k0=Math.sqrt(1-(yb/rr.y)**2);const l=Math.hypot(e.x/rr.x,e.z/rr.z)||1;const tgt=k0*(1-(yb-e.y)*(o.taper??.35));e.x*=tgt/l;e.z*=tgt/l}
      const nq=e.add(ctr);
      if(o.face!==false&&nq.z>ctr.z+rad.z*.45&&nq.y<ctr.y+.045){const mnx=o.open??.066;if(Math.abs(nq.x)<mnx)nq.x=sd*(mnx+lift*.5)}
      vel.copy(nq).sub(pts[k-1]).normalize();q.copy(nq);
      const z=q.clone();z.x+=Math.sin(wv+q.y*wf)*wa*t;z.z+=Math.cos(wv+q.y*wf*.9)*wa*t;pts.push(z)}
    const b0=pos.length/3;const W=(o.width??.0065)*(.6+R()*.8);const sh=.55+R()*.75;
    for(let k=0;k<=S;k++){const t=k/S;const T=pts[Math.min(k+1,S)].clone().sub(pts[Math.max(k-1,0)]).normalize();const out=pts[k].clone().sub(ctr);out.y*=.3;out.normalize();const side=T.clone().cross(out).normalize();const nm=side.clone().cross(T).normalize();const ww=W*(t<.1?.6+t*4:1)*(1-t*t*t*.93);
      const C=base.clone().lerp(tip,t*t).multiplyScalar(sh*(.55+.45*Math.min(1,t*3)));
      for(const s of[-1,0,1]){pos.push(pts[k].x+side.x*s*ww*.5-h.x+(s?0:nm.x*ww*.22),pts[k].y+side.y*s*ww*.5-h.y+(s?0:nm.y*ww*.22),pts[k].z+side.z*s*ww*.5-h.z+(s?0:nm.z*ww*.22));const m2=nm.clone().addScaledVector(side,s*.75).normalize();nor.push(m2.x,m2.y,m2.z);col.push(C.r,C.g,C.b)}
      if(k<S){const o1=b0+k*3;for(const s of[0,1]){idx.push(o1+s,o1+s+1,o1+s+3,o1+s+1,o1+s+4,o1+s+3)}}}}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));G.setAttribute('color',new THREE.Float32BufferAttribute(col,3));G.setIndex(idx);
  const m=new THREE.Mesh(G,new THREE.MeshStandardMaterial({vertexColors:true,roughness:o.rough??.42,side:2}));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;c.B.head.add(m);return m}
