import * as THREE from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {rng,NOISE,flat,clamp,ss,lerp} from './util.js'
export const HOME=[-5,46]
const TH=.15
// ---------- sky
export function sky(){
  const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{t:{value:0}},
   vertexShader:`varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 d;uniform float t;${NOISE}
   void main(){vec3 n=normalize(d);float y=max(n.y,0.);float w=pow(max(dot(normalize(n.xz+1e-4),normalize(vec2(.25,-1.))),0.),2.2);
   vec3 top=vec3(.003,.009,.022),mid=vec3(.012,.042,.080),low=vec3(.045,.11,.165);
   vec3 c=mix(low,mid,smoothstep(0.,.22,y));c=mix(c,top,smoothstep(.15,.75,y));
   c+=w*vec3(1.05,.34,.10)*exp(-y*11.)+w*vec3(.34,.08,.13)*exp(-y*5.)*.5;
   float cl=fbm(vec2(n.x*4.5+n.z*1.7+3.,y*16.+2.));float cm=smoothstep(.5,.75,cl)*smoothstep(.02,.12,y)*(1.-smoothstep(.3,.6,y));
   c=mix(c,vec3(.05,.10,.16)+w*vec3(.75,.24,.16)*exp(-y*5.),cm*.65);
   vec2 sp=vec2(atan(n.x,n.z)*90.,n.y*110.);float s=step(.985,h21(floor(sp)))*smoothstep(.45,.0,length(fract(sp)-.5));
   c+=s*smoothstep(.2,.5,y)*(1.-cm)*.8;gl_FragColor=vec4(c,1.);}`})
  const o=new THREE.Mesh(new THREE.SphereGeometry(600,32,20),m);o.frustumCulled=false;return o
}
// ---------- ice sheet with hole
const R=rng(11)
export const rim=[...Array(16)].map((_,i)=>{const a=i/16*Math.PI*2,r=.86+R()*.3;return[Math.cos(a)*r,Math.sin(a)*r]})
// after the edge breaks: rim points facing -z are pushed outwards
export const rimB=rim.map(([x,z])=>{const l=Math.hypot(x,z),k=Math.pow(clamp(-z/l),1.4)*.95;return[x*(1+k*.35),z*(1+k)]})
export const rimR=R=>{const L=R.map(([x,z])=>[(Math.atan2(z,x)/Math.PI/2+1)%1*16,Math.hypot(x,z)]).sort((a,b)=>a[0]-b[0]),o=[]
  for(let i=0;i<=16;i++){const a=i%16;let k=L.findIndex(q=>q[0]>=a);if(k<0)k=0;const B=L[k],A=L[(k+15)%16],d=((B[0]-A[0]+16)%16)||16;o.push(A[1]+(B[1]-A[1])*(((a-A[0]+16)%16)/d))}return o}
export const uUn={value:0}
export function iceMat(){
  const m=new THREE.MeshStandardMaterial({flatShading:true,roughness:.6})
  m.onBeforeCompile=s=>{s.uniforms.uUn=uUn;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;')
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform float uUn;'+NOISE)
    .replace('#include <color_fragment>',`#include <color_fragment>
      vec2 p=vW.xz;float r=length(p);float n=fbm(p*.42+3.)+.32*fbm(p*2.6)-.16;
      float sn=smoothstep(.40,.56,n+.10*smoothstep(3.,14.,r)-.09*(1.-smoothstep(.8,3.2,r)));
      float hair=smoothstep(.045,.0,vedge(p*.9+fbm(p*2.)*.5))*(1.-sn)+.6*smoothstep(.03,.0,vedge(p*3.1+fbm(p*3.)*.6))*(1.-sn);
      vec3 ic=mix(vec3(.045,.15,.21),vec3(.10,.27,.34),fbm(p*1.7+9.));ic+=hair*vec3(.35,.5,.56);
      vec3 sc=vec3(.70,.80,.92)*(.86+.2*fbm(p*7.));
      vec3 cc=mix(ic,sc,sn);
      if(vW.y<-.012&&r<4.)cc=mix(vec3(.20,.50,.58),vec3(.55,.80,.86),smoothstep(-.15,-.01,vW.y));
      diffuseColor.rgb=mix(cc,vec3(.10,.30,.34)*(.7+.6*n),uUn);`)
    .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      vec3 V=normalize(cameraPosition-vW);float fr=pow(1.-clamp(V.y,0.,1.),4.)*(1.-sn);
      float ww=max(dot(normalize(vW.xz-cameraPosition.xz),normalize(vec2(.25,-1.))),0.);
      if(vW.y>-.012)totalEmissiveRadiance+=fr*mix(vec3(.025,.06,.09),vec3(.62,.22,.10),ww*ww)*.6;else totalEmissiveRadiance+=vec3(.015,.05,.06);if(uUn>.5)totalEmissiveRadiance=vec3(0.);`)
  }
  return m
}
const shp=p=>{const s=new THREE.Shape();p.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z));return s}
const slab=(s,th=TH)=>{const g=new THREE.ExtrudeGeometry(s,{depth:th,bevelEnabled:false});g.rotateX(-Math.PI/2);g.translate(0,-th,0);return g}
export function sheet(hole,mat){
  const s=new THREE.Shape();s.absarc(0,0,420,0,Math.PI*2);const h=new THREE.Path();hole.forEach(([x,z],i)=>i?h.lineTo(x,-z):h.moveTo(x,-z));h.closePath();s.holes.push(h)
  const m=new THREE.Mesh(slab(s),mat);m.receiveShadow=true;return m
}
function shard(poly,mat){
  const cx=poly.reduce((a,p)=>a+p[0],0)/poly.length,cz=poly.reduce((a,p)=>a+p[1],0)/poly.length
  const m=new THREE.Mesh(slab(shp(poly.map(([x,z])=>[(x-cx)*.985,(z-cz)*.985]))),mat);m.position.set(cx,0,cz);m.userData={cx,cz};m.castShadow=m.receiveShadow=true;return m
}
export function shards(mat){
  const inner=[...Array(8)].map((_,i)=>{const a=(i+.3)/8*Math.PI*2,r=.4+R()*.16;return[Math.cos(a)*r,Math.sin(a)*r]}),o=[]
  for(let i=0;i<8;i++){const a=rim[i*2],b=rim[i*2+1],c=rim[(i*2+2)%16];o.push(shard([a,b,c,inner[(i+1)%8],inner[i]],mat))}
  o.push(shard([inner[0],inner[1],inner[2],inner[3],[0,.05]],mat),shard([inner[3],inner[4],inner[5],inner[6],[0,.05]],mat),shard([inner[6],inner[7],inner[0],[0,.05]],mat));return o
}
export function edgeShards(mat){
  const id=[...rim.keys()].filter(i=>rimB[i][1]<rim[i][1]-.02),o=[]
  for(let k=0;k<id.length-1;k+=2){const a=id.slice(k,k+3);if(a.length<2)break;o.push(shard([...a.map(i=>rim[i]),...a.slice().reverse().map(i=>rimB[i])],mat))}
  return o
}
// ---------- cracks: jagged ribbons that grow with uGrow (metres)
export function crack(cx,cz,seed,{n=9,len=3.4,r0=0,w=.03,dir=null,spread=Math.PI*2}={}){
  const r=rng(seed),P=[],S=[],E=[],I=[];
  const line=(x,z,a,L,s0,ww,depth)=>{
    let s=0,base=P.length/3,k=0
    while(s<L){
      const wd=ww*(1-s/L)*(.6+r()*.8)+.002,nx=-Math.sin(a),nz=Math.cos(a)
      P.push(x+nx*wd,0,z+nz*wd,x-nx*wd,0,z-nz*wd);S.push(s0+s,s0+s);E.push(1,-1)
      if(k){const b=base+k*2;I.push(b-2,b-1,b,b,b-1,b+1)}k++
      const st=.07+r()*.16;x+=Math.cos(a)*st;z+=Math.sin(a)*st;s+=st;a+=(r()-.5)*.95
      if(depth<2&&r()<.2)line(x,z,a+(r()<.5?-1:1)*(.5+r()*.6),(L-s)*.55,s0+s,ww*.55,depth+1)
    }}
  for(let i=0;i<n;i++){const a=(dir??0)+(i/n-.5)*spread+(r()-.5)*.35;line(cx+Math.cos(a)*r0,cz+Math.sin(a)*r0,a,len*(.6+r()*.5),0,w,0)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aS',new THREE.Float32BufferAttribute(S,1));g.setAttribute('aE',new THREE.Float32BufferAttribute(E,1));g.setIndex(I)
  const m=new THREE.ShaderMaterial({transparent:true,side:THREE.DoubleSide,depthWrite:false,uniforms:{g:{value:0},rm:{value:rimR(rim)},cut:{value:0}},polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
   vertexShader:`attribute float aS,aE;varying float s,e;varying vec2 q;void main(){s=aS;e=aE;vec4 w=modelMatrix*vec4(position,1.);q=w.xz;w.y+=.005+.002*length(w.xyz-cameraPosition);gl_Position=projectionMatrix*viewMatrix*w;}`,
   fragmentShader:`varying float s,e;varying vec2 q;uniform float g,cut;uniform float rm[17];void main(){if(s>g)discard;if(cut>.5){float a=atan(q.y,q.x)/6.2831853;a=fract(a+1.)*16.;int i=int(floor(a));if(length(q)<mix(rm[i],rm[i+1],fract(a))*1.0)discard;}float a=abs(e);vec3 c=mix(vec3(.004,.02,.035),vec3(.75,.92,1.),smoothstep(.62,.8,a));c+=vec3(.5,.8,1.)*smoothstep(.25,.0,g-s)*.7;gl_FragColor=vec4(c,.95);}`})
  const o=new THREE.Mesh(g,m);o.frustumCulled=false;return o
}
// ---------- water inside the hole
export function water(){
  const g=new THREE.PlaneGeometry(6,6,34,34).toNonIndexed();g.rotateX(-Math.PI/2)
  const m=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{t:{value:0},a:{value:1},under:{value:0}},
   vertexShader:`varying vec3 w;uniform float t,a;void main(){vec3 p=position;p.y+=-.065+a*(.022*sin(p.x*4.1+t*2.6)+.02*sin(p.z*5.3-t*3.1+p.x*2.)+.012*sin((p.x+p.z)*9.+t*5.));p.y=min(p.y,length(p.xz)>.8?-.022:.07);w=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
   fragmentShader:`varying vec3 w;uniform float t,under;${NOISE}
   void main(){vec3 n=normalize(cross(dFdx(w),dFdy(w)));vec3 V=normalize(cameraPosition-w);if(dot(n,V)<0.)n=-n;
   if(under>.5){float r=length(w.xz);float c=.75+.5*n.x+.35*fbm(w.xz*5.+t*.6);vec3 k=vec3(.50,.88,.95)*c*.95;gl_FragColor=vec4(k,1.);return;}
   float f=.04+.96*pow(1.-max(dot(n,V),0.),4.);vec3 r=reflect(-V,n);float ww=max(dot(normalize(r.xz+1e-4),normalize(vec2(.25,-1.))),0.);
   vec3 sk=mix(vec3(.05,.15,.21),vec3(.62,.25,.14),ww*ww*ww)*exp(-max(r.y,0.)*2.6)+vec3(.008,.03,.045);
   vec3 c=mix(vec3(.004,.045,.062),sk,f*.7);c+=vec3(.05,.17,.19)*smoothstep(.0,.05,w.y+.05);
   float foam=smoothstep(.60,.72,fbm(w.xz*6.+vec2(t*.3,-t*.2)));c+=foam*vec3(.16,.26,.29);
   gl_FragColor=vec4(c,1.);}`})
  const o=new THREE.Mesh(g,m);o.frustumCulled=false;return o
}
// ---------- underside of the ice
export function ceiling(){
  const m=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{t:{value:0}},
   vertexShader:`varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
   fragmentShader:`varying vec3 w;uniform float t;${NOISE}
   void main(){vec2 p=w.xz;float r=length(p);float d=length(cameraPosition-w);
   float n=fbm(p*.9),e=vedge(p*1.15+n*.7);float e2=vedge(p*4.+n*2.);
   vec3 c=mix(vec3(.012,.10,.125),vec3(.05,.25,.28),n*n*1.9);c+=smoothstep(.07,.0,e)*vec3(.12,.34,.37)+smoothstep(.05,0.,e2)*vec3(.02,.07,.08);
   vec2 bp=p*5.;vec2 bi=floor(bp);float b=h21(bi);float br=.12+.25*h21(bi+3.);float bd=length(fract(bp)-.5);c+=step(.72,b)*smoothstep(br,br-.06,bd)*(.35+.65*smoothstep(br-.16,br,bd))*vec3(.16,.33,.35);
   c+=vec3(.35,.75,.78)*exp(-max(r-.8,0.)*1.7)*.9;
   float ca=pow(1.-vedge(p*2.3+vec2(t*.25,sin(t*.4)*.4)),6.);c+=ca*vec3(.03,.10,.10)*exp(-r*.25);
   c=mix(vec3(.003,.030,.042),c,exp(-d*.19));gl_FragColor=vec4(c,1.);}`})
  const s=new THREE.Shape();s.absarc(0,0,60,0,Math.PI*2);const h=new THREE.Path();rim.forEach(([x,z],i)=>i?h.lineTo(x,-z):h.moveTo(x,-z));s.holes.push(h)
  const g=new THREE.ShapeGeometry(s);g.rotateX(-Math.PI/2);g.translate(0,-TH-.005,0);const o=new THREE.Mesh(g,m);o.frustumCulled=false;return o
}
export function rays(){
  const G=new THREE.Group(),r=rng(5),mats=[]
  for(let i=0;i<9;i++){
    const L=6+r()*2.5,g=new THREE.CylinderGeometry(.10+r()*.16,.5+r()*.5,L,10,1,true);g.translate(0,-L/2,0)
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{k:{value:1},L:{value:L}},
     vertexShader:`varying float y;varying vec3 n,v;uniform float L;void main(){y=-position.y/L;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}`,
     fragmentShader:`varying float y;varying vec3 n,v;uniform float k;void main(){float f=pow(abs(dot(normalize(n),normalize(v))),2.5);gl_FragColor=vec4(vec3(.35,.85,.88)*f*k*pow(1.-y,1.6)*.22,1.);}`})
    const o=new THREE.Mesh(g,m);const a=r()*6.28,d=r()*.6;o.position.set(Math.cos(a)*d,-.1,Math.sin(a)*d);o.rotation.set((r()-.5)*.5+.15,0,(r()-.5)*.5);mats.push(m);G.add(o)
  }G.userData.mats=mats;return G
}
// ---------- landscape
const tint=(g,f)=>{g=g.index?g.toNonIndexed():g;const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i+=3){const y=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3;const a=new THREE.Vector3().fromBufferAttribute(p,i),b=new THREE.Vector3().fromBufferAttribute(p,i+1),d=new THREE.Vector3().fromBufferAttribute(p,i+2);const n=b.sub(a).cross(d.sub(a)).normalize();const k=f(y,n,a);for(let j=0;j<3;j++)c.set([k.r,k.g,k.b],(i+j)*3)}g.setAttribute('color',new THREE.BufferAttribute(c,3));g.deleteAttribute('uv');return g}
export function landscape(){
  const G=new THREE.Group(),r=rng(77),sn=new THREE.Color(.72,.82,.93),gr=new THREE.Color(.02,.075,.07),br=new THREE.Color(.10,.06,.04)
  // firs
  const parts=[tint(new THREE.CylinderGeometry(.14,.2,1,6).translate(0,.5,0),()=>br)]
  for(let i=0;i<4;i++){const c=new THREE.ConeGeometry(1.55-i*.33,2.1-i*.18,8,2,false,i*.4);c.translate(0,1.7+i*1.25,0);const p=c.attributes.position;for(let j=0;j<p.count;j++)p.setXYZ(j,p.getX(j)*(1+.2*Math.sin(j*5.1+i)),p.getY(j)+.12*Math.sin(j*3.3),p.getZ(j)*(1+.2*Math.cos(j*4.7)));const y0=1.7+i*1.25;parts.push(tint(c,(y,n)=>n.y>.2&&(y>y0-.1||Math.sin(y*40)>.55)?sn:gr))}
  const fir=mergeGeometries(parts),mt=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.9})
  const N=620,im=new THREE.InstancedMesh(fir,mt,N),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),U=new THREE.Vector3(0,1,0)
  for(let i=0;i<N;i++){let x,z,a;do{a=Math.PI/2+(r()-.5)*Math.PI*1.35;const d=45+Math.pow(r(),1.5)*60+Math.pow(Math.abs(a-Math.PI/2),2)*28;x=Math.cos(a)*d*1.2;z=Math.sin(a)*d}while(Math.hypot(x-HOME[0],z-HOME[1])<9||(Math.abs(x)<5&&z<56&&z>0))
    const s=.9+r()*1.1;M.compose(new THREE.Vector3(x,hill(x,z)-.2,z),Q.setFromAxisAngle(U,r()*6.28),new THREE.Vector3(s,s*(.9+r()*.45),s));im.setMatrixAt(i,M)}
  im.frustumCulled=false;G.add(im)
  // shore hill
  const hg=new THREE.PlaneGeometry(420,420,110,110);hg.rotateX(-Math.PI/2);const hp=hg.attributes.position;for(let i=0;i<hp.count;i++){const x=hp.getX(i),z=hp.getZ(i);hp.setY(i,hill(x,z))}
  const hm=new THREE.Mesh(tint(hg,(y,n)=>n.y<.6?gr:sn),mt);G.add(hm)
  // mountains
  const mg=new THREE.PlaneGeometry(1,1,150,16),mp=mg.attributes.position,rr=rng(4),ph=[...Array(12)].map(()=>rr()*6.28)
  for(let i=0;i<mp.count;i++){const a=(mp.getX(i)+.5)*Math.PI*2,v=mp.getY(i)+.5,D=245+v*150;let h=0;for(let k=0;k<8;k++)h+=Math.sin(a*(3+k*k*1.35|0)+ph[k])/(1+k*.75);h=30+Math.abs(h)*24;const back=.55+.45*Math.pow(Math.max(0,-Math.sin(a-.2)),.7);
    const prof=1-Math.abs(v-.55)/.55;const y=h*back*Math.pow(Math.max(prof,0),1.1)+((rr()-.5)*9)*prof-1.5;mp.setXYZ(i,Math.cos(a)*D+(rr()-.5)*4,y,Math.sin(a)*D+(rr()-.5)*4)}
  const rock=new THREE.Color(.075,.12,.17),ms=new THREE.Mesh(tint(mg,(y,n)=>y>16&&Math.abs(n.y)>.42?sn:Math.abs(n.y)>.72?new THREE.Color(.42,.52,.62):rock),new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,side:THREE.DoubleSide,roughness:1}));ms.frustumCulled=false;G.add(ms)
  // cabin
  const C=new THREE.Group(),wood=flat(0x4a2a1a),dark=flat(0x2a1810),snow=flat(0xc8dcf0),win=new THREE.MeshBasicMaterial({color:new THREE.Color(2.9,1.15,.28)})
  const B=(w,h,d,x,y,z,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);C.add(o);return o}
  for(let i=0;i<9;i++)B(6.4+(i%2)*.12,.34,4.6,0,.2+i*.33,0,i%2?wood:dark)
  for(const s of[-1,1]){const a=B(4.4,.18,5.8,s*1.75,4.15,0,dark);a.rotation.z=-s*.72;const b=B(4.5,.26,5.9,s*1.8,4.36,0,snow);b.rotation.z=-s*.72}
  const gab=new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-3.1,0),new THREE.Vector2(3.1,0),new THREE.Vector2(0,2.6)]),{depth:4.4,bevelEnabled:false}),wood);gab.position.set(0,3,-2.2);C.add(gab)
  B(.7,2,.7,1.7,5.4,.6,dark);B(.8,.2,.8,1.7,6.5,.6,snow)
  for(const x of[-1.9,1.9]){B(1.25,1.15,.06,x,1.75,-2.34,win);B(1.45,.1,.12,x,1.75,-2.38,dark);B(.1,1.3,.12,x,1.75,-2.38,dark);B(1.6,.14,.3,x,1.1,-2.4,snow)}
  B(.7,.6,.06,0,4.1,-2.24,win);B(1.05,2.1,.1,0,1.2,-2.34,dark);B(7.4,.2,1.8,0,.05,-3,wood);B(7.5,.1,1.9,0,.2,-3,snow)
  C.position.set(HOME[0],hill(...HOME)-.1,HOME[1]);C.rotation.y=-.12;G.add(C)
  // jetty with lamp
  const J=(w,h,d,x,y,z,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);G.add(o)}
  J(1.7,.14,11,3.2,.62,33.5,wood);J(1.72,.1,11,3.2,.73,33.5,snow);for(let i=0;i<4;i++)for(const s of[-.75,.75])J(.16,1.5,.16,3.2+s,.5,28.6+i*3.2,dark)
  J(.12,2.6,.12,3.95,1.9,28.4,dark);J(.3,.36,.3,3.95,3.25,28.4,win)
  return G
}
export function hill(x,z){const a=Math.atan2(z,x),d=Math.hypot(x/1.2,z),e=Math.pow(Math.abs(Math.atan2(Math.sin(a-Math.PI/2),Math.cos(a-Math.PI/2))),2)*28;const k=d-(38+e);return k<0?-1.2:Math.min(k*.16,9)+.35*Math.sin(x*.3)*Math.cos(z*.27)-.15}
export function footprints(){
  const sole=new THREE.CircleGeometry(1,10).scale(.052,.095,1).translate(0,.045,0),heel=new THREE.CircleGeometry(1,8).scale(.04,.045,1).translate(0,-.10,0),g=mergeGeometries([sole,heel]);g.rotateX(-Math.PI/2)
  const m=new THREE.MeshBasicMaterial({color:0x06161f,transparent:true,opacity:.6,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
  const N=62,o=new THREE.InstancedMesh(g,m,N),M=new THREE.Matrix4(),r=rng(3);for(let i=0;i<N;i++){const z=1.25+i*.6;M.makeRotationY((r()-.5)*.3+(i%2?-.12:.12));M.setPosition((i%2?.12:-.12)+Math.sin(z*.18)*.5*ss(2,9,z),.004+z*.0012,z);o.setMatrixAt(i,M)}o.frustumCulled=false;return o
}
