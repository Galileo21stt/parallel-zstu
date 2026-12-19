// A compressed, imagined sightline. Camera and geometry remain in stadium space.
globalThis.afterglow=function(T,K,all){
 const {box,tri,quad,rod,random:r,scene,flush}=K;
 const {sin,cos,PI,min,max}=Math;
 const ease=t=>(t=min(1,max(0,t)),t*t*(3-2*t));
 const S=(a,b,t)=>ease((t-a)/(b-a)),lerp=(a,b,t)=>a+(b-a)*t;
 const root=new T.Group();scene.add(root);root.visible=false;
 const gold=[],moon=[116,72,381];
 const bank=WindowBank.build(T,K,root,all);
 box(36,-1.2,225,460,2,280,0x0c1c29);
 // A low, tiled circular square, rings and lights along the walk.
 const point=(k,R,h=.025)=>[52+R*sin(k*PI/48),h,196+R*cos(k*PI/48)];
 for(let j=0;j<96;j++){
  for(const [a,b,c] of [[0,5,0x1d3242],[5,5.18,0x345269],[5.18,21,0x1b2b3c],[21,21.3,0x475769],[21.3,22,0x122435],[22,22.14,0x526178],[22.14,27,0x172838]]){
   quad(point(j,a),point(j,b),point(j+1,b),point(j+1,a),c,.89+.12*r())
  }
  if(j%4===0){
   const p=point(j,21.7,.12);gold.push(p);box(...p,.25,.14,.25,0xfac786)
  }
 }
 for(let k=0;k<5;k++)box(52,.49+k*.68,196,1.23,.71,1.37,0xa47c48,k*.44);
 for(let i=-6;i<=6;i++){
  for(let s of [-1,1]){
   const x=37+s*(i>=0?39:9),z=i>=0?161+i*10:172+i*9;
   box(x,2,z,.14,4,.14,0x374556);box(x,4,z,.4,.3,.4,0xffdf9a);gold.push([x,4,z])
  }
 }
 box(37,-.12,140,11,.14,69,0x334554);
 for(let j=0;j<16;j++)box(37,-.04,108+j*4,11,.04,.055,0x1a2935);
 const leaf=new T.IcosahedronGeometry(1,0).attributes.position;
 function tree(x,z,h){
  rod([x,0,z],[x,h*.84,z],.46,0x152030);
  for(let m=0;m<3;m++){
   const u=x+sin(m*2.1)*1.45,v=z+cos(m*2.1)*1.12,H=h*(m?.66:.88),a=1.4+.135*h;
   for(let i=0;i<leaf.count;i+=3){
    const p=j=>[u+a*leaf.getX(i+j),H+a*1.18*leaf.getY(i+j),v+a*leaf.getZ(i+j)];
    tri(p(0),p(1),p(2),m===0?0x193740:0x102733,.5+r()*.56)
   }
  }
 }
 for(let s of [-1,1]){
  for(let j=0;j<13;j++)tree(37+s*(11+r()*5),109+j*5.1,6+r()*7);
  for(let j=0;j<29;j++)tree(37+s*(32+r()*20),101+j*5.2,6+r()*7);
  for(let j=0;j<3;j++){
   const x=37+s*(40+j*9),z=127+j*35,h=10+r()*7;
   box(x,h/2,z,34,h,17,0x223448);
   box(x,h,z,35,.48,18,0x384e61);
   for(let y=2;y<h-1;y+=3.1){
    box(x,y,z-8.61,32,1.78,.23,0x0f202d);
    for(let k=-5;k<=5;k++)if(r()<.29)box(x+k*2.65,y,z-8.81,2.1,1.45,.12,0xb4895c)
   }
  }
 }
 // Far silhouettes.
 for(let i=0;i<38;i++){
  const x=-201+i*12,z=291+r()*58,h=9+r()*21;
  box(x,h/2,z,10+r()*10,h,12,0x182a3f);
  for(let j=0;j<6;j++)box(x+r()*9-4.5,h-r()*h,z-6.1,1.2,1,.19,0x45536a)
 }
 flush(root,2);
 // A hazy horizon, stars and moon on a distant plane.
 const colors=[[0,0x30415a],[18,0x655565],[36,0x344561],[73,0x162b47],[132,0x09172d],[380,0x081229]];
 for(let i=1;i<colors.length;i++){
  const [y,c]=colors[i-1],[Y,C]=colors[i];
  // Subdivide for the fallback renderer which shades one triangle at a time.
  for(let j=0;j<42;j++){
   const a=lerp(y,Y,j/42),b=lerp(y,Y,(j+1)/42);
   const tone=new T.Color(c).lerp(new T.Color(C),j/42).getHex();
   quad([-600,a,400],[600,a,400],[600,b,400],[-600,b,400],tone)
  }
 }
 flush(root,2);
 for(let i=0;i<460;i++){
  const x=r()*480-203,y=r()*130+29,a=.09+r()*.22;
  tri([x-a,y,388],[x+a,y,388],[x,y+1.6*a,388],0xe3edf7,r()*.5+.12)
 }
 const rim=i=>[moon[0]+4.1*cos(i*PI/32),moon[1]+4.1*sin(i*PI/32),moon[2]];
 for(let i=0;i<64;i++)tri(moon,rim(i),rim(i+1),0xffefcf);
 flush(root,2);
 let u=0;
 function update(t,cam,a,picks){
  u=t-12;root.visible=u>0;if(!root.visible)return;
  bank.update(t,picks);
  // Match the original look direction and perspective exactly at frame 12.
  const arch=S(0,2.25,u),rise=S(0,.94,u),tilt=S(0,1.23,u);
  const x=37+10*sin(arch*PI),y0=.89+15.6*sin(1.005);
  const y=lerp(y0,33,rise)-13*S(.89,2.25,u);
  const z=lerp(74+6.44*.758+.75-15.6*cos(1.005),160,arch);
  const pitch=1.005*(1-tilt)+.115*tilt*(1-S(1.16,2.22,u));
  const pan=-.097*sin(arch*PI);
  cam.position.set(x,y,z);cam.lookAt(x+sin(pan)*cos(pitch),y-sin(pitch),z+cos(pan)*cos(pitch));
  const lens=max(.79,1.07/a);
  cam.fov=360/PI*Math.atan(lerp(max(17,11*a)/(15.6*a),lens,S(0,1.88,u))*.5);
  const haze=S(.04,1.13,u);
  scene.fog.near=11+181*haze;scene.fog.far=46+457*haze;
  scene.background.lerp(new T.Color(0x091327),haze);
  scene.fog.color.copy(scene.background)
 }
 function paint(ctx,project,glow,w,h){
  if(u<=.55)return;
  const on=S(.6,1.29,u),night=S(1.38,2.25,u);
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  const s=Math.min(w,h)/500;
  for(const p of gold){
   const [x,y,z]=project(p);
   if(z<0||z>1)continue;
   glow(x,y,10*s,'#ffc171',on*.47*(1-night))
  }
  const [mx,my]=project(moon);
  glow(mx,my,48*s,'#ffe8b4',on*.16);
  ctx.restore();
  ctx.save();ctx.globalAlpha=.26*night;ctx.fillStyle='#010819';ctx.fillRect(0,0,w,h);ctx.restore();
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(const b of bank.bays){
   if(!b.level)continue;
   const [x,y,z]=project(b.position);
   if(z<0||z>1)continue;
   const a=on*b.level;
   glow(x,y,45*s,'#ff9547',.22*a*a);glow(x,y,17*s,'#ffbf59',.39*a*a);
   glow(x,y,7*s,'#ffe8a4',.29*a)
  }
  ctx.restore()
 }
 return {update,paint,bank}
};
