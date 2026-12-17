// Particle positions are local to the glass. Rotate world gravity into its frame.
export function flurry(pos,speeds){
 const vel=new Float32Array(pos.length)
 let roll=0,yaw=0,swirl=0,dx=0,dy=0,previousShake=0
 function stroke(x,y){
  dx=Math.max(-3,Math.min(3,dx+x*.014))
  dy=Math.max(-3,Math.min(3,dy-y*.014))
  swirl=Math.min(1.7,swirl+Math.hypot(x,y)*.004)
 }
 function step(seconds,time,shake,z,y){
  const dt=Math.min(.32,Math.max(.001,seconds)),steps=Math.ceil(dt/.031),h=dt/steps
  const rz=Math.max(-6,Math.min(6,(z-roll)/dt)),ry=Math.max(-6,Math.min(6,(y-yaw)/dt))
  const kick=shake>previousShake+.12
  previousShake=shake;roll=z;yaw=y
  swirl=Math.min(2.3,swirl+Math.abs(rz)*dt*.58+Math.abs(ry)*dt*.26)
  const gx=-Math.sin(z)*Math.cos(y),gy=-Math.cos(z),gz=-Math.sin(z)*Math.sin(y)
  for(let i=0;i<speeds.length;i++){
   const j=3*i,s=speeds[i],a=time*2.2+i*17.7,b=Math.sin(a),c=Math.cos(a)
   let x=pos[j],u=pos[j+1],v=pos[j+2],vx=vel[j],vy=vel[j+1],vz=vel[j+2]
   // A light suspension of finer flakes follows slow currents even at rest.
   if(i%5===0&&u<-.91&&Math.abs(z)<.05&&swirl<.12){
    const radius=1.62*Math.sqrt(.5+.49*c)
    x=radius*b;v=radius*c;u=Math.sqrt(3.84-radius*radius)
    vx=.04*c;vy=-.08;vz=.04*b
   }
   if(kick){vx+=b*2.7;vy+=3.6+s*4;vz+=c*2.6}
   const drag=1.55+s*2,attenuation=Math.exp(-h*drag),force=(1-attenuation)/drag
   for(let n=0;n<steps;n++){
    const g=(i%5===0?.55:1)*(.45+1.6*s)+1.3*swirl
    vx=vx*attenuation+force*(gx*g+b*(.13+swirl*2.1)+dx*4+rz*u-ry*v)
    vy=vy*attenuation+force*(gy*g+c*swirl*2.8+dy*4-rz*x)
    vz=vz*attenuation+force*(gz*g+c*(.08+swirl*1.6)+ry*x)
    x+=vx*h;u+=vy*h;v+=vz*h
    const floor=-.965+.046*b
    if(u<floor){u=floor;vy=Math.abs(vy)*.18;vx*=.9;vz*=.9}
    const r=x*x+u*u+v*v
    if(r>3.90){
     const scale=Math.sqrt(3.90/r);x*=scale;u*=scale;v*=scale
     const outward=Math.max(0,vx*x+vy*u+vz*v)*1.23/3.90
     vx-=x*outward;vy-=u*outward;vz-=v*outward
    }
   }
   pos[j]=x;pos[j+1]=u;pos[j+2]=v;vel[j]=vx;vel[j+1]=vy;vel[j+2]=vz
  }
  dx*=Math.exp(-4*dt);dy*=Math.exp(-4*dt);swirl*=Math.exp(-1.27*dt)
 }
 return {step,stroke}
}
