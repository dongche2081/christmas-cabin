import {digits} from './chest.js?v=43'
import {footprint,biteGLSL} from './bites.js';
import * as T from './vendor/three.module.js';
export function treats({items,travel,sound,crunch,refresh}){
 const dialog=document.createElement('dialog');dialog.id='treat';dialog.innerHTML=`<div class="treatName"></div><button class="sugar" aria-label="咬一口饼干"></button><div role="status"></div><div class="choices"><button>返回全景</button><button>咬一口</button></div>`;
 document.body.append(dialog);
 const [pad,back,next]=dialog.querySelectorAll('button'),hint=dialog.querySelector('[role=status]');
 const hiddenIn=items[Math.floor(Math.random()*items.length)]
 let paperFound=false
 let picked,display,rt,locked=false;
 const scene=new T.Scene(),eye=new T.OrthographicCamera(-.14,.14,.14,-.14,.01,3);
 eye.position.set(0,.6,.095);eye.lookAt(0,0,0);
 const lamp=new T.DirectionalLight(0xffebcd,2.15);lamp.position.set(-1,2,1);
 scene.add(lamp,new T.HemisphereLight(0xfff3e4,0xa15a2c,1.82));
 const names={ginger:'姜饼人',pine:'圣诞树',mitten:'小手套',snowflake:'雪花'};
 function coat(item){
  if(item.parts)return;
  const outline=footprint();item.parts=[];item.obj.updateWorldMatrix(true,true);
  const inv=item.obj.matrixWorld.clone().invert();
  item.obj.traverse(m=>{
   if(!m.isMesh)return;
   const mat=m.material=m.material.clone();
   const toLocal=inv.clone().multiply(m.matrixWorld);
   outline.add(m.geometry,toLocal);
   mat.customProgramCacheKey=()=> 'scalloped-8';
   mat.onBeforeCompile=sh=>{
    sh.uniforms.bites=item.uniform;sh.uniforms.toBiscuit={value:toLocal};
    sh.vertexShader='uniform mat4 toBiscuit; varying vec2 dough;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n dough=(toBiscuit*vec4(position,1.)).xz;');
    sh.fragmentShader='varying vec2 dough; uniform float bites;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
     ${biteGLSL}`).replace('#include <opaque_fragment>',`if(edge<.003)outgoingLight=mix(vec3(.52,.204,.056),outgoingLight,smoothstep(.0002,.003,edge));\n#include <opaque_fragment>`);
   };
   item.parts.push(m)
  });
  item.steps=outline.plan();item.cursor=0;
 }
 const finished=item=>!!item.steps&&item.cursor===item.steps.length;
 function remaining(){return '还剩 '+(picked.steps.length-picked.cursor)+' 口'}
 function draw(){rt.render(scene,eye)}
 function take(item){
  if(!item||!item.obj.children.length)return;
  pad.querySelector('.slip')?.remove()
  if(paperFound)recall.hidden=false
  sound();coat(item);picked=item;
  if(!rt){
   rt=new T.WebGLRenderer({alpha:true,antialias:true});rt.setSize(640,640,false);pad.append(rt.domElement)
  }
  if(display)scene.remove(display);
  display=item.obj.clone();display.position.set(0,-.015,0);display.rotation.y=-.11;display.visible=true;scene.add(display);
  item.obj.visible=item.shade.visible=false;
  dialog.firstElementChild.textContent=names[item.name];hint.textContent=item.cursor?remaining():'点饼干，尝一口';back.textContent='返回全景';next.textContent='咬一口';
  pad.disabled=false;refresh();if(!dialog.open)dialog.showModal();
  draw();pad.animate([{transform:'translateY(36vh) scale(.22) rotate(22deg)'},{transform:'translateY(-2vh) scale(1.04)'},{transform:'none'}],{duration:530,easing:'ease-out'});
 }
 function reset(){for(const i of items){i.cursor=0;i.uniform.value=0;i.obj.visible=i.shade.visible=true}}
 function another(){
  const i=items.indexOf(picked);
  if(items.every(finished))reset();
  for(let j=1;j<=items.length;j++){const v=items[(i+j)%items.length];if(!finished(v)){take(v);return}}
 }
 function bite(){
  if(!picked||locked)return;
  if(finished(picked))return another();
  locked=true;setTimeout(()=>locked=false,175);
  const step=picked.steps[picked.cursor++];picked.uniform.value=step.cuts;crunch();
  const [x,z]=step.center,a=Math.sign(x);
  pad.animate([{transform:'none'},{transform:'translate('+a*6+'px,-8px) rotate('+a*4+'deg) scale(.94)'},{transform:'none'}],{duration:230});
  for(let i=0;i<16;i++){
   const el=document.createElement('i');pad.append(el);
   el.style.cssText='position:absolute;background:'+['#ac5c25','#ffcb81','#fff1de'][i%3]+';width:'+(3+Math.random()*6)+'px;aspect-ratio:1;border-radius:27%;left:'+(50+x*350)+'%;top:'+(50+z*350)+'%;pointer-events:none';
   const dx=(Math.random()-.5)*144;
   el.animate([{transform:'translate(0,0)'},{transform:'translate('+dx*.4+'px,-25px)',offset:.23},{opacity:0,transform:'translate('+dx+'px,110px) rotate(340deg)'}],{duration:480+Math.random()*250}).onfinish=()=>el.remove()
  }
  if(finished(picked)){
   display.visible=false;pad.disabled=true;hint.textContent='吃完啦！';next.textContent=items.every(finished)?'再来一盘':'再拿一块';back.textContent='返回全景'
   if(picked===hiddenIn&&!paperFound){
    paperFound=true;hint.textContent='找到了一张纸条';
    const slip=document.createElement('span');slip.className='slip';slip.textContent='✧　'+digits[1]+'　✧';pad.append(slip);slip.animate([{opacity:0,scale:'.3'},{opacity:1,scale:'1'}],{duration:450})
   }
  }else hint.textContent=remaining();
  draw()
 }
 const recall=document.createElement('button')
 recall.textContent='查看纸条';recall.hidden=true;recall.className='savedSlip'
 dialog.append(recall)
 recall.onclick=()=>{
  const open=recall.getAttribute('aria-expanded')==='true'
  recall.setAttribute('aria-expanded',String(!open))
  recall.textContent=open?'查看纸条':'饼干纸条　'+digits[1]
 }
 pad.onclick=next.onclick=bite;back.onclick=()=>dialog.close();
 dialog.onclose=()=>{if(picked&&!finished(picked))picked.obj.visible=picked.shade.visible=true;refresh();travel('home')};
 return hit=>{
  travel('cookies');
  const chosen=items.find(i=>i.parts?.includes(hit)||hit&&i.obj.getObjectById(hit.id));
  if(items.every(finished))reset();
  take(chosen&&!finished(chosen)?chosen:items.find(v=>!finished(v)))
 }
}
