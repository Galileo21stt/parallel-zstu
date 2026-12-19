// Local coordinates: the centre of the passage is x=0. All geometry is
// batched into the same scene as the track. The fork is a story location.
globalThis.makeTomorrow=function(T,K,duo){
 const {sin,cos,PI,max,min,abs,exp}=Math,{quad,tri,box,rod,random:r,flush}=K;
 const group=new T.Group(),lights=[];
 group.position.x=37;K.scene.add(group);group.visible=false;
 const band=(x,z,w,d,y,c,p=1)=>quad([x-w,y,z-d],[x+w,y,z-d],[x+w,y,z+d],[x-w,y,z+d],c,p);
 // Receding ribs and indirect lights beneath the stand.
 box(0,3.64,56.69,6.3,.41,14.35,0x464354);
 for(const s of [-1,1]){
  box(s*3.05,1.76,56.68,.24,3.55,14.24,0x615459);
  box(s*2.9,.45,56.68,.13,.91,14.25,0x2e3948);
  box(s*2.81,.86,56.68,.085,.036,14.3,0xf5bd7b);
  box(s*2.96,1.8,49.56,.4,3.66,.49,0xad8265);
  for(let i=0;i<5;i++)box(s*2.88,1.84,49.9+i*3.4,.28,3.51,.31,0x877565)
 }
 for(let i=0;i<5;i++){
  const z=49.9+3.4*i;
  box(0,3.39,z,6.15,.26,.34,0x766862);
  box(0,3.22,z-.02,2.4,.085,.15,0xffe2ab);
  lights.push([37,3.18,z-.02])
 }
 for(let i=0;i<24;i++)for(let j=-5;j<5;j++){
  const z=49.55+i*.63,x=(j+.5)*.6;
  band(x,z,.3,.315,.034,0xa48470,(.48+.24*cos((z-49.9)*1.848)-.018*x*x)*(.87+r()*.13))
 }
 // A continuous path splits into two walks around a planted island.
 band(0,88,44,24,-.013,0x172e30);
 const lamps=[[0,78.45],[-3.08,68.3],[3.08,65.4]];
 for(const s of [-1,1])for(let i=0;i<3;i++)lamps.push([s*(5.85+6*i),83.2+7*i]);
 const pavement=(x,z)=>{
  let light=.135+.59*exp(-(x*x+(z-74.6)**2)/6);
  for(const [a,b] of lamps)light+=.84*exp(-((x-a)**2+(z-b)**2)/11);
  return light
 };
 function path(z,a,b,c,d,y=.033){
  const n=Math.max(1,Math.round((b-a)*2));
  const P=(i,end)=>[(end?c:a)+i*(end?d-c:b-a)/n,y,z+end*.6];
  for(let i=0;i<n;i++){
   const x=P(i,0)[0]+.25;
   quad(P(i,0),P(i+1,0),P(i+1,1),P(i,1),0xd2a57b,pavement(x,z+.3)*(.9+r()*.1))
  }
 }
 for(let i=0;i<65;i++){
  const z=64.4+.6*i,u=max(0,z-74)*.86,v=max(0,z+.6-74)*.86;
  if(v<=1.3)path(z,-2.6-u,2.6+u,-2.6-v,2.6+v);
  for(const s of [-1,1]){
   if(v>1.3)path(z,s*(u+.65)-1.95,s*(u+.65)+1.95,s*(v+.65)-1.95,s*(v+.65)+1.95);
   for(const side of [1,-1]){
    if(side<0&&u<1.3)continue;
    const a=s*(u+(side===1?2.6:-1.3)),b=a+s*(v-u);
    rod([a,.058,z],[b,.058,z+.6],.126,0x92816c)
   }
  }
 }
 for(const [x,z] of lamps){
  const h=x?3.38:3.46;
  box(x,.24,z,.32,.48,.32,0x3b3934);
  rod([x,.25,z],[x,h,z],.144,0x363435);
  rod([x-.042,.45,z-.031],[x-.042,h,z-.031],.021,0xf1be79);
  box(x,h-.24,z,.39,.08,.39,0x171e27);
  box(x,h,z,.324,.43,.324,0xffedb4);
  for(const i of [-1,1])for(const j of [-1,1])box(x+i*.165,h,z+j*.165,.028,.49,.028,0x59462d);
  box(x,h+.26,z,.56,.079,.56,0x292d33);
  box(x,h+.33,z,.36,.079,.36,0x252636);
  lights.push([37+x,h,z])
 }
 // Repeated pale spandrel bands and glazed corner staircases.
 for(const s of [-1,1]){
  const x=s*16;
  box(x,9.5,84,8,19,33,0x77483e);
  box(x-s*3,9,70,3.7,18,4.3,0x344659);
  for(let j=0;j<6;j++){
   const y=j*3.1;
   box(x-s*4.05,y+2.94,84,.19,.19,33.4,0x9a8c80);
   box(x-s*4.87,y+2.94,70,.16,.14,4.43,0x778699);
   for(let i=0;i<15;i++){
    const z=73+i*1.8;
    box(x-s*4.08,y+1.57,z,.13,1.86,1.65,r()<.19?0xffbc72:0x243144);
    box(x-s*4.17,y+1.57,z,.05,1.86,.065,0x534b4a)
   }
  }
  box(x,19,84,9.3,.32,34,0xb2a899)
 }
 box(0,8,103,30,16,8,0x634341);
 for(let j=0;j<5;j++){
  box(0,3*j+3.6,98.92,30.2,.24,.38,0x938174);
  for(let i=-8;i<=8;i++)box(i*1.69,3*j+2.2,98.91,1.37,1.84,.16,r()<.25?0xfcc080:0x243248)
 }
 // Faceted shade trees with amber undersides around the luminaires.
 const shape=new T.IcosahedronGeometry(1,0).attributes.position;
 function leaves(x,y,z,w,h,c){
  for(let i=0;i<shape.count;i+=3){
   const p=j=>[x+w*shape.getX(i+j),y+h*shape.getY(i+j),z+w*shape.getZ(i+j)];
   tri(p(0),p(1),p(2),c,.43+r()*.61)
  }
 }
 function tree(x,z,h){
  const sign=Math.sign(x),b=[x,.56*h,z];
  rod([x,0,z],b,.44,0x473939);rod([x,.04,z],[x,1.14,z],.46,0x8d897c);
  for(let j=0;j<5;j++){
   const a=j*2.4,tip=[x+1.65*sin(a),h*(j?.83:1),z+1.47*cos(a)];
   rod(b,tip,.19,0x493633);
   leaves(...tip,1.95+r()*.55,1.6+r()*.74,sign*sin(a)<-.3?0x656038:0x243f38)
  }
 }
 for(const s of [-1,1]){
  for(let i=0;i<3;i++)tree(s*(6.1+i*1.24),67+i*4.5,6.3+r()*2.6);
  for(let i=0;i<4;i++)tree(s*(2.8+i*2.6),82+i*3.6,6+r()*3);
  for(let i=0;i<27;i++)leaves(s*(3.4+r()*.35),.37,64.9+i*.4,.67,.52+r()*.25,0x455232);
  for(let i=0;i<22;i++)leaves(s*(.18+i*.46),.35,78.55+i*.54,.67,.68,0x58542e)
 }
 for(let i=0;i<22;i++)leaves((r()-.5)*6,.25+r()*.38,81+r()*3,.91,.56+r()*.53,0x31452e);
 for(let i=0;i<170;i++){
  const z=65+r()*21,x=(r()-.5)*9;
  tri([x,.053,z],[x+.073,.053,z-.053],[x+.13,.053,z+.05],i%3?0xaa6a27:0xfcc562,.39+r()*.53)
 }
 flush(group,2);
 const S=(a,b,t)=>{const u=min(1,max(0,(t-a)/(b-a)));return u*u*(3-2*u)};
 const mix=(a,b,t)=>a+(b-a)*t;
 // Compress the long straight in time. The quarter turn has a common
 // centre, so the linked hands coincide even on the inside of the bend.
 function update(t,cam,a){
  group.visible=t>8;
  const u=max(0,t-8),start=S(0,.28,u),leave=S(3.19,4,u);
  const ramp=x=>x<.3?x*x/.6:x-.15,total=5*PI/2+28;
  const d=total*(u<1?ramp(u)/1.7:1-ramp(max(0,2-u))/1.7);
  const angle=min(PI/2,d/5),yaw=angle-PI/2;
  const x=42-5*sin(angle),z=46-5*cos(angle)+max(0,d-5*PI/2);
  const pause=S(1.84,2.35,u),release=S(2.014,2.23,u),apart=S(2.11,2.38,u);
  const pathLength=leave*6.44;
  const step=start*(1-S(1.81,2,u))+S(3.19,3.31,u)*(1-S(3.91,4,u));
  for(let i=0;i<2;i++){
   const g=duo[i],side=2*i-1,{neck,arms}=g.userData;
   const beat=u-(!i?.28:0),turn=S(2.15,2.45,u-i*.065)*(1-S(3.015,3.28,u-i*.044));
   const wave=S(2.42,2.63,beat)*(1-S(2.83,3.017,beat));
   const stride=sin((d/1.56+pathLength/1.21)*PI+i*PI)*step;
   if(u>0){
    const spread=.5+.42*apart+.652*pathLength;
    g.position.set(x+side*spread*cos(yaw),.052+.029*stride*stride,z-side*.5*sin(yaw)+pathLength*.758);
    g.rotation.y=yaw+side*(.711*S(3.08,3.31,u-i*.035)-1.29*turn);
    for(let j=0;j<2;j++){
     const offset=(i?.102:.149)*side*(j?1:-1);
     g.children[j].rotation.x=start*offset/(i?.78:.84)+(j?1:-1)*.358*stride
    }
   }
   neck.rotation.y=-side*(.27*turn+.25*sin(PI*S(2,2.39,u-i*.065)));
   neck.rotation.x=.158*sin(PI*S(2.41,2.78,beat));
   for(const [j,{arm,elbow,inner}] of arms.entries()){
    const sign=j?1:-1;
    arm.rotation.z=inner?side*release*(i?.54:.43):0;
    arm.rotation.x=(inner?release:1)*sign*stride*.235-(inner?1.21*wave:0);
    elbow.rotation.x=inner?-wave*(1.86+.135*sin(beat*39)):0;
    elbow.rotation.z=inner?sign*wave*.39*sin(beat*33):0
   }
  }
  if(!u)return;
  // Settle behind them before the portal. Do not crane up until the
  // camera itself has passed the final beam, even on a wide screen.
  const follow=S(.02,.87,u),crane=S(3.07,4,u),track=S(.2,1.04,u);
  const az=mix(1.025,PI,follow)+.047*sin(PI*S(1.12,2.98,u));
  const el=.073+.054*track-.056*pause+.934*crane;
  const radius=8.6-1.4*track-1.6*pause+10*crane;
  const framing=mix(max(6.8,4.4*a),max(6.3,4.32*a),track)-.51*pause+crane*(max(17,11*a)-max(6.3,4.32*a)+.51);
  const focus=[x,1.06+.09*pause-.26*crane,z+pathLength*.758+.75*crane];
  cam.fov=360/PI*Math.atan(framing/(2*a*radius));
  cam.position.set(x+radius*cos(el)*sin(az),focus[1]+radius*sin(el),focus[2]+radius*cos(el)*cos(az));
  cam.lookAt(...focus);
  const haze=S(.17,.84,u),fog=K.scene.fog;
  K.scene.background.lerp(new T.Color(0x203047),haze);fog.color.copy(K.scene.background);
  fog.near=mix(56,11,haze);fog.far=mix(218,46,haze)
 }
 return {group,lights,update}
};
