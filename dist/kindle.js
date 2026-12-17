import {matchFire} from './matchfire.js?v=36'
import * as T from './vendor/three.module.js'
const clamp=x=>Math.min(1,Math.max(0,x))
export function kindle({player,startCarol,binary,room,camera,tree,reader,tasks,later,retry,renderer,heat,shadow,chime,scratch,preview}){
 const screen=document.createElement('section')
 screen.id='kindle'
 screen.innerHTML='<div id="dusk"></div><button id="spark" aria-label="点亮树顶星"></button><button id="discover" aria-label="点一下火柴盒"><span>点一下火柴盒</span></button><div id="target"></div><button id="action"></button><button id="again">返回全景</button>'
 document.body.append(screen)
 const [dusk,star,discover,target,action,again]=screen.children
 const music=document.createElement('button')
 music.id='earlyPlayer';music.textContent='♫ 留声机';music.setAttribute('aria-controls','phonobar')
 const dock=document.createElement('div')
 dock.id='musicDock'
 const volume=document.createElement('input')
 volume.type='range';volume.min=0;volume.max=100;volume.setAttribute('aria-label','开场音乐音量')
 const percent=document.createElement('span')
 dock.append(music,volume,percent)
 document.body.append(dock)
 player.bindVolume(volume,percent)
 const musicBar=document.getElementById('phonobar')
 function listen(open){
  player.show(open)
  dock.hidden=open||!['dark','rising','find'].includes(state)
 }
 music.onclick=()=>listen(true)
 screen.addEventListener('click',e=>{
  if(e.target!==screen||!['dark','rising','find'].includes(state))return
  if(!musicBar.hidden)return listen(false)
  const ray=new T.Raycaster()
  ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},camera)
  if(ray.intersectObject(player.base,true).length)listen(true)
 })
 const floor=new T.Group(),model=new T.Group(),stage=new T.Scene(),view=new T.OrthographicCamera(-1,1,1,-1,.1,120)
 const cursor=new T.Group()
 const V=(...p)=>new T.Vector3(...p)
 const note={pull:'向右抽开火柴盒',take:'按住一根火柴，向右抽出',strike:'沿盒侧来回横划三次',carry:'把点燃的火柴拖到炉膛，松手投入'}
 let state=preview?'done':'dark',draw=0,down=null,elapsed=0,light=preview?1:0,heatUp=light,drawer,stick,tip,px,py
 const hearth=V(0,.62,-3.76),box=V(-1.04,.143,.025)
 floor.position.copy(box);floor.rotation.y=.24;floor.scale.setScalar(.096);floor.position.y=.073;room.add(floor)
 shadow(room,box.x,.072,box.z,.8,.55)
 view.position.z=50
 const veil=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({transparent:true,opacity:.88,color:0x100a08,depthWrite:false}))
 veil.position.z=-12;stage.add(veil,model,cursor)
 const sun=new T.DirectionalLight(0xffefda,2.2);sun.position.set(-3,6,9);stage.add(sun,new T.HemisphereLight(0xffead3,0x947666,1.54))
 const animateFire=matchFire(stage)
 let strokes=0,flashAge=10,flashX=0
 let pullOut=0,fromLift=0,picked,origin,strikeX=0,gripX=0,gripY=0,ignition=0,travelAge=0,wind=0
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
 const mix=(a,b,k)=>a+(b-a)*k
 const angle=2.40
 const contact=.73+.712*Math.cos(.48)-1.93*Math.sin(.48)
 tasks.push(Promise.all([later(()=>retry(()=>reader.loadAsync('./models/noel32.glb')),3),later(()=>binary?binary(reader,'./models/splint33.glb'):reader.loadAsync('./models/splint33.glb'),3)]).then(([{scene},fresh])=>{
  drawer=scene.getObjectByName('Drawer');drawer.position.x=0
  const old=scene.getObjectByName('Match');old.removeFromParent()
  stick=fresh.scene.getObjectByName('Match')
  for(const part of ['Wood','Head'])stick.getObjectByName(part).material=old.getObjectByName(part).material
  cursor.add(stick);tip=stick.getObjectByName('Head');if(tip)tip.material=tip.material.clone()
  model.add(scene);model.rotation.x=Math.PI*.5-.68
  const side=new T.DirectionalLight(0xffdea8,1.05)
  side.position.set(4,1,-3);stage.add(side)
  const copy=scene.clone(true);copy.rotation.set(0,0,0);floor.add(copy)
  copy.getObjectByName('Drawer').position.x=.43
 }))
 const pos=p=>{let q=p.clone().project(camera);return [(q.x+1)*innerWidth/2,(1-q.y)*innerHeight/2]}
 const place=(o,[x,y])=>{o.style.left=x+'px';o.style.top=y+'px'}
 function set(s){
  state=s;elapsed=0;down=null
  if(s!=='find'||musicBar.hidden)listen(false)
  screen.hidden=s==='done';document.body.classList.toggle('kindling',!screen.hidden)
  star.hidden=s!=='dark';discover.hidden=s!=='find';target.hidden=s!=='carry'
  action.hidden=!note[s];again.hidden=action.hidden;action.textContent=note[s]||''
  action.setAttribute('aria-label',s==='carry'?'点燃壁炉':action.textContent)
  if(s==='find'){if(picked)picked.visible=true;picked=null;pullOut=0}
  if(s==='carry'){px=innerWidth*.5+ignition*ratio();py=innerHeight*.5-contact*ratio()}
  floor.visible=!['pull','take','strike','carry'].includes(s)
 }
 set(state)
 function ratio(){return Math.min(innerWidth/10.6,innerHeight/6.85)}
 function open(){if(state==='find'){draw=.43/3.02;set('pull')}}
 function choose(y){
  const rows=drawer.children.filter(o=>o.name.startsWith('MatchInBox')&&o.position.y>.78)
  const delta=o=>Math.abs(innerHeight/2-o.localToWorld(V(2.17,0,0)).y*ratio()-y)
  picked=rows.sort((a,b)=>delta(a)-delta(b))[0]
  origin=picked.localToWorld(V(2.17,0,0));picked.visible=false
 }
 function take(){
  if(state!=='take')return
  if(!picked)choose(innerHeight*.45)
  strokes=0;flashAge=10;fromLift=pullOut;strikeX=0;set('strike')
 }
 function rub(){
  if(state!=='strike'||elapsed<.78)return
  flashAge=0;flashX=strikeX;scratch(strokes++)
  if(strokes===3)ignite()
 }
 function ignite(){
  if(state!=='strike'||elapsed<.78)return
  const hold=down
  ignition=strikeX;travelAge=0;wind=-Math.sign(strikeX)*.25
  set('carry')
  if(hold)down={...hold,x:hold.lastX,y:hold.lastY,landing:true}
 }
 function burn(){if(state==='carry'){heat.value=65;set('toss')}}
 star.onclick=()=>{if(state==='dark'){startCarol();set('rising')}}
 discover.onclick=open
 again.onclick=()=>set('find')
 action.onclick=e=>{if(e.detail>0)return;if(state==='pull')set('take');else if(state==='take')take();else if(state==='strike')rub();else burn()}
 screen.onpointerdown=e=>{
  if((e.target.closest('button')&&e.target!==action)||down||!note[state])return
  if(state==='take'){
   if(draw<.86||e.clientX<innerWidth*.5-ratio()*.56||Math.abs(e.clientY-innerHeight*.5)>ratio()*2.25)return
   choose(e.clientY)
  }
  screen.setPointerCapture(e.pointerId)
  down={x:e.clientX,y:e.clientY,id:e.pointerId,draw,start:strikeX,dir:0,peak:e.clientX}
  if(state==='carry'){
   gripX=px-e.clientX;gripY=py-e.clientY
   if(Math.hypot(gripX,gripY)>ratio()*3.25){gripX=-ratio()*.59;gripY=-ratio()*.73}
  }
 }
 function move(e){
  if(!down||e.pointerId!==down.id)return
  const dx=e.clientX-down.x,dy=e.clientY-down.y,u=ratio()
  if(state==='pull')draw=clamp(down.draw+dx/(u*3))
  if(state==='take')pullOut=clamp((Math.max(0,dx)+.7*Math.max(0,-dy))/(u*1.47))
  if(state==='strike'){
   if(elapsed<.78){down.x=e.clientX;down.y=e.clientY;return}
   down.lastX=e.clientX;down.lastY=e.clientY
   strikeX=Math.max(-1.98,Math.min(1.98,down.start+dx/u))
   down.start=strikeX-dx/u
   const threshold=Math.max(39,u*1.57)
   if(!down.dir){
    if(Math.abs(dx)>=threshold&&Math.abs(dx)>Math.abs(dy)*1.24){
     down.dir=Math.sign(dx);down.peak=e.clientX;rub()
    }
   }else if((e.clientX-down.peak)*down.dir>=0)down.peak=e.clientX
   else if(Math.abs(e.clientX-down.peak)>=threshold&&Math.abs(dy)<u*1.85){
    down.dir=-down.dir;down.peak=e.clientX;rub()
   }
  }else if(state==='carry'){
   if(down.landing){
    if(Math.hypot(dx,dy)<u*.35||elapsed<.4)return
    down.landing=false;gripX=-u*.58;gripY=-u*.72
   }
   const x=Math.max(12,Math.min(innerWidth-12,e.clientX+gripX))
   wind=Math.max(-.4,Math.min(.4,(px-x)/u))
   px=x;py=Math.max(20,Math.min(innerHeight-15,e.clientY+gripY))
  }
 }
 screen.onpointermove=move
 function putBack(){if(state==='take'&&picked){picked.visible=true;picked=null;pullOut=0}}
 screen.onpointercancel=()=>{down=null;putBack()}
 screen.onpointerup=e=>{
  if(!down||e.pointerId!==down.id)return
  const x=e.clientX,y=e.clientY,u=ratio()
  if(state==='pull'){if(draw>.35)set('take')}
  else if(state==='take'){move(e);if(pullOut>.26||Math.hypot(x-down.x,y-down.y)<10)take();else putBack()}
  else if(state==='strike')move(e)
  else if(state==='carry'&&!down.landing){
   move(e)
   const [a,b]=pos(hearth)
   if(Math.min(Math.hypot(x-a,y-b),Math.hypot(px-a,py-b))<Math.max(54,innerHeight*.155))burn()
  }
  down=null
 }
 function update(dt,t){
  if(state==='done')return 1
  elapsed+=dt;flashAge+=dt
  if(state==='carry'){
   action.style.opacity=String(smooth((elapsed-.5)/.35))
   target.style.opacity=action.style.opacity
  }else if(state==='strike')action.style.opacity=String(smooth((elapsed-.67)/.34))
  else action.style.opacity='1'
  if(state==='rising'){
   light=smooth(elapsed/1.65)
   if(light===1)set('find')
  }
  if(state==='carry'||state==='toss')travelAge+=dt
  wind*=Math.exp(-dt*6)
  if(state==='strike'&&!down)strikeX*=Math.exp(-dt*9)
  if(state==='toss'){heatUp=.16*smooth((elapsed-.32)/.19);if(elapsed>.51)set('warming')}
  if(state==='warming'){
   heatUp=.16+.84*smooth(elapsed/1.55)
   if(heatUp===1)set('done')
  }
  camera.updateMatrixWorld()
  const [sx,sy]=pos(tree.star.getWorldPosition(V())),[bx,by]=pos(box),[hx,hy]=pos(hearth)
  place(star,[sx,sy]);place(discover,[bx,by]);place(target,[hx,hy])
  const r=Math.max(innerHeight*.6,Math.abs(by-sy)*.95)
  dusk.style.background='radial-gradient(circle '+r+'px at '+sx+'px '+(sy+(by-sy)*.51)+'px,rgba(7,11,23,'+(.885-.81*light)+'),rgba(4,10,24,'+(.91-.58*light)+') 68%,rgba(4,10,25,'+(.90-.32*light)+'))'
  const breath=.5+.5*Math.sin(t*1.74)
  const reveal=state==='dark'||state==='rising'?(1-light)*(.25+.14*breath):0
  const radius=Math.max(46,innerHeight*.105)
  const mask='radial-gradient(circle '+radius+'px at '+sx+'px '+sy+'px,rgba(0,0,0,'+(1-reveal)+'),#000 100%)'
  dusk.style.maskImage=dusk.style.webkitMaskImage=reveal?mask:'none'
  dusk.style.opacity=state==='pull'?1-smooth(elapsed/.66):state==='carry'?smooth((elapsed-.12)/.6):note[state]?0:1-heatUp
  if(drawer){
   if(state==='pull'&&!down)draw=mix(draw,.43/3.02,1-Math.exp(-dt*12))
   if(state==='take'&&!picked)draw+=(1-draw)*(1-Math.exp(-dt*12))
   if(state==='strike')draw*=1-smooth((elapsed-.26)/.42)*Math.min(1,dt*35)
   if(state==='carry')draw=0
   drawer.position.x=draw*3.02
  }
  return heatUp
 }
 function overlay(t){
  const toss=state==='toss'
  if(!note[state]&&!toss)return
  const u=ratio(),w=innerWidth/u,h=innerHeight/u,carry=state==='carry'||toss
  view.left=-w/2;view.right=w/2;view.top=h/2;view.bottom=-h/2;view.updateProjectionMatrix()
  const extracting=state==='take'&&picked
  const lift=state==='strike'?fromLift*.32+(1-fromLift*.32)*smooth(elapsed/.81):carry?1:extracting?pullOut*.32:0
  const retreat=carry?smooth((travelAge-.12)/.6):0
  const enter=state==='pull'?smooth(elapsed/.66):1
  const [bx,by]=pos(box)
  const [rx]=pos(box.clone().add(V(.49,0,-.12)))
  const initialScale=Math.max(.055,Math.min(.44,Math.abs(rx-bx)/(u*5.25)))
  if(state==='pull')action.style.opacity=String(smooth((elapsed-.4)/.36))
  veil.scale.set(w,h,1);veil.visible=model.visible=retreat<1
  veil.material.opacity=.53*enter*(1-retreat)
  model.scale.setScalar(mix(initialScale,1,enter)*(1-.31*retreat))
  model.rotation.set(mix(.38,mix(.93,.48,lift),enter),.24*(1-enter),-.075*(1-enter))
  model.position.set(mix((bx-innerWidth/2)/u,-1.5*draw,enter),mix((innerHeight/2-by)/u-.55*initialScale,.73,enter)+.26*Math.sin(enter*Math.PI)-retreat*(h*.6+3),0)
  cursor.visible=!!extracting||state==='strike'||carry
  let x=0,y=0,z=0,q=0
  if(cursor.visible){
   q=toss?smooth(elapsed/.51):0
   const hand=carry?smooth(travelAge/.68):0
   const size=mix(1,.74,lift)*(1-.29*hand)*(1-.84*q)
   const a=angle*smooth((lift-.26)/.74)-.13*hand+.92*q
   const advance=smooth((lift-.32)/.68)
   x=mix(origin.x+Math.min(lift/.32,1)*1.23,strikeX,advance)
   y=mix(origin.y,contact,advance)+.77*Math.sin(lift*Math.PI)
   z=mix(origin.z,2.15,lift)+3.4*Math.sin(lift*Math.PI)+3.2*(carry?smooth(travelAge/.22):0)
   if(carry){
    x=mix(ignition,(px-innerWidth/2)/u,hand)
    y=mix(contact,(innerHeight/2-py)/u,hand)+.36*Math.sin(Math.PI*hand)
    if(toss){
     const [a,b]=pos(hearth)
     x=mix(x,(a-innerWidth/2)/u,q);y=mix(y,(innerHeight/2-b)/u,q)+.54*Math.sin(q*Math.PI)
    }
   }
   cursor.rotation.z=a;cursor.scale.setScalar(size)
   cursor.position.set(x-2.17*size*Math.cos(a),y-2.17*size*Math.sin(a),z)
   if(tip)tip.material.color.set('#9e2415').lerp(new T.Color('#351914'),carry?smooth(travelAge/.6):0)
  }
  animateFire(x,y,z,t,carry?travelAge:-1,wind,(1-.56*q)*(1-.17*retreat),state==='strike'?flashAge:10,flashX)
  renderer.autoClear=false
  try{renderer.clearDepth();renderer.render(stage,view)}finally{renderer.autoClear=true}
 }
 const still=new T.Scene()
 let snapshot=null
 function backdrop(){
  const close=['pull','take','strike'].includes(state)
  const {width,height}=renderer.domElement
  if(snapshot&&(!close||width!==snapshot.image.width||height!==snapshot.image.height)){
   snapshot.dispose();snapshot=null;still.background=null
  }
  if(snapshot){renderer.render(still,view);return}
  renderer.render(room,camera)
  if(close){
   snapshot=new T.FramebufferTexture(width,height)
   snapshot.colorSpace=renderer.outputColorSpace
   renderer.copyFramebufferToTexture(snapshot)
   still.background=snapshot
  }
 }
 return {backdrop,update,overlay,closeMusic(){listen(false)},get light(){return light},get active(){return state!=='done'}}
}
