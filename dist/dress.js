// Original files and small tree textures stay in this browser. No remote album or network writes.
export function dress({T,room,canvas,camera,group,mesh,mat,box,ball,cylinder,shadow,chime,travel,wakeScene,games,dlg,pic,words,buttons,letters,original,parts}){
 const D=document,$=id=>D.getElementById(id),V=(...x)=>new T.Vector3(...x),clamp=T.MathUtils.clamp
 let resolvePhotos;const restored=new Promise(ok=>resolvePhotos=ok),decodes=[]
 const tray=$('garland'),list=[],caster=new T.Raycaster(),root=group(room)
 const ivory=mat('#fff3da'),brass=mat('#edb851',.27,.48)
 const colors=['#da2942','#ffbf43','#0bbcab','#b44881','#578cfe','#f68247']
 const homes=[[-4.19,-.86],[-3.85,-.74],[-3.48,-.69],[-3.07,-.66],[-2.72,-.71],[-2.39,-.68]]
 const defaults=[[-.44,1.56],[.86,1.97],[.06,2.66]]
 let open=false,moving=null,selected=null,db,serial=0,ready=false,changed=false
 const treeButton=$('decorate')
 function write(){
  thumbnails()
  changed=true
  if(!db||!ready)return
  try{
   const tx=db.transaction('tree','readwrite')
   tx.objectStore('tree').put(list.map(o=>o.data),'decor')
   tx.onabort=()=>{$('storage').hidden=false}
  }catch{$('storage').hidden=false}
 }
 function spot(a,y){
  let r=1.47*Math.pow(1-y/3.62,.9)+.24
  return V(-3.21+Math.sin(a)*r,y,-2.98+Math.cos(a)*r)
 }
 function settle(o){
  const {a,y,home}=o.data
  if(y===0){
   const [x,z]=homes[home];o.p.position.set(x,.141,z);o.p.rotation.set(.05,.22,home%2?.33:-.27)
  }else{
   o.p.position.copy(spot(a,y));o.p.rotation.set(0,.24+a*.36,.095*Math.sin(5*a+2*y))
  }
  if(o.shade)o.shade.visible=!y
  o.time=performance.now()*.001
 }
 function texture(o,source){
  const d=o.data
  const tex=source?new T.Texture(source):original.clone()
  tex.colorSpace=T.SRGBColorSpace
  if(!source){
   parts.push(tex)
   tex.repeat.set(.213,.336);tex.offset.set([.39,.727,.014][d.sample],[.31,.59,.31][d.sample])
  }else{
   const ratio=source.width/source.height
   tex.repeat.set(Math.min(1,1/ratio),Math.min(1,ratio))
   tex.offset.set((1-tex.repeat.x)/2,(1-tex.repeat.y)/2)
  }
  if(tex.image)tex.needsUpdate=true
  o.face.material.map?.dispose();o.face.material.map=tex;o.face.material.needsUpdate=true
 }
 function make(d,img){
  const p=group(root),o={p,data:d,seed:++serial}
  list.push(o);p.userData.pendant=o
  if(d.kind==='pic'){
   box(p,ivory,0,0,0,.442,.514,.026)
   box(p,brass,0,.264,0,.042,.11,.044)
   mesh(p,new T.TorusGeometry(.047,.007,6,20),brass,0,.31,0)
   o.face=mesh(p,new T.PlaneGeometry(.39,.39),new T.MeshBasicMaterial({toneMapped:false}),0,.033,.015)
   if(img||!d.url)texture(o,img)
   else{let photo=new Image();const expected=d.url;decodes.push(new Promise(ok=>{photo.onload=()=>{if(d.url===expected)texture(o,photo);ok()};photo.onerror=()=>{texture(o,null);ok()}}));photo.src=d.url}
  }else{
   const c=colors[d.home],m=mat(c,.2,.34,{emissive:c,emissiveIntensity:.25})
   ball(p,m,0,0,0,.126);cylinder(p,brass,0,.124,0,.039,.045)
   mesh(p,new T.TorusGeometry(.035,.007,6,18),brass,0,.168,0)
   for(let j of [-1,1])mesh(p,new T.TorusGeometry(.12,.005,6,28),brass,0,.043*j,0).rotation.x=Math.PI/2
   for(let j=0;j<8;j++)box(p,ivory,.125*Math.sin(j*Math.PI/4),0,.125*Math.cos(j*Math.PI/4),.023,.023,.012).rotation.set(0,j*Math.PI/4,.785)
   let [x,z]=homes[d.home];o.shade=shadow(room,x,.073,z,.41,.36);o.shade.material.opacity=.5
  }
  settle(o);return o
 }
 const priorCaptions=["愿每个冬天，都有人为你留一扇亮着灯的窗。", "如果明早积了雪，我们就出门走走。", "等你回来，壁炉还暖着，猫也在。"]
 function reset(){
  for(let i=0;i<3;i++)make({kind:'pic',sample:i,a:defaults[i][0],y:defaults[i][1],caption:letters[i]})
  homes.forEach((_,home)=>make({kind:'orb',home,y:0,a:0}))
 }
 reset();thumbnails()
 try{
  const op=indexedDB.open('ChristmasBranches',1)
  op.onupgradeneeded=()=>op.result.createObjectStore('tree')
  op.onsuccess=()=>{
   db=op.result;let r=db.transaction('tree').objectStore('tree').get('decor')
   r.onsuccess=()=>{
    ready=true
    if(changed){write();resolvePhotos();return}
    if(Array.isArray(r.result)&&!moving&&!dlg.open){
     list.splice(0).forEach(o=>{o.p.removeFromParent();o.shade?.removeFromParent()});r.result.forEach(d=>{
      if(d.kind==='pic'&&Number.isInteger(d.sample)&&d.caption===priorCaptions[d.sample])d.caption=letters[d.sample]
      make(d)
     });thumbnails()
    }
    resolvePhotos(Promise.all(decodes))
   }
   r.onerror=()=>resolvePhotos()
  }
  op.onblocked=op.onerror=()=>{$('storage').hidden=false;resolvePhotos()}
 }catch{$('storage').hidden=false;resolvePhotos()}
 function start(){
  if(games.busy)return
  wakeScene();open=true;D.body.classList.add('dressing');tray.hidden=false;$('markers').hidden=true;$('hint').textContent='找彩蛋';travel('tree')
 }
 function finish(){open=false;tray.hidden=true;D.body.classList.remove('dressing');travel('home')}
 treeButton.onclick=start;$('dressDone').onclick=finish
 $('putDown').onclick=()=>{list.forEach(o=>{if(o.data.kind==='orb'){o.data.y=0;settle(o)}});chime();write()}
 function best(){
  const choices=[]
  for(let y of [1.21,1.72,2.27,2.83,3.15])for(let a of [-.74,-.23,.23,.68,1.03]){
   const p=spot(a,y)
   choices.push({a,y,space:Math.min(...list.filter(o=>o.data.y).map(o=>o.p.position.distanceTo(p)))})
  }
  return choices.sort((a,b)=>b.space-a.space)[0]
 }
 function stylePhoto(el,d){
  el.style.backgroundImage=d.url?'url('+d.url+')':'url(hearth.webp)'
  el.style.backgroundSize=d.url?(el===pic?'contain':'cover'):'auto 298%'
  el.style.backgroundPosition=d.url?'center':['49% 54%','92% 11%','2% 54%'][d.sample]
 }
 function thumbnails(){
  const strip=$('thumbnails');strip.replaceChildren()
  list.filter(o=>o.data.kind==='pic').forEach((o,i)=>{
   const b=D.createElement('button');b.type='button';b.setAttribute('aria-label','编辑照片 '+(i+1))
   stylePhoto(b,o.data);b.onclick=()=>show(o);strip.append(b)
  })
 }
 const zoom=D.createElement('dialog')
 zoom.id='photoZoom'
 zoom.innerHTML='<button aria-label="关闭大图">×</button><button class="photoHome" data-panorama>返回全景</button><div><img alt="树上的照片"></div><small></small>'
 D.body.append(zoom)
 const large=zoom.querySelector('img'),stage=large.parentNode
 let localURL
 zoom.querySelector('button').onclick=()=>zoom.close()
 zoom.onclose=()=>{large.removeAttribute('src');if(localURL)URL.revokeObjectURL(localURL);localURL=null}
 large.onload=()=>zoom.querySelector('small').textContent=large.naturalWidth+' × '+large.naturalHeight+'  ·  轻点缩放'
 large.onclick=()=>{stage.classList.toggle('pixels');stage.scrollLeft=(stage.scrollWidth-stage.clientWidth)/2;stage.scrollTop=(stage.scrollHeight-stage.clientHeight)/2}
 pic.onclick=()=>{
  const d=selected?.data;if(!d?.url)return
  stage.classList.remove('pixels')
  large.src=d.original?(localURL=URL.createObjectURL(d.original)):d.url
  zoom.showModal()
 }
 function nativePicker(label,o){
  const el=D.createElement('label');el.className='albumPicker'
  const text=D.createElement('span');text.textContent=label
  const input=D.createElement('input');input.type='file';input.accept='image/*'
  input.setAttribute('aria-label',label);input.id=o?'replaceFromGallery':'addFromGallery'
  el.append(text,input)
  input.onchange=async()=>{
   const file=input.files?.[0];if(!file)return
   input.value='';input.disabled=true;text.textContent='读取中…'
   const path=URL.createObjectURL(file)
   try{
    const img=new Image()
    await new Promise((ok,fail)=>{img.onload=ok;img.onerror=fail;img.src=path})
    const c=D.createElement('canvas'),k=Math.min(1,1280/Math.max(img.naturalWidth,img.naturalHeight))
    c.width=Math.max(1,Math.round(img.naturalWidth*k));c.height=Math.max(1,Math.round(img.naturalHeight*k))
    const ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';ctx.fillStyle='#f6ead1';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height)
    const url=c.toDataURL('image/jpeg',.94)
    if(!url.startsWith('data:image/'))throw Error('image')
    if(o){
     if(!list.includes(o))return
     texture(o,c);Object.assign(o.data,{url,original:file})
     if(dlg.open&&selected===o){stylePhoto(pic,o.data);pic.hidden=false;words.hidden=true;$('flipPic').textContent='背面留言';$('openLarge').hidden=false}
    }else{
     const {a,y}=best();make({kind:'pic',caption:'',url,a,y,original:file},c)
     if(!open)start()
    }
    wakeScene();write();text.textContent=label
   }catch{ text.textContent='无法读取，试试 JPG 或 PNG' }
   finally{URL.revokeObjectURL(path);input.disabled=false}
  }
  return el
 }
 $('morePhoto').replaceWith(nativePicker('＋ 添加照片',null))
 function show(o){
  selected=o;let d=o.data;pic.hidden=false;words.hidden=true;buttons.replaceChildren()
  D.querySelector('h2').textContent='树上的照片'
  stylePhoto(pic,d)
  function add(name,fn){let b=D.createElement('button');b.textContent=name;b.onclick=fn;buttons.append(b);return b}
  buttons.append(nativePicker('从相册换照片',o))
  const see=add('看大图',pic.onclick);see.id='openLarge';see.hidden=!d.url
  const flip=add('背面留言',()=>{
   if(!pic.hidden){
    const area=D.createElement('textarea');area.rows=5;area.placeholder='写下这一刻…';area.value=d.caption||''
    area.oninput=()=>{d.caption=area.value};area.onchange=write
    words.replaceChildren(area);words.hidden=false;pic.hidden=true;flip.textContent='看照片';area.focus()
   }else{pic.hidden=false;words.hidden=true;flip.textContent='背面留言';write()}
  })
  flip.id='flipPic'
  const drop=add('取下',()=>{if(drop.textContent==='取下'){drop.textContent='确认取下';return}
   list.splice(list.indexOf(o),1);o.p.removeFromParent();o.face.material.map?.dispose();o.face.material.dispose();dlg.close();write();wakeScene()
  })
  const small=D.createElement('small');small.textContent='照片和留言仅保存在此浏览器';buttons.append(small)
  dlg.showModal()
  dlg.scrollTop=0
 }
 dlg.addEventListener('close',()=>{selected=null;write()})
 function near(x,y){
  const v=V();let dist=Infinity,result=null
  for(let h=.95;h<=3.28;h+=.045)for(let a=-1.07;a<=1.32;a+=.044){
   v.copy(spot(a,h)).project(camera)
   if(v.z>=1)continue
   let d=Math.hypot(x-(1+v.x)*innerWidth/2,y-(1-v.y)*innerHeight/2)
   if(d<dist){dist=d;result={a,y:h}}
  }
  return dist<Math.max(52,innerHeight*.105)?result:null
 }
 function handle(e){
  if(games.busy||dlg.open||zoom.open)return
  if(e.type==='pointerdown'){
   if(moving||e.button!==0)return
   caster.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},camera)
   const hit=caster.intersectObject(root,true)[0]
   if(!hit)return
   let p=hit.object;while(!p.userData.pendant)p=p.parent
   moving={o:p.userData.pendant,id:e.pointerId,x:e.clientX,y:e.clientY,drag:false}
   wakeScene();canvas.setPointerCapture(e.pointerId)
  }
  if(!moving||e.pointerId!==moving.id)return
  e.stopImmediatePropagation()
  const {o,x,y}=moving,d=o.data
  if(e.type==='pointermove'){
   if(Math.hypot(e.clientX-x,e.clientY-y)>(e.pointerType==='touch'?14:6))moving.drag=true
   if(!moving.drag)return
   const result=near(e.clientX,e.clientY);moving.result=result
   if(result)o.p.position.copy(spot(result.a,result.y))
   else o.p.position.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight,0).unproject(camera).sub(camera.position).normalize().multiplyScalar(2.6).add(camera.position)
   if(o.shade)o.shade.visible=false
   o.p.scale.setScalar(result?1.09:.94)
  }else if(e.type!=='pointerdown'){
   const m=moving;moving=null;o.p.scale.setScalar(1)
   if(e.type==='pointerup'){
    if(m.drag){
     if(m.result){Object.assign(d,m.result);chime()}
     else if(d.kind==='orb')d.y=0
    }else if(d.kind==='pic')return show(o)
    else{if(d.y)d.y=0;else{let {a,y}=best();Object.assign(d,{a,y})}chime()}
    write()
   }
   settle(o)
  }
 }
 for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])window.addEventListener(type,e=>{if(e.target===canvas)handle(e)},true)
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&open&&!dlg.open)finish()})
 if(new URLSearchParams(location.search).has('album'))setTimeout(start,0)
 return {ready:restored,step(t){for(const o of list)if(o.data.y&&moving?.o!==o){
  const dt=Math.max(0,t-o.time)
  o.p.rotation.z=.09*Math.sin(5*o.data.a+2*o.data.y)+.013*Math.sin(t*1.42+o.seed)+.27*Math.exp(-dt*2.6)*Math.sin(dt*10)
 }}}
}
