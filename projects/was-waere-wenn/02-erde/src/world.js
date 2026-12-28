import * as THREE from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {rng,NOISE,flat,clamp,ss,lerp} from './util.js'
import LAND from './land.json'
export const SUN=new THREE.Vector3(-.62,.42,-.66).normalize()
const V=(x,y,z)=>new THREE.Vector3(x,y,z),U=V(0,1,0)
export function sky(){
  const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{sun:{value:SUN},t:{value:0}},
  vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 d;uniform vec3 sun;uniform float t;${NOISE}
  void main(){vec3 n=normalize(d);float y=max(n.y,0.),s=max(dot(n,sun),0.);
  vec3 c=mix(vec3(.62,.40,.24),vec3(.17,.33,.46),smoothstep(0.,.28,y));c=mix(c,vec3(.035,.11,.24),smoothstep(.2,.85,y));
  c+=vec3(1.1,.55,.20)*pow(s,7.)*.55+vec3(4.,2.6,1.3)*smoothstep(.9988,.9994,s)*2.+vec3(1.4,.8,.35)*pow(s,120.);
  vec2 q=n.xz/(y+.13);float k=fbm(q*1.15+4.),k2=fbm(q*1.15+4.-sun.xz*.16);float m=smoothstep(.47,.66,k)*smoothstep(.02,.12,y);
  vec3 cl=mix(vec3(.34,.27,.30),vec3(1.0,.72,.48),clamp((k-k2)*5.+.45,0.,1.))+vec3(.9,.45,.15)*pow(s,5.)*.5;c=mix(c,cl,m*.85);gl_FragColor=vec4(c,1.);}`})
  const o=new THREE.Mesh(new THREE.SphereGeometry(3000,32,20),m);o.frustumCulled=false;return o
}
// facades: windows drawn from object space of a scaled unit box
export const uTau={value:0}
export function facade(o={}){
  const m=new THREE.MeshStandardMaterial({flatShading:true,roughness:.85,...o})
  m.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP,vN;varying float vS;').replace('#include <begin_vertex>',`#include <begin_vertex>
     #ifdef USE_INSTANCING
     vec3 sc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vS=fract(instanceMatrix[3].x*.137+instanceMatrix[3].z*.071);
     #else
     vec3 sc=vec3(1.);vS=.3;
     #endif
     vP=(position+vec3(0.,.5,0.))*sc;vN=normal;`)
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vP,vN;varying float vS;'+NOISE).replace('#include <color_fragment>',`#include <color_fragment>
     float gl=0.;if(abs(vN.y)<.5){vec2 q=vec2(abs(vN.x)>.5?vP.z:vP.x,vP.y);vec2 g=q/vec2(3.3,3.5);vec2 f=fract(g),i=floor(g);
       float aa=clamp(1.6-fwidth(g.x)*2.2,0.,1.);float w=step(.27,f.x)*step(f.x,.73)*step(.25,f.y)*step(f.y,.80)*step(.6,g.y);
       diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.23*step(.6,g.y)*(1.-aa)),mix(vec3(.05,.07,.10),vec3(.16,.21,.27),h21(i+vS*91.)),w*aa);diffuseColor.rgb*=1.-.35*step(g.y,.55);gl=w*aa*step(.90,h21(i*1.7+vS*37.));}
     else diffuseColor.rgb*=.9+.2*h21(floor(vP.xz*.4));`)
    .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=gl*vec3(.9,.5,.18);')
  };return m
}
const box=()=>new THREE.BoxGeometry(1,1,1),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),C=new THREE.Color()
export function city(){
  const G=new THREE.Group(),r=rng(8),B=[],roofs=[],loose=[],trees=[]
  const pal=[0xd9c3a0,0xcfae86,0xe2d6c2,0xb98a6a,0xc7b7a3,0xd8a878,0xa9a39b],rp=[0x8c3f2c,0x7a3a2c,0x994a30,0x5a4a44]
  const add=(x,z,w,h,d,c,rc)=>{ // the upper part of every second building is torn off
    const cut=r()<.55?.35+r()*.4:1;B.push([x,z,w,h*cut,d,c]);if(cut<1)loose.push({x,z,y:h*cut,w,h:h*(1-cut),d,c,rc,a:r(),b:r(),k:.10+r()*.28,del:r()*.35});else roofs.push([x,h,z,w,d,rc])}
  for(let z=260;z>-2700;z-=74)for(let i=0;i<13;i++)for(const s of[-1,1]){
    const x=s*(96+i*72);if(Math.hypot(x,z)<120||(z>-330&&z<80&&Math.abs(x)<190))continue
    if(r()<.045){for(let k=0;k<7;k++)trees.push([x+(r()-.5)*50,z+(r()-.5)*50,1+r()*.7]);continue}
    const c=pal[r()*pal.length|0],rc=rp[r()*rp.length|0],h=17+r()*8
    if(r()<.07){add(x,z,18,48+r()*26,52,0xc9c6bf,0x77736c);continue}
    if(i==0){add(x-s*13,z,17,30+(r()<.2?8:0),66,0xe6d3ae,0xa8937a);add(x+s*16,z,24,h,54,c,rc);continue}
    add(x,z-24,56,h,13,c,rc);add(x,z+24,56,h*(.9+r()*.2),13,c,rc);add(x-22,z,12,h,35,c,rc);add(x+22,z,12,h*(.9+r()*.2),35,c,rc)}
  // Alexanderplatz: a few tall slabs near the tower
  for(const[x,z,w,h,d]of[[-120,-170,34,123,26],[130,-120,60,40,24],[95,-250,24,70,24],[-70,-275,70,34,20],[-150,-60,50,38,40],[150,-40,40,46,46]])add(x,z,w,h,d,0xb9bec4,0x6d7278)
  const inst=(g,m,n)=>{const o=new THREE.InstancedMesh(g,m,n);o.frustumCulled=false;o.castShadow=o.receiveShadow=true;G.add(o);return o}
  const bm=inst(box(),facade(),B.length);B.forEach(([x,z,w,h,d,c],i)=>{M.compose(V(x,h/2,z),Q.identity(),V(w,h,d));bm.setMatrixAt(i,M);bm.setColorAt(i,C.set(c).multiplyScalar(.9+.2*((i*37%11)/11)))})
  const rg=new THREE.CylinderGeometry(.42,.72,1,4,1).rotateY(Math.PI/4),rm=inst(rg,flat(0xffffff),roofs.length);roofs.forEach(([x,h,z,w,d,c],i)=>{M.compose(V(x,h+1.6,z),Q.identity(),V(w,3.6,d));rm.setMatrixAt(i,M);rm.setColorAt(i,C.set(c))})
  const lm=inst(box(),facade(),loose.length),lr=inst(rg,flat(0xffffff),loose.length);loose.forEach((l,i)=>{lm.setColorAt(i,C.set(l.c));lr.setColorAt(i,C.set(l.rc))})
  // boulevard trees, half of them uprooted
  for(let z=-300;z>-2600;z-=17)for(const x of[-44,-30,30,44])trees.push([x+(r()-.5)*4,z+r()*8,.9+r()*.5])
  const tg=mergeGeometries([new THREE.IcosahedronGeometry(3.4,0).toNonIndexed().scale(1,1.15,1).translate(0,7,0),new THREE.CylinderGeometry(.4,.6,5,5).toNonIndexed().translate(0,2.2,0)]);const tm=inst(tg,flat(0xffffff),trees.length);trees.forEach((t,i)=>{t.push(r(),r());tm.setColorAt(i,C.set([0x6f7f35,0x8a7a2c,0x55702f,0xa06a26][i*7%4]))})
  // cars, trams
  const cg=mergeGeometries([new THREE.BoxGeometry(1.9,.8,4.4).translate(0,.7,0),new THREE.CylinderGeometry(1.05,1.35,.7,4).rotateY(Math.PI/4).scale(1,1,1.5).translate(0,1.4,.2)].map(g=>g.toNonIndexed())),cars=[...Array(230)].map(()=>({x:(r()<.5?-1:1)*(8+(r()*4|0)*4.6),z:60-r()*2500,a:r(),b:r(),c:r()})),cm=inst(cg,flat(0xffffff,{roughness:.4}),cars.length);cars.forEach((c,i)=>cm.setColorAt(i,C.set([0xd9dde0,0x2b3036,0xb3202a,0x2a5a9a,0xe9e2d0,0xe0b020][c.c*6|0])))
  const tramG=new THREE.Group(),ym=facade({color:0xf2c200});const trams=[...Array(9)].map((_,i)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(2.7,3.6,11,1,1,1),ym);const w=new THREE.Mesh(new THREE.BoxGeometry(2.78,1.3,10.2),flat(0x1b242c,{roughness:.3}));w.position.y=.5;o.add(w);o.castShadow=true;tramG.add(o);return o});G.add(tramG)
  // ground
  const gm=new THREE.MeshStandardMaterial({roughness:.95});gm.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform float uTau;'+NOISE).replace('#include <color_fragment>',`#include <color_fragment>
    vec2 p=vW.xz;float ax=abs(p.x);vec3 as=vec3(.115,.115,.125)*(.9+.25*fbm(p*.12)),c=as;vec3 pv=vec3(.30,.28,.25)*(.85+.3*fbm(p*.3));
    float bl=step(62.,ax);c=mix(c,pv,bl*.55);c=mix(c,vec3(.15,.20,.06)*(.7+.6*fbm(p*.2)),step(26.,ax)*step(ax,49.));c=mix(c,pv,step(49.,ax)*step(ax,62.));
    float aa=clamp(1.5-fwidth(p.x)*1.5,0.,1.);float ln=step(ax,25.)*step(fract(ax/4.6-.24),.05)*step(fract(p.y/9.),.5)+step(abs(ax-25.),.2)+step(abs(ax-1.2),.12);c=mix(c,vec3(.75),ln*aa*.8);
    float cr=smoothstep(.05,.0,vedge(p*.021+fbm(p*.05)*.7)-.01)*clamp(uTau*1.4-length(p)*.0002,0.,1.);c=mix(c,vec3(.012,.010,.010),cr);diffuseColor.rgb=c;`);s.uniforms.uTau=uTau}
  const gd=new THREE.Mesh(new THREE.PlaneGeometry(7000,7000).rotateX(-Math.PI/2),gm);gd.receiveShadow=true;G.add(gd)
  // Frankfurter Tor: twin domes ahead
  for(const s of[-1,1]){const a=new THREE.Group(),st=facade({color:0xe6d3ae});const b=(w,h,y,m=st)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,w),m);o.position.y=y;a.add(o)};b(34,34,17);b(18,16,42);const c1=new THREE.Mesh(new THREE.CylinderGeometry(7,7.5,13,10),flat(0xe6d3ae));c1.position.y=56;const d=new THREE.Mesh(new THREE.SphereGeometry(7.6,10,6,0,6.3,0,1.6),flat(0x6fa08c));d.position.y=62;const l=new THREE.Mesh(new THREE.ConeGeometry(1.6,9,6),flat(0xc9a040));l.position.y=73;a.add(c1,d,l);a.position.set(s*70,0,-1990);G.add(a)}
  const E=new THREE.Euler()
  G.userData.update=tau=>{
    uTau.value=tau
    const u=Math.max(tau,0)
    loose.forEach((l,i)=>{const q=Math.max(0,u-l.del*.4),e=1-Math.exp(-q*1.6),dz=-283*q*l.k*.45,yy=l.y+l.h/2+Math.sin(Math.min(q*1.1,1.5))*10*l.a-e*l.b*4,ry=(l.b-.5)*q*.7,rx=-q*(.10+.35*l.a);Q.setFromEuler(E.set(rx,ry,(l.a-.5)*q*.5));M.compose(V(l.x+(l.b-.5)*q*12,Math.max(yy-q*q*2.2,l.h*.35),l.z+dz),Q,V(l.w,l.h,l.d));lm.setMatrixAt(i,M);M.compose(V(l.x+(l.b-.5)*q*12,Math.max(yy-q*q*2.2,l.h*.35),l.z+dz).add(V(0,l.h/2+1.6,0).applyQuaternion(Q)),Q,V(l.w,3.6,l.d));lr.setMatrixAt(i,M)});lm.instanceMatrix.needsUpdate=lr.instanceMatrix.needsUpdate=true
    trees.forEach(([x,z,s,a,b],i)=>{const go=b<.6?u:0,q=Math.max(0,go-a*.3);Q.setFromEuler(E.set(-Math.min(q*3,1.4)-q*(a*3),a*6,q*(b-.3)*4));M.compose(V(x,Math.sin(Math.min(q*1.4,2.6))*(6+14*a),z-283*q*(.35+.5*a)),Q,V(s,s*(1+a*.3),s));tm.setMatrixAt(i,M)});tm.instanceMatrix.needsUpdate=true
    cars.forEach((c,i)=>{const q=u,h=Math.abs(Math.sin(q*(1.3+c.a)))*(2+16*c.b);Q.setFromEuler(E.set(q*(c.a-.6)*5,(c.b-.5)*q*5+(c.x<0?Math.PI:0),q*(c.c-.5)*7));M.compose(V(c.x+(c.a-.5)*q*9,h,c.z-283*q*(.72+.3*c.c)),Q,V(1,1,1));cm.setMatrixAt(i,M)});cm.instanceMatrix.needsUpdate=true
    trams.forEach((o,i)=>{const g=i/3|0,j=i%3,q=u;o.position.set((g-1)*3.4+Math.sin(q*1.4+j)*q*2.2,2+Math.abs(Math.sin(q*1.1+g+j*.35))*10*Math.min(q,1),-60-g*150-j*11.4-283*q*.96);o.rotation.set(Math.sin(q*1.5+j)*.5*Math.min(q*2,1),Math.sin(q*1.2+j*.8)*.7*Math.min(q*2,1),q*.5*(g-1))})
  }
  return G
}
// Berlin TV tower. shaft stays, ball + antenna fly on
export function tower(){
  const shaft=new THREE.Group(),ball=new THREE.Group(),cc=flat(0xb9b6ae),st=new THREE.MeshStandardMaterial({color:0xaab4bd,flatShading:true,roughness:.32,metalness:.55,emissive:0x1a2026}),wn=flat(0x18222c,{roughness:.25})
  const c=(a,b,h,y,m,p,n=16)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,n),m);o.position.y=y;o.castShadow=true;p.add(o);return o}
  c(4.6,8,150,75,cc,shaft);c(8,16,22,11,cc,shaft)
  c(4.4,4.6,38,-32,cc,ball);const s=new THREE.Mesh(new THREE.IcosahedronGeometry(16,3),st);s.castShadow=true;ball.add(s);c(16.25,16.35,2.6,-4,wn,ball,28);c(16.1,16.25,1.6,0.6,wn,ball,28);c(7,10,5,17,cc,ball)
  for(let i=0;i<9;i++)c(2.6-i*.24,2.8-i*.24,12.5,26+i*12.5,flat(i%2?0xc8242e:0xe9e9e6),ball,8)
  // panel ribs that give the faceted disco look
  const ps=new THREE.InstancedMesh(new THREE.ConeGeometry(1.35,.42,4),st,420),r=rng(2);for(let i=0;i<420;i++){const y=1-2*(i+.5)/420,a=i*2.39996,k=Math.sqrt(1-y*y),n=V(Math.cos(a)*k,y,Math.sin(a)*k);if(Math.abs(y*16+4)<1.8||Math.abs(y*16-.6)<1.2){M.makeScale(0,0,0)}else M.compose(n.clone().multiplyScalar(15.9),Q.setFromUnitVectors(U,n),V(1,1,1));ps.setMatrixAt(i,M)}ball.add(ps)
  return{shaft,ball}
}
// viewing deck around the origin, floor at y=0, window towards -Z
export function deck(){
  const G=new THREE.Group(),dk=flat(0x3a4048),fl=flat(0x6b5444,{roughness:.5}),lt=new THREE.MeshBasicMaterial({color:new THREE.Color(2.6,1.9,1.1)}),bl=[]
  const a0=-.95,a1=.95,R0=9
  const ring=(r1,r2,y,m)=>{const o=new THREE.Mesh(new THREE.RingGeometry(r1,r2,36,1,Math.PI/2-1.25,2.5).rotateX(-Math.PI/2),m);o.material.side=THREE.DoubleSide;o.position.set(0,y,R0-1.1);o.receiveShadow=true;G.add(o)}
  ring(0,R0+.1,0,fl);ring(0,R0+1.2,3.1,flat(0x2c3138));ring(R0-1.6,R0-1.45,3.07,lt);ring(R0-3.6,R0-3.5,3.07,lt)
  for(let i=0;i<=8;i++){const a=lerp(a0,a1,i/8),x=Math.sin(a),z=-Math.cos(a);const o=new THREE.Mesh(new THREE.BoxGeometry(.13,3.35,.2),dk);o.position.set(x*(R0+.45),1.55,z*(R0+.45)+R0-1.1);o.rotation.set(0,-a,0);o.rotateX(-.32);G.add(o)}
  for(const[y,rr,h]of[[.5,R0-.02,.16],[1.02,R0-.12,.08],[.1,R0,.24]])for(let i=0;i<8;i++){const a=lerp(a0,a1,(i+.5)/8);const o=new THREE.Mesh(new THREE.BoxGeometry(2.2,h,.14),y>1?flat(0xc9ccd0,{metalness:.4,roughness:.4}):dk);o.position.set(Math.sin(a)*rr,y,-Math.cos(a)*rr+R0-1.1);o.rotation.y=-a;G.add(o);bl.push([o,i])}
  G.userData.rail=bl;return G
}
export function shards(){
  const r=rng(12),N=170,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,-.3,0,.5,-.4,0,.1,.6,0,-.5,-.3,.02,.1,.6,.02,.5,-.4,.02],3));g.computeVertexNormals()
  const o=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({color:0xbfe6f0,roughness:.08,metalness:.1,side:THREE.DoubleSide,transparent:true,opacity:.62,emissive:0x2c4650}),N);o.frustumCulled=false
  o.userData.p=[...Array(N)].map(()=>({x:(r()-.5)*7,y:r()*2.9,s:.06+Math.pow(r(),2.2)*.42,vx:(r()-.5)*2.4,vy:(r()-.45)*1.8,vz:-(.4+r()*5),a:r()*6,b:r()*6,w:(r()-.5)*9}));return o
}
export function dust(){
  const r=rng(31),N=420,p=new Float32Array(N*3),k=new Float32Array(N);for(let i=0;i<N;i++){p.set([(r()<.5?-1:1)*(50+Math.pow(r(),1.3)*800),6+r()*20,200-r()*2700],i*3);k[i]=r()}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('k',new THREE.BufferAttribute(k,1))
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},px:{value:1}},vertexShader:`attribute float k;uniform float t,px;varying float a,v;void main(){float q=max(t-k*.5,0.);vec3 p=position;p.z-=283.*q*.16;p.y+=q*9.*k;vec4 e=viewMatrix*vec4(p,1.);v=k;a=smoothstep(0.,.5,q)*smoothstep(25.,120.,-e.z)*(1.-smoothstep(900.,1500.,-e.z));gl_PointSize=min(px*(22.+26.*q*(.4+k))/max(-e.z,1.),px*.35);gl_Position=projectionMatrix*e;}`,
  fragmentShader:`varying float a,v;${NOISE}void main(){vec2 q=gl_PointCoord-.5;float n=fbm(q*4.+v*30.);float s=smoothstep(.5,.12,length(q)+(n-.5)*.35);vec3 c=mix(vec3(.23,.17,.13),vec3(.62,.44,.29),clamp(.55-q.y*1.1+(n-.5),0.,1.));gl_FragColor=vec4(c,s*a*.55);}`})
  const o=new THREE.Points(g,m);o.frustumCulled=false;return o
}
export function globe(){
  const G=new THREE.Group(),c=document.createElement('canvas');c.width=2048;c.height=1024;const x=c.getContext('2d');x.fillStyle='#0a3150';x.fillRect(0,0,2048,1024);const P=([a,b])=>[(a+180)/360*2048,(90-b)/180*1024]
  const UN=LAND.map(l=>{let o=0;return l.map((q,i)=>{if(i){const d=q[0]-l[i-1][0];if(d>180)o-=360;if(d<-180)o+=360}return[q[0]+o,q[1]]})});for(const sh of[-360,0,360])UN.map(l=>l.map(q=>[q[0]+sh,q[1]])).forEach(l=>{x.beginPath();l.forEach((q,i)=>i?x.lineTo(...P(q)):x.moveTo(...P(q)));const lo=l.map(q=>q[0]);if(Math.abs(l[0][0]-l.at(-1)[0])>300){x.lineTo(...P([l.at(-1)[0],-90]));x.lineTo(...P([l[0][0],-90]))}x.closePath();const la=Math.abs(l.reduce((s,q)=>s+q[1],0)/l.length);x.fillStyle=la>66?'#dfe8ee':'#4a6636';x.fill()})
  x.fillStyle='rgba(176,140,86,.7)';x.save();x.beginPath();LAND.forEach(l=>l.forEach((q,i)=>i?x.lineTo(...P(q)):x.moveTo(...P(q))));x.clip();for(const[a,b,w,h]of[[10,23,30,8],[47,24,12,8],[134,-25,16,8],[75,40,24,6]]){x.beginPath();const p=P([a,b]);x.ellipse(p[0],p[1],w*5.7,h*5.7,0,0,7);x.fill()}x.restore()
  const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=4
  const e=new THREE.Mesh(new THREE.IcosahedronGeometry(10,12),new THREE.MeshStandardMaterial({map:tx,flatShading:true,roughness:.75}));e.geometry.deleteAttribute('uv');const p=e.geometry.attributes.position,uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i+=3){let us=[];for(let j=0;j<3;j++){const v=V(p.getX(i+j),p.getY(i+j),p.getZ(i+j)).normalize();us.push([Math.atan2(v.x,v.z)/Math.PI/2+.5,Math.asin(v.y)/Math.PI+.5])}const mx=Math.max(...us.map(q=>q[0]));us.forEach((q,j)=>{if(mx-q[0]>.5)q[0]+=1;uv.set(q,(i+j)*2)})}tx.wrapS=THREE.RepeatWrapping;e.geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2))
  const cl=new THREE.Mesh(new THREE.SphereGeometry(10.18,64,40),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{r:{value:0},s:{value:0},sun:{value:V(.5,.35,.8).normalize()}},vertexShader:`varying vec3 n,o;void main(){o=normalize(position);n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 n,o;uniform float r,s;uniform vec3 sun;${NOISE}void main(){float a=atan(o.x,o.z);vec2 q=vec2(a*3.2/(1.+s*5.),o.y*(5.+s*9.));float k=fbm(q+vec2(0.,2.)+fbm(q*2.)*(.9-.6*s));float w=smoothstep(3.14,2.7,abs(a));float m=smoothstep(.48-.05*s,.68,k)*w;gl_FragColor=vec4(vec3(1.)*(.08+1.1*max(dot(n,sun),0.)),m*.85);}`}))
  const at=new THREE.Mesh(new THREE.SphereGeometry(11.1,48,32),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.BackSide,blending:THREE.AdditiveBlending,vertexShader:`varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}`,fragmentShader:`varying vec3 n,v;void main(){float f=pow(max(-dot(normalize(n),normalize(v)),0.)*1.9,3.2);gl_FragColor=vec4(vec3(.18,.50,1.)*f*.75,1.);}`}))
  const S=new Float32Array(1500),r=rng(6);for(let i=0;i<500;i++){const y=r()*2-1,a=r()*6.3,k=Math.sqrt(1-y*y);S.set([Math.cos(a)*k*900,y*900,Math.sin(a)*k*900],i*3)}const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(S,3));const stars=new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:3.2,fog:false}));stars.frustumCulled=false
  G.add(e,cl,at,stars);G.userData={e,cl};return G
}
export function coast(){
  const G=new THREE.Group(),r=rng(17),land=new THREE.PlaneGeometry(700,500,70,50).rotateX(-Math.PI/2);{const p=land.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i),x=p.getX(i);p.setY(i,z<-20?-3:Math.min((z+20)*.10,16)+2.2*Math.sin(x*.05)*Math.cos(z*.06)*ss(0,60,z+20)+r()*.8)}}
  const lm=new THREE.MeshStandardMaterial({flatShading:true,roughness:.95,vertexColors:true}),ng=land.toNonIndexed(),c=new Float32Array(ng.attributes.position.count*3);for(let i=0;i<c.length/3;i+=3){const y=(ng.attributes.position.getY(i)+ng.attributes.position.getY(i+1)+ng.attributes.position.getY(i+2))/3;C.set(y<2.8?0xd8bd86:y<5?0x9a9a50:0x6b8a3e).multiplyScalar(.9+r()*.2);for(let j=0;j<3;j++)c.set([C.r,C.g,C.b],(i+j)*3)}ng.setAttribute('color',new THREE.BufferAttribute(c,3));const L=new THREE.Mesh(ng,lm);L.receiveShadow=true;G.add(L)
  const w=flat(0xf1ede4),rd=flat(0xc62f2f),rf=flat(0xb5532f),dk=flat(0x26323a),A=(g,m,x,y,z,p=G)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
  const lh=new THREE.Group();for(let i=0;i<6;i++)A(new THREE.CylinderGeometry(2.7-i*.22,2.92-i*.22,4.2,12),i%2?rd:w,0,2.1+i*4.2,0,lh);A(new THREE.CylinderGeometry(2.3,2.3,.4,12),dk,0,25.4,0,lh);A(new THREE.CylinderGeometry(1.2,1.2,2.4,8),new THREE.MeshBasicMaterial({color:new THREE.Color(3,2.2,1)}),0,26.8,0,lh);A(new THREE.ConeGeometry(1.8,2,10),rd,0,29,0,lh);lh.position.set(-15,2,12);G.add(lh)
  const hs=[];for(let i=0;i<26;i++){const h=new THREE.Group(),s=.9+r()*.5;A(new THREE.BoxGeometry(8,5,7),w,0,2.5,0,h);const q=A(new THREE.CylinderGeometry(.5,5.9,3.2,4).rotateY(Math.PI/4),rf,0,6.6,0,h);q.scale.set(1.05,1,.95);for(const x of[-2,1.8])A(new THREE.BoxGeometry(1.2,1.5,.1),dk,x,2.8,-3.55,h);const x=(r()-.5)*150,z=20+r()*32;h.position.set(x,Math.min((z+20)*.10,16)-.3,z);h.rotation.y=(r()-.5)*.7;h.scale.setScalar(s);if(Math.hypot(x+15,z-12)<14||(z>38&&Math.abs(x-12)<22))continue;G.add(h);hs.push(h)}
  const sea=new THREE.PlaneGeometry(900,620,150,150).rotateX(-Math.PI/2).toNonIndexed();const sm=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{t:{value:0},f:{value:-200},sun:{value:SUN}},
   vertexShader:`varying vec3 w;varying float cr;uniform float t,f;${NOISE}
   float H(vec2 p,out float c){float fr=f+10.*sin(p.x*.021+1.)+6.*sin(p.x*.05+t*.4);float d=p.y-fr;float top=30.+5.*sin(p.x*.03+2.);float h=d<0.?top*(.52+.48*exp(d*.028))+2.*sin(p.x*.09+t*2.)*sin(p.y*.08-t*1.6):top*exp(-d*d*.028);c=exp(-abs(d+2.)*.11);h+=(fbm(p*.14+vec2(0.,-t*1.3))-.5)*(7.*c+3.);return max(h,0.)-1.2+.7*sin(p.x*.12+t)*sin(p.y*.15+t*1.3);}
   void main(){vec3 p=position;p.z-=250.;float c;p.y=H(p.xz,c);p.z+=c*p.y*.42;cr=c*smoothstep(8.,24.,p.y);w=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
   fragmentShader:`varying vec3 w;varying float cr;uniform float t;uniform vec3 sun;${NOISE}void main(){vec3 n=normalize(cross(dFdx(w),dFdy(w))),v=normalize(cameraPosition-w);if(dot(n,v)<0.)n=-n;float d=max(dot(n,sun),0.),f=pow(1.-max(dot(n,v),0.),4.);vec3 c=mix(vec3(.006,.07,.10),vec3(.05,.34,.36),smoothstep(0.,30.,w.y)*.8)+d*vec3(.18,.24,.20);c=mix(c,vec3(.75,.58,.42),f*.45);c+=pow(max(dot(reflect(-sun,n),v),0.),30.)*vec3(1.2,.8,.4);float q=fbm(w.xz*.22+vec2(0.,-t*.8))+.3*fbm(vec2(w.x*.8,w.y*.35+t*2.));float fo=smoothstep(.70,.86,q+cr*.42);c=mix(c,vec3(.86,.93,.95)*(.62+.5*d),fo);float dd=length(cameraPosition-w);c=mix(c,vec3(.45,.40,.36),1.-exp(-dd*.0016));gl_FragColor=vec4(c,1.);}`})
  const s=new THREE.Mesh(sea,sm);s.frustumCulled=false;G.add(s);G.userData={sm,lh,hs};return G
}
export function pole(){
  const G=new THREE.Group(),r=rng(23),ice=flat(0xdbe9f5),wh=flat(0xf2ede2),bk=flat(0x15181c),A=(g,m,x,y,z,p=G)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
  const g=new THREE.PlaneGeometry(400,400,90,90).rotateX(-Math.PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),d=Math.hypot(x,z);p.setY(i,-.05+ss(5,40,d)*(r()*1.1+1.3*Math.sin(x*.13)*Math.sin(z*.11)))}A(g,ice,0,0,0)
  for(let i=0;i<16;i++){const a=Math.PI+r()*Math.PI,d=24+r()*70;const o=A(new THREE.IcosahedronGeometry(2+r()*5,0),flat(0xb8d8ec),Math.cos(a)*d,.4,Math.sin(a)*d);o.scale.y=.6+r()*.9;o.rotation.y=r()*6}
  for(let i=0;i<7;i++)A(new THREE.CylinderGeometry(.075,.075,.36,8),flat(i%2?0xffffff:0xd22b35),1.25,.18+i*.36,-.6);const bd=new THREE.Mesh(new THREE.SphereGeometry(.19,10,8),flat(0xe0b040,{metalness:.6,roughness:.3}));bd.position.set(1.25,2.7,-.6);G.add(bd)
  const c=document.createElement('canvas');c.width=512;c.height=160;const x=c.getContext('2d');x.fillStyle='#8a5a34';x.fillRect(0,0,512,160);x.fillStyle='#6f4526';for(let i=0;i<4;i++)x.fillRect(0,38*i+30,512,3);x.fillStyle='#fff';x.font='700 84px Inter, sans-serif';x.textAlign='center';x.fillText('NORDPOL',256,110);const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const sg=A(new THREE.BoxGeometry(1.5,.47,.06),[flat(0x6f4526),flat(0x6f4526),flat(0x6f4526),flat(0x6f4526),new THREE.MeshStandardMaterial({map:tx}),flat(0x6f4526)],1.25,1.85,-.48);sg.rotation.z=.05
  // sitting bear
  const b=new THREE.Group(),I=(s,x,y,z,sx,sy,sz,m=wh,p=b,d=1)=>{const o=A(new THREE.IcosahedronGeometry(s,d),m,x,y,z,p);o.scale.set(sx,sy,sz);return o};I(.72,0,.78,0,1,1.12,.92);I(.52,0,1.35,.08,1,.95,.9)
  const h=new THREE.Group();h.position.set(0,1.82,.2);b.add(h);I(.36,0,.08,0,1.02,.92,.95,wh,h);I(.19,0,-.02,.36,.95,.75,1.15,wh,h);I(.065,0,.045,.57,1.2,.8,.8,bk,h,0);for(const s of[-1,1]){I(.105,s*.25,.36,-.02,1,1,.6,wh,h);I(.036,s*.135,.16,.315,1,1,1,bk,h);const l=I(.3,s*.52,.27,.52,.85,.75,1.45);I(.1,s*.54,.26,.96,1.2,1.2,.35,flat(0x3a3a40));const a=new THREE.Group();a.position.set(s*.5,1.32,.12);b.add(a);const q=I(.2,0,-.34,.10,.85,2.0,.9,wh,a);b.userData['a'+(s<0?'L':'R')]=a}
  b.userData.h=h;b.position.set(-.55,0,-.2);G.add(b);const cup=new THREE.Group();A(new THREE.CylinderGeometry(.1,.08,.2,10),flat(0xd22b35),0,0,0,cup);A(new THREE.CylinderGeometry(.088,.088,.02,10),flat(0x3a2012),0,.095,0,cup);cup.position.set(0,-.70,.36);b.userData.aR.add(cup);G.userData={b};return G
}
