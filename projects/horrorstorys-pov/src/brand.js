import * as THREE from 'three';
import {Char,V3,cloth} from './char.js';
const std=(c,r=.8,x={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,...x});
let seed=7;const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const box=(p,w,h,d,m,x,y,z)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d,1,1,1),m);b.position.set(x,y,z);b.castShadow=b.receiveShadow=true;p.add(b);return b};
const FQ=new THREE.PlaneGeometry(2,2),FC=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
function pass(rn,frag,un,target,add){const m=new THREE.ShaderMaterial({uniforms:un,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;'+frag,depthTest:false,depthWrite:false,blending:add?THREE.CustomBlending:THREE.NoBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor});const s=new THREE.Scene();s.add(new THREE.Mesh(FQ,m));rn.setRenderTarget(target);rn.autoClear=false;rn.render(s,FC);rn.autoClear=true}
// panelled door hinged at its left edge
function door(mat,w=.96,h=2.08){const g=new THREE.Group();const o=new THREE.Group();o.position.x=w/2;g.add(o);
  box(o,w,h,.04,mat,0,h/2,0);const st=.13;
  for(const s of[1,-1]){box(o,st,h,.022,mat,-w/2+st/2,h/2,s*.026);box(o,st,h,.022,mat,w/2-st/2,h/2,s*.026);for(const [y,hh] of[[.11,.22],[.98,.17],[h-.08,.16]])box(o,w,hh,.022,mat,0,y,s*.026);
    const pl=box(o,.045,.2,.01,std(0x4a3a20,.4,{metalness:.8}),w/2-.065,1.02,s*.042);const k=new THREE.Mesh(new THREE.SphereGeometry(.03,20,14),std(0x8a6a34,.3,{metalness:.9}));k.position.set(w/2-.065,1.05,s*.08);o.add(k);k.castShadow=true}
  return g}
function frame(p,m,x,z,w=.96,h=2.08){const t=.1;box(p,t,h+t,.2,m,x-w/2-t/2,(h+t)/2,z);box(p,t,h+t,.2,m,x+w/2+t/2,(h+t)/2,z);box(p,w+2*t,t,.2,m,x,h+t/2,z)}
async function fig(){const c=await Char.load('du',{cuff:{r:.052,m:std(0x070707,.85)},scalp:std(0x050505,.9),jacket:cloth(0x050404,{rough:.95,fold:.3}),pants:std(0x050505,.9),shoes:std(0x040404,.6)});c.root.traverse(o=>{if(o.isMesh){if(o===c.mesh.skin)o.material=std(0x0a0606,.8);o.castShadow=true}});c.eyes.forEach(e=>e.visible=false);c.mesh.teeth.visible=c.mesh.teethL.visible=false;if(c.mesh.lash)c.mesh.lash.visible=false;
  const bk=std(0x040303,.95);const h=c.rest.head,[ep]=c.j.eyeL;const hp=new THREE.SplineCurve([[.0,.185],[.045,.172],[.092,.125],[.118,.045],[.118,-.04],[.104,-.11],[.105,-.155],[.118,-.20],[.12,-.26]].map(a=>new THREE.Vector2(...a)));const f=new THREE.Mesh(new THREE.LatheGeometry(hp.getPoints(60),64),bk);f.scale.set(1.08,1,1.2);f.castShadow=true;f.position.set(0,ep[1]-h.y,ep[2]-.07-h.z);c.B.head.add(f);
  // long coat, hangs from the chest
  const sp=c.rest.spine_03,q=[[.0,.16],[.09,.15],[.19,.06],[.20,-.10],[.185,-.30],[.19,-.45],[.235,-.80],[.27,-1.16]].map(a=>new THREE.Vector2(...a));const ct=new THREE.Mesh(new THREE.LatheGeometry(q,48),bk);ct.scale.z=.62;ct.castShadow=true;ct.position.set(0,.06,0);c.B.spine_03.add(ct);
  c.glint=[c.j.eyeL,c.j.eyeR].map(([p])=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.0068,20,14),new THREE.MeshBasicMaterial({color:new THREE.Color(5,4.6,4.2)}));m.position.set(p[0]-h.x,p[1]-h.y,p[2]+.078-h.z);c.B.head.add(m);return m});return c}
function pose(c,x,z,ry,sc,tilt){c.root.scale.set(sc*.86,sc*1.04,sc*.9);c.root.position.set(x,0,z);c.root.rotation.set(0,ry,0);c.reset();c.rot('head',.10,0,tilt);c.root.updateMatrixWorld(true);
  for(const s of['l','r']){const k=s=='l'?1:-1;c.arm(s,c.root.localToWorld(V3(k*.29,.60,.05)),V3(k,-.3,-.3));c.hand(s,V3(k*.05,-1,.05),V3(-k,0,.2));c.curl(s,.22)}c.root.updateMatrixWorld(true)}
window.make=async(kind,W,H,N)=>{
  await document.fonts.load('100px LG');
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const rn=new THREE.WebGLRenderer({canvas:cv,antialias:false,preserveDrawingBuffer:true});rn.setSize(W,H,false);rn.shadowMap.enabled=true;rn.shadowMap.type=THREE.PCFSoftShadowMap;rn.toneMapping=THREE.NoToneMapping;
  const S=new THREE.Scene();S.background=new THREE.Color(0x000000);const cam=new THREE.PerspectiveCamera(30,W/H,.05,60);
  const wall=cloth(0x3d4a46,{rough:.85,fold:.45,glsl:'float st=smoothstep(.45,.75,fbm(p*vec3(3.,1.2,3.)));diffuseColor.rgb*=1.-.55*st;diffuseColor.rgb*=mix(.35,1.,smoothstep(-1.4,-.7,p.y));'});
  const wood=cloth(0x33241b,{rough:.55,fold:.25}),dark=cloth(0x241914,{rough:.55,fold:.3}),flo=cloth(0x2b211c,{rough:.62,fold:.3,glsl:'float b=abs(fract(p.x*5.5)-.5);diffuseColor.rgb*=mix(1.,.25,smoothstep(.46,.49,b));'});
  const red=new THREE.SpotLight(0xff2418,kind=='pb'?70:85,16,1.2,.7,1.6);red.castShadow=true;red.shadow.mapSize.set(2048,2048);red.shadow.bias=-.0006;red.shadow.normalBias=.02;red.shadow.camera.near=.2;S.add(red,red.target);
  const c=await fig();S.add(c.root);let lp;const L=[];
  const fill=new THREE.PointLight(0x7fb0c8,0,9,1.6);S.add(fill);S.add(new THREE.HemisphereLight(0x3a5058,0x120808,kind=='pb'?.35:.6));
  if(kind=='pb'){ // corridor, figure in the lit doorway
    const w=2.0,h=2.75,l=9;const A=(x)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.1,h,l),wall);m.position.set(x,h/2,l/2);m.receiveShadow=m.castShadow=true;S.add(m)};A(-w/2-.05);A(w/2+.05);
    box(S,w,.1,l,flo,0,-.05,l/2);box(S,w,.1,l,wall,0,h+.05,l/2);
    box(S,(w-1.0)/2,h,.12,wall,-(w+1.0)/4,h/2,0);box(S,(w-1.0)/2,h,.12,wall,(w+1.0)/4,h/2,0);box(S,1.1,h-2.12,.12,wall,0,(h+2.12)/2,0);frame(S,dark,0,.02);
    for(const s of[-1,1])for(const z of[1.7,3.6]){const g=new THREE.Group();g.rotation.y=s*-Math.PI/2;g.position.set(s*(w/2-.01),0,z);S.add(g);frame(g,dark,0,0);const d=door(wood);d.position.set(-.48,0,-.01);g.add(d)}
    const bk=new THREE.Mesh(new THREE.PlaneGeometry(6,5),new THREE.ShaderMaterial({vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){vec2 d=(u-vec2(.5,.62))*vec2(7.,4.5);float a=exp(-dot(d,d));gl_FragColor=vec4(vec3(.95,.045,.022)*(.10+.75*a),1.);}'}));bk.position.set(0,1.5,-2.6);S.add(bk);
    pose(c,0,.35,0,1.06,.24);lp=V3(0,1.75,-2.2);red.target.position.set(0,.7,3);
    cam.fov=14.2;cam.position.set(0,1.5,5.3);cam.lookAt(0,1.57,0);c.glint.forEach(g=>g.scale.setScalar(1.25));fill.position.set(0,2.4,4.6);fill.intensity=1.6;
  }else{ // wall of doors, one is open
    const P=1.62,ox=1.64;const xs=[];for(let i=-6;i<=4;i++)xs.push(ox+i*P);
    for(let i=0;i<=xs.length;i++){const a=i?xs[i-1]+.48:xs[0]-2,b=i<xs.length?xs[i]-.48:xs[i-1]+2;box(S,b-a,3.6,.12,wall,(a+b)/2,1.8,0)}
    xs.forEach((x,i)=>{box(S,.96,1.52,.12,wall,x,2.08+.76,0);frame(S,dark,x,.0);const d=door(wood);d.position.set(x-.48,0,-.01);S.add(d);
      if(x===ox){d.rotation.y=1.95;d.position.z=-.04}else{const n=box(S,.12,.09,.012,std(0x7a6236,.4,{metalness:.7}),x,1.62,.055);n.castShadow=false;
        if([1,3,7,9].includes(i)){const e=new THREE.Mesh(new THREE.PlaneGeometry(.94,.012),new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,.10,.05)}));e.position.set(x,.008,.055);S.add(e);const q=new THREE.PointLight(0xff2a18,.25,1.3,1.8);q.position.set(x,.05,.16);S.add(q)}}});
    box(S,24,.1,5,flo,0,-.05,2.4);box(S,24,.16,.03,dark,0,2.62,.07);
    const bk=new THREE.Mesh(new THREE.PlaneGeometry(9,6),new THREE.ShaderMaterial({vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){vec2 d=(u-vec2(.5,.55))*vec2(9.,4.);float a=exp(-dot(d,d));gl_FragColor=vec4(vec3(.95,.045,.022)*(.10+.75*a),1.);}'}));bk.position.set(ox,1.6,-3);S.add(bk);
    for(const s of[-1,1])box(S,.1,3.6,.6,dark,ox+s*3,1.8,-1.5);
    pose(c,ox+.02,.28,-.18,1.0,.26);lp=V3(ox,1.8,-2.3);red.target.position.set(ox-.25,.4,2);
    cam.fov=24;const D=9.9;cam.position.set(0,1.5,D);cam.lookAt(0,1.5,0);fill.position.set(-2.2,3.4,3.2);fill.intensity=16;fill.distance=14;
  }
  const rt=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,samples:4}),ac=new THREE.WebGLRenderTarget(W,H,{type:THREE.FloatType});rn.setRenderTarget(ac);rn.setClearColor(0,1);rn.clear();
  for(let i=0;i<N;i++){red.position.copy(lp).add(V3((R()-.5)*.5,(R()-.5)*.5,(R()-.5)*.2));cam.setViewOffset(W,H,R()-.5,R()-.5,W,H);rn.setRenderTarget(rt);rn.render(S,cam);pass(rn,`uniform sampler2D t;void main(){gl_FragColor=vec4(texture2D(t,u).rgb/${N}.,1.);}`,{t:{value:rt.texture}},ac,true)}
  // glow
  const mk=()=>new THREE.WebGLRenderTarget(W/4|0,H/4|0,{type:THREE.HalfFloatType});let a=mk(),b=mk();pass(rn,'uniform sampler2D t;void main(){vec3 c=texture2D(t,u).rgb;gl_FragColor=vec4(max(c-.2,0.),1.);}',{t:{value:ac.texture}},a);
  for(let i=0;i<5;i++)for(const d of[[1,0],[0,1]]){const s=1.2+i*2.2;pass(rn,`uniform sampler2D t;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-8;i<=8;i++){float g=exp(-float(i*i)/26.);c+=g*texture2D(t,u+float(i)*vec2(${(d[0]*s/(W/4)).toFixed(6)},${(d[1]*s/(H/4)).toFixed(6)})).rgb;w+=g;}gl_FragColor=vec4(c/w,1.);}`,{t:{value:a.texture}},b);[a,b]=[b,a]}
  pass(rn,`uniform sampler2D t,g;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
   void main(){vec3 c=texture2D(t,u).rgb+texture2D(g,u).rgb*${kind=='pb'?'.2':'.28'};c*=${kind=='pb'?'1.25':'1.35'};c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(h(gl_FragCoord.xy)-.5)*.035;gl_FragColor=vec4(c,1.);}`,{t:{value:ac.texture},g:{value:a.texture}},null);
  const o=document.createElement('canvas');o.width=W;o.height=H;const x=o.getContext('2d');x.drawImage(cv,0,0);return deco(kind,x,W,H).toDataURL('image/png')};
function deco(kind,x,W,H){
  if(kind=='pb'){const r=W/2;let g=x.createRadialGradient(r,r,r*.62,r,r,r);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.7,'rgba(0,0,0,.35)');g.addColorStop(1,'rgba(0,0,0,.96)');x.fillStyle=g;x.fillRect(0,0,W,H)}
  else{let g=x.createLinearGradient(0,0,W,0);g.addColorStop(0,'rgba(0,0,0,.75)');g.addColorStop(.2,'rgba(0,0,0,.3)');g.addColorStop(.55,'rgba(0,0,0,.3)');g.addColorStop(.66,'rgba(0,0,0,0)');g.addColorStop(.82,'rgba(0,0,0,.1)');g.addColorStop(1,'rgba(0,0,0,.75)');x.fillStyle=g;x.fillRect(0,0,W,H);
    const X=560,Y=H/2+38;x.font='188px LG';x.textBaseline='alphabetic';x.shadowColor='rgba(0,0,0,.85)';x.shadowBlur=36;x.fillStyle='#f1ece4';x.fillText('HORRORSTORYS',X,Y);const w=x.measureText('HORRORSTORYS').width;x.fillStyle='#ff3426';x.fillText('.POV',X+w,Y);window.tw=[X,X+w+x.measureText('.POV').width];
    x.font='70px LG';x.letterSpacing='5px';x.fillStyle='#d8d0c6';x.fillText('DU BIST MITTENDRIN.',X+4,Y+100)}
  return x.canvas}
