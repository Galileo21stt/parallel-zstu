// Two distinct assemblies on the pitch. Groups enter by row and withdraw
// before the stage lights leave the pitch to the last two walkers.
globalThis.stadiumLife=function(T,K){
 const {scene,tri,box,rod,quad,flush,path,random}=K;
 const teams=[],seats=[],stars=[],beacons=[];
 const group=()=>{let obj=new T.Group();scene.add(obj);return obj};
 function figure(x,z,c,small=false){
  const h=small?1.31:1.72,w=.302;
  const a=[x-w,h*.76,z],b=[x+w,h*.76,z],d=[x,h*.73,z-.42],e=[x,h,z];
  tri(a,b,e,0x57332b);tri(b,d,e,0x42221a);tri(a,d,e,0xe4a36b);
  const u=[x-w,h*.29,z],v=[x+w,h*.29,z],j=[x,.24,z-.37];
  quad(a,b,v,u,c);quad(a,d,j,u,c,.67);quad(b,d,j,v,c,.82);
  tri(u,v,[x,.01,z+.1],0x252b39);
  tri([x-.16,.09,z],[x+.15,.09,z],[x+.97,.09,z+.61],0x344133,.85)
 }
 const paint=[0x2783c2,0xf5ece4,0xe5513b,0xf9ca50,0xd33c27,0xfff5ed,0x479dc4];
 for(let col=0;col<7;col++){
  const g=group();teams.push(g);
  for(let row=0;row<12;row++)for(let j=0;j<6;j++)figure((j-2.5)*1.49,2.71*row-15.8,paint[col]);
  rod([0,.14,18],[0,4.4,18],.11,0xffefbe);
  for(let j=0;j<6;j++){
   const p=(a,y)=>[a*.52,y+Math.sin(a*1.31)*.22,18+Math.sin(a*.94)*.45];
   quad(p(j,4.33),p(j,2.67),p(j+1,2.67),p(j+1,4.33),0xed3726,1-j*.065)
  }
  flush(g,1)
 }
 for(let k=-3;k<=3;k++){
  const g=group();seats.push(g);
  for(let i=0;i<11;i++){
   const z=i*1.97+2.3;
   box(0,.56,z+.35,8.87,.84,.23,0x703133);
   for(let j=-3;j<=3;j++){
    const x=j*1.24;figure(x,z,[0x397fc6,0xf2e2cb,0xe56848,0xffd6a1][Math.floor(random()*4)],true);
    if(random()<.26)stars.push({g,p:[x,1.57,z],v:random()})
   }
  }
  flush(g,1)
 }
 const stage=group();
 box(0,.73,-23,51,1.4,13,0x253043);
 for(let i=-2;i<=2;i++){
  const x=i*11.3,y=10-Math.abs(i)*2.25;
  box(x,1.4+y/2,-27,10.83,y,.85,0x111e2e);
  box(x,1.4+y/2,-26.46,10.38,y-.45,.31,0x265abb);
  for(let j=0;j<10;j++){
   const v=Math.cos(i*3+j*.34)*y*.26;
   box(x-4.72+j*1.05,1.4+y*.48+v,-26.19,.97,.62,.16,0x5fdafd);
   box(x-4.72+j*1.05,1.4+y*.61+v,-26.18,.94,.3,.15,0xf3b196)
  }
 }
 for(const k of [-1,1])for(let j=0;j<3;j++){
  const x=k*(5.6+j*11.3);
  box(x,6.7,-26,1,13.4,1,0x354963);
  for(let a=-1;a<=1;a++)box(x+a,13.41,-25.6,.84,.82,.82,0xffefab);
  beacons.push([x,13.41,-25.1])
 }
 for(let i=0;i<4;i++)box(0,.16+i*.33,-13.45-i*.83,9,.31,.9,0x568bd6);
 flush(stage,2);
 const duo=buildTrackPair(T,K);
 const sinStep=(f,i)=>Math.sin(f*96*Math.PI)*(i?-1:1);
 const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
 function update(t,f){
  const games=smooth((t-.31)/.63)*(1-smooth((t-1.13)/.49));
  teams.forEach((o,i)=>{
   const u=smooth((games-.035*Math.abs(i-3))*1.17);
   o.visible=u>.012;o.position.set((i-3)*11.8,0,-30*(1-u));o.scale.set(u,u,u)
  });
  const show=smooth((t-1.41)/.54)*(1-smooth((t-2.14)/.54));
  seats.forEach((o,i)=>{
   const u=smooth((show-.031*Math.abs(i-3))*1.16);
   o.visible=u>.02;o.position.x=(i-3)*10.8;o.scale.set(u,u,u)
  });
  stage.visible=show>.015;stage.scale.set(show,show,show);
  duo.forEach((o,i)=>{
   o.visible=t>=2.68;
   const a=path(f,40.5+i,.052),b=path(f+.0001,40.5+i,.052);
   for(let j=0;j<2;j++)o.children[j].rotation.x=(j?-1:1)*.115*sinStep(f,i);
   o.position.set(...a);o.rotation.y=Math.atan2(b[0]-a[0],b[2]-a[2]);
   o.scale.setScalar(smooth((t-2.68)/.28))
  });
  return show
 }
 return {update,beacons,stars,duo}
};
