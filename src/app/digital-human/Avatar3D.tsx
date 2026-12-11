"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

type Props={ speaking:boolean; listening:boolean; mouthCue:number };
/** Original procedural 3D character. Mouth movement is approximate, not phoneme lip sync. */
export default function Avatar3D({speaking,listening,mouthCue}:Props){
 const root=useRef<HTMLDivElement>(null); const talking=useRef(speaking); const hearing=useRef(listening); const cue=useRef(mouthCue); const [failed,setFailed]=useState(false);
 useEffect(()=>{talking.current=speaking},[speaking]); useEffect(()=>{hearing.current=listening},[listening]); useEffect(()=>{cue.current=mouthCue},[mouthCue]);
 useEffect(()=>{
  const el=root.current;if(!el)return; let renderer:THREE.WebGLRenderer;
  try {renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:"low-power"});} catch {setFailed(true);return;}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)); renderer.outputColorSpace=THREE.SRGBColorSpace; el.appendChild(renderer.domElement);
  const scene=new THREE.Scene(); const camera=new THREE.PerspectiveCamera(33,1,.1,100);camera.position.set(0,1.08,5.5);camera.lookAt(0,.95,0);
  scene.add(new THREE.AmbientLight(0xc5ded4,1.5)); const key=new THREE.DirectionalLight(0xffe7cd,2.5);key.position.set(-3,5,6);scene.add(key);const rim=new THREE.DirectionalLight(0x8cc6c4,1.7);rim.position.set(4,1,-3);scene.add(rim);
  const skin=new THREE.MeshStandardMaterial({color:0x794c36,roughness:.72}); const skinLight=new THREE.MeshStandardMaterial({color:0x9b654b,roughness:.75}); const hair=new THREE.MeshStandardMaterial({color:0x171d1c,roughness:.95});const jacket=new THREE.MeshStandardMaterial({color:0x263e38,roughness:.9});const shirt=new THREE.MeshStandardMaterial({color:0xeee9d7,roughness:.9});const whites=new THREE.MeshStandardMaterial({color:0xf1e7dc,roughness:.42});const pupil=new THREE.MeshStandardMaterial({color:0x261a14,roughness:.3}); const dark=new THREE.MeshStandardMaterial({color:0x46251f,roughness:.65});
  const person=new THREE.Group();scene.add(person);
  function ball(mat:THREE.Material,x:number,y:number,z:number,sx:number,sy:number,sz:number,parent:THREE.Object3D=person){const mesh=new THREE.Mesh(new THREE.SphereGeometry(1,32,24),mat);mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);parent.add(mesh);return mesh;}
  // Bust, neck and head are separate geometry to give the character gentle motion.
  ball(jacket,0,-1.04,0,1.28,1.08,.48);ball(shirt,0,-.60,.36,.38,.50,.15);ball(skin,0,.02,0,.23,.48,.22);
  const head=new THREE.Group();head.position.y=.66;person.add(head);
  ball(hair,0,.19,-.09,.68,.90,.52,head);ball(skin,0,.05,.03,.54,.72,.44,head);
  ball(skin,-.54,.02,.02,.11,.19,.09,head);ball(skin,.54,.02,.02,.11,.19,.09,head);
  // Hair cap and curls, deliberately stylised rather than claiming photorealism.
  ball(hair,0,.59,-.01,.56,.30,.43,head);
  for(let i=0;i<13;i++){const a=Math.PI*(.08+.84*i/12);ball(hair,Math.cos(a)*.48,.52+Math.sin(a)*.24,.15,.12,.12,.12,head)}
  const eyeGroups:THREE.Group[]=[];
  for(const x of [-.215,.215]){const eye=new THREE.Group();eye.position.set(x,.13,.412);head.add(eye);ball(whites,0,0,0,.125,.058,.035,eye);ball(pupil,0,0,.032,.045,.047,.022,eye);ball(whites,-.012,.015,.052,.012,.012,.008,eye);eyeGroups.push(eye);const brow=ball(hair,x,.245,.38,.13,.025,.025,head);brow.rotation.z=x<0?-.08:.08;}
  ball(skinLight,0,-.065,.455,.07,.13,.09,head);
  const mouth=ball(dark,0,-.27,.41,.13,.027,.025,head);const lower=ball(skinLight,0,-.305,.40,.12,.025,.025,head);
  ball(skinLight,-.32,-.12,.35,.11,.055,.025,head);ball(skinLight,.32,-.12,.35,.11,.055,.025,head);
  const resize=()=>{const w=el.clientWidth||400,h=el.clientHeight||360;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)}; const obs=new ResizeObserver(resize);obs.observe(el);resize();
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches; let frame=0;let start=performance.now();let drag=false;let lastX=0;let rotation=0;
  const down=(e:PointerEvent)=>{drag=true;lastX=e.clientX;renderer.domElement.setPointerCapture(e.pointerId)};const move=(e:PointerEvent)=>{if(drag){rotation=Math.max(-.55,Math.min(.55,rotation+(e.clientX-lastX)*.006));lastX=e.clientX}};const up=()=>{drag=false};renderer.domElement.addEventListener('pointerdown',down);renderer.domElement.addEventListener('pointermove',move);renderer.domElement.addEventListener('pointerup',up);renderer.domElement.addEventListener('pointercancel',up);
  function render(now:number){const t=(now-start)/1000;person.rotation.y=rotation+(reduced?0:Math.sin(t*.6)*.035);head.rotation.z=reduced?0:Math.sin(t*.8)*.018+(hearing.current?.035:0); const blink=reduced?1:(t%4.8<.13?.12:1);eyeGroups.forEach(e=>e.scale.y=blink);const open=talking.current&&!reduced ? (.28+cue.current*.4)*(.45+.55*Math.abs(Math.sin(t*8))) : .15;mouth.scale.y=.027+open*.07;lower.position.y=-.305-open*.035;renderer.render(scene,camera);frame=requestAnimationFrame(render)}frame=requestAnimationFrame(render);
  return()=>{cancelAnimationFrame(frame);obs.disconnect();renderer.domElement.removeEventListener('pointerdown',down);renderer.domElement.removeEventListener('pointermove',move);renderer.domElement.removeEventListener('pointerup',up);renderer.domElement.removeEventListener('pointercancel',up);scene.traverse(o=>{const m=o as THREE.Mesh;if(m.isMesh)m.geometry.dispose()});[skin,skinLight,hair,jacket,shirt,whites,pupil,dark].forEach(m=>m.dispose());renderer.dispose();renderer.domElement.remove()};
 },[]);
 return <div className="dh-avatar3d" ref={root} aria-label="Fictional stylised 3D avatar; drag to rotate" role="img">{failed&&<img src="/digital-human/guide.png" alt="Fictional AI avatar"/>}</div>;
}
