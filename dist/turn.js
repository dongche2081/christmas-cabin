// A circular drag turns the key even when the finger is not centred on the lock.
// Measure the signed change of heading along the stroke, ignoring short jitter.
export function circularStroke(x,y){
 let heading=null,travel=0,turn=0;
 return (px,py)=>{
  const dx=px-x,dy=py-y,d=Math.hypot(dx,dy);
  if(d<10)return 0;
  x=px;y=py;
  const current=Math.atan2(dy,dx);
  const delta=heading===null?0:Math.atan2(Math.sin(current-heading),Math.cos(current-heading));
  heading=current;
  if(Math.abs(delta)>2.3){travel=0;turn=0;return 0}
  travel+=d;
  turn+=Math.max(-1.58,Math.min(1.58,delta));
  if(travel<30)return 0;
  const change=turn;turn=0;return change
 }
}
