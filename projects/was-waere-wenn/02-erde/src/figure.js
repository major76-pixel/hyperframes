import * as THREE from 'three'
import {flat} from './util.js'
const cyl=(a,b,h,m,s=7,sx=1,sz=1)=>{const g=new THREE.CylinderGeometry(a,b,h,s,1);g.translate(0,-h/2,0);g.scale(sx,1,sz);const o=new THREE.Mesh(g,m);o.castShadow=true;return o}
// low-poly person, 1.8 m, facing -Z
export function person({jacket=0xd01f2e,pants=0x27446e,hat=0xf0b429}={}){
  const J=flat(jacket),P=flat(pants),S=flat(0xe0a98a),H=flat(hat),B=flat(0x20150f),G=flat(0x1a2430)
  const root=new THREE.Group(),hips=new THREE.Group();hips.position.y=.94;root.add(hips);const j={root,hips}
  const spine=new THREE.Group();hips.add(spine);j.spine=spine
  const t=cyl(.215,.18,.58,J,8,1,.68);t.position.y=.56;spine.add(t);const hem=cyl(.19,.2,.12,J,8,1,.72);hem.position.y=.03;spine.add(hem);const col=cyl(.09,.12,.1,J,7);col.position.y=.63;spine.add(col)
  const head=new THREE.Group();head.position.y=.64;spine.add(head);j.head=head
  const hd=new THREE.Mesh(new THREE.IcosahedronGeometry(.125,1),S);hd.scale.set(.86,1.12,.95);hd.position.y=.12;hd.castShadow=true;head.add(hd)
  const cap=cyl(.075,.128,.14,H,8);cap.position.y=.29;head.add(cap);const rimm=cyl(.134,.134,.055,H,8);rimm.position.y=.185;head.add(rimm);const pom=new THREE.Mesh(new THREE.IcosahedronGeometry(.045,0),flat(0xffffff));pom.position.y=.31;head.add(pom)
  const limb=(n,x,y,par,l1,l2,r,M,end)=>{const a=new THREE.Group();a.position.set(x,y,0);par.add(a);a.add(cyl(r,r*.8,l1,M));const b=new THREE.Group();b.position.y=-l1;a.add(b);b.add(cyl(r*.82,r*.62,l2,M));end(b,l2);j[n]=a;j[n+'2']=b}
  for(const[s,n]of[[-1,'L'],[1,'R']]){
    limb('arm'+n,s*.225,.53,spine,.3,.27,.068,J,(b,l)=>{const h=new THREE.Mesh(new THREE.IcosahedronGeometry(.052,0),G);h.position.y=-l-.03;b.add(h);if(s>0)j.hand=h})
    limb('leg'+n,s*.1,0,hips,.44,.42,.092,P,(b,l)=>{const f=new THREE.Mesh(new THREE.BoxGeometry(.11,.11,.27),B);f.position.set(0,-l-.02,-.05);f.castShadow=true;b.add(f)})
  }
  return j
}
export function run(j,ph,k=1){const s=Math.sin(ph),c=Math.cos(ph);j.legL.rotation.x=s*.95*k;j.legR.rotation.x=-s*.95*k;j.legL2.rotation.x=-(.25+Math.max(0,c)*1.25)*k;j.legR2.rotation.x=-(.25+Math.max(0,-c)*1.25)*k;j.armL.rotation.x=-s*.9*k;j.armR.rotation.x=s*.55*k+.5;j.armL2.rotation.x=1.3*k;j.armR2.rotation.x=1.0;j.spine.rotation.x=-.2*k;j.hips.position.y=.92+Math.abs(c)*.06*k}
// POV hand: fingers along -Z, palm facing -Y. side: -1 left, 1 right
export function hand(side,skin,sleeve,cuff){
  const g=new THREE.Group(),f=[],bone=(a,b,l,s=6)=>{const q=new THREE.CylinderGeometry(b,a,l,s,1);q.rotateX(-Math.PI/2);q.translate(0,0,-l/2);const m=new THREE.Mesh(q,skin);m.castShadow=true;return m}
  const pg=new THREE.BoxGeometry(.088,.032,.098,2,1,2);const p=pg.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i),k=z>.02?.74:z<-.02?1:1.03;p.setX(i,p.getX(i)*k);if(Math.abs(p.getX(i))>.03)p.setY(i,p.getY(i)*.7);p.setZ(i,z-(z<-.02?.008*(1-Math.abs(p.getX(i))/.044):0))}
  pg.translate(0,0,-.052);pg.computeVertexNormals();const palm=new THREE.Mesh(pg,skin);palm.castShadow=true;g.add(palm)
  const w=bone(.027,.031,.05,8);w.scale.set(1.05,.75,1);w.position.z=.03;g.add(w)
  const L=[[.040,.026,.021],[.045,.029,.022],[.041,.027,.021],[.032,.021,.018]]
  L.forEach((l,i)=>{const a=new THREE.Group();a.position.set(-side*(.0335-.0222*i),.003,-.1+(i==3?.008:i==0?.003:0));a.rotation.y=side*(.09-.06*i);g.add(a);let r=i==3?.0092:.0108,par=a;const js=[a];
    l.forEach((x,k)=>{const b=bone(r,r*.9,x);par.add(b);const kn=new THREE.Mesh(new THREE.IcosahedronGeometry(r*1.02,0),skin);par.add(kn);r*=.9;const n=new THREE.Group();n.position.z=-x;par.add(n);par=n;if(k<2)js.push(n)});f.push(js)})
  const th=new THREE.Group();th.position.set(-side*.036,-.006,-.022);th.rotation.set(-.15,side*.85,0);g.add(th);const t0=bone(.0165,.0135,.044);th.add(t0);const t1=new THREE.Group();t1.position.z=-.044;t1.rotation.y=-side*.35;th.add(t1);t1.add(bone(.0125,.0105,.033));const t2=new THREE.Group();t2.position.z=-.033;t2.rotation.y=-side*.2;t1.add(t2);t2.add(bone(.0105,.0085,.024))
  const arm=new THREE.Group();const cf=new THREE.Mesh(new THREE.CylinderGeometry(.043,.040,.05,9).rotateX(Math.PI/2).translate(0,0,.025),cuff),sl=new THREE.Mesh(new THREE.CylinderGeometry(.075,.047,1,9,4).rotateX(Math.PI/2).translate(0,0,.5),sleeve);cf.castShadow=sl.castShadow=true
  const sp=sl.geometry.attributes.position;for(let i=0;i<sp.count;i++){const z=sp.getZ(i),k=1+.07*Math.sin(z*37+Math.atan2(sp.getY(i),sp.getX(i))*2);sp.setX(i,sp.getX(i)*k);sp.setY(i,sp.getY(i)*k)}
  sl.position.z=.04;arm.add(cf,sl);arm.userData.sl=sl
  return{g,arm,curl(c,spread=0){f.forEach((js,i)=>{js[0].rotation.x=-c*.75;js[1].rotation.x=-c*1.15-.06;js[2].rotation.x=-c*.75-.04;js[0].rotation.y=side*(.09-.06*i)*(1+spread*2.2)});th.rotation.x=-.15-c*.5}}
}
