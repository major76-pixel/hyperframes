// shared look: renderer, bloom, motion blur, grade, text
import * as THREE from 'three'
import {NOISE} from './util.js'
const Q=new URLSearchParams(location.search)
export const SC=+(Q.get('s')||1),VW=1080*SC,VH=1920*SC
export const cv=document.createElement('canvas'),R=new THREE.WebGLRenderer({canvas:cv,antialias:false,preserveDrawingBuffer:true})
R.setSize(VW,VH,false);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap
const FAR=4000,NEAR=.06
// ---- post
const RT=(w,h,o={})=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,...o}),main=RT(VW,VH,{samples:4,depthTexture:new THREE.DepthTexture(VW,VH,THREE.UnsignedIntType)})
const LV=[4,8,16,32].map(k=>[RT(VW/k|0,VH/k|0),RT(VW/k|0,VH/k|0)])
const fq=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),fc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);fq.frustumCulled=false
const FS=(f,u)=>new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`varying vec2 u;${f}`})
const mD=FS(`uniform sampler2D s;uniform vec2 p;uniform float th;void main(){vec3 c=vec3(0);for(int i=0;i<4;i++){vec2 o=vec2(i%2,i/2)*2.-1.;vec3 q=texture2D(s,u+o*p).rgb;c+=min(q,vec3(6.));}c*=.25;if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th,th*2.2,l);}gl_FragColor=vec4(c,1.);}`,{s:{value:null},p:{value:new THREE.Vector2()},th:{value:0}})
const mB=FS(`uniform sampler2D s;uniform vec2 d;void main(){vec3 c=texture2D(s,u).rgb*.227;c+=(texture2D(s,u+d*1.385).rgb+texture2D(s,u-d*1.385).rgb)*.316;c+=(texture2D(s,u+d*3.23).rgb+texture2D(s,u-d*3.23).rgb)*.0703;gl_FragColor=vec4(c,1.);}`,{s:{value:null},d:{value:new THREE.Vector2()}})
const mF=FS(`uniform sampler2D s,dp,b0,b1,b2,b3;uniform mat4 iv,pv;uniform float t,un,wet,flash,black,blurk,dangr,expo,asp,bn;${NOISE}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 q=u;
 if(un>0.)q+=un*.0035*vec2(sin(q.y*17.+t*2.3)+.5*sin(q.y*41.-t*3.),cos(q.x*13.+t*1.9));
 if(wet>0.)for(int i=0;i<16;i++){float f=float(i);vec2 c=vec2(h21(vec2(f,1.7)),h21(vec2(f,8.3)));float r=.018+.05*h21(vec2(f,4.1));c.y-=(1.-wet)*.25*h21(vec2(f,6.6));vec2 d=(u-c)*vec2(1.,asp);d.y*=.75;float l=length(d);if(l<r){float k=l/r;q=u-d*vec2(1.,1./asp)*(1.-k*k)*1.7*smoothstep(0.,.25,wet);}}
 q=clamp(q,.001,.999);
 float z=texture2D(dp,q).r;vec4 h=iv*vec4(vec3(q,z)*2.-1.,1.);h/=h.w;vec4 pr=pv*vec4(h.xyz,1.);vec2 v=(q-(pr.xy/pr.w*.5+.5))*blurk;float zl=.06*4000./(4000.-z*(4000.-.06));v*=smoothstep(bn*.6,bn,zl);float ml=length(v);if(ml>.07)v*=.07/ml;
 float j=h21(u*913.+t)-.5;vec3 c=vec3(0);for(int i=0;i<9;i++)c+=min(texture2D(s,clamp(q+v*((float(i)+j)/9.-.5),.001,.999)).rgb,vec3(8.));c/=9.;
 vec3 b=texture2D(b0,q).rgb*.35+texture2D(b1,q).rgb*.4+texture2D(b2,q).rgb*.5+texture2D(b3,q).rgb*.5;c+=b*mix(.55,.8,un);
 vec2 e=(u-.5)*vec2(.95,1.05);float vg=1.-smoothstep(.28,.80,length(e))*.72;c*=vg*expo;c+=dangr*vec3(.35,.0,.01)*smoothstep(.36,.75,length(e));
 c=aces(c*1.12);c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.12);c=mix(c,vec3(.93,.98,1.),flash);c+=(h21(u*vec2(811.,1433.)+fract(t*7.13))-.5)*.022;gl_FragColor=vec4(c*(1.-black),1.);}`,
 Object.fromEntries(['s','dp','b0','b1','b2','b3','iv','pv','t','un','wet','flash','black','blurk','dangr','expo','asp','bn'].map(k=>[k,{value:0}])))
const pass=(m,rt)=>{fq.material=m;R.setRenderTarget(rt);R.render(fq,fc)}

export function post(U0){let src=main.texture,sw=VW,sh=VH;LV.forEach(([a,b],i)=>{mD.uniforms.s.value=src;mD.uniforms.p.value.set(1/sw,1/sh);mD.uniforms.th.value=i?0:.85;pass(mD,a);sw=a.width;sh=a.height;mB.uniforms.s.value=a.texture;mB.uniforms.d.value.set(1/sw,0);pass(mB,b);mB.uniforms.s.value=b.texture;mB.uniforms.d.value.set(0,1/sh);pass(mB,a);src=a.texture})
  Object.entries({s:main.texture,dp:main.depthTexture,b0:LV[0][0].texture,b1:LV[1][0].texture,b2:LV[2][0].texture,b3:LV[3][0].texture,un:0,wet:0,bn:1.1,asp:VH/VW,...U0}).forEach(([k,v])=>mF.uniforms[k].value=v);pass(mF,null)}
export {main}
export const oc=document.createElement('canvas');oc.width=VW;oc.height=VH;export const X=oc.getContext('2d');document.body.append(oc);oc.style.height='100vh'
export const RED='#ff4148'
export function rich(parts,size,x,y,{align='center',font='Gelasio',w=600,lh=1.24,max=860,a=1,sh=1}={}){ // parts: text with *key*
  X.font=`${w} ${size}px ${font}`;const words=[];let red=false;parts.split(' ').forEach(o=>{let q=o;if(q.startsWith('*')){red=true;q=q.slice(1)}const end=q.includes('*');q=q.replace('*','');words.push([q,red]);if(end)red=false})
  const sp=X.measureText(' ').width,lines=[[]];let W0=0;words.forEach(o=>{const m=X.measureText(o[0]).width;if(o[0]==='|'){lines.push([]);W0=0;return}if(W0+m>max){lines.push([]);W0=0}lines.at(-1).push([...o,m]);W0+=m+sp})
  lines.forEach((l,i)=>{const tw=l.reduce((s,o)=>s+o[2]+sp,-sp);let cx=align=='center'?x-tw/2:x;l.forEach(([q,r,m])=>{const tail=r?(q.match(/[?!.,]+$/)||[''])[0]:'',body=q.slice(0,q.length-tail.length);X.globalAlpha=a;X.textAlign='left';
    for(let pass=0;pass<3;pass++){X.shadowColor=`rgba(0,8,14,${[.95,.8,0][pass]})`;X.shadowBlur=size*[.5,.16,0][pass]*SC;X.shadowOffsetY=size*.05*SC;X.fillStyle=r?RED:'#fff';X.fillText(body,cx,y+i*size*lh);if(tail){const bw=X.measureText(body).width;X.fillStyle='#fff';X.fillText(tail,cx+bw,y+i*size*lh)}}cx+=m+sp})});X.shadowColor='transparent';X.globalAlpha=1;return lines.length}
export function label(s,x,y,size,ls,a=1,col='#fff',al='left'){X.font=`700 ${size}px Inter`;X.letterSpacing=ls+'px';X.textAlign=al;X.globalAlpha=a;X.shadowColor='rgba(0,8,14,.9)';X.shadowBlur=10*SC;X.fillStyle=col;X.fillText(s,x,y);X.shadowColor='transparent';X.letterSpacing='0px';X.globalAlpha=1}
