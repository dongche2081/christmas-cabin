const pending=[]
let active=0
function pump(){
 while(active<6&&pending.length){
  const job=pending.shift();active++
  Promise.resolve().then(job.fn).then(job.ok,job.fail).finally(()=>{active--;pump()})
 }
}
export function later(fn,priority=10){
 return new Promise((ok,fail)=>{pending.push({fn,priority,ok,fail});pending.sort((a,b)=>a.priority-b.priority);queueMicrotask(pump)})
}
export async function retry(fn){
 let error
 for(let i=0;i<3;i++){
  try{return await fn(i)}catch(e){error=e;if(i<2)await new Promise(r=>setTimeout(r,350*(1+i)))}
 }
 throw error
}
async function get(url,attempt){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),35000)
 try{
  const r=await fetch(url,{signal:controller.signal,cache:attempt?'reload':'default'})
  if(!r.ok)throw Error(url+' '+r.status)
  const data=await r.arrayBuffer()
  if(!data.byteLength)throw Error(url)
  return data
 }finally{clearTimeout(timer)}
}
// CAT2 stores each coordinate as byte planes, optionally delta-coded.
// Rebuild the original layout so loaders, rigging and interactions stay unchanged.
function expand(raw){
 const len=new DataView(raw).getUint32(0,true)
 const [size,fields]=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,4,len)))
 if(size>16000000||size<1)throw Error('Invalid model size')
 const out=new ArrayBuffer(size),src=new Uint8Array(raw)
 let cursor=len+4
 for(const [offset,n,width,cols,delta,base,step] of fields){
  const bytes=base?2:width
  const Type=base?Float32Array:width===1?Uint8Array:width===2?Uint16Array:Uint32Array
  const dest=offset%width?new Type(n*cols):new Type(out,offset,n*cols)
  for(let c=0;c<cols;c++){
   let v=0
   const mask=bytes===1?255:bytes===2?65535:-1
   for(let j=0,k=c;j<n;j++,k+=cols){
    const p=cursor+j
    let a=src[p]
    if(bytes>1)a|=src[p+n]<<8
    if(bytes===4)a|=(src[p+2*n]<<16)|(src[p+3*n]<<24)
    v=(delta?v+a:a)&mask
    dest[k]=base?base[c]+v*step[c]:v
   }
   cursor+=n*bytes
  }
  if(offset%width)new Uint8Array(out,offset,dest.byteLength).set(new Uint8Array(dest.buffer))
 }
 if(cursor!==raw.byteLength)throw Error('Incomplete model')
 return out
}
const cache=typeof caches!=='undefined'?caches.open('two-cats-models-v12').catch(()=>null):Promise.resolve(null)
async function unpack(url,attempt){
 const key=new URL(url+(url.endsWith('.gltf')?'.gz.bin':'.v27.bin'),location.href).href
 const store=await cache
 const saved=!attempt&&store?await store.match(key).catch(()=>null)||
  await store.match(new URL(url+'.gz.bin',location.href).href).catch(()=>null):null
 const data=saved?await saved.arrayBuffer():await get(key,attempt)
 const magic=new DataView(data).getUint32(0)
 if(magic!==0x43415432&&magic!==0x584d4153)throw Error('Invalid bundle: '+url)
 const raw=await new Response(new Blob([new Uint8Array(data,4)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const model=magic===0x43415432?expand(raw):raw
 if(!saved&&store)store.put(key,new Response(data)).catch(()=>{})
 return model
}
export function bytes(url,pack=true){
 return retry(i=>pack&&i<2&&typeof DecompressionStream==='function'?unpack(url,i):get(url,i))
}
export function binary(loader,url){
 return retry(async i=>{
  if(i===2||typeof DecompressionStream!=='function')return loader.loadAsync(url)
  return loader.parseAsync(await unpack(url,i),'./models/')
 })
}
