import {THREE,V,rng,Batch,Set3,Char,plane,planks,bricks,cobble,text,sprite,pool,wetFloor,vmat,canv,glowTex,mix} from './engine.js';
import * as BGU from "three/examples/jsm/utils/BufferGeometryUtils.js";import {faceTex as faceT} from "./engine.js";
const PI=Math.PI;
// ---------- cast specs
export const BEN={skin:'#f7cfae',hair:'#c8481a',style:'messy',seed:3,fre:1,shirt:'#f5b81c',hoodie:1,pants:'#2b4a8c',shoe:'#d8262c'};
export const MAMA={skin:'#efbf9b',hair:'#4a2316',style:'long',seed:8,shirt:'#1f9d8f',sleeve:'#1f9d8f',jacket:'#167a70',scarf:'#f3e3c8',pants:'#5b3a6e',shoe:'#7a3b2a'};
export const PAPA={skin:'#e8b48c',hair:'#33211a',style:'short',seed:5,shirt:'#8c3b32',must:'#33211a',glasses:1,pants:'#5a4a3a',shoe:'#3a2a20'};
export const BAKER={skin:'#f2b893',hair:'#5a3a22',style:'sides',seed:2,shirt:'#f4f4f4',apron:'#e8a13c',must:'#5a3a22',hat:'chef',pants:'#777f95',lampY:7.9};
export const TEACH={skin:'#eec3a0',hair:'#9a9aa8',style:'sides',seed:6,shirt:'#7a5a3c',jacket:'#5d422a',tie:'#c0392b',glasses:1,pants:'#4a4a55',shoe:'#33262a'};
export const MAYOR={skin:'#f2b893',hair:'#6b6b75',style:'sides',seed:4,shirt:'#23304f',jacket:'#18223c',sash:'#d42a36',must:'#6b6b75',hat:'tall',pants:'#1c2338',shoe:'#111',lampY:14.6,nopool:1};
const cols=['#7d3cc9','#d63b6a','#2f9e58','#3478d6','#e06a26','#d9c022','#46b8c9','#8a8fa5','#b8405a','#4757c4'],hairs=['#2a1a14','#6b3a1a','#d9a441','#1c1c22','#8a4a2a','#b8b8c0'],skins=['#f7cfae','#d99c6c','#8a5636','#f2b893','#5f3a26'];
export function npc(r,i){const c=cols[i%cols.length];return{skin:skins[(r()*5)|0],hair:hairs[(r()*6)|0],style:['messy','long','short','sides'][(r()*4)|0],seed:i+1,shirt:c,sleeve:r()<.3?'#f0ead8':c,pants:['#24345e','#3a3a46','#5a4632','#40587a'][(r()*4)|0],shoe:['#fff','#c33','#333'][(r()*3)|0],hoodie:r()<.4,jacket:r()<.3?'#2a2a38':0,glasses:r()<.25,scarf:r()<.25?cols[(i+3)%10]:0,hat:r()<.3?'beanie':0,hatc:cols[(i+5)%10],stripes:r()<.2?'#f4f4f4':0}}
// ---------- outdoor bits
function sky(set,top,mid,bot,moon=[-40,70,-190]){const m=new THREE.Mesh(new THREE.SphereGeometry(400,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new THREE.Color(top)},b:{value:new THREE.Color(mid)},c:{value:new THREE.Color(bot)}},vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;uniform vec3 a,b,c;float h(vec3 q){return fract(sin(dot(q,vec3(12.98,78.23,37.7)))*43758.5);}void main(){float y=p.y;vec3 k=mix(c,b,smoothstep(-.02,.22,y));k=mix(k,a,smoothstep(.18,.7,y));vec3 g=floor(p*110.);float s=h(g);vec3 f=fract(p*110.)-.5;k+=step(.988,s)*smoothstep(.35,.05,length(f))*smoothstep(.08,.35,y)*1.3;gl_FragColor=vec4(k,1.);}`}));set.add(m);
  if(moon){const b=new Batch();b.sph(9,...moon,'#fff3cf',{em:1.7,det:4});const mm=b.build();mm.children[0].material=new THREE.MeshBasicMaterial({vertexColors:true,fog:false});set.add(mm);const h=sprite('#bcd0ff',85,.55);h.position.set(...moon);set.add(h)}}
const roofs=['#b5482f','#7a3f6b','#3f5f8a','#a83a3a','#4d6b5a'],walls=['#e8d3b0','#d98f8f','#9fc4b5','#a9b8de','#e6c06a','#c9a3d6','#f0e6d8','#e0a070'];
function house(B,r,w,h,opt={}){ // local: front faces +z, front plane z=0, body goes to -z
  const col=opt.col||walls[(r()*walls.length)|0],roof=roofs[(r()*roofs.length)|0],D=11,wood='#4a2c20',timber=r()<.55;
  B.box(w,h,D,0,h/2,-D/2,col).box(w+.1,.5,D+.1,0,.25,-D/2,'#6e6a78');
  const fl=Math.floor((h-4.6)/3.6);
  if(timber){for(let f=0;f<=fl;f++)B.box(w+.06,.28,.2,0,4.7+f*3.6-.1,.06,wood);for(const x of[-w/2+.15,w/2-.15])B.box(.3,h,.22,x,h/2,.06,wood);for(let f=0;f<fl;f++){for(const s of[-1,1])B.box(.2,3.6,.12,s*(w/2-1.0),6.4+f*3.6,.07,wood,{rz:s*.42})}}
  else B.box(w+.3,.3,.4,0,4.6,.1,'#f6efe4').box(w+.3,.3,.4,0,h-.15,.1,'#f6efe4');
  const n=w>9?3:2;for(let f=0;f<fl;f++)for(let i=0;i<n;i++){const x=(i-(n-1)/2)*(w/n)*.86,y=6.6+f*3.6,on=r()<.62;B.box(1.75,2.1,.2,x,y,.08,'#f7f1e6').box(1.4,1.75,.1,x,y,.17,on?['#ffb84d','#ffcf7a','#ff9d3d'][(r()*3)|0]:'#24345e',on?{em:1.25}:{}).box(.1,1.75,.08,x,y,.24,'#f7f1e6').box(1.4,.1,.08,x,y,.24,'#f7f1e6').box(2.0,.16,.45,x,y-1.15,.25,'#f7f1e6');
    if(r()<.4)for(const s of[-1,1])B.box(.55,2.0,.12,x+s*1.18,y,.1,roof);if(r()<.35){B.box(1.8,.35,.4,x,y-.95,.42,'#7a4a2c');for(let k=0;k<5;k++)B.sph(.2,x-.7+k*.35,y-.68,.45,['#ff5f8f','#ffd23a','#ff8a3a','#c86bff'][(r()*4)|0],{det:1})}}
  if(!opt.plain){const aw=['#d63b4a','#2f8f6a','#e09a2c','#4668c9'][(r()*4)|0];B.box(w-3.4,2.9,.15,-1.1,2.1,.06,'#ffdf9e',{em:1.1}).box(w-3.1,.25,.3,-1.1,3.6,.1,wood).box(w-3.1,.6,.3,-1.1,.55,.1,wood);for(let i=0;i<4;i++)B.box(.12,3,.24,-1.1+(i-1.5)*(w-3.4)/3,2.1,.1,wood);
    const k=8,aW=(w-2.8)/k;for(let i=0;i<k;i++)B.box(aW,.12,2,-1.1+(i-(k-1)/2)*aW,3.95,.95,i%2?'#f8f2e8':aw,{rx:.42});
    B.box(1.7,3.1,.2,w/2-1.4,1.6,.08,['#7a2a2a','#2a4a6a','#3a5a3a'][(r()*3)|0]).box(.8,.9,.1,w/2-1.4,2.4,.2,'#ffcf7a',{em:1}).box(2,.25,.5,w/2-1.4,3.3,.2,wood)}
  const rh=w*.52;if(r()<.5){B.prism(w+1,rh,D+1,0,h,-D/2,roof).prism(w-.2,rh-.55,D+1.06,0,h+.02,-D/2,col);B.box(1,1.2,.1,0,h+rh*.33,.56,'#ffcf7a',{em:1.1})}
  else{B.prism(D+1,rh*.8,w+.6,0,h,-D/2,roof,{ry:PI/2});B.box(1.6,1.6,1.6,0,h+1.3,-1.4,col).box(1,1,.1,0,h+1.3,-.58,'#ffcf7a',{em:1.1}).prism(2.1,.9,2,0,h+2.1,-1.4,roof)}
  B.box(.9,2.6,.9,w*.28,h+rh*.65,-D/2-1,'#8a4a3a')}
function tree(B,r,x,z,s=1,pink){const c=pink?['#e573b5','#d85aa5','#f08cc6']:['#2f7a55','#27694f','#3a8f5f'];B.cyl(.22*s,.34*s,3.2*s,x,1.6*s,z,'#5a3524');for(let i=0;i<7;i++)B.sph((1.1+r()*.5)*s,x+(r()-.5)*2.4*s,(3.8+r()*1.8)*s,z+(r()-.5)*2.4*s,c[(r()*3)|0])}
export function pine(B,r,x,z,s=1){B.cyl(.3*s,.45*s,2*s,x,s,z,'#4a2f24',{n:8});for(let i=0;i<4;i++)B.cyl(.1*s,(2.6-i*.5)*s,2.6*s,x,(2.6+i*1.7)*s,z,i%2?'#1f5a4c':'#1a4c44',{n:9,ry:r()})}
function lampPost(B,set,x,z,side){B.box(.7,.5,.7,x,.45,z,'#20202c').cyl(.1,.14,6.2,x,3.4,z,'#20202c',{n:10}).box(.75,.16,.75,x,6.5,z,'#20202c').box(.55,.95,.55,x,7.05,z,'#ffd892',{em:2.1}).box(.85,.16,.85,x,7.6,z,'#20202c').cyl(.02,.45,.45,x,7.9,z,'#20202c',{n:4});
  const h=sprite('#ffb45a',7,.4);h.position.set(x,7.05,z);set.add(h);const p=pool('#ff9d45',12,.3);p.position.set(x,.28,z);set.add(p)}
function car(B,x,z,c,ry=0){B.push(x,0,z,ry);B.box(3.6,1.1,7.4,0,1.15,0,c,{r:.3}).box(3.1,1.1,3.8,0,2.1,-.3,c,{r:.3}).box(3.16,.7,3.2,0,2.12,-.3,'#1b2742',{r:.15}).box(2.7,.72,3.86,0,2.1,-.3,'#1b2742',{r:.15});for(const a of[-1,1]){for(const b of[-1,1])B.cyl(.62,.62,.5,a*1.65,.62,b*2.3,'#15151c',{rz:PI/2}).cyl(.3,.3,.54,a*1.65,.62,b*2.3,'#b8b8c4',{rz:PI/2,n:10});B.box(.7,.35,.1,a*1.2,1.3,3.7,'#fff2c8',{em:1.6}).box(.7,.3,.1,a*1.2,1.3,-3.7,'#ff3a2a',{em:1.4})}B.pop()}
// ================= CITY
export const city=new Set3({fog:['#33266b',.0085],bg:'#221a55',hemi:['#7f86e6','#5b3560',1.35],sun:['#9db0ff',1.5,[-.5,.8,.55]],shadow:26,exp:1.12,pl:34});
{const s=city,r=rng(11),B=new Batch();sky(s,'#0d0f3d','#40308c','#c95f93');
 s.wet=wetFloor(400,400,cobble('#4b4a63','#5a5872','#2c2a40',8),7,{k:.95});s.add(s.wet);
 for(const d of[-1,1]){B.box(5.4,.24,190,d*9.7,.12,-60,'#8d86a0').box(.4,.34,190,d*7,.17,-60,'#c9c2d2');for(let i=0;i<48;i++)B.box(5.3,.02,.07,d*9.7,.25,30-i*4,'#5f5a75')}
 for(let z=20;z>-150;z-=9)B.box(.3,.03,3.6,0,.02,z,'#e6e0ee');for(let i=0;i<8;i++)B.box(1.05,.03,3.6,-6.1+i*1.75,.025,-14,'#eee8f4');
 for(const d of[-1,1]){let z=26;while(z>-140){const w=8+r()*3.5,h=[8.6,12.2,12.2,15.8][(r()*4)|0];B.push(d*12.5,0,z-w/2,d<0?PI/2:-PI/2);house(B,r,w,h);B.pop();z-=w+.25}}
 // Rathaus at end
 B.push(0,0,-146);B.box(26,20,12,0,10,-6,'#e6d6c0').prism(28,9,13,0,20,-6,'#7a3f6b').box(6,34,6,0,17,1,'#efe2ce').prism(7.4,8,7.4,0,34,1,'#7a3f6b').cyl(2.1,2.1,.2,0,28,4.05,'#fff2cc',{rx:PI/2,em:1.5,n:28}).box(.2,1.6,.1,0,28.6,4.3,'#222').box(1.1,.2,.1,.5,28,4.3,'#222');for(let i=0;i<5;i++)for(let j=0;j<3;j++)if(i!=2)B.box(2.1,3,.2,(i-2)*4.8,5+j*5.4,.1,'#ffc766',{em:1.2});for(let i=0;i<6;i++)B.cyl(.6,.7,9,-7.5+i*3,4.5,5,'#f7efe2',{n:14});B.box(18,1.4,3,0,9.6,5,'#f7efe2').prism(18,3,3,0,10.3,5,'#efe2ce').box(18,.8,5,0,.4,5.4,'#cfc4c0');B.pop();
 for(let z=14;z>-130;z-=15)for(const d of[-1,1])if(!(d<0&&z==-16))lampPost(B,s,d*7.7,z-(d>0?7:0),d);
 for(let z=7;z>-130;z-=15)for(const d of[-1,1])if(!(d<0&&(z==-8||z==-23)))tree(B,r,d*8.4,z-(d>0?7:0),.95,1);
 [[5.0,-34,'#c9343f'],[-5.0,-52,'#2f7fc9'],[5,-70,'#e0a52c'],[-5,-88,'#e8e4ee'],[5,-103,'#3a9a6a']].forEach(([x,z,c],i)=>car(B,x,z,c,x>0?PI:0));
 for(let i=0;i<9;i++){const x=-170+i*42;B.cyl(0,34+r()*14,50+r()*34,x,22,-250-r()*30,'#3a2f78',{n:5,ry:r()*3})}
 s.add(B.build());
 // Bakery stall
 const K=new Batch();K.push(-9.2,.24,-24,PI/2*.0);K.box(6,2.2,1.6,0,1.1,1.6,'#a8643a',{r:.06}).box(6.4,.2,2,0,2.25,1.6,'#e2b27a',{r:.05});for(let i=0;i<7;i++)K.box(.7,1.7,.1,-2.55+i*.85,1.1,2.42,i%2?'#f6ead8':'#d6523a');
 for(const x of[-3,3])K.box(.22,8.6,.22,x,4.3,2.3,'#6e4128').box(.22,8.6,.22,x,4.3,-1.6,'#6e4128');for(let i=0;i<9;i++)K.box(.74,.14,5.2,-2.96+i*.74,8.55,.7,i%2?'#f8f2e8':'#d6523a',{rx:.12});for(let i=0;i<9;i++)K.cyl(.37,.37,.14,-2.96+i*.74,8.2,3.28,i%2?'#f8f2e8':'#d6523a',{rx:PI/2});
 K.box(6,8,.2,0,4,-1.7,'#8a5434');for(let j=0;j<3;j++){K.box(5.6,.16,.9,0,3.2+j*1.6,-1.2,'#5e3822');for(let i=0;i<6;i++)K.sph(.42,-2.2+i*.88,3.6+j*1.6,-1.15,['#d99548','#c67f35','#e6ad62'][(i+j)%3],{sx:1.15,sy:.72,sz:.85})}
 for(let i=0;i<5;i++)for(let j=0;j<2;j++)K.sph(.38,-2.3+i*.6,2.6,1.2+j*.75,'#d08c3f',{sx:1.1,sy:.75});for(let i=0;i<3;i++)K.box(.42,.42,1.7,1.2+i*.55,2.6,1.6,'#c67f35',{r:.18,rx:-.1});K.pop();s.add(K.build());
 s.put(text('BÄCKEREI',4.6,1.0,'#5a2a14','#ffe7b0'),-9.2,8.0,-20.6);
 // Mayor podium
 const M=new Batch();M.push(0,0,-116);M.box(9,1.2,5,0,.6,0,'#7a4a34',{r:.06}).box(9.3,.2,5.3,0,1.2,0,'#b0503c').box(2.6,2.6,1.2,0,2.4,2.0-.2,'#8a5434',{r:.08}).box(2.9,.2,1.6,0,3.7,1.8,'#5e3822',{r:.05});for(const d of[-1,1])M.cyl(.08,.08,9,d*5.4,4.5,0,'#ddd').box(.06,1,3.2,d*5.4,8.3,1.7,'#d42a36').box(.06,1,3.2,d*5.4,7.3,1.7,'#f4c62e');M.pop();s.add(M.build());
 s.put(text('RATHAUS',2.1,.6,'#ffe7b0','#5e3822'),0,2.6,-113.55);
 const q=rng(21);s.npcs=Array.from({length:18},(_,i)=>s.char(npc(q,i)));s.ben=s.char({...BEN,pack:'#c22f3a'});s.mama=s.char(MAMA);s.baker=s.char(BAKER);s.mayor=s.char(MAYOR);s.liar=s.char({skin:'#f2b893',hair:'#2a1a14',style:'short',seed:7,shirt:'#f2f2f6',sleeve:'#5a3d8f',jacket:'#5a3d8f',tie:'#ffcf3a',pants:'#3f2a66',shoe:'#1b1b22'});s.gal=s.char({skin:'#8a5636',hair:'#1c1c22',style:'long',seed:9,shirt:'#d63b6a',scarf:'#ffd23a',pants:'#2a2a38'});
 // moldy bun + flies
 s.bun=new THREE.Group();const b=new Batch();b.sph(1,0,0,0,'#e0a558',{sx:1.35,sy:.85,det:4});const mr=rng(4);for(let i=0;i<16;i++){const a=mr()*6.28,e=mr()*1.1;b.sph(.13+mr()*.14,Math.cos(a)*Math.cos(e)*1.27,Math.sin(e)*.82,Math.sin(a)*Math.cos(e)*.95,['#5fae4a','#8fd06a','#3f8a52'][i%3],{sy:.6})}s.bun.add(b.build());s.bun.scale.setScalar(.75);s.bun.position.set(-9.2,3.2,-21.6);s.add(s.bun);
 s.flies=Array.from({length:5},()=>{const f=new Batch();f.sph(.07,0,0,0,'#15151c').box(.16,.02,.08,.1,.05,0,'#cfe0ff').box(.16,.02,.08,-.1,.05,0,'#cfe0ff');const g=f.build();s.bun.add(g);return g});
 s.beam=new THREE.Mesh(new THREE.CylinderGeometry(3.2,.72,16,32,1,true),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{k:{value:1}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float k;void main(){gl_FragColor=vec4(vec3(2.4,.12,.05)*k*pow(1.-v.y,2.)*.55,1.);}'}));s.add(s.beam);
}
// ================= Rooms
function room(set,w,h,d,wall,floor,rep,o={}){const f=plane(w,d,floor,rep);f.rotation.x=-PI/2;set.add(f);const B=new Batch();B.box(w,h,.3,0,h/2,-d/2-.15,wall).box(.3,h,d,-w/2-.15,h/2,0,o.wall2||wall).box(.3,h,d,w/2+.15,h/2,0,o.wall2||wall).box(w,.3,d,0,h+.15,0,o.ceil||'#efe3d2').box(w,.5,.12,0,.25,-d/2+.06,o.trim||'#f4eadb').box(.12,.5,d,-w/2+.06,.25,0,o.trim||'#f4eadb').box(.12,.5,d,w/2-.06,.25,0,o.trim||'#f4eadb');set.add(B.build(null,false))}
// CLASS
export const klass=new Set3({hemi:['#fff0d8','#a87850',1.7],sun:['#ffe2b0',2.3,[.55,.8,.5]],shadow:16,exp:.92,pl:22,bg:'#322'});
{const s=klass;room(s,22,11,26,'#e9cf94',planks('#a8683a','#8a5230'),8,{trim:'#7a4a2c'});const B=new Batch();B.box(13,8,.25,0,6.7,-12.85,'#7a4a2c').box(12.4,7.4,.2,0,6.7,-12.75,'#1f5a48').box(6,.15,.5,0,2.5,-12.5,'#7a4a2c').box(1,.2,.25,-1,2.65,-12.4,'#fff').box(.8,.2,.25,1,2.65,-12.4,'#ffd23a');
 for(let x=-1;x<=1;x++)for(let z=0;z<3;z++){const X=x*6,Z=-3+z*5;B.box(4,.25,2,X,2.5,Z,'#d89a58',{r:.06});for(const a of[-1,1])B.box(.2,2.4,1.6,X+a*1.7,1.2,Z,'#5f6678');B.box(1.2,.14,.9,X-.6,2.7,Z,['#d63b4a','#3478d6','#2f9e58'][(x+z+4)%3],{r:.03}).box(.9,.05,1.2,X+.7,2.66,Z,'#fff')
  ;B.box(1.8,.2,1.6,X,1.4,Z+2.1,'#c77d40').box(1.8,1.8,.2,X,2.6,Z+2.9,'#c77d40',{r:.05})}
 for(const z of[-6,2]){B.box(.2,5,5,-10.95,6,z,'#fff').box(.1,4.5,4.4,-10.85,6,z,'#bfe4ff',{em:1.3}).box(.2,.15,4.5,-10.8,6,z,'#fff').box(.2,4.5,.15,-10.8,6,z,'#fff')}
 B.sph(1,8,4.6,-10.5,'#3a8fd6',{det:3}).sph(.8,8.2,4.8,-10.2,'#4aa85a',{det:1}).cyl(.4,.6,.4,8,3.5,-10.5,'#7a4a2c').box(3,3.2,2,8,1.6,-10.8,'#9a5f36',{r:.06});B.box(2.4,3.2,.1,8.6,7,-12.9,'#ffb03a').box(2,1.2,.12,8.6,7.6,-12.85,'#fff');s.add(B.build());
 s.txt=s.put(text('Es gibt keine\ndummen Fragen',6.6,2.2,'#f4fff4',null),0,8.9,-12.6);
 const q=rng(77);s.kids=Array.from({length:7},(_,i)=>s.char({...npc(q,i+3),scale:.8,nopool:1}));s.ben=s.char({...BEN,scale:.8,nopool:1});s.teach=s.char(TEACH);}
// KITCHEN
export const kitchen=new Set3({hemi:['#ffdcae','#8a4a3a',1.1],sun:['#ffc98a',1.6,[.35,.9,.7]],shadow:14,exp:.98,pl:34,bg:'#201018'});
{const s=kitchen;room(s,18,10,18,'#d9896a',planks('#a5623a','#7f4628'),7,{wall2:'#cf7c60'});const B=new Batch();
 B.box(18,3.3,2.6,0,1.65,-7.7,'#f2e4cc').box(18,.25,2.9,0,3.4,-7.6,'#7a4a34');for(let i=0;i<7;i++)B.box(2.2,2.5,.1,-7.6+i*2.52,1.7,-6.36,'#fbf1dd',{r:.05}).box(.5,.12,.15,-7.6+i*2.52,2.7,-6.25,'#c08a3a');
 B.box(5,3.6,.2,-5.7,7.2,-8.9,'#fbf1dd',{r:.05}).box(5,3.6,1.4,5.7,7.4,-8.2,'#fbf1dd',{r:.05}).box(.1,3.4,1.42,5.7,7.4,-8.18,'#c9b18e');B.box(4.6,4,.2,0,6.6,-8.95,'#fff').box(4.1,3.5,.1,0,6.6,-8.82,'#2a2f74',{em:1}).box(.14,3.5,.15,0,6.6,-8.75,'#fff').box(4.1,.14,.15,0,6.6,-8.75,'#fff').box(1,4.4,.25,-2.5,6.6,-8.6,'#d63b4a',{r:.1}).box(1,4.4,.25,2.5,6.6,-8.6,'#d63b4a',{r:.1}).sph(.35,1,7.5,-8.75,'#fff3cf',{em:1.6,det:3});
 B.cyl(.8,.7,1,-4.4,4.0,-7.4,'#c0392b').cyl(.85,.85,.12,-4.4,4.55,-7.4,'#e8e8ee').box(1.1,1.2,.8,4.2,4.1,-7.5,'#46b8c9',{r:.15});for(let i=0;i<4;i++)B.cyl(.22,.22,.8,6.2+i*.55,3.95,-7.6,['#d9c022','#d63b6a','#2f9e58','#e06a26'][i]);
 B.box(6.4,.3,3.4,5.2,2.9,1.2,'#9a5f36',{r:.08}).box(.3,2.8,.3,2.4,1.4,2.5,'#7a4a2c').box(.3,2.8,.3,2.4,1.4,0,'#7a4a2c').cyl(.6,.4,.4,4.4,3.25,1,'#fff').sph(.3,4.4,3.6,1,'#e0392b').sph(.3,4.7,3.55,1.2,'#5fae4a');
 B.box(3,8,2.4,-7.4,4,-5.2,'#e8eef4',{r:.18}).box(.15,2,.2,-6.2,5.8,-3.9,'#9aa4b4').box(3.02,.08,2.42,-7.4,4.8,-5.2,'#a8b2c0');for(let i=0;i<4;i++)B.box(.9,1.0,.05,-8+i*.8*1.0,6+(i%2)*.9,-3.95,['#ffd23a','#7fd6ff','#ff9fc0','#b8f08a'][i]);
 B.cyl(.03,.03,2,1.5,9.2,0,'#222').cyl(.35,1.1,.8,1.5,8,0,'#f4c62e').sph(.35,1.5,7.6,0,'#fff0c8',{em:2.2});s.add(B.build());const h=sprite('#ffbf6a',8,.35);h.position.set(1.5,7.5,0);s.add(h);
 s.ben=s.char({...BEN,scale:.8});s.mama=s.char(MAMA);}
// ATTIC
export const attic=new Set3({fog:['#1c1530',.012],hemi:['#6f78c8','#4a2a2a',.75],sun:['#a9c4ff',2.6,[-.75,.75,-.15]],shadow:16,exp:1.1,pl:42,bg:'#120d20'});
{const s=attic;const f=plane(24,30,planks('#7a4a30','#5e3622'),7);f.rotation.x=-PI/2;s.add(f);const B=new Batch(),r=rng(9);
 for(const d of[-1,1])for(let i=0;i<14;i++)B.box(1.02,.25,30,d*(10.6-i*.76),1.0+i*.95,0,i%2?'#6b4430':'#7a5038',{rz:d*.9});for(let z=-12;z<=12;z+=6){for(const d of[-1,1])B.box(.5,17.5,.5,d*5.2,6.6,z,'#4a2c20',{rz:d*.67});B.box(12,.5,.5,0,8.6,z,'#4a2c20')}
 B.box(24,16,.3,0,8,-13,'#5f3d2c').cyl(2,2,.3,0,7.2,-12.8,'#f4eadb',{rx:PI/2,n:28}).cyl(1.7,1.7,.1,0,7.2,-12.6,'#7fa4ff',{rx:PI/2,em:1.6,n:28}).box(.16,3.4,.2,0,7.2,-12.5,'#f4eadb').box(3.4,.16,.2,0,7.2,-12.5,'#f4eadb');
 for(let i=0;i<22;i++){const x=(r()<.5?-1:1)*(4+r()*4),z=-11+r()*18,k=1.3+r()*1.6;B.box(k,k,k,x,k/2,z,['#b8834c','#a06f3c','#c99a62'][(r()*3)|0],{ry:r()-.5,r:.05}).box(k*.2,k+.02,k+.02,x,k/2,z,'#e0c08a',{ry:0})}
 B.box(4.4,1.9,2.6,0,.95,-4.6,'#7a3b22',{r:.08}).box(4.5,.3,2.7,0,1.75,-4.6,'#c99a3a',{r:.04}).box(4.4,.3,2.6,0,2.9,-5.9,'#7a3b22',{rx:1.25,r:.08}).box(.3,1.9,2.7,-1.4,.96,-4.6,'#c99a3a').box(.3,1.9,2.7,1.4,.96,-4.6,'#c99a3a');for(let i=0;i<5;i++)B.box(.9,.5,.8,-1.5+i*.75,1.95,-4.5,['#d63b6a','#3478d6','#f0ead8','#2f9e58','#d9c022'][i],{ry:i,rz:.2,r:.06});
 s.add(B.build());const beam=new THREE.Mesh(new THREE.CylinderGeometry(1.6,3.2,17,24,1,true),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(vec3(.35,.5,1.)*v.y*(1.-v.y)*.42,1.);}'}));beam.position.set(0,4.2,-7);beam.rotation.x=.95;s.add(beam);
 s.dust=[];for(let i=0;i<50;i++){const d=sprite('#cfe0ff',.13+r()*.1,.8);d.userData.b=[(r()-.5)*7,1+r()*7,-9+r()*11,r()*6];s.dust.push(d);s.add(d)}
 s.ben=s.char({...BEN});}
// PHOTO (source scene) + holder scene
export const pscene=new Set3({hemi:['#ffffff','#b09a70',1.9],sun:['#fff0c8',2.6,[-.4,.8,.8]],shadow:16,exp:.95,pl:0,bg:'#bfe0f4'});
{const s=pscene,B=new Batch(),r=rng(31);B.box(80,.2,60,0,-.1,-10,'#6fae4a');B.push(0,0,-7);house(B,r,16,12.2,{plain:1,col:'#f0e0b8'});B.box(2.4,4,.3,0,2,.1,'#8a3a2a').box(2.6,3,.2,-5,2.6,.1,'#fff').box(2.6,3,.2,5,2.6,.1,'#fff');B.pop();for(let i=0;i<12;i++)B.sph(.8+r()*.4,-9+i*1.65,.6,-6,'#3f8a42',{det:2});tree(B,r,-9,-5,1.5);tree(B,r,9.5,-6,1.6);s.add(B.build());
 s.mama=s.char({...MAMA,shirt:'#d9566a',sleeve:'#d9566a',jacket:0,scarf:0,nolamp:1,stripes:'#ffe0a0'});s.papa=s.char({...PAPA,nolamp:1});s.ben=s.char({...BEN,scale:.8,nolamp:1,shirt:'#d9762c',hoodie:0,stripes:'#fff0c8'});}
export const photo=new Set3({hemi:['#ffdcae','#5a4a8a',1.0],sun:['#ffe0b0',1.9,[.4,.6,1]],shadow:9,exp:1.0,pl:0,bg:'#120d20'});
{const s=photo;const f=plane(40,40,planks('#6a4030','#50301f'),12);f.position.z=-7;s.add(f);s.card=new THREE.Group();const B=new Batch();B.box(4.7,5.9,.06,0,0,0,'#f7ecd2',{r:.02});s.card.add(B.build());s.pm=new THREE.MeshStandardMaterial({roughness:.45});const p=new THREE.Mesh(new THREE.PlaneGeometry(4.2,4.9),s.pm);p.position.set(0,.25,.05);s.card.add(p);
 const back=new THREE.Mesh(new THREE.PlaneGeometry(4.6,5.8),new THREE.MeshStandardMaterial({roughness:.9,map:canv(460,580,(x,W,H)=>{x.fillStyle='#ead8b0';x.fillRect(0,0,W,H);const r=rng(8);for(let i=0;i<60;i++){x.fillStyle=`rgba(140,90,30,${r()*.09})`;x.beginPath();x.arc(r()*W,r()*H,r()*70,0,7);x.fill()}x.strokeStyle='rgba(90,60,30,.35)';x.lineWidth=3;for(let i=0;i<4;i++){x.beginPath();x.moveTo(60,400+i*40);x.lineTo(400,400+i*40);x.stroke()}})}));back.rotation.y=PI;back.position.z=-.05;s.card.add(back);
 s.year=text('1987',4.2,2.1,'#1c2f7a',null,{font:'Fredoka'});s.year.rotation.set(0,PI,.07);s.year.position.set(0,.8,-.08);s.card.add(s.year);
 const H=new Batch();H.box(1.5,1.35,1.4,-2.75,-2.1,.05,'#f7cfae',{r:.22}).box(1.7,2.6,1.6,-3.1,-3.9,.05,'#f5b81c',{r:.16,rz:-.18}).box(1.5,1.35,1.4,2.75,-2.1,.05,'#f7cfae',{r:.22}).box(1.7,2.6,1.6,3.1,-3.9,.05,'#f5b81c',{r:.16,rz:.18});s.hands=H.build();s.add(s.card,s.hands);
 const g=sprite('#5fb8ff',16,.22);g.position.set(0,7,-4);s.add(g)}
// HOUSE exterior + forest + factory
export const yard=new Set3({fog:['#1b2257',.014],bg:'#12183f',hemi:['#5f70d8','#2a2348',1.05],sun:['#9db4ff',1.5,[.5,.8,.5]],shadow:24,exp:1.2,pl:55});
{const s=yard,B=new Batch(),r=rng(14);sky(s,'#070a2c','#232a78','#4a3f94',[45,75,-170]);s.wet=wetFloor(300,300,cobble('#3c3d5c','#484968','#23233a',8),7,{k:.7});s.add(s.wet);
 B.push(0,0,-8);house(B,r,15,12.2,{plain:1,col:'#c9a3d6'});B.box(2.6,4.4,.2,0,2.4,.05,'#ffcf8a',{em:1.5}).box(.3,4.8,.5,-1.5,2.4,.2,'#f7f1e6').box(.3,4.8,.5,1.5,2.4,.2,'#f7f1e6').box(3.6,.35,1.2,0,4.9,.5,'#f7f1e6').box(4.4,.4,3,0,.2,1.5,'#8d86a0').box(2.3,4.2,.15,-2.5,2.3,1.0,'#7a2a2a',{ry:1.2});B.box(2.4,2.6,.2,-5,2.6,.1,'#f7f1e6').box(2,2.2,.1,-5,2.6,.2,'#24345e');B.pop();
 for(let i=0;i<16;i++){B.box(.5,2,.2,-22+i*1.15,1,-3,'#efe8f4',{r:.04}).box(.5,2,.2,4.5+i*1.15,1,-3,'#efe8f4',{r:.04})}B.box(18,.2,.15,-13.5,1.4,-3.1,'#efe8f4').box(18,.2,.15,13,1.4,-3.1,'#efe8f4');tree(B,r,-11,-6,1.6,1);tree(B,r,12,-6,1.7,1);lampPost(B,s,8.5,1);lampPost(B,s,-9,2);
 s.add(B.build());const w=pool('#ffb45a',13,.7);w.position.set(0,.07,-2.5);s.add(w);s.ben=s.char({...BEN});s.mama=s.char(MAMA);
 // Ben hinter dem Fenster
}
export const forest=new Set3({fog:['#1a3a5e',.017],bg:'#0d1c3a',hemi:['#5f8ad8','#1c2a30',1.0],sun:['#a9ccff',1.6,[.3,.8,-.5]],shadow:30,exp:1.25,pl:60});
{const s=forest,B=new Batch(),r=rng(19);sky(s,'#060b28','#1a2f6a','#3f6f9a',[-28,62,-190]);s.wet=wetFloor(400,400,cobble('#2a3a3c','#33464a','#1c282c',5),12,{k:.5});s.add(s.wet);
 for(let i=0;i<110;i++){const x=(r()<.5?-1:1)*(6.5+r()*42),z=24-r()*82;pine(B,r,x,z,1.1+r()*1.1)}for(let i=0;i<30;i++)B.sph(.5+r()*.8,(r()<.5?-1:1)*(4.6+r()*3),.2,20-r()*76,'#4a5a6a',{det:1,sy:.7});
 B.push(0,0,-78);B.box(46,20,20,0,10,-10,'#5a4a58');for(let i=0;i<5;i++)B.prism(9.2,5,20,-18.4+i*9.2,20,-10,'#3a3248').box(4,6,.2,-18.4+i*9.2,12.5,.1,i%2?'#59ffd0':'#2f8f86',{em:i%2?1.5:.8});for(let i=0;i<5;i++)B.box(.6,20,.8,-23+i*11.5,10,.2,'#463a48');B.box(9,9,.5,0,4.5,.2,'#2f2838').box(3.4,8,.2,0,4,.5,'#59ffd0',{em:1.9}).box(10,1,1.5,0,9.4,.6,'#2f2838');
 for(const x of[-14,-7,15]){B.cyl(1.6,2.2,38,x,19,-16,'#6a4a4a').cyl(1.75,1.75,2,x,33,-16,'#c23a3a').sph(.4,x,38.8,-16,'#ff3a2a',{em:3})}
 B.pop();for(const d of[-1,1])for(let i=0;i<16;i++)B.box(.16,5,.16,d*(5+i*1.1),2.5,-60,'#20202c').box(1.1,.12,.12,d*(5+i*1.1),4.4,-60,'#20202c');B.box(1,7,1,-4.6,3.5,-60,'#3a3248').box(1,7,1,4.6,3.5,-60,'#3a3248');s.add(B.build());
 const p=pool('#38ffc4',34,.55);p.position.set(0,.1,-70);s.add(p);const g=sprite('#38ffc4',36,.3);g.position.set(0,6,-76);s.add(g);s.smoke=[-14,-7,15].flatMap(x=>Array.from({length:7},(_,i)=>{const q=sprite('#6a7ab8',8,.25);q.userData.b=[x,38,-94,i];s.add(q);return q}));
 s.ben=s.char({...BEN});s.mama=s.char(MAMA);}
// FACTORY
export const fab=new Set3({fog:['#0a3a3c',.0125],bg:'#062428',hemi:['#5fd8c8','#12303a',.75],sun:['#a8fff0',.9,[.2,1,.4]],shadow:26,exp:1.15,pl:60});
{const s=fab,B=new Batch();s.wet=wetFloor(160,300,cobble('#26444a','#2c4e54','#152c30',6),9,{k:1.5});s.wet.position.z=-90;s.add(s.wet);
 // clones
 const c=new Char({...BEN,shirt:'#e4ecec',hoodie:0,pants:'#dfe8e8',shoe:'#c9d6d6',buttons:'#5fb8b0',nolamp:1});c.arms(0,.04,0,.04);c.root.updateMatrixWorld(true);const gs=[];c.body.traverse(m=>{if(m.isMesh&&m.geometry.attributes.color){const g=m.geometry.clone();g.applyMatrix4(m.matrixWorld);gs.push(g)}});const {mergeGeometries}=BGU;const cg=mergeGeometries(gs);
 const pos=[];for(let z=0;z<44;z++)for(let x=0;x<7;x++)for(const d of[-1,1])pos.push([d*(5+x*5),0,14-z*5.2,d]);
 for(let z=0;z<44;z++)for(const d of[-1,1])pos.push([d*10,13,14-z*5.2,d]);
 for(const d of[-1,1])B.box(12,.4,240,d*11.6,12.6,-100,'#2a4048').box(.2,.2,240,d*5.7,15.4,-100,'#ffcf3a').box(.2,.6,240,d*5.6,12.7,-100,'#ffcf3a');for(let z=0;z<22;z++)for(const d of[-1,1])B.box(.7,13,.7,d*7.5,6.3,11.6-z*10.4,'#22363e').box(40,.8,.8,0,26,11.6-z*10.4,'#1c2e36').box(.4,.3,6,d*2.2,25.2,11.6-z*10.4,'#b8fff0',{em:2.2});
 B.box(3.6,.04,230,0,.03,-95,'#2f565c');for(const d of[-1,1])B.box(.18,.06,230,d*1.9,.05,-95,'#58ffd8',{em:1.3});s.add(B.build(null,false));
 const inst=(g,m)=>{const I=new THREE.InstancedMesh(g,m,pos.length);const M=new THREE.Matrix4();pos.forEach((p,i)=>{M.makeRotationY(-p[3]*PI/2*.0+ (p[3]>0?-PI/2:PI/2)*1);M.setPosition(p[0],p[1]+1.0,p[2]);I.setMatrixAt(i,M)});I.frustumCulled=false;s.add(I);return I};
 inst(cg,vmat);const ft=(e)=>new THREE.MeshStandardMaterial({map:faceT(e,BEN.hair,1),transparent:true,roughness:.8});const fg=new THREE.PlaneGeometry(1.3,1.3);fg.translate(0,4.68,.665);s.faces=inst(fg,ft('closed'));s.facesOpen=inst(fg,new THREE.MeshBasicMaterial({map:faceT('open',BEN.hair,1),transparent:true}));
 const tb=new Batch();tb.cyl(1.95,2.1,1,0,-.5,0,'#3a5560',{n:24}).cyl(1.9,1.9,.9,0,7.7,0,'#3a5560',{n:24}).cyl(1.0,1.5,.5,0,8.4,0,'#2a4048',{n:16});inst(tb.geo(),vmat);const te=new Batch();te.cyl(1.98,1.98,.12,0,.05,0,'#58ffd8',{n:24}).cyl(1.93,1.93,.12,0,7.2,0,'#58ffd8',{n:24});const tg=te.geo();const ca=tg.attributes.color;for(let i=0;i<ca.array.length;i++)ca.array[i]*=.95;inst(tg,new THREE.MeshBasicMaterial({vertexColors:true}));
 inst(new THREE.CylinderGeometry(1.75,1.75,7.2,28,1,true).translate(0,3.6,0),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:{value:0}},vertexShader:'varying vec3 n;varying vec3 e;varying vec2 u;void main(){vec4 m=modelViewMatrix*instanceMatrix*vec4(position,1.);n=normalize(normalMatrix*mat3(instanceMatrix)*normal);e=normalize(-m.xyz);u=uv;gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec3 n;varying vec3 e;varying vec2 u;void main(){float f=1.-abs(dot(normalize(n),normalize(e)));float st=smoothstep(.02,.0,abs(fract(u.x*2.+.1)-.5)-.03)*.12;vec3 c=vec3(.12,.85,.72)*(pow(f,2.4)*.5+.03+.08*pow(1.-u.y,3.)+st*.7);gl_FragColor=vec4(c,1.);}'}));
 s.bub=[];const r=rng(6);for(let i=0;i<50;i++){const b=sprite('#8affea',.22,.9);b.userData.b=[r(),r(),r(),r()];s.bub.push(b);s.add(b)}
 s.ben=s.char({...BEN});}
// BATH / MIRROR : plane z=0 , real side z>0
export const bath=new Set3({hemi:['#9ab4ff','#3a3a5a',.85],sun:['#cfe0ff',1.2,[.3,.8,.8]],shadow:12,exp:1.05,pl:40,bg:'#0c1020'});
{const s=bath;const T=cobble('#3f7f94','#4a8ea2','#2a5668',10);const B=new Batch();
 for(const z of[1]){const f=plane(16,34,cobble('#c9d2dc','#b8c4d0','#8090a0',6),6);f.rotation.x=-PI/2;s.add(f)}
 const wl=plane(16,12,T,6);s.put(wl,0,6,-15);for(const d of[-1,1])s.put(plane(34,12,T,6),d*7,6,0,-d*PI/2);
 // mirror wall with opening 6 x 7 centered y 5.6
 const w=(ww,h,x,y)=>s.put(plane(ww,h,T,6),x,y,.02);w(4,12,-5,6);w(4,12,5,6);w(6,1.9,0,.95);w(6,2.6,0,10.7);
 B.box(6.6,.35,.5,0,2.0,.1,'#e0b04a',{r:.08}).box(6.6,.35,.5,0,9.3,.1,'#e0b04a',{r:.08}).box(.35,7.6,.5,-3.1,5.65,.1,'#e0b04a',{r:.08}).box(.35,7.6,.5,3.1,5.65,.1,'#e0b04a',{r:.08});
 B.box(4.4,.5,1.7,0,1.75,.9,'#f4f7fb',{r:.15}).cyl(.1,.1,.8,0,2.2,.4,'#c9d2dc').box(.16,.16,.6,0,2.6,.6,'#c9d2dc').cyl(.22,.18,.5,1.5,2.25,.7,'#46b8c9').box(.06,.8,.06,1.5,2.7,.7,'#d63b4a',{rz:.2});
 // mirrored room door behind
 B.box(16,.3,34,0,11.9,0,'#cfe0ee').box(4.4,8.6,.3,-2.3,4.3,-14.8,'#f4f7fb').box(3.6,8.2,.2,-2.3,4.1,-14.6,'#ffb868',{em:.6});s.add(B.build());
 s.back=s.char({...BEN,nopool:1});s.ben=s.char({...BEN,nopool:1});s.mama=s.char({...MAMA});
 const m=new THREE.Mesh(new THREE.PlaneGeometry(6,7.2),new THREE.MeshBasicMaterial({color:'#6fa0ff',transparent:true,opacity:.05,depthWrite:false}));m.position.set(0,5.65,.03);s.add(m)}
