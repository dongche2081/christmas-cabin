const playlist=[
 ['We Wish You a Merry Christmas','wish'],
 ['Jingle Bells','jingle'],
 ['Joy to the World','joy'],
 ['O Come, All Ye Faithful','faithful'],
 ['平安夜','noel-1'],
 ['圣诞树','noel-2'],
 ['装饰大厅','noel-3']
]
export const tracks=playlist.map(([title])=>title)
const source=i=>new URL('./audio/'+playlist[i][1]+'.mp3',import.meta.url).href
export function getStereo(){
 let host=window
 try{if(parent.location.origin===location.origin)host=parent}catch{}
 if(host.noelStereo)return host.noelStereo
 const media=new host.Audio(),listeners=new Set()
 media.preload='metadata';media.src=source(0);let level=.22,context,gain
 media.volume=level
 function setLevel(value){
  level=Math.max(0,Math.min(1,value))
  if(!gain)media.volume=level
  if(!gain&&Math.abs(media.volume-level)>.001){
   const AudioCtx=host.AudioContext||host.webkitAudioContext
   if(AudioCtx)try{
    context=new AudioCtx()
    const node=context.createGain()
    node.connect(context.destination)
    context.createMediaElementSource(media).connect(node)
    gain=node;media.volume=1
   }catch{}
  }
  if(gain){gain.gain.value=level;context.resume().catch(()=>{})}
 }
 let index=0,wanted=false,serial=0,failed=false
 function emit(){for(const f of listeners)f()}
 function pause(){++serial;wanted=false;media.pause();emit()}
 function play(step=0){
  const ticket=++serial
  if(step||!media.src||failed){
   index=(index+step+tracks.length)%tracks.length
   media.src=source(index)
  }
  failed=false;wanted=true;emit()
  setLevel(level)
  media.play()?.catch(()=>{if(ticket===serial){wanted=false;failed=true;emit()}})
 }
 media.onended=()=>{if(wanted)play(1)}
 media.onplaying=emit;media.onpause=emit
 let silent=false,manual=false
 return host.noelStereo={play,pause,chooseMusic(on){silent=!on;on?play():pause()},
  star(){if(!silent&&!manual){if(index===0&&!failed)media.currentTime=0;play(-index)}},toggle(){wanted?pause():play()},get on(){return wanted},
  get spinning(){return wanted&&!media.paused&&media.readyState>=2},
  get title(){return failed?'点播放重试':tracks[index]},
  control(step){manual=true;if(step||!wanted)play(step);else pause()},get level(){return level},volume(v){setLevel(v);emit()},subscribe(f){listeners.add(f);f();return ()=>listeners.delete(f)}}
}
