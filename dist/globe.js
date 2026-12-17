import {flurry} from './flurry.js'
import {mountLock} from './goldsmith.js?v=27';
import {advent} from './advent.js?v=52';
import {parts} from './craft.js?v=27';
import {RoundedBoxGeometry} from './vendor/round.js';
import * as T from './vendor/three.module.js';
import {makeTree} from './fir/tree.js';
const $=s=>document.querySelector(s),c=$('#world'),sc=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.005,100),r=new T.WebGLRenderer({canvas:c,antialias:true,alpha:true});
r.setPixelRatio(Math.min(1.25,devicePixelRatio,1500/innerWidth));r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.16;
let seed=434;function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
const pi=Math.PI,cos=Math.cos,sin=Math.sin,vec=(...a)=>new T.Vector3(...a),g=(p,x=0,y=0,z=0)=>{let o=new T.Group;p.add(o);o.position.set(x,y,z);return o};
function tex(w,h,paint){const e=document.createElement('canvas');e.width=w;e.height=h;paint(e.getContext('2d'),w,h);const t=new T.CanvasTexture(e);t.colorSpace=T.SRGBColorSpace;return t}
function haze(ctx,x,y,r,col){let q=ctx.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,col);q.addColorStop(1,'transparent');ctx.fillStyle=q;ctx.fillRect(x-r,y-r,r*2,r*2)}
sc.background=tex(1600,1000,(b,w,h)=>{const grad=b.createLinearGradient(0,0,0,h);['#090f1f','#192c43','#536479','#1e2733','#090f17'].forEach((v,i)=>grad.addColorStop(i/4,v));b.fillStyle=grad;b.fillRect(0,0,w,h);b.filter='blur(8px)';for(let i=0;i<78;i++){let x=rnd()*w,y=600+rnd()*150,H=160+rnd()*580;b.fillStyle='rgba(4,17,26,.54)';for(let k=0;k<10;k++){let a=(k+1)*H*.022;b.beginPath();b.moveTo(x-a,y-H+k*H*.1+H*.26);b.lineTo(x,y-H+k*H*.1);b.lineTo(x+a,y-H+k*H*.1+H*.26);b.fill()}}b.filter='none';haze(b,800,420,610,'#a0c4e9');for(let i=0;i<100;i++){let x=rnd()*w,y=rnd()*730,R=2+Math.pow(rnd(),4)*32;if(Math.abs(x-800)<430)continue;haze(b,x,y,R*5,'#f79b3580');b.beginPath();b.arc(x,y,R,0,7);b.fillStyle='rgba(255,207,120,'+(.08+rnd()*.48)+')';b.fill()}});
const stage=g(sc),village=g(stage),house=g(village,.69,-1.06,-.02);house.rotation.y=-.31;
const standard=(color,roughness=.78,metalness=0,map=null)=>new T.MeshStandardMaterial({color,roughness,metalness,map}),basic=color=>new T.MeshBasicMaterial({color}),unit=new T.BoxGeometry(),orb=new T.SphereGeometry(1,12,8);
function put(p,geo,m,x,y,z,a=1,b=1,d=1){let o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(a,b,d);p.add(o);return o}
const box=(p,m,...a)=>put(p,unit,m,...a),oval=(p,m,...a)=>put(p,orb,m,...a);
const snow=standard(0xf7faff),oak=standard(0x623c27),trim=standard(0x392420),pine=standard(0x17392f),brass=standard(0xcb8f43,.29,.68),win=basic(0xffd073),bulb=basic(0xffdb87),berry=standard(0xac2220);
const halo=tex(128,128,b=>haze(b,64,64,64,'#ffcf7f'));
function glow(p,x,y,z,s,opacity){let o=new T.Sprite(new T.SpriteMaterial({map:halo,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity}));p.add(o);o.position.set(x,y,z);o.scale.setScalar(s);return o}
const lamp=(p,col,pow,x,y,z,d)=>{let l=new T.PointLight(col,pow,d);p.add(l);l.position.set(x,y,z);return l};
sc.add(new T.HemisphereLight(0xfff4dd,0x997456,1.5));for(let [x,y,z,k,col] of [[-4,6,4,2.1,0xffe2b3],[3,4,-4,3.1,0xbcdfff],[4,1,4,1.1,0xffc279]]){let l=new T.DirectionalLight(col,k);l.position.set(x,y,z);sc.add(l)}
const grain=tex(2048,256,(b,w,h)=>{b.fillStyle='#874824';b.fillRect(0,0,w,h);for(let i=0;i<1300;i++){let y=rnd()*h;b.strokeStyle=i%2?'#250b0544':'#f7bb761e';b.lineWidth=.3+rnd()*2;b.beginPath();for(let j=0;j<=w;j+=5)b.lineTo(j,y+9*sin(.016*j+y*.016)+4*sin(.036*j+y*.05)+sin(.12*j+y));b.stroke()}});
function lathe(points,m){return put(stage,new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),128),m,0,0,0)}
lathe([[0,-1.83],[1.84,-1.83],[1.85,-1.76],[1.77,-1.68],[1.67,-1.62],[1.59,-1.38],[1.62,-1.29],[1.76,-1.2],[1.76,-1.13],[0,-1.13]],standard(0x9d795c,.4,.08,grain));
for(let [y,a,b] of [[-1.8,1.84,.044],[-1.69,1.77,.023],[-1.63,1.69,.018],[-1.28,1.635,.026],[-1.17,1.76,.045],[-1.1,1.72,.022]])put(stage,new T.TorusGeometry(a,b,10,128),brass,0,y,0).rotation.x=pi/2;
function batch(p,geo,mat,rows){const ins=new T.InstancedMesh(geo,mat,rows.length),o=new T.Object3D;rows.forEach(([x,y,z,a,b,d,rot=0,tilt=0],i)=>{o.position.set(x,y,z);o.scale.set(a,b,d);o.rotation.set(0,rot,tilt,'YXZ');o.updateMatrix();ins.setMatrixAt(i,o.matrix)});p.add(ins);return ins}
batch(stage,orb,brass,Array.from({length:216},(_,i)=>[1.714*cos(i*pi/108),-1.65,1.714*sin(i*pi/108),.022,.021,.022]));
oval(village,snow,0,-1.14,0,1.745,.153,1.745).geometry=new T.SphereGeometry(1,96,26);
let drifts=[];for(let i=0;i<100;i++){let t=rnd()*6.28,a=1.38*rnd()**.5;drifts.push([a*cos(t),-1.108+rnd()*.041,a*sin(t),.18+rnd()*.16,.084+rnd()*.072,.21])}batch(village,orb,snow,drifts);
const tree=makeTree(village,[-.78,-1.01,.09],.56,true);tree.tree.rotation.y=pi;if(tree.accent)tree.accent.distance=1.55;
const warm=[];for(let i=0;i<38;i++){let u=i/38,a=u*34,R=.84*(1-u)**.91+.04;warm.push(glow(village,-.78+R*cos(a),-.79+1.88*u,.09+R*sin(a),.14,.8))}
glow(village,-.78,1.24,.08,.58,.86);
function evergreen(x,z,h){let rows=[],caps=[];for(let i=0;i<15;i++){let u=i/15;for(let j=0;j<9;j++){let a=j*2*pi/9+i*2.4+rnd()*.7,l=h*(1-u)*(.123+rnd()*.064),y=-.95+h*(.08+u*.9)+rnd()*.066;let p=[x+l*cos(a),y,z-l*sin(a)];rows.push([...p,l*1.24,.052*h,l*.45,a,-.29]);caps.push([p[0],y+.041*h,p[2],l*1.17,.033*h,l*.55,a,-.29])}}batch(village,orb,pine,rows);batch(village,orb,snow,caps)}
evergreen(-.18,-1.12,1.85);evergreen(1.18,-.81,1.52);evergreen(-1.38,-.59,1.23);evergreen(1.47,.09,.93);
const timber=new T.TextureLoader().load('./textures/american_walnut_veneer_diff.jpg');
timber.colorSpace=T.SRGBColorSpace;timber.anisotropy=8;timber.wrapS=timber.wrapT=T.RepeatWrapping;
const nm=new T.TextureLoader().load('./textures/american_walnut_veneer_nor_gl.jpg');nm.wrapS=nm.wrapT=T.RepeatWrapping;
const woods=[0xe7925c,0xd88350,0xefa166,0xe58e55,0xa2512b,0x78341c,0xffcd86].map(c=>{let m=standard(c,.63,.01,timber);m.normalMap=nm;m.normalScale.set(.48,.48);m.color.multiplyScalar(2.15);return m});
function plank(p,m,x,y,z,w,h,d,angle=0,rad=.005){
 let geo=new RoundedBoxGeometry(w,h,d,1,rad),a=geo.attributes.uv,u=rnd(),v=rnd();
 for(let j=0;j<a.count;j++)a.setXY(j,u+a.getX(j)*Math.max(.14,w*.77),v+a.getY(j)*h*.84);
 let o=put(p,geo,m,x,y,z);o.rotation.z=angle;return o
}
const clove=standard(0x381e16),door=standard(0x4e3521),paint=standard(0xffde9c),roof=standard(0x422320);
for(let i of [-1,1])box(house,clove,i*.3475,.5,0,.455,1,.946);
box(house,clove,0,.787,0,.241,.426,.946);
box(house,clove,0,.315,-.452,.242,.53,.04);
for(let i=0;i<19;i++){
 let y=.043+i*.079,w=Math.min(1.182,2*(1.534-y));
 if(i<8){for(let d of [-1,1])plank(house,woods[i%4],d*.355,y,0,.47,.078,.982,0,.008);continue}
 plank(house,woods[Math.floor(rnd()*4)],0,y,0,w,.078,.981+rnd()*.006,0,.008);
}
for(let side of [-1,1]){
 let wall=g(house,0,0,side*.5);wall.rotation.y=side<0?pi:0;
 let end=g(house,side*.59,0,0);end.rotation.y=side*pi/2;
 for(let i=0;i<12;i++)plank(end,woods[i%4],0,.043+i*.079,0,.954,.078,.028,0,.006);
 for(let p of [wall,end]){
  let W=p===wall?.6:.497;
  for(let i of [-1,1]){
   plank(p,woods[5],i*(W-.032),.496,.009,1,.071,.076,pi/2);
   for(let y of [.18,.55,.87])oval(p,brass,i*(W-.032),y,.05,.009,.009,.005)
  }
  for(let y of [.135,.556,.952])if(p===wall&&side===1&&y<.6){for(let i of [-1,1])plank(p,woods[4],i*.367,y,.013,.466,.049,.061)}else plank(p,woods[4],0,y,.013,W*2,.049,.061);
  for(let x of [-1,1])for(let y of [.353,.746])windowAt(p,x*(p===wall?.36:.216),y,.202,.239);
 }
 plank(wall,woods[4],0,.943,.048,1.24,.061,.075);
 for(let i of [-1,1]){
  plank(wall,woods[5],i*.34,1.224,.113,.986,.096,.1,-i*.76);
  plank(wall,woods[2],i*.34,1.226,.17,.954,.039,.023,-i*.76);
  plank(wall,woods[4],i*.515,.885,.042,.121,.032,.03,i*.77);
 }
 const attic=g(wall,0,1.156,.044);
 put(attic,new T.CircleGeometry(.102,40),win,0,0,.006);
 for(let [r,t,m] of [[.119,.023,woods[5]],[.101,.009,paint]])put(attic,new T.TorusGeometry(r,t,8,48),m,0,0,.018);
 for(let i=0;i<2;i++)plank(attic,woods[4],0,0,.023,.198,.014,.016,i*pi/2);
 warm.push(glow(attic,0,0,.04,.4,.54));
 plank(house,roof,side*.34,1.225,0,1.045,.09,1.268,-side*.76,.012);
 plank(house,snow,side*.34,1.302,0,1.061,.109,1.345,-side*.76,.045);
 for(let j=0;j<21;j++)oval(house,snow,side*.703,.97,-.626+j*.062,.053,.038+rnd()*.047,.068);
 for(let j=0;j<12;j++){let x=side*(j+.5)*.059,y=1.539-Math.abs(x)*.95;oval(house,bulb,x,y,.692,.012,.016,.012);if(j%2===0)warm.push(glow(house,x,y,.698,.092,.65))}
}
function windowAt(p,x,y,w,h){
 let q=g(p,x,y,.021);
 plank(q,woods[5],0,0,0,w+.068,h+.054,.035);
 box(q,win,0,0,.023,w,h,.012);
 for(let i of [-1,1]){
  plank(q,woods[6],i*w*.5,0,.036,h+.02,.014,.021,pi/2);
  plank(q,woods[6],0,i*h*.5,.036,w+.022,.014,.022)
 }
 for(let i of [-1,1])plank(q,woods[4],i*w/6,0,.039,h,.011,.013,pi/2);
 plank(q,woods[4],0,.022,.039,w,.012,.018);
 plank(q,woods[4],0,-h/2-.027,.033,w+.095,.029,.098);
 plank(q,snow,0,-h/2-.009,.067,w+.086,.021,.064,0,.01);
 warm.push(glow(q,0,0,.081,w*1.76,.49))
}
const pivot=g(house,-.119,.332,.576),leaf=g(pivot,.119,-.332,-.576);
for(let x of [-.137,.137])plank(house,woods[5],x,.335,.502,.492,.036,.16,pi/2);
plank(house,woods[5],0,.586,.502,.31,.05,.16);
plank(house,woods[2],0,.561,.588,.285,.019,.023);
plank(leaf,door,0,.333,.565,.239,.459,.016);
const portal=put(house,new T.PlaneGeometry(.31,.55),new T.ShaderMaterial({blending:T.NoBlending,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(0.);}' }),0,.338,.313);
portal.renderOrder=5;portal.visible=false;
for(let x of [-.133,.133])plank(house,woods[2],x,.332,.587,.489,.021,.025,pi/2);
const wreathRoot=g(leaf,0,.388,.593);
wreathRoot.scale.set(.0405,.0405,.0405);
let crafted=false;
const fitting=mountLock(leaf).then(()=>{lockedFrame='';return true}).catch(()=>false);
parts('Door',{paint:[0xefceab],brass:[0xdabd87,.36,.54],black:[0x1e120d],velvet:[0xe6c899,.44,.15],stem:[0x735034],pine:[0x294d43],berry:[0xd7b370,.3,.5],cones:[0xb67844]}).then(o=>{
 const paint=o.paint.material;paint.normalMap=nm;paint.normalScale.set(.44,.44);
 const v=o.paint.geometry.attributes.position,uv=o.paint.geometry.attributes.uv;
 for(let j=0;j<v.count;j++)uv.setXY(j,v.getY(j)*.123,v.getX(j)*.18);
 const pineGeo=o.pine.geometry,colors=new Float32Array(pineGeo.attributes.position.count*3);
 for(let i=0;i<colors.length;i+=3){
 let f=.62+.48*Math.sin(Math.floor(i/615)*17)+.18*Math.cos(Math.floor(i/15)*5);
 colors.set([f*.95,f,.46+f*.66],i)
 }
 pineGeo.setAttribute('color',new T.BufferAttribute(colors,3));o.pine.material.vertexColors=true;
 paint.map=timber;paint.roughness=.44;paint.needsUpdate=true;
 for(const x of [-.89,.89])plank(wreathRoot,o.brass.material,x,-3.88,.19,.042,1.78,.038,0,.014)
 for(const y of [-4.77,-2.99])plank(wreathRoot,o.brass.material,0,y,.19,1.81,.042,.038,0,.014)

 wreathRoot.add(...Object.values(o));fitting.then(ok=>{o.black.visible=!ok;lockedFrame=''});
 for(let i=0;i<23;i++){
 const a=i*2.39996,l=1.32+.215*Math.sin(14*i);
 oval(wreathRoot,bulb,l*cos(a),l*sin(a),.545,.023,.023,.023)
 }
 crafted=true
}).catch(console.error);
const sconce=lamp(house,0xffce92,0,-.16,.52,.85,.82);
for(let j=0;j<3;j++){plank(house,woods[4],0,.125-j*.035,.63+j*.085,.37+j*.039,.047,.14);plank(house,snow,0,.151-j*.035,.655+j*.085,.38+j*.039,.015,.105)}
for(let i of [-1,1]){
 let x=i*.347;
 plank(house,woods[4],x,.577,.6,.445,.042,.225);
 plank(house,snow,x,.719,.702,.455,.024,.054);
 for(let j=-2;j<=2;j++)plank(house,woods[2],x+j*.092,.649,.7,.129,.021,.025,pi/2);
 plank(house,woods[4],x,.703,.7,.46,.026,.041);
 let sprigs=[],fruit=[];
 for(let j=-20;j<=20;j++){
  let xx=x+j*.0105,yy=.627+.063*(j/20)**2;
  for(let k=0;k<6;k++)sprigs.push([xx,yy+(rnd()-.5)*.028,.714+rnd()*.023,.019+rnd()*.02,.004+rnd()*.004,.006,0,(rnd()-.5)*2]);
  if(j%13===0)for(let k=0;k<3;k++)fruit.push([xx+.013*cos(k*2.1),yy+.013*sin(k*2.1),.749,.011,.011,.011])
 }
 batch(house,orb,pine,sprigs);batch(house,orb,berry,fruit);
}
// A four-sided flue leaves an open shaft for the actual miniature key.
const chimney=g(house,.35,0,.213),rimHeight=1.805
for(let i=0;i<7;i++)plank(chimney,i%2?clove:roof,0,1.143+i*.061,0,.203,.06,.203)
for(let i=0;i<4;i++){
 const face=g(chimney);face.rotation.y=i*pi/2
 for(let j=0;j<3;j++)plank(face,j%2?clove:roof,0,1.57+j*.061,.09,.207,.06,.028,0,.006)
 plank(face,trim,0,1.745,.098,.244,.053,.049,0,.008)
 plank(face,snow,0,1.785,.102,.251,.04,.047,0,.011)
}
box(chimney,basic(0x160e0a),0,1.542,0,.155,.004,.155)
const chimneyLight=lamp(chimney,0xffb652,0,0,1.847,0,.48)
const twinkle=glow(chimney,0,1.845,.033,.42,0)
const porch=lamp(house,0xff9e34,1.8,0,.48,.89,1.65),sideLamp=lamp(house,0xffb344,.95,-.85,.46,0,1.34);
for(let sign of [-1,1]){let fence=g(village,sign*.73+.22,-1.04,1.12);fence.rotation.y=sign*.45;for(let j=-2;j<=2;j++){box(fence,oak,j*.18,.13,0,.044,.28,.047);oval(fence,snow,j*.18,.277,0,.041,.025,.04)}for(let y of [.094,.203])box(fence,oak,0,y,0,.81,.032,.034);box(fence,snow,0,.226,0,.82,.02,.046)}
const env=tex(1024,512,(b,w,h)=>{b.fillStyle='#292735';b.fillRect(0,0,w,h);for(let [x,y,a,d,col] of [[70,85,90,210,'#fff8e4'],[470,140,90,150,'#fff5cb'],[798,155,26,173,'#ffca88'],[0,0,1024,72,'#bedbfa']]){b.fillStyle=col;b.fillRect(x,y,a,d)}});env.mapping=T.EquirectangularReflectionMapping;sc.environment=env;sc.environmentIntensity=.52;
const ballGeo=new T.SphereGeometry(2.045,96,60,0,pi*2,0,2.156);
const gl=put(stage,ballGeo,new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec3 n,v;void main(){n=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);v=-p.xyz;gl_Position=projectionMatrix*p;}',fragmentShader:`varying vec3 n,v;void main(){vec3 N=normalize(n);float f=1.-max(0.,dot(N,normalize(v)));float u=pow(f,3.);float band=exp(-pow(abs(f-.65)*24.,2.));float a=pow(max(0.,dot(N,normalize(vec3(-.75,.63,.5)))),42.);float b=pow(max(0.,dot(N,normalize(vec3(.9,.4,.47)))),60.);float h=exp(-pow(abs(f-.48)*24.,2.))*(a+b);gl_FragColor=vec4(mix(vec3(.72,.86,1.),vec3(1.,.85,.58),1.-smoothstep(-.42,.04,N.y)),.014+.86*u+.09*band+.32*a+.24*b+.76*h);}`}),0,0,0);gl.renderOrder=20;
let rim=put(stage,new T.TorusGeometry(2.042,.006,8,160),new T.MeshBasicMaterial({color:0xffe8c7,transparent:true,opacity:.42}),0,0,0);rim.visible=false;
const floor=put(sc,new T.PlaneGeometry(90,80),new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:"varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}",fragmentShader:"varying vec3 p;void main(){float a=1.-smoothstep(2.,9.,length(p.xz));float glow=exp(-.42*pow(length(p.xz)-2.,2.));gl_FragColor=vec4(mix(vec3(.12,.16,.22),vec3(.69,.47,.29),glow),a*.85);}"}),0,-1.85,0);floor.rotation.x=-pi/2;
floor.renderOrder=-5;const ao=tex(256,256,b=>haze(b,128,128,128,'#100802'));let sh=put(sc,new T.PlaneGeometry(6,6),new T.MeshBasicMaterial({map:ao,transparent:true,depthWrite:false}),0,-1.838,0);sh.rotation.x=-pi/2;
lamp(sc,0xffaa4c,4,-2,-1,1,4);lamp(sc,0xffc570,3,2,-1,.1,3);

const snowCrystalMap=tex(128,128,b=>{
 b.translate(64,64);b.strokeStyle='#fff';b.lineWidth=6;b.lineCap='round'
 for(let arm=0;arm<6;arm++){
  b.rotate(pi/3);b.beginPath();b.moveTo(0,0);b.lineTo(0,57)
  for(let y of [19,35])for(let s of [-1,1]){b.moveTo(0,y);b.lineTo(13*s,y+12)}
  b.stroke()
 }
})
let snowMotion,lastSnow
function snowfall(parent,n,inside){
 const ar=new Float32Array(n*3),speed=[],geom=new T.BufferGeometry(),seed=new Float32Array(n)
 for(let i=0;i<n;i++){
  let x,y,z
  do{x=(rnd()-.5)*(inside?4:17);z=(rnd()-.5)*(inside?4:6)-(inside?0:5.2);y=inside?rnd()*3-1:rnd()*10-2}while(inside&&x*x+y*y+z*z>3.9)
  ar.set([x,y,z],i*3);speed.push(.12+.48*rnd());seed[i]=rnd()
 }
 geom.setAttribute('position',new T.BufferAttribute(ar,3));geom.setAttribute('seed',new T.BufferAttribute(seed,1))
 const uniforms={clock:{value:0},pixels:{value:1},flake:{value:snowCrystalMap},amount:{value:inside?1:1.28}}
 const material=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
 vertexShader:`attribute float seed;uniform float pixels,clock,amount;varying float shape,angle,opacity;
 void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;
 shape=step(.902,seed);float r=fract(seed*58.37);angle=clock*(.34+seed*.5)*sign(r-.5)+seed*111.;
 float extent=mix(.012+.022*r,.085+.093*r,shape)*amount;
 gl_PointSize=clamp(extent*pixels/max(.6,-p.z),1.,42.);
 opacity=mix(.48+.42*r,.83+.13*sin(clock*2.+seed*22.),shape);}`,
 fragmentShader:`uniform sampler2D flake;varying float shape,angle,opacity;void main(){
 vec2 p=gl_PointCoord-.5;float c=cos(angle),s=sin(angle);
 vec2 uv=mat2(c,-s,s,c)*p;uv.x*=1.+.44*abs(sin(angle*1.7));
 float a=shape>.5?texture2D(flake,uv+.5).a:1.-smoothstep(.16,.47,length(p));
 if(a<.04)discard;gl_FragColor=vec4(.94,.975,1.,opacity*a);}`})
 const pts=new T.Points(geom,material);pts.frustumCulled=false;parent.add(pts)
 if(inside)snowMotion=flurry(ar,speed)
 return (dt,t,w)=>{
  uniforms.clock.value=t;uniforms.pixels.value=.5*r.domElement.height*cam.projectionMatrix.elements[5]
  if(inside){
   snowMotion.step(lastSnow?t-lastSnow:dt,t,w,stage.rotation.z,stage.rotation.y);lastSnow=t
  }else{
   geom.setDrawRange(0,Math.floor(n*[.36,.7,1][weather]))
   for(let i=0;i<n;i++){let j=i*3;ar[j+1]-=dt*speed[i]*(1+weather);ar[j]+=dt*(sin(t+i)*.07+weather*.3);if(ar[j+1]<-2){ar[j+1]=6;ar[j]=(rnd()-.5)*17}}
  }
  geom.attributes.position.needsUpdate=true
 }
}
let inside=snowfall(village,1850,true),outside=snowfall(sc,3100,false)
let weather=0,angle=0,pitch=.105,zoom=1,shake=0,lit=false,bright=.07,enter=0;
function size(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();r.setSize(innerWidth,innerHeight)}size();window.onresize=size;
$('#weather').onclick=e=>{weather=(weather+1)%3;e.target.textContent=['轻雪 ❄','大雪 ❄','风雪 ❄'][weather]};
$('#reset').onclick=()=>{angle=0;pitch=.105;zoom=1;shake=0};
$('#shake').onclick=()=>shake=1;
let pts=new Map(),prev=0,moved=false,lastTap=0,timer;
const gap=()=>{const [a,b]=[...pts.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
c.onpointerdown=e=>{if(!revealed||enter)return;pts.set(e.pointerId,e);c.setPointerCapture(e.pointerId);moved=pts.size>1;if(moved)prev=gap()};
const limit=z=>T.MathUtils.clamp(z,.76,1.85);
c.onpointermove=e=>{let old=pts.get(e.pointerId);if(!old||enter)return;pts.set(e.pointerId,e);if(pts.size===2){let d=gap();zoom=limit(zoom*d/Math.max(1,prev));prev=d;return}let dx=e.x-old.x,dy=e.y-old.y;if(Math.abs(dx)+Math.abs(dy)>1)moved=true;snowMotion.stroke(dx,dy);angle+=dx*(near?.003:.009);pitch=T.MathUtils.clamp(pitch+dy*.004,-.035,.55)};
c.onpointercancel=e=>pts.delete(e.pointerId);
c.onpointerup=e=>{if(!revealed||enter)return;pts.delete(e.pointerId);if(moved)return;const now=performance.now();if(now-lastTap<320){clearTimeout(timer);shake=1;lastTap=0;return}lastTap=now;let ray=new T.Raycaster;ray.setFromCamera(new T.Vector2(2*e.x/innerWidth-1,1-2*e.y/innerHeight),cam);if(ray.intersectObject(house,true).length)timer=setTimeout(lightUp,330);else if(ray.intersectObject(gl).length)timer=setTimeout(()=>{tree.chime(0,performance.now()/1000);shake=.42},330)};
c.onwheel=e=>{if(!revealed||enter)return;e.preventDefault();zoom=limit(zoom*Math.exp(-e.deltaY*.0012))};
let last=0,focus=location.hash==="#wood"?1:0,near=!!focus;
function inspect(on){near=on;$('#detail').textContent=on?'看全景':'近看木屋';angle=0;zoom=1;pitch=on?.118:.105}
$('#detail').onclick=()=>inspect(!near);
$('#reset').onclick=()=>{inspect(false);shake=0};
const ice=$('#frost'),ctx=ice.getContext('2d'),room=$('#room'),notice=$('#notice');
let revealed=false,ready=false,ending=false,hand=null,litTime=0,moveTime=0,from,fromLook,fromAngle,fromOffset;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease=x=>T.MathUtils.smootherstep(x,0,1);
const dot=tex(128,128,b=>{
 let q=b.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'white');q.addColorStop(.54,'#ffffffed');q.addColorStop(1,'#ffffff00');b.fillStyle=q;b.fillRect(0,0,128,128)
}).image;
function placeIce(){
 const D=Math.max(10.45,7.95/cam.aspect),f=innerHeight/(2*Math.tan(35*pi/360)),R=f*2.045/Math.sqrt(D*D-2.045**2);
 ice.style.width=ice.style.height=R*2+'px';ice.style.left=innerWidth/2-R+'px';ice.style.top=innerHeight/2-f*.12/D-R+'px';
}
function crystal(x,y,s,a,k){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.lineWidth=.6+s*.037;ctx.strokeStyle='rgba(255,255,255,'+k+')';ctx.beginPath();
 for(let i=0;i<6;i++){
  ctx.rotate(pi/3);ctx.moveTo(0,0);ctx.lineTo(s,0);
  for(let j of [-1,1])for(let t of [.42,.68]){ctx.moveTo(t*s,0);ctx.lineTo((t+.165)*s,j*.166*s)}
 }ctx.stroke();ctx.restore()
}
const samples=[];
function frost(){
 ctx.save();ctx.beginPath();ctx.arc(384,384,383,0,2*pi);ctx.clip();
 ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(768,0);ctx.lineTo(768,604);ctx.quadraticCurveTo(384,790,0,604);ctx.clip();
 let q=ctx.createRadialGradient(354,300,26,384,384,391);
 for(let [i,v] of [[0,'#e3f3ffdf'],[.45,'#c9e2f4ed'],[.76,'#accae5f7'],[.91,'#cce7f8fa'],[.98,'#e7f6fff7'],[1,'#faffff83']])q.addColorStop(i,v);
 ctx.fillStyle=q;ctx.fillRect(0,0,768,768);
 ctx.globalCompositeOperation='source-atop';
 for(let i=0;i<330;i++){
  let x=768*rnd(),y=768*rnd(),d=25+110*rnd();ctx.fillStyle=i%3?'#ffffff10':'#638cb810';ctx.globalAlpha=.3+rnd()*.6;
  let grad=ctx.createRadialGradient(x,y,0,x,y,d);grad.addColorStop(0,i%3?'#ffffff64':'#4a77a33a');grad.addColorStop(1,'#ffffff00');ctx.fillStyle=grad;ctx.fillRect(x-d,y-d,2*d,2*d)
 }
 ctx.globalAlpha=1;
 for(let i=0;i<36000;i++){let x=rnd()*768,y=rnd()*768,z=rnd()**5*2.7+.47;ctx.fillStyle=i%4?'#ffffff60':'#7598b348';ctx.fillRect(x,y,z,z)}
 for(let i=0;i<440;i++){let a=rnd()*pi*2,d=378*Math.pow(rnd(),.31);crystal(384+d*cos(a),384+d*sin(a),3+Math.pow(rnd(),4)*36,rnd()*pi,.18+.57*rnd())}
 ctx.restore();
 for(let x=10;x<768;x+=15)for(let y=10;y<680;y+=15)if(Math.hypot(x-384,y-384)<370)samples.push([x,y])
}
const route=$('#route')
function showLoad(value,label){
 route.querySelector('progress').value=value
 route.querySelector('span').textContent=label+' · '+value+'%'
}
route.querySelector('a').onclick=e=>{
 e.preventDefault();route.querySelector('a').hidden=true;showLoad(0,'重新加载')
 room.src='cabin.html?arrival=1&v=advent52&retry='+Date.now()
}
function prepare(){
 if(room.hasAttribute('src'))return;
 room.hidden=false;room.inert=true;room.src='cabin.html?arrival=1&v=advent52'
}
window.addEventListener('message',e=>{
 if(e.source!==room.contentWindow||e.origin!==location.origin)return;
 if(e.data?.type==='cabin-progress'){showLoad(e.data.value,e.data.label);if(quest==='door'&&unlocked)route.hidden=false}
 if(e.data==='cabin-error'){ready=false;route.querySelector('a').hidden=false;route.querySelector('span').textContent='小屋加载中断'}
 if(e.data==='hearth-ready'){ready=true;showLoad(100,'小屋已就绪');}
 if(e.data==='globe-return')location.replace('index.html?return='+Date.now()+'#clear')
});
function clearIce(){
 if(revealed)return;
 revealed=true;ice.style.pointerEvents='none';ice.style.opacity='0';ice.style.filter='blur(15px)';
 setTimeout(()=>ice.hidden=true,930);
 $('#hint').hidden=$('#skip').hidden=true;
 for(let id of ['weather','reset','detail','light','shake','help'])$('#'+id).hidden=false;
 prepare()
}
function wipe(e){
 const b=ice.getBoundingClientRect(),x=(e.clientX-b.left)*768/b.width,y=(e.clientY-b.top)*768/b.height;
 if(!hand||hand.id!==e.pointerId||revealed)return;
 let a=hand.x??x,h=hand.y??y,n=Math.max(1,Math.ceil(Math.hypot(x-a,y-h)/17));
 ctx.globalCompositeOperation='destination-out';
 for(let i=1;i<=n;i++){
  let u=a+(x-a)*i/n,v=h+(y-h)*i/n;ctx.drawImage(dot,u-105,v-105,210,210);
  for(let p of samples)if(!p[2]&&(p[0]-u)**2+(p[1]-v)**2<77**2)p[2]=1
 }
 snowMotion.stroke(x-a,y-h);hand.x=x;hand.y=y;
 if(samples.filter(p=>p[2]).length>samples.length*.51)clearIce()
}
ice.onpointerdown=e=>{if(hand)return;hand={id:e.pointerId};ice.setPointerCapture(e.pointerId);wipe(e)};
ice.onpointermove=wipe;ice.onlostpointercapture=ice.onpointercancel=ice.onpointerup=e=>{if(hand?.id===e.pointerId)hand=null};
$('#skip').onclick=clearIce;
placeIce();frost();
window.onresize=()=>{size();placeIce()};
if(['#clear','#wood'].includes(location.hash))clearIce();
requestAnimationFrame(()=>setTimeout(prepare,180))

let quest='idle',since=0,unlocked=false,rolled=false;
const hunt=advent({canvas:c,reduce,project(x,y,z){
 const pt=house.localToWorld(vec(x,y,z)).project(cam);
 return [(pt.x+1)*innerWidth*.5,(1-pt.y)*innerHeight*.5]
},requestFlip(){quest='flip';since=performance.now()},inserted(){quest='return';since=performance.now()},enter(){unlocked=true;litTime=3.56;route.hidden=ready;notice.style.opacity=0}});
let tinyKey=null,dropStart=0
hunt.fallingModel().then(o=>{tinyKey=o;if(o){o.visible=false;chimney.add(o)}})
function releaseKey(now){
 if(!dropStart)dropStart=now
 const u=reduce?1:Math.min(1,(now-dropStart)/1270)
 const y=rimHeight-.14+.39*u*u
 const scale=.036
 chimneyLight.intensity=.047*sin(pi*u)
 twinkle.material.opacity=.8*sin(pi*u)
 if(tinyKey){
  tinyKey.visible=u<1
  tinyKey.position.set(0,y,0);tinyKey.scale.setScalar(scale)
  tinyKey.rotation.set(0,0,pi/2)
 }
 if(u<1)return
 cam.updateMatrixWorld(true)
 const onScreen=h=>chimney.localToWorld(vec(0,h,0)).project(cam)
 const center=onScreen(tinyKey?y:rimHeight),tip=onScreen(y+.122)
 hunt.reveal((center.x+1)*innerWidth*.5,(1-center.y)*innerHeight*.5,tinyKey?Math.abs(tip.y-center.y)*innerHeight:12)
 rolled=true
}
function lightUp(){
 if(enter||!revealed)return;
 clearTimeout(timer);pts.clear();enter=performance.now();lit=true;shake=0;
 document.body.classList.add('entering');document.querySelectorAll('header,footer,aside').forEach(o=>o.hidden=true);
 inspect(false);quest='seek';since=enter;hunt.begin();tree.chime(0,enter/1000);prepare()
}
function searchKey(now){
 bright=Math.min(1,.07+(now-enter)/740);
 let k=reduce?1:ease((now-since)/(quest==='return'?1390:1920));
 stage.rotation.y*=.55;stage.position.multiplyScalar(.52);
 if(quest==='flip'||quest==='return')stage.rotation.z=-pi*(quest==='return'?1-k:k);
 else stage.rotation.z=0;
 const close=quest==='flip'?ease((k-.55)/.45):quest==='return'?1-k:0
 const distance=Math.max(9.5,7.9/cam.aspect)*(1-.42*close)
 cam.position.lerp(vec(-.88*close,.47-1.68*close,distance),.38);cam.lookAt(-.88*close,-.79*close,0)
 if(quest==='flip'&&k===1&&!rolled)releaseKey(now)
 if(quest==='return'&&k===1){
  stage.rotation.z=0;quest='door';if(lowFPS)r.setPixelRatio(Math.min(.5,530/innerWidth));fromOffset=stage.position.clone();from=cam.position.clone();fromLook=vec(0,0,0);fromAngle=stage.rotation.y;
  c.style.pointerEvents='none';litTime=0
 }
}
$('#light').onclick=lightUp;
const pathPoint=z=>vec(.69-.30506*z,-.706,-.02+.95233*z);
function arrive(dt){
 litTime+=Math.min(dt,1.15);bright=1;if(reduce)litTime=Math.max(litTime,3.56);
 const a=ease((litTime-.33)/2.42),b=ease((litTime-1.17)/1.94);
 stage.rotation.y=fromAngle*(1-a);stage.position.copy(fromOffset).multiplyScalar(1-a);
 const eye=from.clone().lerp(pathPoint(3.16),a),look=fromLook.clone().lerp(pathPoint(.54),a);
 eye.lerp(pathPoint(1.66),b);
 gl.visible=a<.68;
 if(a>.76){
  sc.traverse(o=>{if(o.isPoints)o.visible=false});
 }
 if(litTime>=3.14&&!unlocked)hunt.doorReady();
 if(unlocked&&!ready){route.hidden=false;prepare()}
 if(unlocked&&ready){
  route.hidden=true;
  notice.style.opacity=0;moveTime+=Math.min(dt,.77);
  portal.visible=true;
  pivot.rotation.y=1.54*ease(moveTime/.78);
  const u=ease((moveTime-.18)/.97);
  eye.lerp(pathPoint(.365),u);look.lerp(pathPoint(.08),u);
  c.style.opacity=1-ease((u-.86)/.14);
  if(moveTime>1.16)finish()
 }
 cam.position.copy(eye);cam.lookAt(look)
}
function finish(){
 if(ending)return;
 ending=true;ice.hidden=true;ice.style.pointerEvents='none';route.hidden=true;hunt.finish();room.inert=false;room.contentWindow.postMessage('walk-in',location.origin);
 room.focus();c.hidden=true;document.querySelectorAll('header,footer,aside,#notice').forEach(el=>el.hidden=true);
 r.dispose();r.forceContextLoss()
}
const slow=/swiftshader|llvmpipe/i.test((()=>{const g=r.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):''})());
const lowFPS=slow||navigator.hardwareConcurrency<3;let lockedFrame='',lastQuestDraw=0;if(lowFPS)r.setPixelRatio(Math.min(.6,620/innerWidth));
function draw(now){
 if(ending)return;if(document.hidden){requestAnimationFrame(draw);return}
 let elapsed=Math.max(0,(now-last)/1000),dt=Math.min(.07,elapsed),t=now/1000;last=now;
 if(enter){
  if(quest==='seek'&&now-enter>1500&&now-lastQuestDraw<(lowFPS?155:40)||quest==='flip'&&rolled&&now-lastQuestDraw<(lowFPS?150:32)){requestAnimationFrame(draw);return}
  lastQuestDraw=now;
  if(quest==='door'&&litTime>=3.14&&(!unlocked||!ready)&&lockedFrame===innerWidth+'x'+innerHeight){
   setTimeout(()=>requestAnimationFrame(draw),80);return
  }
  if(quest==="door")arrive(elapsed);else searchKey(now);if(ending)return
 }else{
  shake=Math.max(0,shake-dt*.33);stage.rotation.y+=(angle-stage.rotation.y)*.18;
  stage.position.x=focus*(.69-.69*cos(stage.rotation.y)+.02*sin(stage.rotation.y));stage.position.z=focus*.69*sin(stage.rotation.y);stage.rotation.z=shake*.036*sin(t*17);
  let D=Math.max(10.45,7.95/cam.aspect)/zoom;focus+=((near?1:0)-focus)*(1-Math.exp(-dt*7));D+=(Math.max(4.29,3.38/cam.aspect)/zoom-D)*focus;
  let fx=.688*focus,fy=-.079*focus;cam.position.set(fx,fy+D*sin(pitch),D*cos(pitch));cam.lookAt(fx,fy-.12,0)
 }
 r.toneMappingExposure=.57+.59*bright;
 win.color.set(0xffb040).multiplyScalar(1.58*bright);bulb.color.set(0xffcc60).multiplyScalar(3*bright);
 sconce.intensity=.084*bright;porch.intensity=bright*.35;sideLamp.intensity=bright*.34;
 warm.forEach((s,i)=>s.material.opacity=bright*(.68+.16*sin(t*2+i)));
 tree.update(t,dt,false,()=>{});if(tree.accent)tree.accent.intensity=.84*bright;
 inside(dt,t,shake);outside(dt,t,shake);r.render(sc,cam);hunt.update();
 if(quest==='door'&&litTime>=3.14&&(!unlocked||!ready))lockedFrame=innerWidth+'x'+innerHeight;
 if(lowFPS)setTimeout(()=>requestAnimationFrame(draw),enter?140:revealed?320:800);else requestAnimationFrame(draw)
}
requestAnimationFrame(draw)
