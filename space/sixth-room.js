// A shallow, furnished projecting bay. Coordinates below are in thousandths of
// one studio unit. It travels with the sixth slab, never with the camera.
globalThis.SixthRoom=function({T,levels,box,shape,flush,smooth}){
 const room=new T.Group();levels[5].add(room);
 room.position.set(.268,2.134,-7.278);room.scale.setScalar(.001);
 const b=box,wood=0xa35c35,ink=0x253248,light=0xffdc8e,edge=0x485269;
 const ball=(x,y,z,w,h,d,color)=>shape('round',x,y,z,w,h,d,color);
 const pole=(x,y,z,r,h,paint)=>shape('rod',x,y,z,r,h,r,paint);
 const wall=(x,y,z,w,h,d,color)=>shape('rod',x,y,z,w,d,h,color,Math.PI/2,Math.PI/2);
 // Timber reveals, bronze fascia and deep sills around the original bay.
 b(0,166,-148,782,332,7,0xd8864c);
 b(0,5,-70,790,10,165,0x80482f);
 b(0,327,-70,790,15,169,0xc17743);
 for(const i of [-1,1]){
  b(i*388,166,-68,14,328,159,0x5a3933);
  b(i*387,167,5,21,345,16,edge)
 }
 for(let i=-15;i<=15;i++)b(24*i,10,-72,1,1,158,0x5e3828);
 for(let y of [0,334]){
  b(0,y,-5,802,14,48,ink);b(0,y+4,19,802,4,3,edge)
 }
 for(let x of [-262,262,0]){
  b(x,166,1,8,320,11,ink);
  b(x-3,166,7,1.4,320,1.5,0x6c7983)
 }
 b(0,281,2,774,7,13,ink);
 b(0,318,-98,752,3,7,0xffde94);
 b(0,26,-142,756,32,6,0x673e30);
 const shell=flush(room);
 // Each spine has its own width, binding, height, and foil stamp.
 let seed=19;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const bindings=[0x9c402e,0x3d565b,0x763b28,0xe2a251,0xb58a61,0x393e4b,0xc98055];
 for(const i of [-1,1]){
  b(i*269,156,-137,219,285,12,0x52302c);
  for(let x of [157,376])b(x*i,157,-115,8,292,49,wood);
  for(let k=0;k<5;k++){
   let y=28+54*k;
   b(i*267,y,-112,218,6,49,0x72402b);
   b(i*267,y+2,-86,218,3,3,0xde9a54);
   for(let x=165;x<367;){
    const w=5+random()*7,h=25+18*random(),z=-113+8*random();
    b(i*x,y+3+h/2,z,w,h,24,bindings[Math.floor(random()*bindings.length)]);
    if(random()>.37)b(i*x,y+11,z+12.3,w*.9,1.4,1.2,0xe6b973);
    x+=w+1
   }
  }
 }
 // A red thread pinned across two small drawings of the campus.
 for(const i of [-1,1]){
  b(i*104,208,-142,84,73,4,0x724330);
  b(i*104,208,-138,77,66,3,0xf8dfae);
  for(let j=-3;j<=3;j++)b(i*104+j*8,203,-136,5,21+9*Math.cos(j*1.1),1,0xb89a70);
  b(i*104,185,-135,63,1.3,2,0x81533b)
 }
 wall(-44,249,-138,23,23,6,0x663c2e);wall(-44,249,-134,20,20,4,0xffefc1);
 b(-49,253,-130,3,15,2,0x412922,0,.89);b(-36,253,-129,2,19,2,0x412922,0,-1.1);
 // A shared desk. Two open books and the line of the bookmark.
 b(0,91,-97,494,9,78,0xc7814a);b(0,85,-58,494,6,3,0x8c4224);
 b(0,94,-57,494,2,3,0xffd691);
 for(const i of [-1,1]){
  b(229*i,49,-83,9,80,13,0x5e3326);
  b(219*i,106,-82,42,20,37,0x7b3727);b(218*i,106,-81,40,15,37,0xedca87);
  b(216*i,120,-86,49,6,36,0x355161);
  for(const j of [-1,1]){
   b(88*i+j*19,100,-86,38,5,45,0xffe7b4,0,j*.12);
   b(88*i+j*19,100.3,-63,38,1,1,0xdaaf74,0,j*.12)
  }
  b(88*i,99,-63,2,2,33,0xc6311e);b(88*i,85,-48,2,29,2,0xc6311e);
  pole(i*146,109,-93,9,25,i===1?0x375d61:0xffe6bb);
  pole(i*146,122,-93,7,1,0x4b3020);
  // Light pools on the wall get warmer and narrower under each shade.
  for(let j=0;j<13;j++){
   const col=new T.Color(0xcf7f48).lerp(new T.Color(0xffc462),j/12);
   wall(i*52,134,-142+j*.32,52-3*j,46-2*j,.4,col)
  }
  pole(i*24,98,-87,12,4,0x532d21);
  pole(i*24,145,-87,2,95,0x563628);
  b(i*37,194,-87,43,3,4,0x65402b);
  shape('gown',i*52,185,-87,25,18,18,0xb84725);
  ball(i*52,175,-87,15,5,11,0xfff3c1)
 }
 const details=flush(room);
 const chairs=[],readers=[];
 for(const i of [-1,1]){
  const seat=new T.Group();room.add(seat);seat.position.x=i*93;
  for(const j of [-1,1]){
   b(j*32,35,-20,5,55,6,0x503329,0,-j*.06);
   b(j*32,35,-61,5,55,6,0x503329,0,j*.06);
   b(j*32,86,-21,5,64,6,0x543125)
  }
  b(0,60,-42,74,9,53,0x6b3927);
  b(0,66,-42,70,5,50,0xd19450);
  b(0,105,-18,75,25,6,0x97532c);
  b(0,117,-17,75,3,7,0xefad5b);
  for(let j=-2;j<=2;j++)b(j*9,79,-18,3,27,4,wood);
  flush(seat);chairs.push(seat);
  const person=new T.Group();room.add(person);
  const coat=i<0?0xa83323:0xf5d8a3,hair=i<0?0x2c2020:0x372522;
  for(const j of [-1,1]){
   b(j*16,34,0,18,52,17,0x302b35);
   b(j*16,14,-8,20,10,30,0x252431)
  }
  shape('gown',0,105,0,35,74,24,coat);
  ball(0,138,0,36,17,23,coat);
  for(const j of [-1,1]){
   b(j*35,123,0,15,42,16,coat,0,j*.3);
   b(j*41,107,-19,15,14,39,coat);
   ball(j*40,107,-42,8,7,8,0xe9a269)
  }
  pole(0,152,0,12,18,0xc98653);ball(0,174,0,24,26,22,0xe5a064);
  ball(0,182,3,26,24,23,hair);
  if(i===1){ball(9,200,6,13,12,14,hair);ball(0,162,13,22,13,11,hair)}
  b(0,145,22,35,3,2,i<0?0xf0ad56:0xa46031);
  flush(person);readers.push(person)
 }
 function set(t){
  room.visible=t>=0;
  if(!room.visible)return;
  shell.material.color.setScalar(.69+.42*smooth(.48,.7,t));
  details.material.color.setScalar(.72+.61*smooth(.55,.76,t));
  for(let j=0;j<2;j++){
   const enter=smooth(.784+j*.044,.93+j*.04,t),s=readers[j],side=j?1:-1;
   // They walk in from the aisles, then lower into the chairs.
   const settle=smooth(.69,1,enter);
   chairs[j].position.z=8*Math.sin(enter*Math.PI)-6*settle;
   s.visible=enter>.01;
   s.position.set(side*(93+250*(1-enter)),18*(1-settle),-49+11*Math.sin(enter*Math.PI));
   s.rotation.z=side*.052*smooth(.93,1,t);
   s.scale.setScalar(.76+.24*smooth(0,.48,enter))
  }
 }
 return {set}
};
