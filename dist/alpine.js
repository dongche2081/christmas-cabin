import {later,bytes} from './stream.js?v=27'
import * as T from './vendor/three.module.js'
export function alpine({village,room,light,point,glow,tasks,receivers}){
 const coats=['#dcecff','#965430','#ffce76','#472c26','#d9aa78','#173b39','#8497ba','#5791bc','#8996a5','#b12432'].map(c=>new T.Color(c))
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})
 const skyTint={value:new T.Color()},white={value:0}
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{skyTint,white})
  s.vertexShader='attribute vec2 finish;varying vec2 info;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ninfo=finish;')
  s.fragmentShader='uniform vec3 skyTint;uniform float white;varying vec2 info;\n'+s.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  diffuseColor.rgb=mix(diffuseColor.rgb*skyTint*info.x,vec3(1.4,0.64,0.16),info.y);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(info.x*1.13),white);`)
 }
 // Coordinates are in the original snow village, looking from y=-12 toward +y.
 village.position.set(3.33,-1.76,-14.23)
 const halos=[]
 for(const [x,y,z] of [[-1.46,-1.89,2.4],[1.46,1.92,2.4],[-1.83,6.19,2.4],[1.99,7.85,2.4],[3.59,-2.52,2.4],[0,9.61,9.94],[-6.47,3.65,1.53],[-3.73,3.65,1.53],[4.05,4.83,1.74],[6.97,4.83,1.74]]){
  const o=glow(village,x,z,-y+.34,1.83,'#ffd687');o.material.opacity=.56;halos.push(o)
 }
 tasks.push(later(()=>bytes('./models/alpine.bin'),4).then(buf=>{
  let offset=0
  while(offset<buf.byteLength){
   let n=new DataView(buf).getUint32(offset,true),len=new DataView(buf).getUint32(offset+4,true);offset+=8
   const xyz=new Int16Array(buf,offset,n*4),bytes=new Uint8Array(buf,offset,n*8)
   const pos=new Float32Array(n*3),rgb=new Float32Array(n*3),finish=new Float32Array(n*2)
   for(let j=0;j<n;j++){
    for(let i=0;i<3;i++)pos[j*3+i]=xyz[j*4+i]/780
    const id=bytes[8*j+6];coats[id].toArray(rgb,j*3)
    finish[j*2]=bytes[8*j+7]/255;finish[j*2+1]=id===2?1:0
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('color',new T.BufferAttribute(rgb,3))
   geo.setAttribute('finish',new T.BufferAttribute(finish,2))
   offset+=8*n;geo.setIndex(new T.BufferAttribute(new Uint16Array(buf,offset,len),1));offset+=2*len
   village.add(new T.Mesh(geo,mat))
  }
 }))
 const hemi=room.children.find(o=>o.isHemisphereLight),key=room.children.find(o=>o.isPointLight&&o.position.y===3.8)
 const spill=point(room,'#9cc9ff',5,2.15,2.06,-1.27,6.8)
 const tint={value:new T.Color()},slope={value:new T.Vector2()},atmos={value:0}
 // Project the actual nine panes into world space including moving viewpoints.
 const sun=new T.DirectionalLight(0xffdfac,1),bounce=new T.DirectionalLight(0xffdab0,.15)
 sun.target.position.set(.6,.45,.3)
 sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-4.6,right:4.6,top:4,bottom:-4,near:.1,far:19})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.026;sun.shadow.bias=-.00013
 sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true
 bounce.position.set(-4,1.4,3.5)
 room.add(sun,sun.target,bounce)
 function project(){
  // Cache only static furniture occlusion. Window muntins use the actual pane dimensions.
  room.traverse(o=>{if(o.isMesh)o.castShadow=false})
  for(const root of receivers.slice(2))root.traverse(o=>{
   if(o.isMesh&&!o.material.transparent&&o.name!=='Cashmere'&&o.name!=='Oatmeal_wool'&&o.geometry.attributes.position?.count>120)o.castShadow=true
  })
  const seen=new Set()
  for(const receiver of receivers)receiver.traverse(o=>{
   if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh)return
   o.receiveShadow=true
   const m=o.material
   if((!m.isMeshLambertMaterial&&!m.isMeshStandardMaterial)||seen.has(m)||m.onBeforeCompile!==T.Material.prototype.onBeforeCompile)return
   seen.add(m)
   m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{tint,slope,atmos})
    s.vertexShader='varying vec3 windowPos;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nwindowPos=(modelMatrix*vec4(transformed,1.)).xyz;')
    const chunk=T.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );',`
     getDirectionalLightInfo( directionalLight, directLight );
     #if UNROLLED_LOOP_INDEX == 0
     float distToPane=max(.01,windowPos.z+4.73);
     vec2 puv=abs(windowPos.xy-vec2(3.33,2.63)+slope*distToPane);
     float penumbra=.014+.013*distToPane;
     vec2 rim=1.-smoothstep(vec2(1.06,1.37)-penumbra,vec2(1.06,1.37)+penumbra,puv);
     vec2 frame=smoothstep(vec2(.0),vec2(.046+penumbra),abs(puv-vec2(.38,.49)));
     float aperture=rim.x*rim.y*mix(.13,1.,frame.x*frame.y);
     directLight.color*=.055+.945*aperture;
     #endif
    `)
    s.fragmentShader='varying vec3 windowPos;uniform vec2 slope;\n'+s.fragmentShader.replace('#include <lights_fragment_begin>',chunk)
   }
   m.customProgramCacheKey=()=> 'window-nine';m.needsUpdate=true
  })
 }
 const colors=['#89b6ff','#ff9957','#52ffda','#ffe3ae'].map(c=>new T.Color(c))
 const blues=new T.Color('#7f8dff')
 function step(view,clay,t){
  const k=view===2?.38+.31*Math.sin(t*.49):0
  white.value=clay?1:0
  halos.forEach(o=>o.visible=!clay)
  tint.value.copy(colors[view]).lerp(blues,k)
  light.color.copy(tint.value);spill.color.copy(tint.value)
  light.intensity=[14,22,18,24][view];spill.intensity=[1.85,6,8,8][view]
  if(key)key.intensity=[14,12,8,9][view]
  hemi.color.set(['#d5d8ea','#ffcfac','#adc9ef','#fff3da'][view])
  hemi.intensity=[.66,.79,.61,.93][view]
  slope.value.set([.34,.37,.39,.53][view],[.68,.39,.66,.49][view])
  sun.color.copy(tint.value);sun.intensity=[.82,1.48,.67,3.85][view]
  bounce.intensity=[.09,.19,.12,.37][view];bounce.color.copy(tint.value)
  sun.position.set(4.31,3.88,-6.7)
  sun.shadow.intensity=[.32,.56,.28,.72][view]
  skyTint.value.set(['#8caeeb','#ffdfcc','#6ad6db','#fff8e7'][view]).lerp(blues,k*.58)
 }
 return {step,project}
}
