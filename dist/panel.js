import * as T from './vendor/three.module.js'
export function keyboard(lid,plate,wood,grain,white){
 const colors=white?[0xe0ddd6,0x99958d,0xfaf8f3,0xaaa69d,0x514d46,0x777269]:
 [0x975f40,0x48230f,0xffe4ac,0xd1a059,0x401e0c,0xb58a52]
 const paints=colors.map((color,i)=>new T.MeshStandardMaterial({color,
  roughness:white?.76:i===3?.35:.51,metalness:!white&&i>=3?.38:0,
  ...(!white&&!i?{map:wood,normalMap:grain,normalScale:new T.Vector2(.25,.25)}:{})}))
 const button=plate.getObjectByName('Increase0')
 plate.traverse(o=>{
  if(!o.isMesh)return
  const name=o.material.name
  let parent=o
  while(parent.parent!==plate)parent=parent.parent
  const index=parent===button?(name==='Graphite'?4:3):parent.name==='Panel'?(name==='Ivory'?0:3):parent.name==='Ivory'?2:parent.name==='Depth'?1:name==='Porcelain'?3:5
  if(!index){
   const p=o.geometry.attributes.position,uv=new Float32Array(2*p.count)
   for(let i=0;i<p.count;i++){uv[2*i]=.5+p.getX(i)*.22;uv[2*i+1]=.5-p.getZ(i)*.28}
   o.geometry.setAttribute('uv',new T.BufferAttribute(uv,2))
  }
  o.material=paints[index]
 })
 button.removeFromParent();lid.add(plate)
 return Array.from({length:4},(_,i)=>{
  const keys=[1,-1].map(s=>{
   const key=button.clone();key.name=(s>0?'Up':'Down')+i
   key.rotation.y=s>0?0:Math.PI
   key.position.set((i-1.5)*.88+s*1.32,0,.197-s*.494+s*.297)
   plate.add(key);return key
  })
  const c=document.createElement('canvas');c.width=c.height=256
  const ctx=c.getContext('2d'),map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  const n=new T.Mesh(new T.PlaneGeometry(.5,.5),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
  n.rotation.x=-Math.PI/2;n.position.set((i-1.5)*.88,1.844,.197);plate.add(n)
  function set(v){
   ctx.clearRect(0,0,256,256);ctx.fillStyle=white?'#49453f':'#482719';ctx.font='218px Georgia,serif';ctx.textAlign='center'
   const h=ctx.measureText(v);ctx.fillText(v,128,128+(h.actualBoundingBoxAscent-h.actualBoundingBoxDescent)/2);map.needsUpdate=true
  }
  set(0);return {keys,set}
 })
}
