// Preload compressed audio without opening an AudioContext before a gesture.
export function catCalls(){
 const clips=new Map(),last=new Map()
 let active=null,sequence=0,pending=false
 function load(id){
  if(!clips.has(id)){
   const bytes=fetch(new URL('./audio/Meow-'+id+'.mp3',import.meta.url))
    .then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()})
    .catch(()=>{clips.delete(id);return null})
   clips.set(id,{bytes})
  }
  return clips.get(id)
 }
 for(const id of 'ADE')load(id)
 async function play(light,ctx,out){
  if(active||pending)return
  const ticket=++sequence
  pending=true
  const pair=light?'A':'DE'
  const first=light?0:last.has(light)?1-last.get(light):Math.floor(Math.random()*2)
  try{
   for(const i of (light?[0]:[first,1-first])){
    const id=pair[i],clip=load(id)
    try{
     const bytes=await clip.bytes
     if(!bytes)continue
     if(ticket!==sequence)return
     clip.decoded??=ctx.decodeAudioData(bytes.slice(0))
     const buffer=await clip.decoded
     if(ticket!==sequence)return
     const src=ctx.createBufferSource()
     src.buffer=buffer
     src.connect(out)
     src.onended=()=>{src.disconnect();if(active===src)active=null}
     src.start()
     active=src;last.set(light,i)
     return
    }catch{clips.delete(id)}
   }
  }finally{if(ticket===sequence)pending=false}
 }
 function stop(){
  ++sequence;pending=false
  if(active){active.stop();active.disconnect();active=null}
 }
 return {play,stop}
}
