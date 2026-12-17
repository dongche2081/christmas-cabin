// A small local reflection map keeps the metal readable when room IBL is off.
function foundry(T){
 const w=256,h=128,data=new Uint8Array(w*h*4)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const a=x/w*Math.PI*2,b=(y/h-.5)*Math.PI
  const soft=(d,r)=>Math.exp(-Math.pow(d/r,2))
  const sky=.055+.17*soft(b-.69,.66)
  const window=soft(Math.sin(a+.9),.22)*soft(b-.18,.68)
  const side=.64*soft(Math.sin(a-.26),.12)*soft(b-.32,.51)
  const rail=.46*soft(b+.31,.12)
  const c=sky+window+side+rail
  data.set([Math.min(255,255*c),Math.min(255,255*(c-rail*.28)),Math.min(255,255*(c-rail*.51-side*.09)),255],4*(y*w+x))
 }
 const env=new T.DataTexture(data,w,h)
 env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true
 return (color,roughness)=>new T.MeshStandardMaterial({
  color,roughness,metalness:.91,envMap:env,envMapIntensity:1.32,side:T.DoubleSide,vertexColors:true
 })
}
function finishCopper(T,obj){
 const p=obj.geometry.attributes.position,colors=new Float32Array(p.count*3)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const t=.5+.24*Math.sin(x*4.6+z*6.7)*Math.cos(y*5.8)+.16*Math.sin(21*x-14*y+9*z)+.09*Math.sin(47*z+24*x)
  const k=(.63+.44*t)*Math.min(1,.55+.24*Math.hypot(x-.95,y-5,z+1.5))
  colors.set([k,k*(.89+.16*t),k*(.91+.13*t)],3*i)
 }
 obj.geometry.setAttribute('color',new T.BufferAttribute(colors,3))
 obj.material.userData.keepMetal=true
}
export function install({T,reader,tasks,room,mat,timber,group,pick,shadow,travel,wakeScene,stereo,later,binary}){
 const base=group(room,-2.92,.058,.07)
 base.rotation.y=1.08
 base.scale.setScalar(.143)
 shadow(room,-2.92,.073,.07,1.24,1.16)
 const platter=group(base)
 const bar=document.getElementById('phonobar')
 const button=bar.querySelector('[data-toggle]')
 const unsubscribe=stereo.subscribe(()=>{
  bar.querySelector('output').textContent=stereo.title
  button.textContent=stereo.on?'暂停':'播放'
 })
 window.addEventListener('pagehide',e=>{if(!e.persisted)unsubscribe()})
 bar.querySelector('[data-prev]').onclick=()=>stereo.control(-1)
 button.onclick=()=>stereo.control(0)
 bar.querySelector('[data-next]').onclick=()=>stereo.control(1)
 function bindVolume(input,label){
  input.oninput=()=>stereo.volume(Number(input.value)/100)
  stereo.subscribe(()=>{
   const value=Math.round(stereo.level*100)
   input.value=String(value)
   label.textContent=value+'%'
  })
 }
 bindVolume(bar.querySelector('input'),bar.querySelector('.percent'))
 tasks.push(later(()=>binary(reader,'./models/phonograph31.glb'),4).then(({scene})=>{
  const copper=foundry(T)
  const surfaces={
   bell:copper('#ac5e43',.39),
   brass:copper('#ce8260',.278),
   bronze:mat('#593526',.54,.38),walnut:timber.clone(),handle:mat('#69351a',.46),
   hub:copper('#b27555',.34),groove:mat('#392e37',.37,.19),
   vinyl:mat('#16141c',.27,.26),label:mat('#b32c27',.53)
  }
  surfaces.walnut.color.set('#c18457')
  for(const obj of [...scene.children]){
   obj.material=surfaces[obj.name]||surfaces.brass
   if(obj.material.vertexColors)finishCopper(T,obj)
   obj.receiveShadow=true
   if(obj.name==='label'){
    const c=document.createElement('canvas');c.width=c.height=256
    const ctx=c.getContext('2d');ctx.fillStyle='#8e2023';ctx.fillRect(0,0,256,256)
    ctx.strokeStyle=ctx.fillStyle='#ffe0a2';ctx.textAlign='center';ctx.font='bold 32px Georgia'
    ctx.fillText('N O Ë L',128,89);ctx.font='19px Georgia';ctx.fillText('✦    33    ✦',128,177)
    for(const r of [116,110,32]){ctx.beginPath();ctx.arc(128,128,r,0,7);ctx.stroke()}
    const pos=obj.geometry.attributes.position,uv=[]
    for(let i=0;i<pos.count;i++)uv.push(.5+pos.getX(i)/1.284,.5-pos.getZ(i)/1.284)
    obj.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    obj.material.color.set('#ffffff');obj.material.map=new T.CanvasTexture(c);obj.material.map.colorSpace=T.SRGBColorSpace
   }
   ;(['vinyl','label','groove'].includes(obj.name)?platter:base).add(obj)
  }
 }))
 pick(base,'留声机',hit=>{
  if(bar.hidden){wakeScene();travel('phono')}
  else if(hit?.name==='handle')stereo.play(1)
  else stereo.toggle()
 })
 return {base,bindVolume,show(v){bar.hidden=!v;document.body.classList.toggle('listening',v)},step(dt){if(stereo.spinning)platter.rotation.y-=dt*3.49}}
}
