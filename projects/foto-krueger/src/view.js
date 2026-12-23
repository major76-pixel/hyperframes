import * as THREE from 'three';import {mila,du,foto} from './cast.js';import {V3} from './char.js';import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
window.go=async()=>{const r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(1500,1000);document.body.append(r.domElement);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.toneMapping=THREE.ACESFilmicToneMapping;
 const s=new THREE.Scene();s.background=new THREE.Color(0x15181a);s.environment=new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment()).texture;s.environmentIntensity=.12;
 const l=new THREE.SpotLight(0xfff0dd,40,0,.6,.5);l.position.set(1.2,2.6,3);l.target.position.set(0,1.2,0);l.castShadow=true;l.shadow.mapSize.set(2048,2048);l.shadow.bias=-.0004;l.shadow.normalBias=.01;s.add(l,l.target);
 const C=await Promise.all([mila(),du(),foto()]);C.forEach((c,i)=>{c.root.position.x=(i-1)*.9;s.add(c.root);c.reset()});
 C[0].setFace({mouthSmile:.5,browInnerUp:.3,jawOpen:.1});C[2].setFace({mouthSmile:1.9,jawOpen:.55,mouthStretch:.9,eyeWide:1,browDown:.6,mouthUpperUp:.7,cheekSquint:.8});
 C[0].root.rotation.y=.0;C[0].arm('r',V3(-1.05,1.25,.35));C[0].hand('r',V3(0,1,0),V3(0,0,1));C[0].curl('r',.3);C[0].arm('l',V3(-.7,1.0,.25));C[0].hand('l',V3(-1,0,0),V3(0,1,0));C[0].curl('l',1);
 const cam=new THREE.PerspectiveCamera(30,1.5,.05,50);
 window.shot=(x,y,z,tx,ty,tz,f)=>{cam.fov=f;cam.position.set(x,y,z);cam.lookAt(tx,ty,tz);cam.updateProjectionMatrix();r.render(s,cam)}}
