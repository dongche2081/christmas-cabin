import {digits} from './chest.js?v=43'
import {catCalls} from './calls.js?v=26'
import * as T from './vendor/three.module.js'
import {alpine} from './alpine.js?v=35'
const {PI,sin,cos}=Math,clamp=T.MathUtils.clamp
export function winter({room,camera,table,win,canvas,group,mat,mesh,box,round,ball,oval,cylinder,tube,glow,shadow,point,pick,travel,wakeScene,chime,audio,light,tex,snowfall,tasks,receivers}){
const $=id=>document.getElementById(id),V=(...a)=>new T.Vector3(...a)
const timber=mat('#744327'),scarlet=mat('#ad2430'),pine=mat('#155147'),milk=mat('#fff3d6'),coal=mat('#241a1d'),brass=mat('#f6b248',.3,.45),lit=new T.MeshBasicMaterial({color:'#ffe2a3'}),clay=mat('#faf8f6')
const calls=catCalls()
function voice(cat){
 const ac=audio();if(!ac)return
 const [a,out]=ac,t=a.currentTime
 function sing(freq,vol,d,delay,type='sine',filter=1600){
  const o=a.createOscillator(),g=a.createGain(),f=a.createBiquadFilter(),s=t+delay
  f.type='lowpass';f.frequency.value=filter;f.Q.value=2
  o.type=type;freq.forEach((v,i)=>o.frequency.linearRampToValueAtTime(v,s+d*i/(freq.length-1)))
  g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(vol,s+.03);g.gain.linearRampToValueAtTime(vol*.77,s+d*.58);g.gain.exponentialRampToValueAtTime(.0001,s+d)
  o.connect(f).connect(g).connect(out);o.start(s);o.stop(s+d)
 }
 if(cat===null){
  for(let i=0;i<8;i++)sing([260+Math.random()*420,730+Math.random()*300,250],.016,.061,i*.021)
  sing([173,127,209,82],.088,.23,.115,'triangle',530);return
 }
 return calls.play(cat,a,out)
}
const bar=$('winterbar')
function tools(s){bar.innerHTML=s;bar.hidden=!s;document.body.classList.toggle('playing',!!s);$('markers').hidden=true;$('hint').textContent='找彩蛋'}
function action(id,name){return '<button id="'+id+'">'+name+'</button>'}
function star(p,m,x,y,z,r){
 const shape=new T.Shape()
 for(let i=0;i<10;i++){let a=i*PI/5,k=i%2?.45:1;shape[i?'lineTo':'moveTo'](sin(a)*k*r,cos(a)*k*r)}
 shape.closePath()
 return mesh(p,new T.ExtrudeGeometry(shape,{depth:r*.2,bevelSize:r*.055,bevelThickness:r*.06,bevelSegments:3}),m,x,y,z)
}
const cup=group(table,.63,.715,-.22),handle=mat('#942635',.22)
const profile=[[0,0],[.082,0],[.088,.007],[.09,.018],[.115,.04],[.132,.082],[.135,.203],[.134,.219],[.131,.224],[.125,.225],[.121,.222],[.12,.216],[.12,.043],[.112,.032],[0,.032]]
// Enamel and the gilt maker's mark share the cup's own bottom vertices.
const glaze=tex((g,w,h)=>{
 g.fillStyle='#942635';g.fillRect(0,0,w,h)
 g.translate(w/2,h/2)
 const wash=g.createRadialGradient(0,0,30,0,0,248)
 wash.addColorStop(0,'#8c192600');wash.addColorStop(.72,'#68251855');wash.addColorStop(.94,'#4e1b1577');wash.addColorStop(1,'#42160e00')
 g.fillStyle=wash;g.fillRect(-256,-256,512,512)
 let seed=8
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 for(let i=0;i<510;i++){
  const a=rand()*Math.PI*2,r=171+rand()*65+6*Math.sin(a*5)
  g.beginPath();g.ellipse(r*Math.cos(a),r*Math.sin(a),.4+rand()*4,.4+rand()*2,a,0,Math.PI*2)
  g.fillStyle=i%4?'#471e1170':'#e0a86b70';g.fill()
 }
 const gold=g.createLinearGradient(-12,-66,23,70)
 gold.addColorStop(0,'#da9e57');gold.addColorStop(.44,'#ffdfa0');gold.addColorStop(1,'#c07d40')
 g.fillStyle=gold;g.textAlign='center';g.font='italic 161px Georgia,serif';g.fillText(digits[0],-2,53)
 g.strokeStyle='#d6a460';g.lineWidth=2.5
 for(const sign of [-1,1]){
  g.save();g.scale(sign,1);g.beginPath();g.moveTo(16,89);g.quadraticCurveTo(103,62,99,-33);g.stroke()
  for(let j=0;j<7;j++){
   const a=.94-j*.185,x=97*cos(a),y=93*sin(a)
   g.beginPath();g.ellipse(x,y,4,12,a-.68,0,PI*2);g.fill()
  }
  g.restore()
 }
 g.beginPath();for(let i=0;i<8;i++){const a=i*PI/4,r=i%2?4:16;g.lineTo(r*cos(a),-99+r*sin(a))}g.fill()
})
glaze.colorSpace=T.SRGBColorSpace
const cupShape=new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),72)
const xyz=cupShape.attributes.position
for(let i=0;i<xyz.count;i++){
 const bottom=i%profile.length>=profile.length-2
 cupShape.attributes.uv.setXY(i,bottom?.5+xyz.getX(i)/.224:.001,bottom?.5-xyz.getZ(i)/.224:.001)
}
mesh(cup,cupShape,mat('#ffffff',.27,.04,{map:glaze}),0,0,0)
tube(cup,handle,[[.128,.184,0],[.207,.176,0],[.207,.106,0],[.135,.063,0]],.017)
for(let y of [.054,.197,.223])mesh(cup,new T.TorusGeometry(y===.054?.123:.133,.0025,8,64),y===.223?milk:brass,0,y,0).rotation.x=PI/2
for(let i=-2;i<=2;i++){
 const a=i*.86,g=group(cup,.135*sin(a),.128,.135*cos(a));g.rotation.y=a
 for(let j=0;j<6;j++){
  let q=group(g);q.rotation.z=j*PI/3
  cylinder(q,milk,0,.021,0,.0016,.044)
  for(let s of [-1,1])cylinder(q,milk,s*.006,.027,0,.0012,.016).rotation.z=-s*.85
 }
}
// Opaque cocoa, with a fine collar of bubbles around the meniscus.
const sweets=[[-.055,-.004,.12],[.028,-.052,-.45],[.034,.047,.33]]
let beans=1941
const rnd=()=> (beans=beans*16807%2147483647)/2147483647
function dot(g,x,y,r,color){
 g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,2*PI);g.fill()
}
const chocolate=tex(g=>{
 g.translate(256,256)
 const gradient=g.createRadialGradient(-42,40,15,0,0,256)
 for(const [r,c] of [[0,'#a46749'],[.72,'#90523a'],[.9,'#a66546'],[.962,'#deb086'],[1,'#773923']])gradient.addColorStop(r,c)
 g.fillStyle=gradient;g.fillRect(-256,-256,512,512)
 for(let j=0;j<310;j++){
  const r=rnd()*245,t=rnd()*6.28
  g.beginPath();g.arc(0,0,r,t,t+rnd()*1.1);g.lineWidth=.6+rnd()*4
  g.strokeStyle=j%3?'#ffdbac10':'#62351e10';g.stroke()
 }
 for(const [x,z] of sweets){
  g.save();g.translate(x*2125,z*2125)
  for(let j=0;j<25;j++){
   g.beginPath();const a=rnd()*6.28,r=35+18*rnd()
   for(let i=0;i<60;i++){
    const t=a+i*.022,b=r+4*sin(t*4)+i*.24
    g.lineTo(b*cos(t),b*sin(t))
   }
   g.lineWidth=1+rnd()*5;g.strokeStyle='#ffe3b735';g.stroke()
  }
  dot(g,0,0,40,'#51220e52');g.restore()
 }
 for(let i=0;i<1900;i++){
  const t=rnd()*6.28,r=252-22*rnd()**2+3*sin(8*t),x=r*cos(t),z=r*sin(t),b=.4+3.1*rnd()**3
  dot(g,x,z,b+.7,'#ffe1bb88');dot(g,x,z,b,'#783e28be');dot(g,x-.3*b,z-.45*b,b*.32,'#fff5d8bd')
 }
 for(let i=0;i<2700;i++)dot(g,rnd()*512-256,rnd()*512-256,rnd()**3*1.9+.24,i%3?'#51240988':'#ffcf913d')
})
const surface=new T.CircleGeometry(.121,96);surface.rotateX(-PI/2)
const drink=mesh(cup,surface,mat('#ffffff',.79,0,{map:chocolate}),0,0,0)
const froth=group(cup)
const sugar=tex(g=>{
 g.fillStyle='#fff0db';g.fillRect(0,0,256,256)
 for(let i=0;i<290;i++){
  const x=(rnd()+rnd())*128,y=(rnd()+rnd())*128
  dot(g,x,y,.7+4*rnd()**3,i%3?'#803d1abc':'#ae66358f')
 }
},256,256)
const creamCandy=mat('#fff6e7',.95,0,{map:sugar})
const marshmallows=sweets.map(([x,z,a],i)=>{
 const o=round(froth,creamCandy,x,.002,z,.046,.034,.044,.014)
 const p=o.geometry.attributes.position
 for(let j=0;j<p.count;j++){
  const u=p.getX(j),v=p.getY(j),w=p.getZ(j)
  p.setXYZ(j,u+.0014*sin(w*110+v*72+i),v+.0013*cos(u*136+w*61+i),w+.0012*sin(u*125-v*77))
 }
 o.geometry.computeVertexNormals();o.rotation.set(.2-i*.16,a,.17-i*.15)
 return o
})
// Keep the near-field bounce local to the cup, including its gilded clue.
const lifted={value:0},roomBounce={value:0},cupMaterials=new Map()
cup.traverse(o=>{
 if(!o.isMesh)return
 const source=o.material
 if(!cupMaterials.has(source)){
  const finish=source.clone()
  finish.userData.cupFinish=true
  finish.onBeforeCompile=shader=>{
   shader.uniforms.heldCup=lifted;shader.uniforms.roomBounce=roomBounce
   shader.fragmentShader='uniform float heldCup,roomBounce;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 keyDir=normalize(vec3(-.55,.78,.64));
    float soft=max(0.,dot(normal,keyDir));
    float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.);
    float glint=pow(max(0.,dot(normal,normalize(keyDir+normalize(vViewPosition)))),38.);
    vec3 bounce=diffuseColor.rgb*vec3(1.,.91,.80)*roomBounce*(.12+.09*soft+heldCup*(.22+.21*soft));
    outgoingLight=outgoingLight*(1.-.22*heldCup)+bounce+vec3(1.,.80,.60)*roomBounce*(.014+.055*heldCup)*(glint+.45*edge);
    #include <opaque_fragment>
   `)
  }
  finish.customProgramCacheKey=()=> 'cup-warm-46'
  cupMaterials.set(source,finish)
 }
 o.material=cupMaterials.get(source)
})
const vapour=tex(g=>{
 for(let j=0;j<12;j++){
  g.beginPath()
  for(let y=0;y<256;y++)g.lineTo(64+(12+8*j/12)*sin(y*.041+j*.076)+9*cos(y*.023),y)
  g.lineWidth=2+j*1.3;g.strokeStyle='#fff4e419';g.shadowBlur=11;g.shadowColor='#ffefdb';g.stroke()
 }
 g.globalCompositeOperation='destination-in'
 const fade=g.createLinearGradient(0,0,0,256)
 fade.addColorStop(0,'transparent');fade.addColorStop(.58,'white');fade.addColorStop(1,'transparent')
 g.fillStyle=fade;g.fillRect(0,0,128,256)
},128,256)
const steam=[0,1,2].map(()=>{
 const w=new T.Sprite(new T.SpriteMaterial({map:vapour,transparent:true,depthWrite:false,opacity:0}))
 cup.add(w);return w
})
function mistOverCup(t){
 for(let i=0;i<3;i++){
  const w=steam[i],u=(t*.36+i/3)%1
  w.visible=full>0;w.position.set((i-1)*.045+.011*sin(t+i),.191+.147*u,-.015-.074*u*up)
  w.material.opacity=.115*sin(PI*u)*Math.min(1,full*4)*(1-tilt)
  w.scale.set(.08+.065*u,.144+.066*u,1)
 }
}
let reveal=0,full=1,tilt=0,aim=0,held=false,up=0,down=null,last=-1,auto=0,mode='',returning=false
const origin=V(.63,.715,-.22)
function liquid(){
 let y=.033+.16*full,a=Math.min(tilt*.69,Math.atan((.222-y)/.121),Math.atan((y-.032)/.121))
 const attr=surface.attributes.position
 for(let i=0;i<attr.count;i++)attr.setY(i,y+attr.getZ(i)*Math.tan(a))
 attr.needsUpdate=true;surface.computeVertexNormals()
 froth.position.y=y;froth.rotation.x=-a;froth.visible=full>0;drink.visible=full>0
 marshmallows.forEach((o,i)=>{
  const f=Math.pow(full,.32+i*.08)
  o.scale.set(f,f*(.64+.36*full),f)
  o.position.y=.003*full-.004*(1-full)
 })
}
liquid()
function panel(){
 tools('<span id="level" role="status"></span>'+action('sip',full?'喝一口':'再来一杯')+action('back','返回全景'))
 $('back').onclick=leave
 $('sip').onclick=()=>{if(!full){full=1;liquid();panel();$('level').textContent='热可可  100%';chime()}else if(!auto)auto=Math.min(full,.2)}
}
function take(){
 if(mode)return
 wakeScene();audio();mode='cup';held=true;panel();$('level').textContent=full?'热可可  '+Math.max(1,Math.round(full*100))+'%':'喝完啦'
}
pick(cup,'热可可',take);$('cocoa').onclick=take
let cupClock=0
function cupStep(dt,t){
 const elapsed=t-cupClock;cupClock=t;dt=clamp(elapsed,0,.27)
 mistOverCup(t)
 if(!held&&!returning)return
 if(held&&auto>0)aim=.89
 else if(!down)aim=0
 tilt+=(aim-tilt)*(1-Math.exp(-dt*10))
 up=clamp(up+(held?1:-1)*dt*2.1,0,1)
 let k=up*up*(3-2*up);lifted.value=k
 const z=Math.max(.81,.37/(camera.aspect*Math.tan(camera.fov*PI/360)))
 const p=V(-.032,-.13+tilt*.13,-z-tilt*.045).applyQuaternion(camera.quaternion).add(camera.position)
 table.worldToLocal(p);cup.position.lerpVectors(origin,p,k);cup.position.y+=sin(PI*k)*.29
 cup.quaternion.identity().slerp(camera.quaternion,k);reveal+=((full?0:1)-reveal)*(1-Math.exp(-dt*4.3));cup.rotateX((.55+.48*(1-full)+reveal*.25)*k+tilt*(.69-.36*(1-full)-.25*reveal))
 if(full&&held&&aim>.2&&tilt>.2&&up>.94){
  const amount=Math.min(auto||full,dt*(tilt-.2)*.51)
  auto=Math.max(0,auto-amount)
  full=Math.round(Math.max(0,full-amount)*1e8)/1e8
  if(full<.0001)full=0
  if(t-last>.44){last=t;voice(null)}
  if(!full){$('sip').textContent='再来一杯';auto=aim=0}
 }
 if(held)$('level').textContent=full?'热可可  '+Math.max(1,Math.round(full*100))+'%':'喝完啦'
 liquid();if(!up)returning=false
}

// Exterior: real snowdrifts, eaves and lit dormers, batched by finish.
const village=group(room)
const exterior=alpine({village,room,light,point,glow,tasks,receivers})
const sky=new T.MeshBasicMaterial({toneMapped:false}),backdrop=mesh(room,new T.PlaneGeometry(174,98),sky,3,3,-55)
let seed=414;function random(){seed=seed*16807%2147483647;return seed/2147483647}
const palette=[['#06132d','#315983','#e6b5aa','#a3caff'],['#342a54','#e88069','#ffd691','#ffca90'],['#061229','#08465b','#8292c5','#85ede9'],['#5a97cb','#a2ceef','#fff2ce','#ffffda']]
const skies=palette.map(([a,b,c],i)=>tex((ctx,w,h)=>{
 const grad=ctx.createLinearGradient(0,0,0,h);grad.addColorStop(0,a);grad.addColorStop(.21,a);grad.addColorStop(.37,b);grad.addColorStop(.491,c);grad.addColorStop(1,b)
 ctx.fillStyle=grad;ctx.fillRect(0,0,w,h)
 if(i===2)for(let x=0;x<w;x++){
  let base=h*(.365+.038*sin(x*.018)+.012*cos(x*.035))
  const band=ctx.createLinearGradient(x,base,x,base-h*(.13+.06*random()))
  band.addColorStop(0,'#9bffe000');band.addColorStop(.08,'#62ffccff');band.addColorStop(.36,'#32deb590');band.addColorStop(1,'#b980ff00')
  ctx.fillStyle=band;ctx.fillRect(x,0,1,base)
 }
 if(i!==3)for(let j=0;j<2500;j++){ctx.fillStyle=i===1?'#fff7de66':'#fff8decc';ctx.fillRect(random()*w,random()*h*.49,random()*2,1.4)}
},2048,1280))
const moon=ball(room,new T.MeshBasicMaterial({color:'#fff2ca',toneMapped:false}),6.96,6.13,-13,.82)
const halo=glow(room,6.36,5.2,-12.9,6.2)
// Wiping changes only the glass opacity.
const mist=tex((g,w,h)=>{
 const wash=g.createLinearGradient(0,0,0,h)
 wash.addColorStop(0,'#b1c9e152');wash.addColorStop(.48,'#ccdfeb70');wash.addColorStop(1,'#dae8f5aa')
 g.fillStyle=wash;g.fillRect(0,0,w,h)
 for(let j=0;j<4200;j++){
  const x=Math.random()*w,y=Math.random()*h
  const edge=Math.min(x,w-x,y,h-y)/w
  g.fillStyle=edge<.06?'#f2fbff38':'#f2fbff13'
  g.beginPath();g.arc(x,y,Math.random()*(edge<.06?4:2),0,7);g.fill()
 }
},448,544)
const glass=mesh(win,new T.PlaneGeometry(2.22,2.72),new T.MeshBasicMaterial({transparent:true,map:mist,depthWrite:false,toneMapped:false}),0,0,-.053,1,1,1,false)
glass.renderOrder=5
let stroke=null
function rub(p,q){
 const g=mist.image.getContext('2d')
 g.save();g.globalCompositeOperation='destination-out'
 g.lineCap='round';g.lineWidth=79;g.shadowColor='#000';g.shadowBlur=12
 g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x+.01,q.y);g.stroke();g.restore()
 mist.needsUpdate=true
}
// A shallow, two-tone inscription on the inside face of the lower wooden rail.
const mark=tex((g,w,h)=>{
 g.font='bold italic 97px Georgia,serif';g.textAlign='center';g.textBaseline='middle'
 g.fillStyle='#f1c482';g.fillText(digits[2],w/2+2,h/2+3)
 g.fillStyle='#361702';g.fillText(digits[2],w/2,h/2)
},128,128)
const stamp=mesh(win,new T.PlaneGeometry(.132,.132),new T.MeshBasicMaterial({map:mark,transparent:true,depthWrite:false,toneMapped:false}),.59,-.49,.044,1,1,1,false)
stamp.renderOrder=6
function wipeGlass(e,start,move){
 if(mode&&mode!=='view')return false
 if(!start&&stroke?.id!==e.pointerId)return false
 ray(e)
 const hit=caster.intersectObject(glass,false)[0]
 if(start&&!hit)return false
 const p=hit&&{x:hit.uv.x*448,y:(1-hit.uv.y)*544}
 if(start){
  stroke={id:e.pointerId,prev:p,x:e.clientX,y:e.clientY,moved:false}
  canvas.setPointerCapture(e.pointerId);wakeScene()
 }else if(move){
  if(Math.hypot(e.clientX-stroke.x,e.clientY-stroke.y)>4)stroke.moved=true
  if(stroke.moved&&p)rub(stroke.prev||p,p)
  stroke.prev=p
 }else{
  if(!stroke.moved&&e.type==='pointerup'&&!mode)look()
  stroke=null
 }
 e.stopImmediatePropagation();return true
}
let view=0,white=false
const names=['月夜雪村','黄昏初雪','极光松林','冬日暖阳']
function update(){
 sky.map=skies[view];sky.needsUpdate=true
 exterior.step(view,white,performance.now()*.001)
 moon.position.set(...[[10.7,11.2,-26],[-4.1,9.8,-26],[11.15,11.34,-26],[11.9,10.8,-26]][view]);halo.position.copy(moon.position);halo.position.z+=.2
 moon.material.color.set(view===3?'#fff9dc':view===1?'#ffde93':'#ffefca');moon.visible=halo.visible=!white
 sky.map=white?null:skies[view];sky.color.set(white?'#b9bec4':view===0?'#b3bee0':'#ffffff')
 if(mode==='view'){
  tools(names.map((n,i)=>action('sky'+i,n)).join('')+action('snow','雪量')+action('back','返回全景'))
  names.forEach((_,i)=>{$('sky'+i).onclick=()=>{view=i;white=false;update()};$('sky'+i).setAttribute('aria-pressed',i===view)})
  $('snow').onclick=snowfall;$('back').onclick=leave
 }
}
update()
function look(){if(mode){if(mode==='view'){view=(view+1)%names.length;update()}return}
 wakeScene();mode='view';travel('vista');update()}
pick(win,'看窗景',look);$('vista').onclick=look
const lamp=group(win,-.78,.87,.23)
cylinder(lamp,brass,0,.275,0,.009,.54)
const pendant=star(lamp,brass,0,0,0,.178),aura=glow(lamp,0,0,.1,1.2)
const lampLight=point(room,'#ffb75a',0,2.58,3.44,-4.04,3.7)
point(room,'#ffae54',2.15,-1.8,.53,-2.5,2.95)
shadow(room,1.38,.073,.35,3.42,2.44).material.opacity=.56
shadow(room,-1,.072,-1.34,1.37,1.18).material.opacity=.53

const labels=['摇摇木马','雪橇','松树'],items=[],orig=new Map(),caster=new T.Raycaster()
const slots=[[-2.07,.56],[-1.73,1.24],[-1.68,-.32]]
let drag=null,plain=false,litUp=false
function build(i){
 const p=group(room);p.visible=false
 if(i===0){
  const chestnut=mat('#b54b23',.37),mane=mat('#492115',.62),ruby=mat('#af1225',.27),teal=mat('#09625a',.33)
  for(const z of [-.117,.117]){
   const path=[[-.423,.142,z],[-.325,.078,z],[0,.033,z],[.325,.078,z],[.423,.142,z]]
   tube(p,ruby,path,.033);tube(p,brass,path.map(([x,y,z])=>[x,y,z*1.25]),.008)
   for(const side of [-1,1]){
    ball(p,brass,.425*side,.141,z,.036)
    tube(p,chestnut,[[.128*side,.356,z*.59],[.177*side,.244,z*.86],[.243*side,.093,z]],.045)
    oval(p,mane,.245*side,.104,z,.06,.047,.049)
    cylinder(p,brass,side*.23,.14,z,.052,.021)
   }
  }
  for(const x of [-.236,.236])tube(p,brass,[[x,.071,-.117],[x,.071,0],[x,.071,.117]],.017)
  oval(p,chestnut,0,.383,0,.266,.139,.126)
  oval(p,chestnut,.176,.502,0,.106,.208,.1).rotation.z=-.33
  oval(p,chestnut,.26,.652,0,.147,.099,.093).rotation.z=-.37
  oval(p,timber,.362,.601,0,.078,.067,.077)
  for(const side of [-1,1]){
   oval(p,chestnut,.197,.742,.046*side,.03,.072,.021).rotation.z=.23
   ball(p,coal,.27,.674,.089*side,.018);ball(p,brass,.276,.681,.102*side,.006)
   tube(p,ruby,[[.174,.639,side*.073],[.27,.615,side*.093],[.352,.592,side*.069]],.012)
   ball(p,brass,.332,.599,.081*side,.016)
   round(p,teal,-.032,.402,.111*side,.213,.139,.042,.018)
   star(p,brass,-.032,.397,.135*side,.045)
   tube(p,brass,[[-.136,.346,.139*side],[-.032,.327,.139*side],[.068,.346,.139*side]],.008)
  }
  for(let j=0;j<7;j++)oval(p,mane,.159-.013*j,.697-.032*j,0,.063,.047,.075)
  for(let j=-1;j<=1;j++)tube(p,mane,[[-.203,.421,0],[-.306,.413,j*.03],[-.328,.296,j*.04],[-.401,.239,j*.029]],.026)
  oval(p,ruby,-.026,.495,0,.154,.048,.131)
  tube(p,brass,[[.161,.57,-.15],[.161,.57,0],[.161,.57,.15]],.014)
  for(const side of [-1,1])ball(p,brass,.161,.57,.15*side,.022)
 }else if(i===1){
  for(let s of [-1,1]){
   tube(p,brass,[[-.32,.03,s*.136],[-.12,.023,s*.136],[.291,.023,s*.136],[.382,.099,s*.136],[.332,.131,s*.136]],.019)
   for(let x of [-.2,.18])cylinder(p,brass,x,.082,s*.136,.016,.125)
   round(p,scarlet,-.025,.197,s*.154,.59,.119,.037,.017)
  }
  for(let j=-2;j<=2;j++)round(p,timber,0,.145,j*.062,.587,.039,.058,.009)
  round(p,scarlet,-.268,.277,0,.059,.259,.33,.024).rotation.z=.23
  for(let j=0;j<2;j++){let x=-.115+.229*j;round(p,j?pine:scarlet,x,.269,0,.2,.216,.236,.013);box(p,brass,x,.27,0,.045,.224,.239);box(p,brass,x,.27,0,.204,.221,.043);for(let s of [-1,1])mesh(p,new T.TorusGeometry(.032,.008,8,20),brass,x+s*.031,.402,0).scale.y=.61}
 }else if(i===2){
  cylinder(p,timber,0,.113,0,.084,.224)
  for(let j=0;j<4;j++){
   let r=.255-.042*j,y=.295+j*.127
   mesh(p,new T.ConeGeometry(r,.32,24),pine,0,y,0)
   const skirt=new T.ConeGeometry(r*.95,.31,48,3),attr=skirt.attributes.position
   for(let n=0;n<attr.count;n++){
    const x=attr.getX(n),z=attr.getZ(n),a=Math.atan2(z,x)
    attr.setY(n,attr.getY(n)+Math.hypot(x,z)*.066*Math.sin(a*12+j))
   }
   skirt.computeVertexNormals();mesh(p,skirt,mat(j%2?'#168051':'#0a633d'),0,y+.014,0)
   for(let k=0;k<16;k++)ball(p,brass,.83*r*sin(k*PI/8),y-.086+.015*sin(k*PI/4),.83*r*cos(k*PI/8),.01)
   for(let k=0;k<7;k++)ball(p,k%2?scarlet:brass,.9*r*sin(k*.898),y-.131,.9*r*cos(k*.898),.025)
  }
  star(p,brass,0,.862,0,.088)
 }
 p.traverse(o=>{if(o.isMesh)orig.set(o,o.material)})
 shadow(p,0,.008,0,i===1?1.06:.79,.62).material.opacity=.66
 p.rotation.y=i===0?-.28:i===1?-.42:.36;items.push(p)
}
labels.forEach((_,i)=>build(i))
function floor(x,z){return x>=-3&&x<=2.4&&z>=-2.8&&z<=1.23?.071:.006}
function place(p,x,z){
 if(Math.hypot(x+2.92,z-.07)<.82)return false
 x=clamp(x,-4.6,4.6);z=clamp(z,-3.44,3.85)
 if(Math.abs(x-1.25)<.61&&Math.abs(z-.5)<.46)return false
 if(x>-.04&&x<2.66&&z>-.66&&z<1.33)return p.position.set(clamp(x,.39,2.23),.735,clamp(z,-.23,.87)),true
 if((z<-.49&&x>1.56)||(x< -1.5&&z<-.58)||(x> -1.61&&x<-.44&&z<-.75&&z> -2.1)||(z< -2.84&&Math.abs(x)<1.8))return false
 p.position.set(x,floor(x,z),z);return true
}
function lampState(on){litUp=on;pendant.material=on?lit:brass;aura.visible=on;lampLight.intensity=on?3.4:0}
lampState(false)
pick(lamp,'星灯',()=>{if(!items.every(p=>p.visible))return arrange();lampState(!litUp);chime()})
function save(){try{localStorage.setItem('snowRoom9',JSON.stringify(items.map(p=>p.visible?[p.position.x,p.position.z,p.rotation.y]:null)))}catch{}}
let stored=null
try{stored=JSON.parse(localStorage.getItem('snowRoom9'))}catch{}
items.forEach((p,i)=>{
 const saved=stored?.[i],old=[[-1.62,.51],[-.71,.59],[-1.37,-.39]][i]
 // Only migrate untouched default coordinates. Keep every user move and rotation.
 const v=saved&&saved[0]===old[0]&&saved[1]===old[1]?[...slots[i],saved[2]]:saved
 if(stored&&v===null)return
 if(Array.isArray(v)&&v.length===3&&v.every(Number.isFinite)&&place(p,v[0],v[1]))p.rotation.y=v[2]
 else place(p,...slots[i])
 p.visible=true
})
lampState(items.every(p=>p.visible))
function paint(){orig.forEach((m,o)=>o.material=plain?clay:m)}
function tray(){
 let count=items.filter(p=>p.visible).length
 tools('<span>星灯 '+count+'/'+items.length+'</span>'+labels.map((n,i)=>action('toy'+i,(items[i].visible?'✓ ':'＋ ')+n)).join('')+action('back','返回全景'))
 labels.forEach((n,i)=>$('toy'+i).onclick=()=>{
  const p=items[i];p.visible=!p.visible
  if(p.visible){place(p,...slots[i]);chime()}
  lampState(items.every(m=>m.visible));save();tray()

 })
 $('back').onclick=leave;
}
function arrange(){if(mode)return;mode='edit';wakeScene();travel('layout');tray()}
$('layout').onclick=arrange
function leave(){
 if(mode==='cup'){returning=true;held=false;auto=aim=0;down=null}
 else{white=plain=false;update();paint()}
 mode='';tools('');drag=null;stroke=null;travel('home')
}
function ray(e){caster.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-2*e.clientY/innerHeight},camera);return caster.ray}
function ground(e,height){return ray(e).intersectPlane(new T.Plane(V(0,1,0),-height),V())}
function capture(e){
 let start=e.type==='pointerdown',move=e.type==='pointermove'
 if(!drag&&wipeGlass(e,start,move))return
 if(mode==='edit'&&!drag&&!start){e.stopImmediatePropagation();return}
 if(mode==='cup'){
  e.stopImmediatePropagation()
  if(start){canvas.setPointerCapture(e.pointerId);audio();down={y:e.clientY,id:e.pointerId};auto=0}
  else if(down?.id===e.pointerId){
   if(move)aim=clamp((down.y-e.clientY)/Math.min(220,innerHeight*.32),0,1)
   else{down=null;aim=0}
  }
  return
 }
 if(mode==='view')return
 if(start){
  ray(e);const hit=caster.intersectObjects(items.filter(p=>p.visible),true).find(h=>orig.has(h.object))
  if(!hit){if(mode==="edit")e.stopImmediatePropagation();return}
  let p=hit.object;while(!items.includes(p))p=p.parent
  const v=ground(e,p.position.y);if(!v)return
  drag={p,id:e.pointerId,x:e.clientX,y:e.clientY,dy:p.position.y,offset:p.position.clone().sub(v),moved:false}
  canvas.setPointerCapture(e.pointerId);wakeScene()
 }
 if(drag?.id!==e.pointerId)return
 e.stopImmediatePropagation()
 if(move){
  if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5)drag.moved=true
  if(drag.moved){let v=ground(e,drag.dy)?.add(drag.offset);if(v)place(drag.p,v.x,v.z)}
 }else if(!start){
  if(!drag.moved&&e.type==='pointerup'){
   drag.p.rotation.y+=PI/4
  }
  save();drag=null
 }
}
for(const type of ['pointerdown','pointermove','pointerup','pointercancel'])canvas.addEventListener(type,capture,true)
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&mode)leave()})
return {cupLight(v){roomBounce.value=v},leave,props:items,project:exterior.project,get busy(){return !!mode},step(dt,t){exterior.step(view,white,t);cupStep(dt,t);aura.material.opacity=.79+.14*sin(t*3);if(view===2&&!white)sky.map.offset.x=.026*sin(t*.18)},meow:voice,stopMeow:calls.stop}
}
