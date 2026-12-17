import {getStereo} from './jukebox.js?v=52'
import {circularStroke} from './turn.js';
import {lockPoint,snowKey} from './goldsmith.js?v=27';
// Music box and key hunt. Coordinates for the chimney and escutcheon are in house space.
export function advent({canvas,project,requestFlip,inserted,enter,reduce}){
 const ui=document.createElement('div');
 ui.innerHTML=`<button id="carol" aria-pressed="false">♫ 音乐</button>
 <section id="hunt" hidden><div id="guide"><div role="status"></div><button id="act"></button></div>
 <div id="twistRing" aria-hidden="true" hidden><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" stroke="#ffe5ad63"/><circle id="turnProgress" cx="50" cy="50" r="46" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" stroke="#ffdf90" transform="rotate(-90 50 50)"/></svg></div>
 <button id="socket"  hidden aria-label="门锁"></button>
 <button id="treasure" hidden aria-label="雪花钥匙"><img alt="" draggable="false" src="models/key-fallback.png"></button></section>`;
 document.body.append(ui);
 const get=id=>ui.querySelector('#'+id),song=get('carol'),panel=get('hunt'),act=get('act'),key=get('treasure'),hole=get('socket');
 const charm=snowKey(key);
 let audio,on=false,phase='snow',startX,startY,drag,angle=0,base,orientation;
 function bell(n,v=.043,d=1.5){
  if(!audio||(!on&&musicChosen)||!n)return;
  for(const [ratio,amp] of [[1,1],[2,.18],[3,.04]]){
   const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
   o.frequency.value=440*2**((n-69)/12)*ratio;
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*amp,t+.018);g.gain.exponentialRampToValueAtTime(.00001,t+d);
   o.connect(g).connect(audio.destination);o.start();o.stop(t+d+.02);
  }
 }
 const stereo=getStereo()
 stereo.subscribe(()=>{
  on=stereo.on
  song.textContent=on?'♫ 关音乐':'♫ 开音乐'
  song.setAttribute('aria-pressed',String(on))
  song.title=stereo.title
 })
 function play(enabled){
  if(enabled&&!audio){const A=window.AudioContext||window.webkitAudioContext;if(A)audio=new A()}
  if(enabled){audio?.resume().catch(()=>{});stereo.chooseMusic(true)}
  else stereo.chooseMusic(false)
 }
 let musicChosen=false;
 function first(){
  const A=window.AudioContext||window.webkitAudioContext
  if(!audio&&A)audio=new A()
  audio?.resume().catch(()=>{})
  document.removeEventListener('pointerdown',first,true);document.removeEventListener('keydown',first,true)
 }
 document.addEventListener('pointerdown',first,true);document.addEventListener('keydown',first,true);
 song.onclick=()=>{musicChosen=true;play(!on)};
 window.addEventListener('message',e=>{if(e.source===document.querySelector('#room').contentWindow&&e.origin===location.origin&&e.data==='quiet-carol')play(false)});
 function guide(text,label,fn){
  get('guide').firstElementChild.textContent=text;act.hidden=!label;act.textContent=label||'';act.onclick=fn||null
 }
 function place(el,x,y){el.style.left=x+'px';el.style.top=y+'px'}
 function at(el){const b=el.getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2]}
 function socket(){
  const [x,y]=project(...lockPoint);
  place(hole,x,y);return [x,y]
 }
 function rest(){key.style.transformOrigin='92% 50%';place(key,innerWidth*.29,innerHeight*.68);key.style.transform='translate(-50%,-50%) rotate(-16deg)'}
 function reveal(x,y,width){
  if(phase!=='flipping')return
  phase='falling';guide('叮！烟囱里掉出了一把钥匙')
  key.hidden=false;key.style.transformOrigin='50% 50%'
  const size=key.offsetWidth, landing=[Math.max(size*.55,innerWidth*.31),innerHeight*.71]
  const start=Math.max(.08,Math.min(.75,width/size))
  const pose=(x,y,angle,k)=>({left:x+'px',top:y+'px',transform:'translate(-50%,-50%) rotate('+angle+'deg) scale('+k+')'})
  Object.assign(key.style,pose(...landing,-16,1))
  const anim=key.animate([
   pose(x,y,90,start),
   {...pose(x,y+Math.min(38,innerHeight*.055),84,start*1.12),offset:.21},
   {...pose((x+landing[0])*.5,Math.max(y+24,landing[1]-15),33,.71),offset:.53},
   {...pose(...landing,-21,1),offset:.84},
   pose(landing[0],landing[1]-8,-13,1.015),pose(...landing,-16,1)
  ],{duration:reduce?100:1160,easing:'ease-in-out'})
  bell(91);setTimeout(()=>bell(84),reduce?90:920)
  anim.onfinish=()=>{phase='found';guide('找到钥匙了，带它去门口','拿起钥匙',take)}
 }
 function flip(){if(phase!=='seek')return;phase='flipping';guide('留意屋顶的烟囱…');requestFlip()}
 function take(){if(phase!=='found')return;phase='approach';guide('带着钥匙走近木门…');bell(79);inserted()}
 function doorReady(){
  if(phase!=='approach')return;phase='fit';socket();hole.hidden=false;rest();
  guide('把钥匙拖进锁孔，或轻点门锁','',null)
 }
 const ring=get('twistRing'),progress=get('turnProgress');
 const full=Math.PI*2,threshold=full*.80;
 let stroke=null;
 function positionTurn(){
  const [x,y]=socket();place(key,x,y);
  place(ring,x-key.offsetWidth*.31,y)
 }
 function fit(){
  if(phase!=='fit')return;
  phase='twist';drag=null;charm.fit();positionTurn();
  key.style.transform='translate(-92%,-50%)';
  hole.classList.add('fitted');bell(64,.05,.26);
  ring.hidden=false;document.body.classList.add('turning');
  guide('在屏幕上画一圈，转动钥匙','自动转动',unlock)
 }
 function showTurn(a){
  angle=a;charm.spin(a);
  progress.setAttribute('stroke-dashoffset',100*(1-Math.min(1,Math.abs(a)/full)));
  progress.style.transform=a<0?'scaleX(-1)':'none'
 }
 function unlock(){
  if(phase!=='twist')return;
  phase='open';stroke=null;drag=null;
  const start=performance.now(),from=angle,to=angle<0?-full:full;
  const duration=reduce?100:Math.max(320,1200*Math.abs(to-from)/full);
  guide('锁芯正在转动…');
  function finishTurn(now){
   const t=Math.min(1,(now-start)/duration);
   showTurn(from+(to-from)*t*t*(3-2*t));
   if(t<1){requestAnimationFrame(finishTurn);return}
   guide('门开了，欢迎回家');[72,76,79].forEach((n,i)=>setTimeout(()=>bell(n),110*i));
   setTimeout(()=>{panel.hidden=true;document.body.classList.remove('turning');enter()},reduce?100:490)
  }
  requestAnimationFrame(finishTurn)
 }
 hole.onclick=fit;
 key.onpointerdown=e=>{
  if(phase!=='fit')return;
  const [x,y]=at(key);drag={id:e.pointerId,x:e.clientX-x,y:e.clientY-y};
  key.setPointerCapture(e.pointerId)
 };
 key.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId||phase!=='fit')return;
  const [cx,cy]=at(hole),x=e.clientX-drag.x,y=e.clientY-drag.y;
  place(key,x,y);key.style.transform='translate(-50%,-50%)';
  const near=Math.min(Math.hypot(x+key.offsetWidth*.42-cx,y-cy),Math.hypot(e.clientX-cx,e.clientY-cy),Math.hypot(x-cx,y-cy))<54;
  hole.classList.toggle('near',near);drag.near=near;
 };
 key.onpointerup=()=>{if(phase==='fit'&&drag?.near)fit();else if(phase==='fit')rest();drag=null};
 key.onpointercancel=()=>{drag=null;if(phase==='fit')rest()};
 panel.addEventListener('pointerdown',e=>{
  if(phase!=='twist'||stroke||e.target.closest('#act')||e.button!==0)return;
  panel.setPointerCapture(e.pointerId);
  stroke={id:e.pointerId,move:circularStroke(e.clientX,e.clientY)}
 });
 panel.addEventListener('pointermove',e=>{
  if(!stroke||e.pointerId!==stroke.id||phase!=='twist')return;
  const points=e.getCoalescedEvents?.();
  for(const p of points?.length?points:[e]){
   const delta=stroke.move(p.clientX,p.clientY);
   if(!delta)continue;
   showTurn(angle+delta);
   if(Math.abs(angle)>=threshold){unlock();break}
  }
 });
 function release(e){if(stroke?.id===e.pointerId)stroke=null}
 for(const type of ['pointerup','pointercancel','lostpointercapture'])panel.addEventListener(type,release);
 key.onclick=()=>{if(phase==='found')take()};
 canvas.addEventListener('pointerdown',e=>{if(phase==='seek'){startX=e.clientX;startY=e.clientY;canvas.setPointerCapture(e.pointerId)}});
 canvas.addEventListener('pointermove',e=>{if(phase==='seek'&&startY!=null&&Math.hypot(e.clientX-startX,e.clientY-startY)>Math.min(105,innerWidth*.23))flip()});
 for(const name of ['pointerup','pointercancel'])canvas.addEventListener(name,()=>startY=null);
 function motion(e){
  const a=e.accelerationIncludingGravity;if(!a||phase!=='seek'||Math.hypot(a.x,a.y)<4)return;
  base??=[a.x,a.y];if((a.x*base[0]+a.y*base[1])<-.72*Math.hypot(...base)*Math.hypot(a.x,a.y))flip()
 }
 addEventListener('devicemotion',motion);
 addEventListener('deviceorientation',e=>{if(phase==='seek'&&Math.abs(e.beta)>145)flip()});
 function rotation(){const a=screen.orientation?.angle??window.orientation;if(phase==='seek'&&Math.abs(a-orientation)%360===180)flip()}
 screen.orientation?.addEventListener('change',rotation);addEventListener('orientationchange',rotation);
 addEventListener('resize',()=>{if(phase==='found'||phase==='fit')rest()});
 return {fallingModel:charm.fallingModel,begin(){
  phase='seek';orientation=screen.orientation?.angle??window.orientation??0;panel.hidden=false;bell(84);
  guide('钥匙藏在烟囱里 · 倒转手机或划动水晶球','翻转水晶球',flip);
  try{window.DeviceMotionEvent?.requestPermission?.().catch(()=>{})}catch{}
 },reveal,doorReady,update(){
  if(phase==='fit')socket();else if(phase==='twist')positionTurn()
 },finish(){charm.dispose();song.classList.add('indoors')}}
}
