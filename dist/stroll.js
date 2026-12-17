import * as T from './vendor/three.module.js'
const {sin,cos,PI,atan2,hypot}=Math, tau=2*PI
const clamp=x=>Math.max(0,Math.min(1,x))
function ease(x){x=clamp(x);return x*x*(3-2*x)}
const angle=x=>atan2(sin(x),cos(x))
// Seated and mobile silhouettes are mutually exclusive. Keep the actual
// ears, whiskers, eye meshes, facial fur and their baked vertex colours.
export function rig(p,mesh,buf,loaf){
 const walking=new T.Group();p.kitten.add(walking);walking.visible=false
 const src=mesh.geometry,xyz=src.attributes.position.array,faces=src.index.array
 const head=new T.BufferGeometry(),selected=[],hp=[],hc=[],ids=new Map()
 for(let i=0;i<faces.length;i+=3){
  if(xyz[3*faces[i]+1]<1.57||xyz[3*faces[i+1]+1]<1.57||xyz[3*faces[i+2]+1]<1.57)continue
  for(let j=i;j<i+3;j++){
   const a=faces[j]*3
   if(!ids.has(a)){
    ids.set(a,hp.length/3)
    const y=xyz[a+1],x=xyz[a],z=xyz[a+2]-.34
    // Curl the entire lower ring into an ellipsoid. Keep the nose and
    // whisker pads in their original space, feather the underside by depth.
    const front=ease((z+.31)/.86),side=ease((Math.abs(x)-.22)/.38)
    const u=clamp((y-1.57)/(.462-.116*front))
    const t=sin(u*PI*.5),round=t*(1-.072*side*(1-ease((y-1.7)/.38)))
    const sag=(1-t)*(.018+.065*front)
    const bottom=.128*(1-front)+.022*front
    const rear=ease((.22-z)/.55)*(1-ease((y-1.78)/.41))
    const cap=Math.sqrt(Math.max(0,1-((2.19-y)/.62)**2))
    const ratio=Math.min(1,cap*(p.light?.59:.635)/Math.max(.001,hypot(x,z)))
    const fill=front*(1-ease((y-1.72)/.24))
    const jaw=p.light?(.055-.32*(x*round)**2-.032*front)*(1-ease((y-1.71)/.31)):0
    const hx=x*(round+(ratio-round)*rear)
    const hz=z*(t+(ratio-t)*rear)-.018*(1-t)+.046*fill*t
    const base=y-2.21+bottom*(1-ease(u))-sag+.055*fill-jaw
    // Roll the former neck edge into a shallow bowl in head-local space.
    // A smooth lower bound keeps the centre from forming a point on pitch.
    const r2=hx*hx+(hz-.085)**2
    const floor=(p.light?-.443:-.439)+.34*Math.min(.39,r2)
    const soft=Math.max(0,.086-Math.abs(base-floor))
    const hy=Math.max(base,floor)+soft*soft/.344
    hp.push(hx,hy,hz)
    const rgb=src.attributes.color.array
    const shade=(1-ease((y-1.68)/.19))*(1-ease((hz-.38)/.19))
    const tone=(p.light?.327:.282)*(1-.20*hx+.10*hz)
    const tint=p.light?[1,.85,.74]:[1,.696,.467]
    for(let c=0;c<3;c++)hc.push(rgb[a+c]*(1-shade)+tone*tint[c]*shade)
   }
   selected.push(ids.get(a))
  }
 }
 head.setIndex(selected);head.setAttribute('position',new T.Float32BufferAttribute(hp,3));head.setAttribute('color',new T.Float32BufferAttribute(hc,3))
 // Use complementary pixel masks only during the crouch, never draw
 // two bodies at the same pixel. Align the eyes through the handover.
 const moving=mesh.material.clone(),blend={value:0}
 for(const mat of [moving,mesh.material]){
  const test=mat===moving?'>=':'<'
  mat.customProgramCacheKey=()=> 'pose16'+test
  mat.onBeforeCompile=shader=>{
   shader.uniforms.poseMix=blend
   shader.fragmentShader='uniform float poseMix;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    if(poseMix>0.0 && poseMix<1.0){
     float mask=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
     if(mask ${test} poseMix) discard;
    }
    #include <opaque_fragment>`)
  }
 }
 const face=new T.Mesh(head,moving);walking.add(face)
 function coatMesh(buf,lying){
 const [n,count]=new Uint32Array(buf,0,2),raw=new Int16Array(buf,8,n*6)
 const rest=new Float32Array(n*3),color=new Float32Array(n*12),weights=new Float32Array(n*3)
 const coat=p.light?[186,156,135]:[175,118,73],bib=p.light?[252,246,239]:[225,187,146]
 for(let i=0;i<n;i++){
  const j=i*3,k=i*6
  const x=raw[k]/9000,y=raw[k+1]/9000,z=raw[k+2]/9000
  const nx=raw[k+3]/9000,ny=raw[k+4]/9000,nz=raw[k+5]/9000
  const collar=lying?ease((y-.41)/.65)*ease((z+.12)/.58):ease((y-1.15)/.66)*ease((z-.04)/.52)
  rest[j]=x*(p.light?.94:1.03)*(1+.09*collar);rest[j+1]=y;rest[j+2]=z+.081*collar

  const light=(.34+.60*Math.max(0,-nx*.58+ny*.67+nz*.46)+.39*Math.max(0,nx*.69+ny*.45-nz*.55)+.075*ny)*(.6+.4*clamp(y*4))
  const mix=lying?clamp(.81*ease((z-.24)/.83)+.12*ease(1-y)):clamp(ease((z-.20)/.85)*ease((2.02-y)/.6)+.64*ease((1.41-y)/.7)+.3*ease((.32-y)/.19))
  for(let c=0;c<3;c++){
   const rgb=(coat[c]+mix*(bib[c]-coat[c]))/255
   color[j+c]=rgb*rgb*light*[1.015,.892,.784][c]*(lying?1-.68*ease((x-.53)/.21)*ease((z+.62)/1.16):1-.80*ease((-z-1.81)/.61))*(1+.047*sin(i*12.91))
  }
  weights[j]=ease((1.19-y)/.92);weights[j+1]=ease((-z-1.4)/1.04)
  weights[j+2]=(x<0?0:1)+(z<-.24?2:0)
 }
 // Short guard hairs share the motion of their surface vertex.
 const g=new T.BufferGeometry(),pos=new Float32Array(n*12),tips=new Float32Array(n*9)
 const index=new Uint16Array(count+n*3)
 index.set(new Uint16Array(buf,8+n*12,count))
 for(let i=0;i<n;i++){
  const a=i*3
  const len=clamp(rest[a+1]*2)*(.018+.026*(.5+.5*sin(i*37.11)))
  for(let c=0;c<3;c++){
   const normal=raw[i*6+c+3]/9000
   const jitter=.009*sin(i*4.56+c*4)
   tips[9*i+c]=.003*normal-jitter
   tips[9*i+3+c]=.003*normal+jitter
   tips[9*i+6+c]=len*(normal+(c===2?-.42:c===1?-.16:0))
   for(let k=0;k<3;k++)color[n*3+i*9+k*3+c]=color[a+c]*(.93+.21*sin(i*73)+k*.067)
   index[count+a+c]=n+a+c
  }
 }
 g.setIndex(new T.BufferAttribute(index,1))
 g.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));g.setAttribute('color',new T.BufferAttribute(color,3))
 if(lying){
  pos.set(rest)
  for(let j=0;j<tips.length;j+=9)for(let k=0;k<9;k++)pos[n*3+j+k]=rest[j/3+k%3]+tips[j+k]
 }
 return {n,g,pos,rest,tips,weights}
 }
 const {n,g,pos,rest,tips,weights}=coatMesh(buf,false)
 if(!p.light){
  mesh.geometry.dispose()
  mesh.geometry=coatMesh(loaf,true).g
  p.kitten.add(face)
  face.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})
 }
 const body=new T.Mesh(g,moving);body.frustumCulled=false;walking.add(body)
 const feet=new Float32Array(8)
 p.pose=(rise,phase,walk,time,look,jump,act=-1,u=0)=>{
  blend.value=ease((rise-.21)/.44)
  walking.visible=blend.value>0;mesh.visible=blend.value<1
  const lean=ease(rise)*.59
  mesh.position.z=lean
  mesh.scale.y=1-.10*ease(rise)
  if(!p.light){
   const lift=clamp(p.lift||0),up=ease(rise)
   mesh.scale.y=1+.36*up+.012*sin(time*2.2)
   mesh.position.z=.075*up
   const chin=.827+.246*lift+.012*sin(time*2.2)
   face.position.set(0,chin+(1.99-chin)*up,.819+.111*up-.05*lift*(1-up))
   face.rotation.set((.13-.29*lift)*(1-up),look,.042*sin(time*.82)*(1-up))
  }
  if(!walking.visible)return
  const pulse=sin(PI*u)**2
  const sniff=act===0?pulse*(.87+.13*cos(6*PI*u)):0
  const paw=act===1?pulse:0,tilt=act===2?pulse:0,stretch=act===3?pulse:0
  const crouch=p.light?.54*(1-ease((rise-.28)/.72)):.51*(1-ease(rise)),bounce=-.034*cos(phase*2)*walk
  if(p.light)face.position.set(0,2.21-.22*ease(rise)+bounce,.34+lean)
  if(p.light)face.rotation.set((-.032+.025*sin(time*2))*rise,look*blend.value,0)
  if(p.light&&p.hello){
   face.rotation.x-=.19*p.hello
   face.rotation.z+=.128*p.hello
  }
  face.position.y-=.46*sniff+.34*stretch-.085*tilt
  face.position.z+=.055*sniff+.14*stretch
  face.rotation.x+=.55*sniff-.21*tilt-.14*paw+.18*stretch
  face.rotation.z+=.255*tilt-.10*paw
  for(let s=0;s<4;s++){
   const rear=s>=2,u=(phase/tau+(s%2)*.5+(rear?.23:0))%1
   feet[s]=(u>.6?sin((u-.6)*PI/.4)*.17:0)*walk+.22*jump
   feet[s+4]=(u<.6?.5-u/.6:ease((u-.6)/.4)-.5)*1.0*walk+(rear?-.29:.27)*jump
  }
  feet[0]+=.36*paw
  feet[4]+=paw*(.24+.05*sin(4*PI*u))+.44*stretch
  feet[5]+=.44*stretch
  for(let j=0;j<rest.length;j+=3){
   const x=rest[j],y=rest[j+1],z=rest[j+2],w=weights[j],tail=weights[j+1],s=weights[j+2]
   const hip=ease((.5-z)/1.45)
   const shoulder=ease((z+.49)/.98)*(1-w)
   pos[j]=x+.08*paw*shoulder+tail*.31*sin(time*2+z*2)+.025*sin(phase)*walk*(1-w)
   pos[j+1]=y+feet[s]*w+bounce*(1-w)-hip*crouch*y*.81-.16*tail*sin(time*2.2)-tail*crouch*1.64
   pos[j+1]-=shoulder*(.28*sniff+.38*stretch)
   if(!p.light)pos[j+1]-=.73*crouch*(1-hip)*(1-w)
   pos[j+2]=z+.11*stretch*shoulder+feet[s+4]*w+crouch*(.76*hip-.38)
  }
  for(let j=0;j<tips.length;j+=9){
   const v=j/3
   for(let k=0;k<9;k++)pos[n*3+j+k]=pos[v+k%3]+tips[j+k]
  }
  g.attributes.position.needsUpdate=true
 }
 if(!p.light)p.pose(0,0,0,0,0,0)
}
const random=(a,b)=>a+(b-a)*Math.random()
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const heading=(a,b)=>atan2(b.x-a.x,b.z-a.z)
const point=(x,z,y=.067)=>new T.Vector3(x,y,z)
const rooms=new WeakMap()
const floorY=(x,z)=>.007+.06*ease((1.36-z)/.26)*ease((x+3.15)/.3)*ease((2.55-x)/.3)
function arc(a,b,bend,t){
 const f=4*bend*t*(1-t),dx=b.x-a.x,dz=b.z-a.z
 const x=a.x+dx*t+dz*f,z=a.z+dz*t-dx*f
 return point(x,z,floorY(x,z))
}
// Test the swept centre line against furniture and the current toy positions.
function route(a,b,free){
 const clear=(l,r,h=0)=>{
  const n=Math.ceil(distance(l,r)*13)+1
  for(let j=1;j<=n;j++)if(!free(arc(l,r,h,j/n)))return false
  return true
 }
 if(!free(b))return null
 const path=[b]
 if(!clear(a,b)){
  const queue=[{q:a,parent:null}],seen=new Set()
  let end
  for(let i=0;i<queue.length&&i<1900;i++){
   const it=queue[i],q=it.q
   if(distance(q,b)<.31&&clear(q,b)){end=it;break}
   for(let k=0;k<8;k++){
    const x=q.x+.17*Math.round(cos(k*PI/4)),z=q.z+.17*Math.round(sin(k*PI/4))
    const key=Math.round(x*10)*100+Math.round(z*10)
    if(seen.has(key))continue
    const r=point(x,z)
    if(!free(r)||!clear(q,r))continue
    seen.add(key);queue.push({q:r,parent:it})
   }
  }
  if(!end)return null
  while(end.parent){path.unshift(end.q);end=end.parent}
 }
 const result=[]
 while(path.length){
  let i=path.length-1
  while(i&&!clear(a,path[i]))i--
  const q=path[i];path.splice(0,i+1)
  const bend=[random(-.14,.14),random(-.06,.06),0].find(h=>clear(a,q,h))
  if(bend===undefined)return null
  result.push({q,bend});a=q
 }
 return result
}
export function roam(p,room,props,viewer,observer,windowAt=point(3.33,-4.73),onLeave){
 const b=p.body;room.updateMatrixWorld(true);room.attach(b)
 const home=b.position.clone(),initial=p.light?b.rotation.y:-1.27
 b.rotation.y=initial
 let armed=true,nearTime=0,retreat=null,retryAt=0,nextGlance=random(5,10),until=0,watching=0
 const windowYaw=()=>heading(b.position,windowAt)
 const front=point(.12,4.15)
 let respondUntil=0,callAt=0,called=false,misses=0,lastCall=-10,visiting=false,reroutes=0
 if(!p.light)p.greet=()=>{
  respondUntil=timer+random(4.2,6.4)
  nearTime=0;armed=false;until=0;nextGlance=respondUntil+random(3,7)
  if(timer-lastCall<1.8||visiting||called||current&&current.type!=='rest')return
  lastCall=timer
  const eye=viewer?.()||front
  if(b.position.y<.5&&distance(b.position,eye)<2.45)return
  if(Math.random()<[.48,.7,1][Math.min(2,misses)]){
   reroutes=0;called=true;callAt=timer+random(1.45,1.95)
  }else misses++
 }
 if(!rooms.has(room))rooms.set(room,[])
 const family=rooms.get(room);family.push(p)
 function free(q){
  if(Math.hypot(q.x+2.92,q.z-.07)<.91)return false
  const {x,z}=q
  if(x< -3.7||x>3.74||z< -2.51||z>2.78)return false
  if(z<-.43&&x< -1.31||z<.08&&x< -2.32)return false
  if(x>-.29&&x<2.91&&z>-.91&&z<1.58)return false
  if(x>1.62&&z<.55||x>1.17&&z< -1.89)return false
  if(x<-.99&&z< -2.05)return false
  return !props.some((o,i)=>o.visible&&o.position.y<.2&&distance(q,o.position)<[.71,.69,.56,.435][i])
 }
 const queue=[]
 let timer=0,phase=random(0,tau),current=null,look=0,gaze=0,glance=0,tailClock=0
 let seated=true,visits=0,prev=-1,first=true,blocked=0,action=-1
 const add=(type,d,extra={})=>queue.push({type,d,...extra})
 const rest=()=>add('rest',p.light?random(3.5,11):random(65,112))
 const other=q=>family.find(o=>o!==p&&o.body.position.y<.4&&distance(q,o.body.position)<.91)
 function idleAction(near=false){
  action=(action+1+Math.floor(random(0,3)))%4
  if(near)action=Math.random()<.53?1:2
  add('watch',random(1.65,3.45),{action})
 }
 function plan(call=false){
  const start=b.position.clone(),onSofa=start.y>.5
  const landing=point(random(1.2,1.5),random(-1.68,-1.27))
  const eyeNow=observer?.()
  const canReturn=!eyeNow||distance(eyeNow,home)>2.26
  const returning=!onSofa&&(p.light?visits>=3&&Math.random()<.39:canReturn&&(!retreat||distance(home,retreat)>distance(start,retreat)+.8))
  if(!call&&!p.light&&!onSofa&&!canReturn&&!retreat&&seated)return false
  const origin=onSofa?landing:start
  if(onSofa&&(!free(landing)||other(landing)))return false
  let at=start,dir=b.rotation.y
  const turn=target=>{
   const change=angle(target-dir)
   if(Math.abs(change)>.006)add('turn',.12+Math.abs(change)/random(2.25,3.5),{change})
   dir=target
  }
  function leap(to){
   turn(heading(at,to));add('gather',.29);add('jump',random(.68,.82),{to});add('land',.34);at=to
  }
  const eye=viewer?.()||point(.12,4.15)
  const near=point(Math.max(-2.6,Math.min(2.54,eye.x))+random(-.6,.6),Math.max(1.74,Math.min(2.38,eye.z-random(2,2.36))))
  const zones=[near,point(random(-3.2,-1.4),random(1.85,2.55)),point(random(1.3,3.16),random(1.84,2.51)),point(random(-1.08,1.17),random(-2.31,-1.18)),point(random(-.92,-.46),random(.3,1.3)),point(random(3.06,3.5),random(.83,1.73))]
  let dest,path,id
  const away=call?null:retreat
  const visitViewer=!away&&!p.light&&onSofa&&Math.random()<.065
  if(away){
   zones[3]=point(random(-.96,-.48),random(-2.04,-1.29))
   zones[0]=point(random(-.51,.58),random(1.75,2.23))
  }
  // A following camera moves with the cat. Aim for the foreground in that view.
  if(call){
   const yaw=heading(eye,origin)
   const options=[]
   for(const r of [1.88,2.18,1.58]){
    for(const offset of [0,.32,-.32,.68,-.68,1.08,-1.08]){
     const x=eye.x+r*sin(yaw+offset),z=eye.z+r*cos(yaw+offset)
     options.push(point(x,z,floorY(x,z)))
    }
   }
   // Stay on the viewer's side of the coffee table.
   if(eye.z>2.7)options.unshift(near)
   for(const q of options){
    if(!free(q)||other(q)||distance(origin,q)<.5||eye.z>2.7&&q.z<1.69)continue
    if(family.some(o=>o!==p&&o.target&&distance(q,o.target)<.98))continue
    path=route(origin,q,a=>free(a)&&(!other(a)||distance(origin,a)<.12)&&!(a.x>-.36&&a.x<2.98&&a.z>-.98&&a.z<1.65))
    if(path){dest=q;id=0;break}
   }
  }
  for(let tries=0;!call&&tries<(p.light?7:away?6:1);tries++){
   id=tries===0&&returning?6:!p.light?(visitViewer?0:3):tries===0&&first?0:Math.floor(random(0,6))
   if(away)id=(returning?[6,3,0,1,2,4]:[3,0,4,1,2,5])[tries]
   dest=id===6?(p.light?home:landing):zones[id]
   if(away&&distance(id===6?home:dest,away)<Math.max(2.08,distance(start,away)+.66))continue
   if((p.light&&id===prev)||!free(dest)||other(dest)||(id!==6&&distance(origin,dest)<.7))continue
   const mate=family.find(o=>o!==p)
   if(mate?.target&&distance(dest,mate.target)<.99)continue
   path=route(origin,dest,q=>free(q)&&(!blocked||!other(q)))
   if(path)break
  }
  if(!path)return false
  if(call){visiting=true;misses=0;retreat=null;queue.length=0}
  first=false;prev=id;visits++;blocked=0;p.target=dest
  if(away){retreat=null;onLeave?.()}
  if(seated)add('rise',p.light?random(.8,1.1):call?1.06:away?.92:1.56)
  if(onSofa)leap(landing)
  const speed=p.light?random(.72,1.09):call?random(.92,1.06):away?.93:random(.54,.72)
  for(const {q,bend} of path){
   const theta=heading(at,q),swing=Math.atan(4*bend)
   turn(theta+swing)
   add('walk',distance(at,q)*(1+2.3*bend*bend)/speed+.17,{to:q,bend,theta})
   dir=theta-swing;at=q
  }
  if(id===6){
   if(!p.light)leap(home)
   turn(initial);add('sit',p.light?1.13:1.68);rest();visits=0
  }else{
   if(!p.light&&id!==0)turn(heading(at,windowAt)+random(-.38,.38))
   else if(id===0)turn(heading(at,eye))
   else if(Math.random()<.58)turn(dir+random(-1.31,1.31))
   if(p.light)idleAction(id===0)
   else if(call)add('watch',random(2.2,3.5),{action:2})
   else add('watch',away?.55:random(1.2,2.7))
   if(!p.light){add('sit',1.52);add('rest',random(18,33))}
   else if(id!==4&&Math.random()<.2){add('sit',1.02);rest()}
  }
  return true
 }
 p.lift=0
 let nextPeek=random(3,7),peek=-10
 add('rest',p.light?random(.8,1.9):random(50,90))
 let hello=0,hold=0
 if(p.light)p.greet=()=>{hold=1.58}
 p.step=dt=>{
  timer+=dt
  if(called&&timer>=callAt){
   called=false
   if(plan(true))current=null
   else if(visiting){
    if(reroutes<2){reroutes++;called=true;callAt=timer+1.3;current.d+=1.6}
    else{add('sit',1.22);add('rest',random(6,12))}
   }else misses++
  }
  if(!p.light&&observer&&viewer?.()&&!visiting&&timer>respondUntil){
   const eye=observer()
   if(eye){
    const gap=distance(eye,b.position)
    if(gap>2.56)armed=true
    const close=gap<1.92&&Math.abs(eye.y-b.position.y-.43)<1.68
    nearTime=close&&armed&&seated?nearTime+dt:0
    if(nearTime>.27&&current?.type==='rest'&&timer>retryAt){
     retreat=eye.clone();queue.length=0;current=null;armed=false;nearTime=0
    }
   }
  }
  if(called&&current?.type==='rest')current.d=Math.max(current.d,current.t+1.4)
  if(!current){
   if(!queue.length){
    if(called)add('rest',1.6)
    else if(!plan()){
     blocked=0
     if(retreat)retryAt=timer+1.1
     if(seated)add('rest',random(1.2,2.4))
     else if(!p.light){add('sit',1.21);add('rest',random(5,10))}
     else idleAction()
    }
   }
   current=queue.shift()
   Object.assign(current,{from:b.position.clone(),rot:b.rotation.y,t:0})
  }
  const {type,d,from,rot,to,change,bend,theta}=current
  const elapsed=dt
  const safe=type==='walk'||type==='rest'||type==='watch'
  hold=Math.max(0,hold-elapsed)
  hello=clamp(hello+elapsed*(hold>0&&safe?3.3:-2.45))
  const pause=safe?ease(hello):0
  dt*=1-pause
  const u=clamp((current.t+dt)/d),k=ease(u)
  let rise=1,walk=0,jump=0,lead=0,press=0
  if(type==='rest')rise=0
  if(type==='rise')rise=k
  if(type==='sit')rise=1-k
  if(type==='turn'){
   b.rotation.y=rot+change*k
   walk=.39*sin(PI*u)*clamp(Math.abs(change)*1.8)
   phase+=dt*8;lead=.35*Math.sign(change)*sin(PI*u)
  }
  if(type==='walk'){
   const ramp=.19
   const v=u<ramp?u*u/(2*ramp):u>1-ramp?1-ramp-(1-u)**2/(2*ramp):u-ramp/2
   const f=v/(1-ramp),q=arc(from,to,bend,f)
   const mate=other(q)
   if((!free(q)&&free(b.position))||mate&&distance(q,mate.body.position)<distance(b.position,mate.body.position)){
    queue.length=0;p.target=null;blocked=1;add('watch',random(.55,1.25),{action:2})
    if(visiting&&reroutes<2){
     reroutes++
     called=true;callAt=timer+.85
     queue[0].d=1.12
     current=null;return
    }
    if(!p.light){add('sit',1.22);add('rest',random(6,12))}
    current=null;return
   }
   else{
    const step=distance(b.position,q)
    phase+=tau*step/(1.68*p.size)
    walk=Math.min(1,u/ramp,(1-u)/ramp)
    b.position.copy(q)
    b.rotation.y=rot+angle(theta+Math.atan(4*bend*(1-2*f))-rot)
    lead=bend*.77*walk
   }
  }
  if(type==='gather')press=k
  if(type==='land')press=1-k
  if(type==='jump'){
   if(current.t===0&&to.y<.4&&(!free(to)||other(to))){
    queue.length=0;add('land',.32);add('sit',1.2);add('rest',random(6,12));current=null;return
   }
   jump=sin(PI*u)
   b.position.lerpVectors(from,to,k);b.position.y+=1.67*u*(1-u)
   p.kitten.rotation.x=(from.y-to.y)*.32*jump
   press=1-jump
  }
  p.kitten.scale.y=p.size*(1-.135*press+.004*sin(timer*2)+.012*(p.attention||0))
  if(timer>glance){glance=timer+random(.8,3.1);gaze=random(-.51,.51)}
  if(!p.light){
   if(visiting&&type==='rest'){
    visiting=false;armed=false;respondUntil=timer+6;nextGlance=timer+random(9,14)
   }
   if(timer>nextPeek){peek=timer;nextPeek=timer+random(8,17)}
   const lift=sin(PI*clamp((timer-peek)/3.7))**2
   const attention=clamp((p.attention||0)*9)
   const idle=type==='rest'
   if(idle&&timer>=nextGlance){
    until=timer+random(4,8);nextGlance=until+random(8,17)
   }
   const facing=timer<respondUntil||visiting
   const interested=idle&&!facing&&timer<until&&attention<.08&&nearTime===0
   watching+=((interested?1:0)-watching)*(1-Math.exp(-dt*(facing?5:idle?2.25:5)))
   p.lift+=(Math.max(lift*.68,facing?1:attention,watching,nearTime>0?1:0)-p.lift)*(1-Math.exp(-dt*4))
   if(idle){
    const toward=heading(b.position,observer?.()||front)
    const couch=b.position.y>.5
    const desired=couch?initial+Math.max(-.42,Math.min(.28,angle(toward-initial)*.27))-.98*watching:toward
    const diff=angle(desired-b.rotation.y)
    b.rotation.y+=Math.max(-(facing?1.28:.72)*dt,Math.min((facing?1.28:.72)*dt,diff*(1-Math.exp(-2.6*dt))))
    const limit=a=>Math.max(-1.02,Math.min(1.02,angle(a-b.rotation.y)))
    lead=watching*limit(windowYaw())+(1-watching)*(limit(toward)+(facing?0:.12*sin(timer*.38)))
   }else if(facing&&type==='rise'){
    lead=(1-k)*Math.max(-1,Math.min(1,angle(heading(b.position,observer?.()||front)-b.rotation.y)))
   }else if(facing&&(type==='watch'||type==='walk')){
    lead+=Math.max(-.48,Math.min(.48,angle(heading(b.position,observer?.()||front)-b.rotation.y)))*.75
   }
  }
  const eye=pause&&observer?.()
  const aim=eye?Math.max(-.68,Math.min(.68,angle(heading(b.position,eye)-b.rotation.y))):0
  const normal=lead+gaze*(type==='watch'?1:.14)+(p.light?.23:0)*(p.attention||0)
  look+=(normal+(aim-normal)*pause-look)*(1-Math.exp(-5*elapsed))
  if(p.light){
   p.hello=pause
   p.kitten.rotation.z=.035*pause*(1-rise)
   p.kitten.rotation.y=look*pause*(1-rise)*.64
   walk*=1-pause
  }
  tailClock+=elapsed*(.74+.23*sin(timer*.68)+.36*walk)
  p.pose(rise,phase,walk,tailClock,look,jump,current.action,u)
  current.t+=dt
  if(u>=1){
   if(type==='sit'){seated=true;if(!p.light)nextGlance=timer+random(1.2,3.6)}
   if(type==='rise')seated=false
   current=null
  }
 }
}
