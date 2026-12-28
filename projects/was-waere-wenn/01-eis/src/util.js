import * as THREE from 'three'
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
export const lerp=(a,b,k)=>a+(b-a)*k
export const ss=(a,b,x)=>{const k=clamp((x-a)/(b-a));return k*k*(3-2*k)}
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
// smooth 1D noise from fixed sines, deterministic
export const nz=(t,s=0)=>Math.sin(t*1.7+s*3.1)*.5+Math.sin(t*3.9+s*7.7)*.3+Math.sin(t*8.3+s*1.3)*.2
// monotone-ish hermite through keyframes [t,v0,v1,...]
export function track(K,t){
  if(t<=K[0][0])return K[0].slice(1);const n=K.length-1;if(t>=K[n][0])return K[n].slice(1)
  let i=0;while(K[i+1][0]<t)i++
  const a=K[i],b=K[i+1],h=b[0]-a[0],u=(t-a[0])/h,p=K[i-1],q=K[i+2],o=[]
  for(let j=1;j<a.length;j++){
    const d=(b[j]-a[j])/h,d0=p?(a[j]-p[j])/(a[0]-p[0]):0,d1=q?(q[j]-b[j])/(q[0]-b[0]):0
    const lim=m=>d*m<=0?0:Math.sign(d)*Math.min(Math.abs(m),3*Math.abs(d))
    const m0=p?lim((d+d0)/2)*(d*d0>0?1:0):0,m1=q?lim((d+d1)/2)*(d*d1>0?1:0):0
    const u2=u*u,u3=u2*u
    o.push((2*u3-3*u2+1)*a[j]+(u3-2*u2+u)*h*m0+(-2*u3+3*u2)*b[j]+(u3-u2)*h*m1)
  }
  return o
}
export const NOISE=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
float vedge(vec2 p){vec2 n=floor(p),f=fract(p);float a=8.,b=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),q=n+g;vec2 r=g+vec2(h21(q),h21(q+19.7))-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}
`
export const flat=(color,o={})=>new THREE.MeshStandardMaterial({color,flatShading:true,roughness:.85,metalness:0,...o})
