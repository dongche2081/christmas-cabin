// One footprint per model, in the same local XZ coordinates as the fragment shader.
const N=128, scale=N/.24;
const centers=Array.from({length:7},(_,i)=>[i%2?-.05:.049,-.094+Math.floor(i/2)*.069]);
const radius=.064,scallop=.004,grain=.0015;
export const biteGLSL=`
 float edge=1.;
 for(int i=0;i<${centers.length};i++){
  if(float(i)>=bites)break;
  vec2 center=vec2(mod(float(i),2.)<.5?.049:-.05, -.094+floor(float(i)/2.)*.069);
  vec2 v=dough-center;
  float a=atan(v.y,v.x);
  float b=length(v)-${radius}-${scallop}*cos(10.*a)-${grain}*sin(a*21.);
  edge=min(edge,b);
 }
 if(edge<0.)discard;`;

export function footprint(){
 const mask=new Uint8Array(N*N);
 function add(geometry,matrix){
  const p=geometry.attributes.position,ix=geometry.index?.array,e=matrix.elements;
  const pts=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   pts[i*2]=(e[0]*x+e[4]*y+e[8]*z+e[12])*scale+N/2;
   pts[i*2+1]=(e[2]*x+e[6]*y+e[10]*z+e[14])*scale+N/2;
  }
  for(let t=0;t<(ix?ix.length:p.count);t+=3){
   const a=(ix?ix[t]:t)*2,b=(ix?ix[t+1]:t+1)*2,c=(ix?ix[t+2]:t+2)*2;
   const ax=pts[a],ay=pts[a+1],bx=pts[b],by=pts[b+1],cx=pts[c],cy=pts[c+1];
   const area=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
   if(Math.abs(area)<1e-6)continue;
   const maxY=Math.min(N-1,Math.max(ay,by,cy)),maxX=Math.min(N-1,Math.max(ax,bx,cx));
   for(let y=Math.max(0,Math.ceil(Math.min(ay,by,cy)));y<=maxY;y++){
    for(let x=Math.max(0,Math.ceil(Math.min(ax,bx,cx)));x<=maxX;x++){
     if(mask[y*N+x])continue;
     const u=((x-ax)*(cy-ay)-(y-ay)*(cx-ax))/area;
     const v=((y-ay)*(bx-ax)-(x-ax)*(by-ay))/area;
     if(u>=0&&v>=0&&u+v<=1)mask[y*N+x]=1;
    }
   }
  }
 }
 function plan(){
  const pixels=mask.reduce((a,b)=>a+b,0);
  let left=pixels,previous=pixels;
  const steps=[];
  for(const [index,[cx,cz]] of centers.entries()){
   for(let i=0;i<mask.length;i++){
    if(!mask[i])continue;
    const x=(i%N-N/2)/scale-cx,z=(Math.floor(i/N)-N/2)/scale-cz,a=Math.atan2(z,x);
    if(Math.hypot(x,z)<radius+scallop*Math.cos(10*a)+grain*Math.sin(21*a)){mask[i]=0;left--}
   }
   // Finish with the last substantial piece. Do not make the user tap for crumbs.
   if(left<=pixels*.065)break;
   if(previous-left>=pixels*.035){
    steps.push({cuts:index+1,remaining:left/pixels,center:[cx,cz]});previous=left
   }
  }
  steps.push({cuts:centers.length+1,remaining:0,center:centers[steps.at(-1)?.cuts||0]||[-.05,.103]});
  return steps
 }
 return {add,plan}
}
