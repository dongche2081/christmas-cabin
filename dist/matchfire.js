import * as T from './vendor/three.module.js'
export function matchFire(parent){
 const root=new T.Group()
 parent.add(root)
 const uniforms={time:{value:0},age:{value:0},wind:{value:0}}
 const flame=new T.Mesh(new T.PlaneGeometry(2.8,2.8),new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,depthTest:false,
  vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;
  uniform float time,age,wind;
  void main(){
    float t=time*9.;
    float flash=exp(-age*9.);
    float h=.74+.06*sin(t)+.039*sin(2.47*t)+flash*.41;
    vec2 p=v;
    float y=clamp((p.y+.055)/h,0.,1.);
    p.x-=wind*y*y+.038*sin(7.*y-t)*y+.048*sin(t*.57)*y*y;
    float w=(.147+flash*.105)*sqrt(max(0.,1.-(2.*y-1.)*(2.*y-1.)))*(1.35-y*1.18);
    float d=abs(p.x)/max(.001,w);
    float edge=(1.-smoothstep(.64,1.21,d))*smoothstep(.0,.08,y)*(1.-smoothstep(.88,1.,y));
    float hot=(1.-smoothstep(.19,.85,d))*(1.-smoothstep(.19,.78,y));
    float halo=exp(-4.1*length(v-vec2(0.,.17)))*(.66+flash);
    vec3 c=mix(vec3(1.,.29,.036),vec3(1.,.71,.14),edge);
    c=mix(c,vec3(1.,.982,.78),hot);
    c=mix(c,vec3(.48,.66,1.),(1.-smoothstep(.04,.18,y))*edge*.76);
    gl_FragColor=vec4(c,clamp(halo+edge,0.,1.));
  }`
 }))
 flame.renderOrder=25;root.add(flame)
 const sparks=new T.Group();parent.add(sparks)
 const geom=new T.SphereGeometry(1,6,4)
 for(let i=0;i<16;i++){
  const spark=new T.Mesh(geom,new T.MeshBasicMaterial({color:i%3?0xffad41:0xfff4bd,transparent:true,depthWrite:false}))
  sparks.add(spark)
 }
 const light=new T.PointLight(0xff8a34,0,6);parent.add(light)
 return function update(x,y,z,t,age,wind,scale,rub=10,rx=0){
  root.visible=age>=0;sparks.visible=age>=0&&age<.56
  light.intensity=0
  if(age<0){
   sparks.userData.fresh=true
   if(rub<.25){
    sparks.visible=true;sparks.position.set(rx,y,z+.31)
    sparks.children.forEach((s,i)=>{
     s.material.opacity=i<4?.87*(1-rub*4):0
     s.position.set((i-1.5)*rub*1.21,(1.75+.34*i-rub*7)*rub,.1)
     s.scale.set(.033,.009,.009);s.rotation.z=1.9-i*.43
    })
   }
   return
  }
  if(age<.09||sparks.userData.fresh)sparks.position.set(x,y,z+.4)
  sparks.userData.fresh=false;root.position.set(x,y,z+.13);root.scale.setScalar(scale)
  uniforms.time.value=t;uniforms.age.value=age;uniforms.wind.value=wind
  light.position.set(x,y+.22,z+.51)
  light.intensity=(1.65+8*Math.exp(-age*9)+.18*Math.sin(t*22))*scale
  if(sparks.visible)sparks.children.forEach((s,i)=>{
   const a=.17+2.79*((i*.618)%1),v=2.1+3.5*((i*.3337)%1)
   s.position.set(age*v*Math.cos(a),age*(v*Math.sin(a)-5*age),.1)
   s.rotation.z=Math.atan2(v*Math.sin(a)-10*age,v*Math.cos(a))
   s.scale.set(.075,.013,.013);s.material.opacity=Math.max(0,1-age*(1.95+i*.078))
  })
 }
}
