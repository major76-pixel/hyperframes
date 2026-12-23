import * as THREE from 'three';
import {Char,V3,cloth,makeHair,rng} from './char.js';
const std=(c,r=.7,m=0,x={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,...x});
export async function mila(){
  const c=await Char.load('mila',{cuff:{r:.061,m:cloth(0xc98a12,{rough:.42,fold:.8})},iris:['#0d1a12','#4f7350','#1c2a1c'],scalp:std(0x1a0c08,.9),
   jacket:cloth(0xc98a12,{rough:.42,fold:1.5,glsl:`if(p.y<0.810)discard;float zx=abs(p.x);if(p.z>0.&&zx<.0045){diffuseColor.rgb=vec3(.05);}else if(p.z>0.&&zx<.02)diffuseColor.rgb*=.8;
     float pk=max(abs(zx-.085)-.05,abs(p.y-.95)-.012);if(p.z>.03&&pk<0.)diffuseColor.rgb*=.62;float se=abs(p.y-1.165);if(se<.0022)diffuseColor.rgb*=.55;`}),
   pants:cloth(0x1c2230,{fold:.8}),shoes:cloth(0xb9b3a6,{rough:.7,fold:.2,glsl:'if(p.y<.022)diffuseColor.rgb=vec3(.42,.40,.37);'})});
  makeHair(c,{count:2100,len:.265,var:.03,color:0x3a150b,tip:0x6e2a12,seed:3,width:.0075,wave:.0035,curl:0,open:.066,vol:1.25});
  // fringe strands
  // collar + hood, attached to upper spine
  const sp=c.rest.spine_03,nk=c.rest.neck_01;const m=cloth(0xb57a10,{rough:.45,fold:1.2});
  const col=new THREE.Mesh(new THREE.TorusGeometry(.078,.026,14,36,Math.PI*2),m);col.scale.set(1.02,1.0,.9);col.rotation.x=Math.PI/2-.35;col.position.copy(nk).sub(sp).add(V3(0,.012,.012));
  const hood=new THREE.Mesh(new THREE.SphereGeometry(.115,24,16),m);hood.scale.set(1.05,.85,.55);hood.position.copy(nk).sub(sp).add(V3(0,-.03,-.085));
  for(const h of[col,hood]){h.castShadow=h.receiveShadow=true;c.B.spine_03.add(h)}
  for(const s of[-1,1]){const cd=new THREE.Mesh(new THREE.CylinderGeometry(.0025,.0025,.12,6),std(0xe8e0d0));cd.position.copy(nk).sub(sp).add(V3(s*.03,-.085,.105));cd.rotation.x=-.2;c.B.spine_03.add(cd)}
  return c}
export async function du(){
  const c=await Char.load('du',{cuff:{r:.061,m:cloth(0x3c4248,{fold:.8})},scalp:cloth(0x23262c,{fold:.6}),jacket:cloth(0x3c4248,{fold:1.2}),pants:cloth(0x20242c),shoes:cloth(0x111111)});return c}
export async function foto(){
  const suit=`if(p.y<0.880)discard;float f=smoothstep(.0,.03,p.z);float vv=.012+max(0.,(p.y-1.13))*.27;float zx=abs(p.x);
    if(p.z>0.02&&p.y>1.1&&zx<vv){diffuseColor.rgb=vec3(.52,.49,.41)*(.55+.6*fbm(p*14.));if(zx<.011+.01*smoothstep(1.4,1.2,p.y))diffuseColor.rgb=vec3(.035,.01,.012);}
    else if(p.z>0.02&&p.y>1.08&&zx<vv+.034){diffuseColor.rgb*=1.7;if(zx>vv+.031)diffuseColor.rgb*=.2;}
    if(p.z>0.&&zx<.012&&(abs(p.y-1.02)<.008||abs(p.y-.93)<.008))diffuseColor.rgb=vec3(.12,.11,.09);diffuseColor.rgb+=vec3(.10,.09,.075)*smoothstep(.5,.75,fbm(p*7.));`;
  const c=await Char.load('foto',{cuff:{r:.050,m:cloth(0x15151a,{fold:.8,rough:.8})},dead:1,scalp:std(0x222222),teeth:0x9a8a5c,iris:['#77776a','#8d8c7c','#a5a392'],skin:{sheen:0x101018,wrap:'.12,.10,.10',bump:1.4,rough:.46},
    jacket:cloth(0x15151a,{fold:1.3,rough:.8,glsl:suit}),pants:cloth(0x121216,{fold:1}),shoes:cloth(0x0a0a0a,{rough:.3,fold:.2})});
  c.mesh.scalp.visible=false;
  makeHair(c,{count:230,len:.17,var:.1,color:0x55524a,tip:0x8b887c,seed:12,width:.0032,wave:.006,open:.05,free:.75,taper:.1,keep:(p,R)=>R()<(Math.abs(p.x)>.05?1:.22)});
  // his right eye is a camera lens
  const e=c.eyes[1];e.visible=false;const g=new THREE.Group();g.position.copy(e.position).add(V3(-.001,0,.007));const brass=std(0x9a7432,.32,.9),blk=std(0x0b0b0c,.4,.5);
  const cy=(r1,r2,h,z,m)=>{const q=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,40,1,false),m);q.rotation.x=Math.PI/2;q.position.z=z;q.castShadow=true;g.add(q);return q};
  cy(.0235,.026,.012,.006,brass);cy(.021,.021,.02,.016,blk);const ring=new THREE.Mesh(new THREE.TorusGeometry(.0205,.0028,12,40),brass);ring.position.z=.026;g.add(ring);
  const gl=new THREE.Mesh(new THREE.SphereGeometry(.026,32,16,0,6.3,0,.72),new THREE.MeshPhysicalMaterial({color:0x10142a,roughness:.05,metalness:.2,clearcoat:1,iridescence:1,iridescenceIOR:1.8,emissive:0x000000}));gl.rotation.x=Math.PI/2;gl.position.z=.0065;g.add(gl);
  c.lens=gl;c.B.head.add(g);c.lensG=g;return c}
