import * as T from './vendor/three.module.js'
const clamp=T.MathUtils.clamp,W=12,H=30,N=(W+1)*(H+1)
const idx=(x,y)=>y*(W+1)+x
// Position based cloth solver, in the sofa frame. Each knitted strand and
// its surface use identical bilinear weights on the simulation grid.
export function clothGrid(path){
 const base=[],v=[],back=[],links=[],norm=[]
 for(let j=0;j<=H;j++){
  const u=j/H,q=path.getPointAt(u),n=path.getTangentAt(u)
  for(let i=0;i<=W;i++){
   const a=idx(i,j),b=new T.Vector3(.58+.78*(i/W-.5)+.041*Math.sin(4*u),q.y+.032*n.z,q.z-.032*n.y)
   base.push(b);v.push(b.clone());back.push(b.clone());norm.push(new T.Vector3(0,n.z,-n.y))
   for(const [dx,dy,k] of [[-1,0,.92],[0,-1,.95],[-1,-1,.51],[1,-1,.51],[-2,0,.21],[0,-2,.24]]){
    if(i+dx<0||i+dx>W||j+dy<0)continue
    const l=idx(i+dx,j+dy);links.push([l,a,k,b.distanceTo(base[l])])
   }
  }
 }
 const tmp=new T.Vector3(),prev=new T.Vector3()
 function step(grab,target){
  for(let a=W+1;a<N;a++){
   const q=v[a],b=base[a]
   prev.copy(q)
   q.addScaledVector(tmp.subVectors(q,back[a]),.938)
   back[a].copy(prev)
   q.y-=9.81/3600
   q.lerp(b,.013)
  }
  for(let r=0;r<6;r++){
   for(let l=0;l<links.length;l++){
    const [i,j,k,d]=links[l],a=v[i],b=v[j]
    tmp.subVectors(b,a)
    const tension=1-d/Math.max(tmp.length(),1e-5)
    tmp.multiplyScalar(k*(tension>0?1:.32)*tension)
    if(i>W){a.addScaledVector(tmp,.5);b.addScaledVector(tmp,-.5)}else b.sub(tmp)
   }
   if(grab>W){
    const j=Math.floor(grab/(W+1)),i=grab%(W+1)
    for(let y=Math.max(1,j-2);y<=Math.min(H,j+2);y++)for(let x=Math.max(0,i-2);x<=Math.min(W,i+2);x++){
     const a=idx(x,y),k=(x-i)**2+(y-j)**2
     v[a].lerp(tmp.subVectors(base[a],base[grab]).add(target),k===0?.76:.29/(1+k))
    }
   }
   for(let a=W+1;a<N;a++){
    const q=v[a],b=base[a],n=norm[a]
    const depth=tmp.subVectors(q,b).dot(n)
    if(depth<0)q.addScaledVector(n,-depth)
    if(q.z<.79&&q.y<.885&&b.z>.15)q.y=.885
    if(b.z>.792&&q.y<.84)q.z=Math.max(.79,q.z)
    q.y=Math.max(.10,q.y);q.x=clamp(q.x,.105,1.25)
   }
  }
 }
 return {base,v,step}
}
export function drape(parent,scene,path,canvas,camera,wake,blocked){
 const {base,v,step}=clothGrid(path),skins=[],delta=new Float32Array(N*3)
 function bind(o,coord){
  const attr=o.geometry.attributes.position,src=attr.array.slice(),cells=new Uint16Array(attr.count)
  for(let k=0;k<attr.count;k++){
   const x=clamp((coord[k*2]+1)*.5*W,0,W-.0001),y=clamp(coord[k*2+1]*H,0,H-.0001)
   cells[k]=idx(Math.floor(x),Math.floor(y));coord[2*k]=x%1;coord[2*k+1]=y%1
  }
  attr.setUsage(T.DynamicDrawUsage);o.frustumCulled=false
  skins.push({o,attr,src,cells,coord})
 }
 function update(){
  for(let a=0;a<N;a++)tmp.subVectors(v[a],base[a]).toArray(delta,a*3)
  for(const {o,attr,src,cells,coord} of skins){
   const dst=attr.array
   for(let k=0;k<cells.length;k++){
    const a=cells[k]*3,b=a+3*(W+1),x=coord[2*k],y=coord[2*k+1]
    for(let l=0;l<3;l++)dst[3*k+l]=src[3*k+l]+(1-y)*((1-x)*delta[a+l]+x*delta[a+l+3])+y*((1-x)*delta[b+l]+x*delta[b+l+3])
   }
   attr.needsUpdate=true
   if(o.name==='Oatmeal_wool')o.geometry.computeVertexNormals()
   o.geometry.computeBoundingSphere()
  }
 }
 const ray=new T.Raycaster(),plane=new T.Plane(),tmp=new T.Vector3(),target=new T.Vector3(),offset=new T.Vector3()
 let grab=-1,id=null,left=0,acc=0
 function pointer(e){
  if(id!==null&&e.pointerId!==id)return
  if(e.type==='pointerdown'||e.type==='pointermove'){
   if(id===null&&(e.type!=='pointerdown'||blocked()))return
   const r=canvas.getBoundingClientRect()
   ray.setFromCamera({x:(e.clientX-r.left)*2/r.width-1,y:1-(e.clientY-r.top)*2/r.height},camera)
   if(id===null){
    const hit=ray.intersectObject(scene,true)[0];if(!hit)return
    plane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(tmp),hit.point)
    const local=parent.worldToLocal(hit.point.clone())
    let best=Infinity
    for(let a=W+1;a<N;a++){const d=v[a].distanceToSquared(local);if(d<best){best=d;grab=a}}
    id=e.pointerId;offset.subVectors(v[grab],local);target.copy(v[grab])
    canvas.setPointerCapture(id);wake()
   }else if(ray.ray.intersectPlane(plane,tmp)){
    parent.worldToLocal(tmp).add(offset).sub(base[grab]).clampLength(0,.59)
    target.copy(base[grab]).add(tmp);target.z+=.31*tmp.length()
   }
   left=2.6
  }else{
   if(id===null)return
   id=null;grab=-1;left=2.6
  }
  e.stopImmediatePropagation();if(e.cancelable)e.preventDefault()
 }
 for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,pointer,true)
 return {bind,tick(dt){
  if(id===null&&left<=0)return
  acc+=Math.min(dt,.066);if(acc<1/60)return
  while(acc>=1/60){step(grab,target);acc-=1/60}
  update();left-=dt
 }}
}
