import {bytes} from './stream.js?v=27'
import * as T from './vendor/three.module.js';
export async function parts(name,colors){
 const path='models/'+name+'.bin'
 const data=await (bytes(path,name!=='Envelope')),view=new DataView(data),out={};
 for(let i=0;i<data.byteLength;){
  const key=new TextDecoder().decode(new Uint8Array(data,i,12)).split('\0')[0],n=view.getUint32(i+12,true),count=view.getUint32(i+16,true);i+=20;
  const p=Float32Array.from(new Int16Array(data,i,n*3),v=>v/4000);i+=n*6;
  const Id=n>=65536?Uint32Array:Uint16Array,index=new Id(data.slice(i,i+count*Id.BYTES_PER_ELEMENT));i+=index.byteLength;
  const geo=new T.BufferGeometry(),uv=new Float32Array(n*2);
  for(let j=0;j<n;j++){uv[j*2]=p[3*j]/5;uv[j*2+1]=p[3*j+1]/3.1}
  geo.setAttribute('position',new T.BufferAttribute(p,3));geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.setIndex(new T.BufferAttribute(index,1));geo.computeVertexNormals();
  const [color,roughness=.78,metalness=0]=colors[key],m=new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
  const obj=new T.Mesh(geo,m);obj.name=key;obj.castShadow=obj.receiveShadow=true;out[key]=obj
 }
 return out
}
export async function stationery(){
 const gold=[0xeeb861,.31,.39],o=await parts('Envelope',{wax:[0x921122,.24,.18],snow:gold,back:[0xcda471],sides:[0xe9cc9f],pocket:[0xffebc8],flap:[0xffefcf],edge:gold,paper:[0xfff7de],foil:gold});
 const grain=document.createElement('canvas');grain.width=grain.height=768;
 const ctx=grain.getContext('2d'),img=ctx.createImageData(768,768);
 for(let i=0;i<img.data.length;i+=4){let v=213+Math.random()*42;img.data.set([v,v,v,255],i)}
 ctx.putImageData(img,0,0);ctx.strokeStyle='#ad895035';ctx.lineWidth=.7;
 for(let i=0;i<14000;i++){let x=Math.random()*768,y=Math.random()*768;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+1,y+1,x+Math.random()*8-4,y+Math.random()*6-3);ctx.stroke()}
 const tex=new T.CanvasTexture(grain);tex.wrapS=tex.wrapT=T.RepeatWrapping;
 for(const a of [o.flap,o.sides,o.pocket,o.paper,o.back]){a.material.map=a.material.bumpMap=tex;a.material.bumpScale=.004}
 const root=new T.Group();
 function part(name,x,y,z,...a){let q=new T.Group();q.name=name;q.position.set(x,y,z);q.add(...a);root.add(q)}
 root.add(o.sides,o.back,o.pocket);part('lid',0,1.55,.161,o.flap,o.edge);part('card',0,0,.064,o.paper,o.foil);part('seal',0,-.246,.168,o.wax,o.snow);
 return root
}
