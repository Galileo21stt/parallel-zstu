// Century Square, a turntable in studio units. All coordinates are live 3D.
// One typical floor and the crown share the opening model's actual vertices.
globalThis.makeYearModel=function(canvas){
 const T=THREE,{sin,cos,PI,min,max}=Math,tau=2*PI;
 const clamp=x=>max(0,min(x,1)),mix=(a,b,k)=>a+(b-a)*k;
 function smooth(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
 const rgb=c=>new T.Color(c),V=(...a)=>new T.Vector3(...a);
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(29,1,.2,150);
 const paper=rgb(0xf4f0e6),blue=rgb(0x0b1520),winter=rgb(0xdfe7e9),twilight=rgb(0x314764);
 scene.background=paper.clone();scene.fog=new T.Fog(paper,55,81);
 const opts={alpha:false,antialias:true,powerPreference:'low-power'};
 let renderer;
 try{
  const gl=canvas.getContext('webgl2',opts)||canvas.getContext('webgl',opts);
  if(gl)renderer=new T.WebGLRenderer({canvas,context:gl,...opts})
 }catch{}
 renderer??=paperView(canvas,true);
 const cpu=!renderer.isWebGLRenderer;
 const mesh=(p,c)=>{
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));
  return new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
 };
 const unit={box:new T.BoxGeometry(),drum:new T.CylinderGeometry(1,1,1,96),rod:new T.CylinderGeometry(1,1,1,8),
 bud:new T.IcosahedronGeometry(1,0),round:new T.IcosahedronGeometry(1,1),gown:new T.CylinderGeometry(.67,1,1,8)};
 for(const k in unit)if(unit[k].index)unit[k]=unit[k].toNonIndexed();
 let p=[],c=[],seed=48;
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function shape(k,x,y,z,w,h,d,paint,az=0,tilt=0){
  const a=unit[k].attributes.position.array,col=rgb(paint),u=cos(az),v=sin(az),s=sin(tilt),t=cos(tilt);
  const A=V(),B=V(),C=V();
  for(let i=0;i<a.length;i+=9){
   for(let j=i;j<i+9;j+=3){
    const X=a[j]*w*t-a[j+1]*h*s,Y=a[j]*w*s+a[j+1]*h*t,Z=a[j+2]*d;
    p.push(x+X*u+Z*v,y+Y,z+Z*u-X*v)
   }
   A.fromArray(p,p.length-9);B.fromArray(p,p.length-6).sub(A);C.fromArray(p,p.length-3).sub(A);B.cross(C).normalize();
   const f=.49+.18*B.y+.055*B.z+.51*max(0,B.y*.81-B.x*.54+B.z*.21);
   for(let j=0;j<3;j++)c.push(col.r*f,col.g*f,col.b*f)
  }
 }
 const box=(...a)=>shape('box',...a);
 const disc=(r,y,h,t,x=0,z=0)=>shape('drum',x,y,z,r,h,r,t);
 const flush=(parent=scene)=>{let m=mesh(p,c);parent.add(m);p=[];c=[];return m};
 function ring(r,y,width,paint,start=0,end=tau,n=144){
  const color=rgb(paint);
  for(let i=0;i<n;i++){
   const a=start+(end-start)*i/n,b=a+(end-start)/n;
   for(const [angle,d] of [[a,0],[b,0],[b,1],[a,0],[b,1],[a,1]]){
    const R=r+width*(d-.5);p.push(R*sin(angle),y,R*cos(angle));c.push(color.r,color.g,color.b)
   }
  }
 }
 function shade(x,z,w,d,y=.016,color=0xcac2b3){
  shape('rod',x+w*.19,y,z-d*.08,w,.007,d,color)
 }
 const ice=0xfff7de,red=0xc12416;
 // The icing contracts down into the circular plaza.
 disc(8.82,-.63,.25,0xdfcead);disc(8.69,-.46,.1,0x856241);
 disc(8.78,-.242,.39,0xf8eedb);disc(8.72,-.04,.08,0xe8ddc8);
 ring(8.6,.005,.03,0xa58d71);ring(8.12,.005,.023,0xc7ad8a);
 for(let i=0;i<120;i++){
  let a=tau*i/120;
  box(8.35*sin(a),.008,8.35*cos(a),i%5?.018:.035,.009,i%5?.11:.25,i%5?0xbba98f:0x957d61,a)
 }
 const base=flush();
 // Graded contact shadow stays on the plinth plane as the view turns.
 for(let i=0;i<20;i++)ring(8.38+i*.055,-.77,.056,paper.clone().multiplyScalar(.67+.33*smooth(0,19,i)),0,tau,96);
 const contact=flush();
 const cake=new T.Group();scene.add(cake);
 disc(7.94,.72,1.42,0xffe0af);disc(7.96,.53,.14,0xb43922);disc(7.96,1.05,.09,0xe79b63);
 disc(8,1.44,.5,ice);disc(7.92,1.7,.125,0xfff8e9);
 for(let i=0;i<64;i++){
  let a=tau*i/64;
  shape('round',7.67*sin(a),1.78,7.67*cos(a),.39,.34,.39,ice);
  if(i%4===0){
   const x=6.97*sin(a),z=6.97*cos(a);
   shade(x,z,.49,.37,1.77,0xeec4ad);
   shape('round',x,2.1,z,.44,.54,.44,red,a,.22);
   for(let j=0;j<4;j++)shape('bud',x+.19*cos(j*1.57),2.55,z+.19*sin(j*1.57),.2,.08,.125,0x728644,j*1.57)
  }
 }
 ring(6.12,1.777,.048,0xb89056);
 // Raised anniversary numerals, with cast shadows on the cake.
 function number(x,d){
  const bars=d===1?[[0,0,.48,3.65],[-.37,-1.42,1.12,.43],[0,1.68,1.78,.4]]:
   [[0,-1.69,2.12,.45],[0,0,2.12,.45],[0,1.69,2.12,.45],[d===2?.87:-.87,-.83,.43,1.65],[d===2?-.87:.87,.83,.43,1.65]];
  for(const [a,b,w,h] of bars){
   box(x+a+.17,1.779,b+.13,w,.03,h,0xd5ac93);
   box(x+a,1.96,b,w,.36,h,red)
  }
 }
 number(-3.09,1);number(-.2,2);number(2.8,5);
 for(let i=-2;i<=2;i++){
  let z=-4.36+.16*i*i;
  shape('rod',i*1.18,2.59,z,.098,1.7,.098,i%2?red:0xe7aa52);
  shape('round',i*1.18,3.72,z,.135,.284,.135,0xffab20,0,-.13)
 }
 flush(cake);
 const campus=new T.Group();scene.add(campus);
 // Granite seams and the two entry paths.
 for(let r of [1.13,2.7,3.93,4.31,4.75,5.93,6.24])ring(r,.007,.023,0xb5a88f);
 for(let i=0;i<48;i++){
  let a=i*tau/48;
  box(4.66*sin(a),.005,4.66*cos(a),.012,.006,3.86,0xc0b49e,a)
 }
 for(let i=0;i<8;i++)box(0,.039+i*.028,-3.36-i*.24,5.4-i*.125,.08+i*.055,.48,0xe1d5c2);
 for(const s of [-1,1]){
  for(let j=0;j<4;j++){
   let x=s*(4.72+.47*j),z=1.6-.61*j;
   box(x,.096,z,.4,.18,3.37,0xfbf4e6,-s*.48)
  }
  for(let j=0;j<3;j++){
   const x=s*(4.6-j*.68),z=3.28+j*.77;
   box(x,.135,z,.18,.14,.9,0xa16f48,-s*.66);
   box(x,.08,z,.15,.13,.74,0x7e654d,-s*.66)
  }
 }
 const paving=flush(campus);
 const grove=[];
 for(let i=0;i<40;i++){
  const a=(i%20)/19*1.88+.445,r=6.72+rng()*.99;
  const x=(i<20?-1:1)*r*sin(a),z=r*cos(a),h=.62+rng()*.92;
  if(z< -2.89&&Math.abs(x)<5.7)continue;
  shade(x,z,.78*h,.41*h,.015,0xc7bda5);
  shape('rod',x,h*.38,z,.045,h*.74,.045,0x785940);
  grove.push([x,h,z])
 }
 for(let i=0;i<26;i++){
  const x=(rng()-.5)*8,z=(rng()-.4)*5.7;
  if(Math.abs(x)<1.65)continue;
  shade(x,z,.19,.07);
  box(x,.13,z,.094,.25,.1,i%6?0x53606a:red);
  shape('bud',x,.295,z,.063,.066,.06,0x543527)
 }
 const ground=flush(campus);
 for(const [x,h,z] of grove){
  const k=.4*h;
  shape('round',x,h*.88,z,k,.47*h,k,0xfff9de);
  shape('bud',x+.21,h,z+.08,k*.74,k*1.06,k*.84,0xd2c9ac)
 }
 const foliage=flush(campus);
 ring(4.17,.045,.097,0xf33b16,0,tau,220);
 const silk=flush(campus);
 shape('round',0,0,0,.135,.135,.135,0xef3f0c);
 shape('round',0,.065,0,.095,.095,.095,0xffde76);
 const pin=flush(campus);
 // The twelve physical floor plates remain independent of the orbit camera.
 const library=new T.Group();campus.add(library);library.position.set(-.268,0,3.23);
 const raw=atob(yearFloorData),dv=new DataView(Uint8Array.from(raw,v=>v.charCodeAt(0)).buffer);
 const levels=Array.from({length:13},()=>new T.Group()),parts=[];
 library.add(...levels);
 for(let k=0;k<dv.byteLength;){
  const n=dv.getUint16(k,true),top=dv.getUint8(k+2),id=dv.getUint8(k+3);k+=4;
  for(let i=0;i<n;i++){
   for(let j=0;j<9;j++,k+=2)p.push(dv.getInt16(k,true)/3000);
   const tint=[0,1,2].map(()=>Math.pow(dv.getUint8(k++)/255,2));
   for(let j=0;j<3;j++)c.push(...tint)
  }
  const template=mesh(p,c);p=[];c=[];
  for(let l=top;l<(top?13:12);l++){
   let o=template.clone();o.material=template.material.clone();o.position.y=top?0:l*.413;
   levels[l].add(o);parts.push({l,id,o})
  }
 }
 for(let l=0;l<12;l++){
  for(let i=0;i<42;i++){
   let x=(i-20.5)*.214;
   if(rng()>.31&&!(l===5&&(i===20||i===21)))continue;
   let z=-7.495+.086*x*x;
   box(.268+x,.23+.413*l,z,.165,.25,.035,l===5?0xffbe48:0xf7ce8a,-Math.atan(.172*x))
  }
  parts.push({l,id:98,o:flush(levels[l])})
 }
 // Long communal tables, books and a pair of seats on the exposed sixth floor.
 for(let i=-5;i<=5;i++){
  const x=.268+i*.66,z=-7.97+.083*(x-.268)**2;
  box(x,2.207,z,.61,.056,.31,0x945633,-.14*i);
  for(let j of [-1,1]){
   box(x+j*.14,2.25,z,.13,.03,.135,j===1?0xffebc5:0xc8381b);
   box(x+j*.155,2.216,z+.246,.13,.226,.125,0x81371f)
  }
 }
 const seats=flush(levels[5]);
 // Vermilion silk lifts clear of the model with the reading room.
 const path=new T.CatmullRomCurve3([
  V(3.72,.04,1.87),V(4.17,.12,.1),V(4.49,.86,-.44),V(4.66,2.74,-1.21),
  V(3.94,4.7,-1.86),V(2.21,4.46,-2.46),V(.26,4.71,-3.4),V(.02,4.89,-4.36)
 ]);
 const cord=new T.TubeGeometry(path,82,.034,6,false).toNonIndexed();
 const strand=mesh(cord.attributes.position.array,Array.from({length:cord.attributes.position.count*3},(_,i)=>[.93,.045,.013][i%3]));
 campus.add(strand);
 // A small group of graduates on the axis. The two red stoles carry
 // the lights that leave the model and land at the library's night windows.
 const grads=new T.Group();campus.add(grads);grads.position.z=2.32;
 const anchors=[],stoles=[];
 const bay=globalThis.SixthRoom?.({T,levels,box,shape,flush,smooth});
 for(let i=0;i<9;i++){
  const x=(i-3.89)*.513,h=.93+rng()*.11,z=Math.abs(x)*.08,friend=i===3||i===4;
  const collar=friend?0xf2381d:i%3?0xe7b14d:0x86acb9;
  shade(x,z,.264,.111,.016,0xa89988);
  for(let s of [-1,1]){
   box(x+s*.069,.18,z,.092,.32,.096,0x293144);
   box(x+s*.069,.056,z+.044,.105,.08,.164,0x151925)
  }
  shape('gown',x,.479*h,z,.193,.506*h,.144,0x222e43);
  for(let s of [-1,1]){
   box(x+s*.158,.56*h,z,.12,.33,.153,0x243047,0,s*.22);
   const begin=c.length;
   box(x+s*.066,.615*h,z+.127,.064,.239,.035,collar,0,-s*.54);
   stoles.push([begin,c.length,i]);
   shape('bud',x+s*.178,.385*h,z+.05,.045,.055,.055,0xd99765)
  }
  shape('rod',x,.813*h,z,.124,.217,.12,0xf4ba82);
  shape('rod',x,.913*h,z,.136,.105,.133,0x241f24);
  for(let s of [-1,1])box(x+.048*s,.822*h,z+.115,.015,.023,.015,0x402626);
  box(x,.992*h,z,.294,.038,.294,0x131e31,.71);
  box(x+.164,.921*h,z+.092,.016,.155,.016,0xffbd4d);
  anchors.push(V(x,.59*h,z+.155))
 }
 const people=flush(grads);
 const night=rgb(0x587598),white=rgb(0xffffff),lamp=rgb(0xffca74);
 const greens=[0x9daf80,0x92ae74,0x62966b,0xe4953e,0xe4e4e6,0x7493ad].map(rgb);
 const tmp=V(),traceCam=cam.clone(),initial=V();
 let last='',lost=false;
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});
 canvas.addEventListener('webglcontextrestored',()=>{lost=false;last='';canvas.dispatchEvent(new Event('repaint'))});
 let prevPair=-1;
 function pairAt(pair){
  if(pair===prevPair)return;
  const attr=people.geometry.attributes.color;
  for(const [start,end,i] of stoles){
   const col=rgb(i===pair||i===pair+1?0xf2381d:i%3?0xe7b14d:0x86acb9);
   for(let k=start;k<end;k+=3)col.toArray(attr.array,k)
  }
  attr.needsUpdate=true;prevPair=pair
 }
 // Logarithmic dolly: about 18 studio units from the front at the start
 // and less than one at the desk. The aim catches the lights before the push.
 function fly(u,aspect,camera){
  const eye=camera.position,focus=-4.135,back=eye.z-focus;
  const zoom=smooth(.018,.812,u),near=smooth(.749,1,u);
  const reach=.526*Math.max(1,aspect/1.55)/(2*aspect*Math.tan(cam.fov*PI/360));
  const radius=Math.exp(mix(Math.log(back),Math.log(reach*1.38),zoom))*(1-.275*near);
  const yaw=-.46*Math.sin(PI*smooth(.028,.82,u))+.048*near;
  const sight=.825-(2.4-focus)*Math.tan(7*PI/180);
  const y=mix(sight,2.307,smooth(0,.456,u))-.036*near;
  const height=mix(eye.y,2.397,smooth(.01,.748,u))-.038*near;
  eye.set(radius*sin(yaw),height,focus+radius*cos(yaw));
  camera.lookAt(0,y,focus)
 }
 function draw(t,turn,fast,flight=0,pair=3){
  if(lost)return;
  const w=canvas.clientWidth,h=canvas.clientHeight,aspect=w/h;
  if(!w||!h)return;
  const quality=cpu&&fast,key=w+':'+h+':'+quality;
  if(key!==last){
   last=key;
   renderer.setPixelRatio(min(devicePixelRatio,2.75,Math.sqrt(2300000/(w*h))));
   renderer.setSize(w,h,quality);
   cam.aspect=aspect;cam.updateProjectionMatrix()
  }
  const s=(a,b)=>smooth(a,b,t),bite=s(0,.15),rise=s(.055,.215),open=s(.21,.42)*(1-s(.57,.785)),
   dusk=s(.705,.90),finish=s(.808,.985),gather=s(.79,.888);
  scene.background.copy(paper).lerp(winter,s(.69,.775)).lerp(twilight,s(.782,.853)).lerp(blue,s(.853,.908));scene.fog.color.copy(scene.background);
  cake.visible=bite<.998;cake.scale.y=max(.001,1-bite);
  campus.visible=bite>.12;campus.scale.y=max(.001,s(.035,.155));
  library.scale.y=max(.001,rise);library.visible=rise>.003;
  base.material.color.copy(white).lerp(night,dusk);
  paving.material.color.copy(base.material.color);paving.visible=bite>=.998;
  ground.visible=bite>=.998;
  contact.material.color.copy(scene.background).multiply(new T.Color(1/paper.r,1/paper.g,1/paper.b));
  ground.material.color.copy(base.material.color);
  const a=min(4,Math.floor(t*5));
  foliage.material.color.copy(greens[a]).lerp(greens[a+1],t*5-a).multiplyScalar(1-.56*dusk);
  const fraction=.018+.982*clamp((t-.105)/.755);
  strand.visible=open>.016;
  strand.scale.y=.014+open*.986;
  strand.geometry.setDrawRange(0,36*Math.round(82*s(.2,.424)*(1-s(.566,.775))));
  pin.visible=t<.84;
  silk.geometry.setDrawRange(0,6*Math.ceil(fraction*220));
  pin.position.set(4.17*sin(tau*fraction),.13,4.17*cos(tau*fraction));
  for(let i=0;i<13;i++)levels[i].position.y=open*(i*.237+(i>4?.57:0)+(i>5?.58:0));
  for(const {l,id,o} of parts){
   if(id===98){
    o.visible=dusk>.035;
    o.material.color.copy(night).lerp(white,dusk).multiplyScalar(1.95);continue
   }
   if(id===3){
    const shrink=1-.72*open;
    o.scale.y=shrink;o.position.y=.413*l+.085*(1-shrink)
   }
   o.material.color.copy(white).lerp(night,dusk);
   if(id===0||id===1)o.material.color.multiplyScalar(1-.32*open);
   if(l===5)o.material.color.lerp(lamp,open*.85);
   if(id===4)o.material.color.lerp(lamp,dusk)
  }
  grads.visible=gather>.001;grads.scale.setScalar(max(.001,gather));people.material.color.setScalar(1.18);
  const az=turn+(-.24+.81*s(.04,.29)-1.15*s(.29,.65)+.58*s(.65,.972))*(1-finish);
  const el=(34+6*s(.03,.19)-17*s(.19,.42)+12*s(.45,.66)-15*s(.66,.81)-13*finish)*PI/180;
  const wide=max(1,aspect/1.10);
  const span=mix((19.7+1.05*rise+1.72*open)*wide,6.18*max(1,aspect/1.7),finish);
  const dist=span/(2*aspect*Math.tan(cam.fov*PI/360));
  const y=mix(.66+.37*rise+2.32*open,.825,finish),z=mix(-.34*rise,2.4,finish);
  cam.position.set(dist*sin(az)*cos(el),y+dist*sin(el),z+dist*cos(az)*cos(el));
  cam.lookAt(0,y,z);
  pairAt(pair);
  if(bay)bay.set(flight);
  initial.copy(cam.position);
  if(flight)fly(flight,aspect,cam);
  // Cull distant batches only after the view is bounded by the facade.
  for(let i=0;i<13;i++)levels[i].visible=flight<.54||Math.abs(5-i)<=3;
  if(flight>.55)ground.visible=foliage.visible=paving.visible=grads.visible=false;
  cam.updateMatrixWorld();
  scene.fog.near=dist+6;scene.fog.far=dist+24;
  renderer.render(scene,cam);
  function project(i,u){
   const start=anchors[pair+i],sign=i?1:-1;
   tmp.copy(start).applyMatrix4(grads.matrixWorld);
   const rise=smooth(.008,.33,u),arc=smooth(.078,.662,u),land=smooth(.535,.767,u);
   const mid=Math.sin(PI*arc),sway=.32*mid;
   tmp.x=mix(mix(tmp.x,sign*.11,smooth(.025,.283,u)),sign*.052,land)+sign*sway;
   tmp.y=mix(tmp.y,2.254,rise)+.218*mid+.055*land;
   tmp.z=mix(mix(tmp.z,-3.85,smooth(.052,.548,u)),-4.135,land);
   tmp.x+=(tmp.z+4.135)*Math.tan(-.46*Math.sin(PI*smooth(.028,.82,u)));
   // Use each sample's camera. Reprojecting the whole tail in the current
   // close-up makes the old end of the trail jump out of the viewport.
   traceCam.projectionMatrix.copy(cam.projectionMatrix);
   traceCam.position.copy(initial);fly(u,aspect,traceCam);traceCam.updateMatrixWorld();
   tmp.project(traceCam);
   return [(1+tmp.x)/2,(1-tmp.y)/2]
  }
  canvas.yearTrails=[0,1].map(i=>Array.from({length:flight>0&&flight<.843?15:1},(_,j)=>project(i,Math.max(0,flight-.018*i-j*.004))));
  canvas.yearPoints=canvas.yearTrails.map(a=>a[0]);
  if(cpu)return 'rgb('+scene.background.toArray().map(v=>Math.floor(255*Math.sqrt(v))).join(',')+')';
  return '#'+scene.background.getHexString()
 }
 return {draw,cpu,withRoom:!!bay}
};
