import * as T from './vendor/three.module.js'
const {sin,cos,PI,pow,abs}=Math
const ease=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t))
const vertexShader=`
varying vec3 N;
varying vec2 U;
varying vec3 P;
void main(){
 N=normalMatrix*normal;U=uv;P=position;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const common=`
varying vec3 N;
varying vec2 U;
varying vec3 P;
float gleam(vec3 n){
 vec3 r=reflect(vec3(0.,0.,-1.),n);
 float a=dot(r,normalize(vec3(-.5,.78,.38)));
 float b=dot(r,normalize(vec3(.82,.25,-.17)));
 return pow(max(0.,a),22.)*.7+smoothstep(.955,.97,a)*.64+pow(max(0.,b),42.)+.54*pow(abs(r.y),12.);
}
`
const fruit=common+`
void main(){
 vec3 n=normalize(N);
 vec2 p=P.xy/vec2(.698,.485);
 float edge=length(p);
 float t=sin(15.*p.x+3.*sin(p.y*2.)+1.6*p.y);
 float glow=exp(-4.*dot(p-vec2(.29,-.45),p-vec2(.29,-.45)));
 vec3 c=mix(vec3(.53,.012,.062),vec3(1.,.12,.045),.54+.26*t+.23*n.y);
 c+=vec3(.36,.42,.058)*glow+vec3(.26,.09,.042)*exp(-100.*pow(abs(edge-.79),2.));
 c*=1.-.46*smoothstep(.89,.99,edge);
 c+=vec3(.96,.88,.72)*(.48*pow(abs(1.-abs(n.z)),2.)+gleam(n));
 vec2 q=p*9.;
 vec2 cell=floor(q);
 float seed=fract(sin(dot(cell,vec2(17.31,48.78)))*3816.7);
 float d=length(fract(q)-vec2(.28+.43*seed,.48+.2*sin(cell.x)));
 c+=.38*(1.-smoothstep(.01,.036,abs(d-.068*seed)))*step(.72,seed);
 gl_FragColor=vec4(c,1.);
}`
const foil=common+`
uniform float opened;
float flake(vec2 p){
 float a=atan(p.y,p.x)+.523599;
 vec2 k=length(p)*vec2(cos(mod(a,1.047198)-.523599),sin(mod(a,1.047198)-.523599));
 float branch=abs(abs(k.y)-.83*(k.x-.42));
 return (1.-smoothstep(.039,.092,min(abs(k.y),max(branch,k.x-.76))))*(1.-smoothstep(.87,1.,k.x));
}
void main(){
 vec3 n=normalize(N);if(n.z<0.)n=-n;
 float x=abs(U.x),s=gleam(n);
 float crinkle=sin(69.*U.y+12.*sin(U.x*5.))*smoothstep(.28,.64,x);
 float shine=clamp(.48+.32*n.y-.13*n.x+.12*crinkle,.04,1.);
 vec3 ruby=mix(vec3(.37,.008,.064),vec3(.93,.075,.12),shine);
 vec3 gold=mix(vec3(.59,.266,.061),vec3(1.,.85,.52),shine);
 float stripe=1.-smoothstep(.002,.006,min(abs(x-.427),abs(x-.859)));
 stripe=max(stripe,step(.945,x));
 stripe=max(stripe,1.-smoothstep(.022,.026,abs(x-.512)));
 vec2 q=vec2(U.x*5.,U.y*5.);
 q.x+=.5*mod(floor(q.y),2.);
 float snow=flake((fract(q)-.5)*4.6)*step(x,.43);
 float dotting=(1.-smoothstep(.025,.055,length(fract(q+.5)-.5)))*step(x,.84);
 float motif=max(stripe,max(snow,dotting));
 float liner=smoothstep(.46,.91,opened)*(1.-smoothstep(.73,.91,x));
 vec3 c=mix(ruby,gold,motif);
 c=mix(c,mix(gold,vec3(1.,.88,.65),.59),liner);
 c+=vec3(.88,.81,.68)*(s*.59+.11*pow(1.-n.z,2.));
 float shade=length((P.xy-vec2(-.52,-.08))/vec2(.78,.56));
 c*=1.-.38*(1.-smoothstep(.6,1.15,shade))*liner;
 gl_FragColor=vec4(c,mix(mix(.74,.98,motif),.99,liner));
}`
export function sweet(){
 const root=new T.Group()
 const uniforms={opened:{value:0}}
 const mat=new T.ShaderMaterial({vertexShader,fragmentShader:foil,uniforms,side:T.DoubleSide,transparent:true,depthWrite:false})
 const g=new T.PlaneGeometry(2,2,108,64),pos=g.attributes.position,uv=g.attributes.uv
 const paper=new T.Mesh(g,mat);paper.frustumCulled=false;root.add(paper)
 const shape=new T.SphereGeometry(1,72,48),v=shape.attributes.position
 for(let i=0;i<v.count;i++){
  const x=v.getX(i),y=v.getY(i),z=v.getZ(i)
  const r=1+.011*cos(12*Math.atan2(y,x))*(1-z*z)+.008*sin(12*x+4*y)
  v.setXYZ(i,.688*x*r,.479*y*r,.366*z*(1+.24*(1-z*z)))
 }
 shape.computeVertexNormals()
 const candy=new T.Mesh(shape,new T.ShaderMaterial({vertexShader,fragmentShader:fruit}));root.add(candy)
 function set(t){
  const u=ease(t),flat=ease((t-.29)/.71),lift=ease((t-.48)/.52)
  uniforms.opened.value=t
  candy.position.set(-.59*lift,.024*lift,.19*sin(PI*lift)+.012)
  candy.rotation.set(.12*lift,-.09*lift,.18*lift)
  for(let i=0;i<pos.count;i++){
   const x=2*uv.getX(i)-1,y=2*uv.getY(i)-1,h=abs(x),a=y*PI
   const end=ease((h-.24)/.285),fan=ease((h-.52)/.48)
   const fold=cos(11*a+4*x)+.27*sin(23*a)
   const phi=a+(1-u)*x*2.96*end
   const r=(.532-.423*end+.341*fan)*(1+.18*fold*end)
   const w=(1-flat)*1.74+flat*1.55
   const edge=h**14*(.033*cos(32*a)+.024*cos(7*a))
   const py=r*sin(phi),pz=-.82*r*cos(phi)
   const arc=(1-u)*PI
   const sy=arc<.01?y:sin(y*arc)/arc
   const sz=arc<.01?0:(1-cos(y*arc))/arc
   const wave=.035*sin(22*x+3*y)+.021*cos(32*y+6*x)+.014*fold
   const curl=.15*h**5+.16*y**6+wave*(.2+h*h+y*y)
   pos.setXYZ(i,x*(w+edge),py*(1-u)+sy*u*(1.03+.102*cos(x*6)),pz*(1-u)+u*(-.45+sz*1.5+curl))
   uv.setXY(i,x,y)
  }
  pos.needsUpdate=true;g.computeVertexNormals()
 }
 const original=uv.array.slice()
 return {root,set(t){uv.array.set(original);set(t);uv.needsUpdate=true}}
}

export function stockingCandy(camera,chime,digit){
 const modal=document.createElement('dialog')
 modal.id='wrappedSweet'
 modal.innerHTML='<canvas aria-label="滑动剥开糖纸"></canvas><div><button data-panorama>返回全景</button><button class="unwrap">剥开糖纸</button></div>'
 document.body.append(modal)
 const canvas=modal.querySelector('canvas'),action=modal.querySelector('.unwrap')
 const scene=new T.Scene(),view=new T.OrthographicCamera(-2,2,1.26,-1.26,.1,12)
 view.position.z=5
 let renderer,model,label,frame,progress=0,drag=null,falling=false
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
 function build(){
  renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
  const w=Math.min(1100,Math.round(innerWidth*devicePixelRatio))
  renderer.setSize(w,Math.round(w*.63),false)
  model=sweet();scene.add(model.root)
  const sheet=document.createElement('canvas');sheet.width=sheet.height=256
  const ctx=sheet.getContext('2d')
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 174px Georgia,serif'
  ctx.fillStyle='#812522';ctx.fillText(digit,128,132)
  const ink=new T.CanvasTexture(sheet);ink.colorSpace=T.SRGBColorSpace
  label=new T.Mesh(new T.PlaneGeometry(.89,.89),new T.MeshBasicMaterial({map:ink,transparent:true,depthWrite:false}))
  label.renderOrder=5;label.position.set(.65,0,-.25);model.root.add(label)
 }
 function draw(t){
  progress=Math.max(0,Math.min(1,t));model.set(progress)
  label.material.opacity=ease((progress-.81)/.18)
  model.root.rotation.z=.093*(1-progress)
  renderer.render(scene,view)
  action.textContent=progress===1?'重新包好':'剥开糖纸'
 }
 function animate(duration,fn){
  cancelAnimationFrame(frame)
  if(reduced()){fn(1);return}
  const start=performance.now()
  function next(now){
   if(!modal.open)return
   const t=Math.min(1,Math.max(0,(now-start)/duration))
   fn(t);if(t<1)frame=requestAnimationFrame(next)
  }
  frame=requestAnimationFrame(next)
 }
 function peel(end){
  const from=progress
  animate(960*Math.abs(end-from)+55,t=>draw(t===1?end:from+(end-from)*ease(t)))
 }
 action.onclick=()=>{if(!falling)peel(progress===1?0:1)}
 canvas.onpointerdown=e=>{
  if(falling||drag||progress===1)return
  cancelAnimationFrame(frame);canvas.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:progress}
 }
 canvas.onpointermove=e=>{
  if(e.pointerId!==drag?.id)return
  draw(drag.t+Math.hypot(e.clientX-drag.x,e.clientY-drag.y)/(.36*canvas.clientWidth))
 }
 canvas.onpointerup=canvas.onpointercancel=e=>{
  if(e.pointerId!==drag?.id)return
  drag=null;peel(e.type==='pointercancel'&&progress<.5?0:1)
 }
 modal.onclose=()=>{cancelAnimationFrame(frame);drag=null;falling=false}
 return sock=>{
  if(modal.open)return
  chime()
  if(model){canvas.style.transform="";action.disabled=false;modal.showModal();draw(progress);return}
  build()
  const p=sock.localToWorld(new T.Vector3(-.065,-.035,.15)).project(camera)
  const visible=p.z<1&&p.z>-1&&Math.abs(p.x)<1&&Math.abs(p.y)<1
  const x=visible?p.x*innerWidth*.5:0,y=visible?-p.y*innerHeight*.5:-innerHeight*.34
  falling=true;action.disabled=true;canvas.style.transform="";modal.showModal()
  draw(0)
  const offset=innerHeight*.5-canvas.getBoundingClientRect().top-canvas.clientHeight*.5
  function fall(t){
   const fly=ease((t-.36)/.64)
   const dx=(1-fly)*x
   const dy=(1-fly)*(y+offset+Math.min(160,innerHeight*.24)*(Math.min(1,t/.46)**2))
   canvas.style.transform='translate('+dx+'px,'+dy+'px) rotate('+((1-t)*-136)+'deg) scale('+(.075+.925*fly)+')'
   if(t===1){falling=false;action.disabled=false;canvas.style.transform=''}
  }
  fall(0);animate(1070,fall)
 }
}
