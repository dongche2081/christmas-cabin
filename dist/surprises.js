import * as T from './vendor/three.module.js';
export function surprises(room,{chime,note,resume}){
 const sphere=new T.SphereGeometry(1,18,12);
 const colors=[0xe74343,0xfbc75e,0x63b9a3,0xffe9cb,0xe99ab1,0x8db9e0];
 const mats=colors.map(color=>new T.MeshStandardMaterial({color,metalness:.35,roughness:.24,emissive:color,emissiveIntensity:.22}));
 const active=new Map(),balls=[],notes=[72,76,79,84,79,76,74,77,81,84,81,77];let cursor=0;
 function launch(box,id){
  if(active.has(box))return
  resume();chime();
  const p=box.children[0],top=box.userData.top;
  const a={t:0,top,base:top.position.clone(),start:box.scale.clone()};
  active.set(box,a);
  const origin=p.localToWorld(new T.Vector3(0,box.userData.height,0));
  for(let i=0;i<19;i++){
   const rad=.048+Math.random()*.049,dir=i*2.4+Math.random()*.35,speed=.55+Math.random()*1.65;
   const ball=new T.Mesh(sphere,mats[(i+id)%mats.length]);room.add(ball);ball.scale.setScalar(rad);
   ball.position.copy(origin);ball.position.y+=.04;ball.position.x+=Math.cos(dir)*.12;ball.position.z+=Math.sin(dir)*.12;
   const v=new T.Vector3(Math.cos(dir)*speed,2.7+Math.random()*3.1,Math.sin(dir)*speed+.62);
   const item={ball,v,rad,time:0,bounces:0};balls.push(item);
   ball.userData.tap=()=>{if(item.time<6){note(notes[cursor++%notes.length]);item.time=6.1}}
  }

 }
 function step(dt){
  for(const [box,a] of active){
   a.t+=dt;
   const t=a.t,op=Math.min(1,t/.37)*Math.min(1,Math.max(0,(4.8-t)/.48));
   a.top.position.copy(a.base);a.top.position.y+=op*(.38+.47*Math.sin(Math.min(1,t/.76)*Math.PI));a.top.position.z-=op*.38;
   a.top.rotation.x=op*(-1.06+.18*Math.sin(t*7)*Math.exp(-t));
   a.top.rotation.z=op*.17;
   box.scale.copy(a.start).multiplyScalar(1+.09*Math.sin(20*t)*Math.exp(-t*4));
   if(t>4.8){box.scale.copy(a.start);active.delete(box)}
  }
  for(let i=balls.length-1;i>=0;i--){
   const b=balls[i],p=b.ball.position,v=b.v;b.time+=dt;
   if(b.time>=6.32){room.remove(b.ball);balls.splice(i,1);continue}
   v.y-=9.2*dt;p.addScaledVector(v,dt);
   for(const [axis,lo,hi] of [['x',-4.92,4.9],['z',-3.48,3.98]]){
    if(p[axis]<lo||p[axis]>hi){p[axis]=Math.max(lo,Math.min(hi,p[axis]));v[axis]*=-.71}
   }
   if(p.y<.053+b.rad&&v.y<0){
    p.y=.053+b.rad;
    if(b.bounces++<4){v.y*=-.61;v.x*=.76;v.z*=.76}else{v.y=0;v.x*=.8;v.z*=.8}
   }
   b.ball.scale.setScalar(b.rad*Math.min(1,(6.32-b.time)*3))
  }
 }
 return {launch,step,hit:ray=>ray.intersectObjects(balls.map(b=>b.ball),false)[0]?.object}
}
