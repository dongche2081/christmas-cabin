import {keyboard} from './panel.js?v=43'
import {later,binary,retry} from './stream.js?v=27'
import * as T from './vendor/three.module.js'
const digits='1225'
export function chest({reader,table,tasks,pick,shadow,chime,openMail,preview}){
 const $=id=>document.getElementById(id)
 const modal=document.createElement('dialog')
 modal.id='vault'
 modal.innerHTML='<div class="lockStage"><canvas></canvas><div class="digitKeys"></div></div><div class="lockTools"><button data-panorama>返回全景</button><button>开锁</button></div>'
 document.body.append(modal)
 const canvas=modal.querySelector('canvas'),[back,unlock]=modal.querySelectorAll('button'),slots=modal.querySelector('.digitKeys')
 const sc=new T.Scene(),eye=new T.OrthographicCamera(-2.67,2.67,2.1,-2.1,.01,40)
 const sun=new T.DirectionalLight(0xfff4de,2.2);sun.position.set(-2,5,3)
 sc.add(sun,new T.HemisphereLight(0xfff6e3,0xf4cca2,1.75))
 const pivot=new T.Group();table.add(pivot);pivot.scale.setScalar(.161);pivot.position.set(-.06,.709,.18);pivot.rotation.y=.035
 shadow(table,-.06,.711,.18,.94,.67)
 let rt,model,opened=false,animating=false
 let keys;const target=[0,0,0,0]
 function pivotPart(p,name,x,y,z){
  const node=model.getObjectByName(name),joint=new T.Group()
  joint.position.set(x,y,z);p.add(joint);node.position.copy(joint.position).multiplyScalar(-1);joint.add(node);return joint
 }
 const hinge=new T.Group();hinge.position.set(0,1.34,-1.36)
 let latch
 const loader=new T.TextureLoader()
 const maps=['american_walnut_veneer_diff.jpg','american_walnut_veneer_nor_gl.jpg']
 tasks.push(Promise.all([later(()=>binary(reader,'./models/coffer.glb'),2),
  later(()=>binary(reader,'./models/keys43.glb'),2),
  ...maps.map(n=>later(()=>retry(()=>loader.loadAsync('./textures/'+n)),4))
 ]).then(([{scene},{scene:plate},wood,grain])=>{
  model=scene
  wood.colorSpace=T.SRGBColorSpace
  for(const t of [wood,grain]){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4}
  const fibers=document.createElement('canvas');fibers.width=fibers.height=512
  const f=fibers.getContext('2d'),im=f.createImageData(512,512)
  for(let i=0;i<im.data.length;i+=4){const r=115+140*Math.random();im.data.set([r,r,r,255],i)}
  f.putImageData(im,0,0)
  const nap=new T.CanvasTexture(fibers);nap.wrapS=nap.wrapT=T.RepeatWrapping
  model.traverse(o=>{
   if(!o.isMesh)return
   if(o.material.name==='Intaglio')return
   const m=o.material,g=o.geometry,{position:p,normal:n}=g.attributes,uv=new Float32Array(2*p.count)
   const fabric=['Velvet','Cord','Stationery'].includes(m.name)
   for(let i=0;i<p.count;i++){
    uv[2*i]=.5+(Math.abs(n.getX(i))>.65?p.getZ(i):p.getX(i))*(fabric?.7:.216)
    uv[2*i+1]=.5+(Math.abs(n.getY(i))>.65?-p.getZ(i):p.getY(i))*(fabric?.7:.24)
   }
   g.setAttribute('uv',new T.BufferAttribute(uv,2))
   if(m.name==='Body'){
    m.color.setHex(0x896348);m.map=wood;m.roughness=.51;m.metalness=.01
    {m.normalMap=grain;m.normalScale.set(.4,.4)}
   }
   if(m.name==='Pearl'){m.color.setHex(0xbb935d);m.metalness=.62;m.roughness=.38}
   if(m.name==='Inlay'){m.color.setHex(0x573821);m.metalness=.51}
   if(m.name.startsWith('Cream'))m.color.setHex(0xecdabc)
   if(m.name==='Wax'){m.color.setHex(0x861628);m.roughness=.25}
   if(m.name==='Thread'){m.color.setHex(0xbc8644);m.metalness=.44}
   if(fabric){
    if(m.name==='Stationery'){m.map=nap;m.bumpMap=nap;m.bumpScale=.0015}
    else{
     const lining=new T.MeshPhysicalMaterial({color:m.name==='Cord'?0x8b2437:0x611125,map:nap,bumpMap:nap,bumpScale:.005,roughness:.94,sheen:.94,sheenColor:0xb66370,sheenRoughness:.62,side:T.DoubleSide})
     o.material=lining
    }
   }
   m.needsUpdate=true
  })
  for(let i=0;i<4;i++)model.getObjectByName('Wheel'+i)?.removeFromParent()
  const lid=model.getObjectByName('Lid')
  for(const part of [...lid.children])if(part.material?.name!=='Body')part.removeFromParent()
  if(preview){
   sc.background=null;sun.color.set(0xffffff);sun.intensity=2.05
   sc.children[1].color.set(0xffffff);sc.children[1].groundColor.set(0xd0c9c0);sc.children[1].intensity=1.52
   model.traverse(o=>{if(!o.isMesh)return
    const name=o.material.name
    o.material=new T.MeshStandardMaterial({color:({Body:0xd7d3ca,Inlay:0x96928a,Velvet:0xa29e96,Wax:0x85827c})[name]||0xf4f2ec,roughness:.76,side:T.DoubleSide})

   })

   back.textContent='重置';unlock.textContent='开锁'
  }
  keys=keyboard(lid,plate,wood,grain,!!preview)
  if(!preview)pivot.add(model.clone())
  sc.add(model);model.add(hinge)

  latch=pivotPart(model,'Latch',0,1.45,1.47)
  for(const node of [model.getObjectByName('Lid'),model.getObjectByName('Inner'),latch])hinge.attach(node)
  const letter=model.getObjectByName('Letter')
  letter.rotation.y=-.048
  canvas.onclick=()=>{if(opened)unlock.click()}
  $('vaultBtn').disabled=false
 }))
 function draw(k=0){
  if(!modal.open)return
  hinge.rotation.x=-k*1.78
  eye.position.set(0,10,1.03+k*6);eye.lookAt(0,1.55+k*.39,-k*.37);eye.zoom=1-k*.24;eye.updateProjectionMatrix()

  rt.render(sc,eye)
 }
 function show(){
  if(!model||!latch||modal.open)return
  if(!rt){rt=new T.WebGLRenderer({canvas,alpha:true,antialias:true});rt.setSize(1280,1006,false)}
  modal.showModal();modal.focus();draw(+opened)
 }
 $('vaultBtn').onclick=show;pick(pivot,'密码箱',show)
 back.onclick=()=>{
  if(!preview)return modal.close()
  if(animating)return
  opened=false;slots.hidden=false;latch.rotation.x=0;unlock.textContent='开锁'
  target.fill(0);target.forEach((_,i)=>change(i,0));draw()
 }
 const labels=['热可可','饼干','窗户','圣诞袜']
 function change(i,n){
  if(opened||animating)return
  const value=target[i]=(target[i]+n%10+10)%10
  const field=slots.children[i].children[1]
  if(keys){
   keys[i].set(value)
   const key=keys[i].keys[n>0?0:1]
   key.position.y=-.03;draw()
   clearTimeout(key.timer);key.timer=setTimeout(()=>{key.position.y=0;if(!animating)draw(+opened)},125)
  }
  field.textContent=value
  field.setAttribute('aria-valuenow',value)
 }
 labels.forEach((name,i)=>{
  const col=document.createElement('div')
  const up=document.createElement('button'),field=document.createElement('span'),down=document.createElement('button')
  field.tabIndex=0;field.textContent='0';field.setAttribute('role','spinbutton');field.setAttribute('aria-label',name)
  for(const [key,v] of Object.entries({min:0,max:9,now:0}))field.setAttribute('aria-value'+key,v)
  for(const [button,n] of [[up,1],[down,-1]]){
   button.setAttribute('aria-label',name+(n>0?'加一':'减一'))
   button.onclick=()=>change(i,n)
  }
  col.append(up,field,down);slots.append(col)
  let contact=null
  field.onpointerdown=e=>{
   if(contact)return
   field.setPointerCapture(e.pointerId)
   contact={id:e.pointerId,y:e.clientY}
  }
  field.onpointermove=e=>{
   if(e.pointerId!==contact?.id)return
   const step=34,n=Math.trunc((contact.y-e.clientY)/step)
   if(n){change(i,n);contact.y-=n*step}
  }
  field.onpointerup=field.onpointercancel=field.onlostpointercapture=()=>contact=null
  field.onkeydown=e=>{
   if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();change(i,e.key==='ArrowUp'?1:-1)}
   else if(/^[0-9]$/.test(e.key)){e.preventDefault();change(i,Number(e.key)-target[i])}
  }
 })
 unlock.onclick=()=>{
  if(opened){
   if(preview)return back.click()
   if(animating)return
   animating=true;const t0=performance.now(),letter=model.getObjectByName('Letter')
   function pull(t){
    const u=Math.min(1,(t-t0)/680);letter.position.y=u*.72;letter.position.z=u*.64;letter.rotation.x=.38*u;draw(1)
    if(u<1)requestAnimationFrame(pull)
    else{letter.position.set(0,0,0);letter.rotation.x=0;animating=false;if(modal.open){modal.close();openMail()}}
   }
   requestAnimationFrame(pull);return
  }
  if(animating)return

  if(target.map(v=>(v%10+10)%10).join('')!==(preview?'1216':digits)){
   modal.animate([0,-7,6,-4,0].map(x=>({transform:'translateX('+x+'px)'})),{duration:340});return
  }
  chime();animating=true;slots.hidden=true;unlock.disabled=true
  const start=performance.now()
  function lift(t){
   const p=Math.min(1,Math.max(0,(t-start-320)/1100))
   latch.rotation.x=-Math.min(1,(t-start)/320)*1.45
   draw(p*p*(3-2*p))
   if(p<1)requestAnimationFrame(lift)
   else{opened=true;animating=false;unlock.disabled=false;unlock.textContent=preview?'再试一次':'取出圣诞信'}
  }
  requestAnimationFrame(lift)
 }
}
export {digits}
