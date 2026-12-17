import * as T from './vendor/three.module.js';
import {parts} from './craft.js?v=27';
export const lockPoint=[.10206,.3213,.608];
const palette={Champagne:[0xeab367,.24,.58],Garnet:[0x956226,.13,.23],Keyway:[0x1e0e0a,.9,0]};
function polish(model){
 const m=model.Champagne.material;
 m.emissive.setHex(0x754318);m.emissiveIntensity=.46;
 model.Garnet.material.emissive.setHex(0x331805);
}
export async function mountLock(leaf){
 const model=await parts('Rosette',palette);
 polish(model);
 const lock=new T.Group();lock.name='Winter rosette';
 lock.add(...Object.values(model));lock.position.set(...lockPoint);lock.scale.setScalar(.0156);leaf.add(lock);
 return lock;
}
export function snowKey(button){
 const scene=new T.Scene(),eye=new T.OrthographicCamera(-3.65,3.65,1.46,-1.46,.1,30);
 eye.position.z=12;
 // Shaft runs along local X. Only its parent tilts during insertion.
 const mount=new T.Group(),key=new T.Group();
 scene.add(mount);mount.add(key);mount.position.x=3.066;
 let depth=0,spin=0,frame=0,closed=false;
 let renderer,turned=false;
 const loading=parts('SnowKey',palette).then(model=>{
  if(closed)return;
  polish(model);
  for(const piece of Object.values(model)){piece.position.x=-5.55;key.add(piece)}
  const ambient=new T.HemisphereLight(0xfff2ce,0xa25c31,1.9);scene.add(ambient);
  for(const [x,y,z,color,power] of [[-3,6,4,0xffedc4,3.6],[5,1,1,0xffbf68,3.1],[-1,-3,2,0xfffbf2,2.5]]){
   const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l)
  }
  renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
  renderer.setSize(550,220,false);renderer.toneMapping=T.ACESFilmicToneMapping;
  button.replaceChildren(renderer.domElement);draw()
 }).catch(e=>console.warn('Key detail not loaded',e));
 function draw(){
  if(closed)return;
  if(!renderer){
   const img=button.querySelector('img');
   if(img){
    img.style.transformOrigin='92% 50%';
    img.style.transform='rotateY('+depth*1.03+'rad) rotateX('+spin+'rad)';
   }
   return
  }
  mount.rotation.y=depth*1.03;
  key.rotation.x=spin-.21*(1-depth);
  // The bit slides past the door plane while the shank stays on the keyway.
  key.position.x=depth*1.16;
  eye.far=depth<.99?30:12.01;eye.updateProjectionMatrix();
  renderer.render(scene,eye)
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw()})}
 return {
  async fallingModel(){
   await loading
   if(!key.children.length)return null
   const copy=key.clone()
   copy.rotation.set(0,0,0);copy.position.set(0,0,0)
   for(const m of copy.children){m.position.x=-2.151;m.material=m.material.clone();m.material.emissiveIntensity=1.35}
   return copy
  },
  fit(){
   turned=true;
   const begin=performance.now();
   function slide(now){
    if(!turned)return;
    const t=Math.min(1,(now-begin)/380);depth=t*t*(3-2*t);schedule();
    if(t<1)requestAnimationFrame(slide)
   }
   requestAnimationFrame(slide)
  },
  spin(radians){spin=radians;schedule()},
  dispose(){closed=true;turned=false;cancelAnimationFrame(frame);renderer?.dispose();renderer?.forceContextLoss()}
 }
}
