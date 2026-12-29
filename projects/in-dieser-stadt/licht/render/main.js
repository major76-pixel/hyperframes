import {THREE,V,Post,cl,ss,mix,eo,back,sprite,canv,faceTex} from './engine.js';
import {city,klass,kitchen,attic,pscene,photo,yard,forest,fab,bath} from './sets.js';
const PI=Math.PI,W=window.RW||1080,H=W*16/9;const gl=document.createElement('canvas');const post=new Post(W,H,gl);const cam=new THREE.PerspectiveCamera(55,9/16,.1,600);
const out=document.getElementById('c');out.width=1080;out.height=1920;const x2=out.getContext('2d');
let words=window.WORDS;const DUR=68.0;
const talkT=t=>{const w=words.find(w=>t>=w.s&&t<w.e);return w&&Math.sin(t*26)>-.35};
const C=(px,py,pz,tx,ty,tz,fov=55,sh=.04,t=0)=>{cam.position.set(px+Math.sin(t*1.7)*sh,py+Math.sin(t*2.3+1)*sh,pz);cam.fov=fov;cam.up.set(0,1,0);cam.lookAt(tx+Math.sin(t*1.3)*sh*.6,ty+Math.cos(t*1.9)*sh*.6,tz);cam.updateProjectionMatrix()};
const L=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
const cM=(a,b,k,fov,sh,t)=>C(...L(a,b,k),fov,sh,t);
const lie=(t,t0)=>{const d=t-t0;if(d<0)return 0;if(d<.22)return Math.floor(d*28)%2?1:.25;return 1};
const zap=(t,t0)=>t>t0?1+1.6*Math.exp(-(t-t0)*5):1;
let pops=[],fx={};
const pop=(s,t,t0,y=420,col='#ff3b30',sz=150)=>{if(t>=t0)pops.push([s,(t-t0),y,col,sz])};
function crowd(t,skip=0){city.npcs.forEach((c,i)=>{if(i<skip)return;const side=i%2?1:-1,dir=(i%3)?1:-1,lane=[9.2,10.8,3.2][i%3]*side,z0=-6-i*6.2,sp=2.6+(i%4)*.35;c.at(lane,z0+dir*t*sp,dir>0?0:PI,Math.abs(lane)>7?.24:0).walk(t*5.4+i*1.3,.55).blink(t,['smile','ok','happy'][i%3]);})}
const S=[];const shot=(t0,set,f,o={})=>S.push({t0,set,f,...o});
// 1 HOOK
shot(0,city,(t)=>{crowd(t);const n=city.npcs;n[0].at(-1.6,2-t*-1.2,0).walk(t*6).blink(t,'smile');n[1].at(2.6,-3+t*1.6,0).walk(t*6+1).face('happy');n[2].at(-4.2,-9+t*2,0).walk(t*6+2).face('ok');n[3].at(4.4,-14+t*2,0).walk(t*5).face('smile');n[4].at(.4,-20+t*2,0).walk(t*6);n[5].at(-2.6,-28+t*2.4,0).walk(t*6);
  const k=eo(t/2.85);cM([5.5,19,21,-1,4,-26],[1.0,6.2,14.5,-.4,5.4,-14],k,62,.05,t);city.focus=V(0,0,-8);city.hero=[n[0],n[1]]});
// 2 LIAR
shot(2.85,city,(t,p)=>{crowd(t+4,6);const l=city.liar,g=city.gal,r=lie(t,4.2);l.at(1.1,-28,-.35).arms(-.3,.1,-1.5+Math.sin(t*5)*.1,-.75).lamp(r,zap(t,4.2)).face(t<4.2?(talkT(t)?'talk':'smile'):'shock').look(0,Math.sin(t*2)*.1,0);g.at(-2.9,-28.6,PI*.35).arms(-.2,.1,-.2,.1).look(-.1,.15);if(t>4.3){g.arms(-.4,.5,-.4,.5).face('shock');}
  cM([-1.4,5.0,-15.6,.3,4.9,-28],[-.6,5.2,-18.2,.6,4.9,-28],ss(0,1,p)+.12*(t>4.2),50,.05,t);city.focus=V(0,0,-27);city.hero=[l,g];pop('LÜGE!',t,4.25,300)});
// 3 BAKER
const bk=t=>{const b=city.baker,r=lie(t,7.93);b.at(-9.2,-24.3,0,.24).lamp(r,zap(t,7.93));city.focus=V(-9,0,-22);city.hero=[b];city.fl(-8.4,7,-18.5,'#ffc27a',30);crowd(t+9,12);return b};
shot(4.86,city,(t,p)=>{const b=bk(t);b.arms(-1.5,.25,-1.9+Math.sin(t*7)*.12,.3).face(talkT(t)&&t>5.85?'talk':'happy').look(0,Math.sin(t*3)*.12);city.bun.visible=false;cM([-6.6,5.2,-10.6,-9,5.2,-24],[-8.3,5.3,-13.2,-9.2,5.6,-24],ss(0,1,p),50,.05,t)});
shot(6.7,city,(t,p)=>{bk(t).arms(-1.5,.2,-1.5,.2).face('happy');city.bun.rotation.y=t*1.4;city.flies.forEach((f,i)=>f.position.set(Math.sin(t*6+i*2)*1.9,.8+Math.sin(t*8.3+i)*.7,Math.cos(t*5+i*2.6)*1.6));cM([-8.4,4.3,-16.4,-9.2,3.5,-21.6],[-8.8,3.9,-17.9,-9.2,3.4,-21.6],p,42,.03,t)});
shot(7.86,city,(t,p)=>{const b=bk(t);b.arms(-2.7,.35,-2.7,.35).face('shock');b.body.position.x=Math.sin(t*50)*.04*Math.exp(-(t-7.93)*3);city.bun.visible=false;cM([-9.0,5.6,-14.6,-9.2,5.9,-24],[-9.1,5.8,-15.6,-9.2,6.3,-24],p,48,.05,t);pop('LÜGE!',t,7.95,260)});
// 4 CLASS
const kl=(t,raise)=>{const r=lie(t,12.2);klass.teach.at(0,-10.2,0).lamp(r,zap(t,12.2));const P=[[-6,-1],[0,-1],[6,-1],[-6,4],[6,4],[-6,9],[6,9]];klass.kids.forEach((k,i)=>k.at(P[i][0],P[i][1]-.2,PI).sit().arms(-1.1,0,-1.1,0));klass.ben.at(0,3.8,PI).sit().arms(-1,0,-1,0);if(raise)klass.kids[1].arms(-1,0,-3.0+Math.sin(t*9)*.1,0);klass.txt.visible=t<12.14;klass.hero=[klass.teach];klass.focus=V(0,0,-3)};
shot(8.8,klass,(t,p)=>{kl(t,0);klass.teach.arms(-.4,.1,-2.2+Math.sin(t*4)*.1,.7).face(talkT(t)?'talk':'smile');cM([4.2,7.4,12.5,0,4.6,-10],[2.4,6.6,8.5,0,5.0,-10],ss(0,1,p),56,.04,t)});
shot(10.05,klass,(t,p)=>{kl(t,1);klass.teach.arms(-.5,.1,-1.4+Math.sin(t*6)*.25,.5).face(talkT(t)?'talk':'smile').look(0,Math.sin(t*2.5)*.18);cM([-1.6,5,1.4,.1,5.4,-10],[-.7,5.1,.2,0,5.5,-10],p,50,.04,t)});
shot(12.14,klass,(t,p)=>{kl(t,1);const T=klass.teach;T.arms(-2.4,.5,-2.4,.5).face('shock');T.body.position.x=Math.sin(t*50)*.04*Math.exp(-(t-12.2)*3);cM([.5,5.3,-1.2,0,5.0,-10],[.3,5.4,-2.0,0,5.1,-10],p,48,.05,t);pop('LÜGE!',t,12.24,240)});
// 5 MAYOR
const my=t=>{const m=city.mayor;m.at(0,-116.5,0,1.2).lamp(1,1).arms(-2.5+Math.sin(t*3)*.2,.7,-2.5+Math.sin(t*3+1)*.2,.7).face(talkT(t)?'talk':'smile');const q=city.npcs;for(let i=0;i<12;i++)if(i%6!=2&&i%6!=3)q[i].at(-7.5+(i%6)*3,-106+((i/6)|0)*3.4+(i%2)*.7,PI).arms(-.1,.05,(i%4)?-.1:-2.8+Math.sin(t*8+i)*.2,.1);city.focus=V(0,0,-112);city.beam.visible=false};
shot(13.15,city,(t,p)=>{my(t);cM([2.6,5.6,-95,0,5.6,-116],[1.2,6,-100,0,6.3,-116],ss(0,1,p),52,.05,t)});
shot(14.66,city,(t,p)=>{my(t);const k=ss(.1,.95,p);const y=mix(6.3,15.6,k);cM([.7,6.0,-106.5,0,6.0,-116],[1.4,9.5,-104.5,0,14.6,-116],k,50,.05,t);city.beam.visible=true;city.beam.position.set(0,24.2,-116.5);city.beam.material.uniforms.k.value=ss(.45,.9,p)*(1+.15*Math.sin(t*20))});
shot(17.05,city,(t,p)=>{my(t);city.mayor.face('sly').arms(-.2,.1,-.2,.1);city.mayor.look(0,.25*Math.sin(t*4),0);cM([.8,5.4,-92,0,10.2,-116],[.4,5.2,-94,0,10.2,-116],p,56,.05,t);city.beam.visible=true;city.beam.position.set(0,24.2,-116.5);city.beam.material.uniforms.k.value=1.1+.15*Math.sin(t*20);pop('PSSST!',t,17.2,330,'#fff',130)});
// 6 MAMA
shot(17.98,kitchen,(t,p)=>{const {mama:m,ben:b}=kitchen;m.at(-1.2,-2.6,.5).arms(-.35,.05,-1.25+Math.sin(t*3)*.08,-.5).face('happy').look(.12,.25);b.at(1.1,-2.0,-.55).arms(-1.1,-.4,-.3,.1).face('happy').look(-.25,-.3);b.body.rotation.z=Math.sin(t*4)*.02;kitchen.hero=[m,b];cM([3.4,5.6,10.4,-.1,4.5,-2.6],[1.6,5.3,7.8,-.2,4.8,-2.6],ss(0,1,p),52,.04,t)});
shot(20.78,kitchen,(t,p)=>{const {mama:m,ben:b}=kitchen;m.at(0,-3,.12).arms(-.1,.08,-1.9+Math.sin(t*9)*.22,.45).blink(t,'smile').look(0,0,Math.sin(t*2.4)*.07);kitchen.fl(1.5,5.5,2.5,'#ffd9b0',18);kitchen.hero=[m];cM([.9,5.1,6,0,4.6,-3],[.3,5.2,4.7,0,4.7,-3],p,50,.03,t)});
shot(22.42,kitchen,(t,p)=>{const m=kitchen.mama;m.at(0,-3,0).face('ok');m.arms(-.05,.05,-.05,.05);m.lamp(0,Math.sin(t*41)*Math.sin(t*23)>.35?.25:1);kitchen.fl(1.5,5.5,2.5,'#ffd9b0',18);kitchen.hero=[m];cM([0,5.2,4.4,0,5.0,-3],[0,5.2,3.2,0,5.05,-3],p,48,.02,t);fx.dark=mix(.75,.35,p);fx.sat=.7});
// 7 ATTIC
const at=t=>{attic.dust.forEach((d,i)=>{const b=d.userData.b;d.position.set(b[0]+Math.sin(t*.5+b[3])*.6,b[1]+Math.sin(t*.4+b[3]*2)*.5,b[2])});attic.hero=[attic.ben];attic.fl(2.2,4.6,3.2,'#ffcf9a',16);attic.focus=V(0,0,-3);return attic.ben};
shot(23.72,attic,(t,p)=>{const b=at(t);b.at(0,-1.4+Math.min(0,-(t-23.7)*.0),PI).arms(-1.2+Math.sin(t*9)*.25,-.1,-1.2+Math.sin(t*9+2)*.25,-.1).look(.3);cM([-3.4,7.8,11,0,3.8,-4],[-2.2,6.2,7.4,0,3.9,-4],ss(0,1,p),56,.04,t)});
shot(25.1,attic,(t,p)=>{const b=at(t);b.at(0,-2.6,PI*.0+.25).blink(t,t>25.7?'worry':'ok').look(.32,-.1);b.arms(-1.35,-.35,-1.35,-.35);ph.visible=true;ph.position.set(.65,3.25,-1.1);ph.rotation.set(-.5,PI+.2,0);cM([2.6,4.8,6.2,.1,4.5,-2.6],[1.8,5.0,4.8,.1,4.6,-2.6],p,50,.03,t)});
shot(26.62,photo,(t,p)=>{photo.card.rotation.set(-.05,.12*Math.sin(t),.02);const P=[[-1.0,.7],[1.25,.9],[0,-.2]];const q=t<27.15?0:t<27.95?1:2;const a=P[Math.max(q-1,0)],b=P[q],s=[26.62,27.15,27.95][q],k=eo((t-s)/.35);const px=mix(a[0],b[0],k),py=mix(a[1],b[1],k);C(px*.9,py,4.6-.5*p,px,py,0,48,.02,t)});
shot(28.72,attic,(t,p)=>{const b=at(t);b.at(0,-2.6,.05).face('shock').look(.05,0,0);b.arms(-1.6,-.5,-1.6,-.5);b.lamp(0,1);ph.visible=true;ph.position.set(1.15,4.7,-1.35);ph.rotation.set(0,-.1,.06);cM([.35,5.0,4.4,.35,5.0,-2.6],[.3,5.0,3.1,.3,5.0,-2.6],eo(p),50,.03,t)});
shot(30.45,photo,(t,p)=>{const k=ss(30.7,31.5,t);photo.card.rotation.set(-.04,PI*k+.05*Math.sin(t),.02);photo.card.position.z=Math.sin(k*PI)*1.4;const r=eo((t-32.35)/.3);photo.year.visible=t>32.3;photo.year.scale.setScalar(mix(1.6,1,r));C(0,mix(.2,.75,r),mix(9.6,6.2,Math.max(ss(31.3,34.3,t)*.6,r*.75)),0,mix(-.1,.75,r),0,50,.03+(t>32.35?.09*Math.exp(-(t-32.35)*6):0),t*(t>32.35&&t<32.8?9:1))});
// 8 FRAGE
shot(34.28,kitchen,(t,p)=>{const {mama:m,ben:b}=kitchen;m.at(-1.7,-2.7,.75).arms(-.1,.05,-.1,.05).blink(t,'ok').look(.15,.35);b.at(1.9,-1.5,-1.15).arms(-1.9,-.2,-.2,.05).face(talkT(t)&&t>35.2?'shocktalk':'worry').look(-.3,-.1);ph.visible=true;ph.position.set(.75,4.0,-1.9);ph.rotation.set(0,-1.15,0);kitchen.hero=[m,b];cM([2.8,5.2,9.6,0,4.7,-2.4],[1.4,5.0,7.0,0,4.8,-2.4],ss(0,1,p),50,.04,t);fx.dark=.8});
shot(36.75,kitchen,(t,p)=>{const m=kitchen.mama,r=lie(t,38.58);m.at(0,-3,0).face(t<37.6?'cold':t<38.4&&talkT(t)?'coldtalk':t<38.58?'cold':'shock').lamp(r,zap(t,38.58));m.look(.02,0,0);m.arms(-.03,.03,-.03,.03);kitchen.fl(1.5,5.5,2.5,'#ffd9b0',18);kitchen.hero=[m];const j=t>38.58?.35:0;cM([0,5.0,4.6,0,5.0,-3],[0,5.05,3.1,0,5.02,-3],p,48,t>38.58?.07:.015,t*(t>38.58?6:1));fx.dark=mix(.8,.62,p);pop('LÜGE!',t,38.62,230)});
// 9 FOLGEN
shot(39.35,yard,(t,p)=>{const d=t-39.35;yard.fl(3,6,6,'#ffd0a0',30);yard.mama.at(.2+d*1.0,-5.6+d*3.0,.32).walk(t*6,.5).face(Math.sin(t*3)>.0?'cold':'worry').look(0,Math.sin(t*3)*.5);yard.hero=[yard.mama];yard.focus=V(0,0,-2);cM([-5.6,3.4,15,0,5,-6],[-4.4,3.0,13,1.2,4.8,-4],p,56,.04,t)});
shot(41.62,city,(t,p)=>{const d=t-41.62;city.mama.at(2.0,-40-d*4.6,PI).walk(t*7,.6);city.ben.at(-3.0,-19.5-d*.8,PI-.25).walk(t*5,.18).look(0,-.15);city.hero=[city.ben,city.mama];city.focus=V(0,0,-26);cM([-4.9,5.6,-9.6,1,4.6,-40],[-4.5,5.2,-11.6,1,4.6,-44],p,52,.05,t);fx.dark=.62},{});
shot(43.24,city,(t,p)=>{const d=t-43.24;city.mama.at(.6,-62-d*6,PI).walk(t*8,.7);city.ben.at(-.8,-44-d*6,PI).walk(t*8+1,.7);city.hero=[city.ben,city.mama];city.focus=V(0,0,-52);cM([3,25,-31,0,0,-56],[-2,21,-37,0,1,-62],p,54,.04,t);fx.dark=.62});
shot(44.68,forest,(t,p)=>{const d=t-44.68;forest.mama.at(.8,-22-d*5,PI).walk(t*8,.7);forest.ben.at(-1.3,2-d*5.6,PI).walk(t*8+1,.7);forest.hero=[forest.ben,forest.mama];forest.focus=V(0,0,-8);sm(t);cM([1.8,3.0,12,0,5.2,-20],[.8,3.4,8.2,0,6,-24],p,58,.09,t*3)});
shot(45.58,forest,(t,p)=>{const d=t-45.58;forest.mama.at(.2,-66-d*4.4,PI).walk(t*7,.6);forest.ben.at(-3.2,-44.5,PI-.15).arms(-.1,.05,-2.0,-.3).look(-.15);forest.hero=[forest.ben,forest.mama];forest.focus=V(0,0,-55);sm(t);cM([-.6,2.0,-34.5,.6,11.5,-78],[-1.0,2.2,-36.5,.6,12,-78],p,62,.04,t)});
const sm=t=>forest.smoke.forEach(q=>{const b=q.userData.b,k=((t*.22+b[3]/7)%1);q.position.set(b[0]+k*9,b[1]+k*20,b[2]);q.scale.setScalar(5+k*14);q.material.opacity=.28*Math.sin(k*PI)});
// 10 FABRIK
const fb=t=>{fab.faces.visible=true;fab.facesOpen.visible=false;fab.bub.forEach((b,i)=>{const q=b.userData.b;b.position.set((i%2?1:-1)*(5+(q[0]-.5)*2.4),1.2+((q[1]+t*.16*(1+q[2]))%1)*6.8,14-Math.floor(q[3]*9)*5.2+(q[2]-.5)*1.6)});fab.hero=[fab.ben];return fab.ben};
shot(47.0,fab,(t,p)=>{const b=fb(t);const z=7-(t-47)*2.0;b.at(0,z,PI).walk(t*5,.3).look(-.05,Math.sin(t*2.2)*.35);fab.focus=V(0,0,z-6);cM([0,2.6,z+4.6,0,5.0,-20],[0,8.6,z+10.5,0,5.4,-24],ss(0,1,p),62,.04,t)});
shot(49.48,fab,(t,p)=>{const b=fb(t);const z=-6-(t-49.48)*4.4;b.at(-1.0,z,PI).walk(t*7,.35).look(0,-1.0);b.o.x=0;fab.focus=V(2,0,z);cM([-3.2,4.6,z+3.4,5,5.4,z-2.4],[-3.0,4.9,z+2.4,5,5.6,z-2.2],p,60,.03,t)});
shot(51.5,fab,(t,p)=>{fb(t);const z=14-5.2*5;fab.fl(1.5,6.5,z+1.5,'#e8fff4',26);fab.focus=V(3,0,z);cM([-.9,5.6,z,5,5.35,z],[-.1,5.6,z,5,5.35,z],p,46,.02,t)});
shot(52.3,fab,(t,p)=>{const b=fb(t);const z=14-5.2*5;b.at(-1.6,z,PI/2,1).face('shock').arms(-.1,.03,-.1,.03);fab.fl(2.2,6.5,z+1.5,'#fff0e0',22);fab.focus=V(0,0,z);cM([4.3,5.6,z,-1.6,5.5,z],[3.6,5.6,z,-1.6,5.5,z],p,46,.03,t)});
shot(53.15,fab,(t,p)=>{const b=fb(t);b.at(0,-16,PI).look(-.2,Math.sin(t)*.5);fab.focus=V(0,0,-20);cM([0,8.5,-7,0,5,-30],[0,21.5,9,0,3,-34],ss(0,1,p),64,.03,t)});
shot(55.0,fab,(t,p)=>{fb(t);const z=14-5.2*5;fab.fl(1.6,6.2,z+1.2,'#c8fff0',20);const o=t>55.45;fab.faces.visible=!o;fab.facesOpen.visible=o;fab.focus=V(5,0,z);cM([-.3,5.7,z,5,5.25,z],[.6,5.7,z,5,5.3,z],p,46,o?.06:.01,o?t*7:t)});
// 11 RENNEN
shot(55.93,city,(t,p)=>{const d=t-55.93;const z=-60+d*9;city.ben.at(Math.sin(d*3)*.4,z,0).walk(t*13,1.05).face('shock').look(0,Math.sin(t*5)*.2);city.ben.body.rotation.x=.16;city.hero=[city.ben];city.focus=V(0,0,z);C(.6,3.6,z+8.4-p*1.4,0,4.6,z,56,.12,t*5);fx.dark=.62});
// 12 SPIEGEL
const bt=(t,mk)=>{const {ben:b,back:k}=bath;const r=t>63.58&&t<64.15?lie(t,63.58):t>=64.15&&t<66.2?0:lie(t,66.2);let i=zap(t,t>66?66.2:t>63.58&&t<64.15?63.58:1e9);if(t>65.45&&t<66.2)i=Math.sin(t*47)*Math.sin(t*31)>.1?.12:1;b.at(0,-3.6,0);k.at(0,3.6,PI);for(const c of[b,k]){c.lamp(r,i);c.arms(-.35,.02,-.35,.02)}bath.hero=[b,k];bath.fl(1.5,6,1.5,'#ffe0c0',14);const tk=talkT(t)&&((t>60.2&&t<61.3)||(t>61.95&&t<63.4)||(t>64.2&&t<65.4));b.face(r>.5?'shock':tk?'talk':'worry');return[b,k,r]};
shot(57.22,bath,(t,p)=>{const[b,k]=bt(t);const j=eo((t-57.2)/.7);k.at(0,mix(6.5,3.6,j),PI).walk(j<1?t*10:0,.4*(1-j));b.at(0,-mix(6.5,3.6,j),0).walk(j<1?t*10:0,.4*(1-j));cM([2.9,6.3,13.2,0,5.4,0],[2.1,6.0,10.4,0,5.5,0],ss(0,1,p),52,.04,t)});
shot(59.24,bath,(t,p)=>{const[b,k]=bt(t);k.root.visible=false;cM([0,5.3,5.4,0,4.95,-3.6],[0,5.3,4.2,0,5.0,-3.6],ss(0,1,p),50,.02,t);if(t>61.45)fx.ok=1;pop('✔',t,61.5,300,'#39c6ff',190)});
shot(61.94,bath,(t,p)=>{const[b,k]=bt(t);k.root.visible=false;b.look(0,Math.sin(t*2)*.05);cM([-.9,5.2,3.9,0,5.05,-3.6],[-.4,5.2,2.9,0,5.05,-3.6],p,50,t>63.58?.07:.02,t*(t>63.58?6:1));pop('LÜGE!',t,63.62,230)});
shot(64.17,bath,(t,p)=>{const[b,k,r]=bt(t);k.root.visible=false;cM([0,5.15,3.4,0,5.05,-3.6],[0,5.1,2.2,0,5.0,-3.6],ss(0,.9,p),48,.012,t);fx.dark=mix(1,.6,p)});
shot(66.2,bath,(t,p)=>{const[b,k]=bt(t);const m=bath.mama;m.at(-2.25,-12.4,.05).lamp(0,1).face('cold');cM([-3.0,6.1,11.2,-.7,5.2,-3],[-2.8,6.0,9.6,-.9,5.2,-3],eo(p),50,t<66.7?.09:.02,t*(t<66.7?6:1));bath.hero=[b,k];fx.dark=.85});
S.sort((a,b)=>a.t0-b.t0);window.CUTS=S.map(s=>s.t0);
// photo prop
let ph=new THREE.Group();
function prep(){[pscene].forEach(s=>s.begin(0));const {mama:m,papa:q,ben:b}=pscene;m.at(-1.75,-.4,.12).arms(-.1,.05,-.2,.2).face('happy');q.at(1.85,-.5,-.12).arms(-.2,.2,-.1,.05).face('smile');b.at(0,1.4,0).arms(-.1,.05,-.1,.05).face('smile');pscene.end(0);
  const c2=new THREE.PerspectiveCamera(40,9/16,.1,300);c2.position.set(0,4.4,17.6);c2.lookAt(0,3.4,0);post.render(pscene,c2,0,{sat:.8});
  const tx=canv(840,980,(x,w,h)=>{x.filter='sepia(.72) contrast(.95) brightness(1.03)';const sw=W,sh=W*h/w;x.drawImage(gl,0,(H-sh)*.55,sw,sh,0,0,w,h)});photo.pm.map=tx;photo.pm.needsUpdate=true;
  const f=new THREE.Mesh(new THREE.PlaneGeometry(1.1,1.3),new THREE.MeshStandardMaterial({map:tx,side:2})),k=new THREE.Mesh(new THREE.PlaneGeometry(1.25,1.55),new THREE.MeshStandardMaterial({color:'#f7ecd2',side:2}));k.position.z=-.02;f.position.y=.05;ph.add(k,f);[attic,kitchen].forEach(s=>{const c=s.scene;c.userData.ph=1})}
function out2(){x2.imageSmoothingQuality='high';x2.drawImage(gl,0,0,1080,1920)}
function label(s,x,y,sz,fill,sc,rot=0){x2.save();x2.translate(x,y);x2.rotate(rot);x2.scale(sc,sc);x2.font=`700 ${sz}px Lexend`;x2.textAlign='center';x2.textBaseline='middle';x2.lineJoin='round';x2.shadowColor='rgba(0,0,0,.55)';x2.shadowBlur=14;x2.shadowOffsetY=6;x2.strokeStyle='#07070c';x2.lineWidth=sz*.2;x2.strokeText(s,0,0);x2.shadowColor='transparent';x2.fillStyle=fill;x2.fillText(s,0,0);x2.restore()}
window.frame=(t,cap=true)=>{let i=S.length-1;while(i>0&&S[i].t0>t+1e-4)i--;const s=S[i],e=(S[i+1]||{t0:DUR}).t0,p=cl((t-s.t0)/(e-s.t0));pops=[];fx={};s.set.begin(t);ph.visible=false;s.set.scene.add(ph);if(s.set===city){city.bun.visible=t>4&&t<9;city.beam.visible=false}s.f(t,p);s.set.end(t);
  post.render(s.set,cam,t,{exp:fx.dark,sat:fx.sat&&1.18*fx.sat});out2();if(!cap)return;
  for(const[a,d,y,c,z]of pops){if(d<1.3)label(a,540,y,z,c,back(d/.22),-.05)}
  const k=words.findIndex((w,j)=>t>=w.s-.03&&t<(words[j+1]?Math.min(words[j+1].s-.03,w.e+.25):w.e+.3));if(k>=0){const w=words[k];let q=w.w.replace(/[„",.:?“”]/g,'').toLowerCase();if(q.startsWith('neunzehnh'))q='1987';const col=q=='rot'?'#ff3b30':q=='blau'?'#39c6ff':'#ddff1f';const n=q.length>11?86:100;label(q,540,1365,n,col,mix(.45,1,back((t-w.s+.03)/.13)))}
};
window.grab=(t,q=.93)=>{window.frame(t);return out.toDataURL('image/jpeg',q).split(',')[1]};
window.DUR=DUR;
document.fonts.load('700 40px Lexend').then(()=>document.fonts.load('600 40px Fredoka')).then(()=>{prep();window.READY=1});
