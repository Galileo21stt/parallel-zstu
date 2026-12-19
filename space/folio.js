/* R32. Metres in the atlas frame. Interpretive floors, furniture and figures. */
globalThis.makeFolio=function(scene,reading){
 const T=THREE,B=Model.Batch,shell={},base=Model.setup(shell);
 plant(base);
 const clay=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const milk=new T.Color(0xfff2d9),ink=new T.Color(0x243842);
 function add(b,parent=scene,fade=.32,mat=clay){
  const col=new T.Color();
  for(let i=0;fade&&i<b.colors.length;i+=3){
   col.fromArray(b.colors,i);
   const v=col.r*.3+col.g*.6+col.b*.1;
   col.lerp(ink.clone().lerp(milk,Math.min(1,v*1.28+.07)),fade).toArray(b.colors,i)
  }
  return b.mesh(parent,mat)
 }
 const group=()=>{const g=new T.Group();scene.add(g);return g};
 const skin=group(),section=group(),desk=group(),people=group(),pair=group(),lamps=group();
 for(const k of ['ground','stone','windows','additions','labWall','labGlass','laterGlass','nature']){
  add(base[k],scene,k==='nature'?.64:.78)
 }
 const veil=clay.clone();veil.transparent=true;
 add(shell.stone,skin,.68,veil);add(shell.windows,skin,.42,veil);
 const front=XIASHA[92].p.slice(1,7),length=Walk.length(front);
 const edge=t=>Walk.at(front,t*length);
 const paper=0xfff4df,bronze=0x997050,blue=0x43545c,red=0xcc301d;
 const slabs=[];
 for(let i=0;i<11;i++){
  const b=new B(),focus=i===5;
  b.prism(XIASHA[92].p,0,.46,focus?red:0xe3cbb0,focus?0xffc070:paper);
  for(let j=0;j<24;j++){
   const a=edge(j/24),c=edge((j+1)/24);
   b.beam(a,c,.38,.44,.28,focus?red:0xfff3dd);
   b.beam(a,c,.2,3.74,.24,paper);
   b.box(...a,.23,.26,.46,3.34,blue);
   if(j%2===0)b.box(a[0],a[1]-9,.62,.62,.46,3.55,paper);
   if(j>0&&j<23){
    b.box(a[0],a[1]-2,2.6,1,.46,.8,bronze,paper);
    b.box(a[0],a[1]-3,.58,.58,.46,.97,focus?red:blue);
    b.box(a[0],a[1]-13,1,5,.46,2.1,0xac937b,paper)
   }
  }
  for(let x of [294,351])b.box(x,-442,6,7,.46,3.48,0xb29d86,paper)
  slabs.push(add(b,section,0))
 }
 const unlit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const silk=new B();
 silk.arc(321,-361,8.9,9.45,0,Math.PI*2,.12,red,96);
 silk.beam([321,-370],[321,-420],.48,.14,0,red);
 const thread=add(silk,scene,0,unlit);
 // Fade the red plaza guide before the people in the photograph appear.
 // The lamps use the same material, so adjust only this batch.
 const threadColor=thread.geometry.attributes.color;
 const yarn=new T.Color(red),stone=new T.Color(0x63596c),dye=new T.Color();
 function dimThread(k){
  dye.copy(yarn).lerp(stone,k);
  for(let i=0;i<threadColor.count;i++)dye.toArray(threadColor.array,3*i);
  threadColor.needsUpdate=true
 }
 // The two window lights share their positions with the section and seat cameras.
 const seats=[edge(.32),edge(.68)];
 const lights=seats.map(([x,z])=>{
  const b=new B();
  if(reading){
   // Recessed sixth-floor bay, in metres relative to the centre of the seat.
   // A reading lamp, a mug and the open book are legible in the reverse shot.
   const frame=0x382e2b,wood=0x704229;
   b.box(0,0,4.42,.09,-1.31,2.62,0xe49044);
   b.box(0,.08,4.14,.04,-1.21,2.41,0xffc470);
   // Bake the desk lamp's pool of light into a single batch for both renderers.
   const amber=new T.Color(0xc4773b),milk=new T.Color(0xffedaa);
   const glow=Array.from({length:48},(_,i)=>amber.clone().lerp(milk,i/47).getHex());
   for(let col=0;col<44;col++)for(let row=0;row<34;row++){
    const a=col*.09-1.98,h=row*.066-1.12;
    const spill=Math.exp(-((a+.5)**2*.54+(h+.3)**2*1.36));
    const power=.12+.3*(1-Math.abs(h))+.66*spill;
    b.wall([a,.14],[a+.0901,.14],h,.0661,glow[Math.min(47,Math.round(power*47))])
   }
   for(const i of [-1,1]){
    b.box(i*1.54,.17,.6,.025,-1.12,2.14,0xf7b861);
    for(let j=0;j<5;j++)b.box(i*(1.26+j*.12),.2,.05,.04,-1.12,2.14,0xffcd76);
    b.box(i*.85,.23,.062,.06,-1.23,2.45,wood);
    b.box(i*2.12,.39,.12,.22,-1.3,2.6,frame);
    b.box(0,.38,4.36,.24,i*1.245-.053,.106,frame)
   }
   b.box(0,.26,4.18,.08,.71,.054,wood);
   b.box(0,.28,2.34,.22,-.57,.094,frame);
   for(const i of [-1,1]){
    b.box(i*.73,.27,.044,.08,-1.23,.66,frame);
    b.box(i*.142,.31,.27,.12,-.475,.035,0xa74229,0xffedd1);
    b.box(i*.083,.32,.16,.13,-.441,.018,0xfff5d0)
   }
   b.pipe(.43,.3,.068,-.47,.155,wood,14,.076);
   for(let j=0;j<9;j++){
    const a=j*Math.PI/9;
    b.box(.502+.057*Math.sin(a),.3,.016,.018,-.398+.043*Math.cos(a),.018,wood)
   }
   b.pipe(-.56,.27,.12,-.474,.05,frame,14);
   b.pipe(-.56,.27,.018,-.43,.53,frame,8);
   b.pipe(-.56,.27,.205,.08,.21,0xaf5827,18,.084);
   b.pipe(-.56,.27,.19,.047,.035,0xfff9d8,18);
   b.box(0,.41,4.62,.31,-1.38,.088,0x92553c,0xffbc68);
   const bay=add(b,lamps,0,unlit);
   bay.position.set(x,22.83,z+1.52);
   const at=x<321?.32:.68,a=edge(at-.002),d=edge(at+.002);
   bay.rotation.y=-Math.atan2(d[1]-a[1],d[0]-a[0]);
   return bay
  }
  b.box(x,z+1.45,4.25,.36,21.55,2.2,0xffdd81,0xfff9c5);
  return add(b,lamps,0,unlit)
 });
 const glitter=new B(),rng=Walk.random(1215);
 const panes=reading?54:44;
 for(let i=1;i<10;i++)for(let j=1;j<panes;j++)if(rng()<.25){
  const [x,z]=edge(j/panes);
  if(reading&&i===5&&seats.some(([sx])=>Math.abs(sx-x)<4))continue;
  const lamp=reading?[0x976e51,0xc68c56,0xffc37d,0x706054,0x9e8a6c][(i*7+j)%5]:0xffcd82;
  if(reading){
   if(i<3&&x>299&&x<347)continue;
   const pane=(u,d)=>{const [px,pz]=edge((j+u)/54);return [px+(px-324)*d/74,pz+d]};
   const a=pane(.09,.86),b=pane(.91,.86),h=i*4.2+.56;
   glitter.wall(a,b,h,2.22,lamp);
   glitter.wall(pane(.09,.89),pane(.91,.89),h+1.72,.07,0x493b35);
   glitter.wall(pane(.09,.89),pane(.91,.89),h,.42,0x6c5343)
  }else glitter.box(x,z+1.4,1.14,.2,4.2*i+.55,1.58,lamp)
 }
 if(reading){
  // Grazing light along the existing canopy, curved parapet and entrance.
  const canopy=[[295,-432],[302,-425],[322,-423.8],[342,-425],[351,-432]];
  for(let i=1;i<canopy.length;i++)glitter.beam(canopy[i-1],canopy[i],.56,12.62,.14,0xdca064);
  for(let i=0;i<18;i++){
   const cap=t=>{const [x,z]=edge(t/18);return [x+(x-324)*1.62/74,z+1.62]};
   glitter.beam(cap(i),cap(i+1),.18,48.53,.16,0xb2a398)
  }
  for(let i=-5;i<=5;i++){
   const x=322+i*1.48,z=-426.62-.064*Math.abs(x-323);
   glitter.box(x,z,1.29,.11,2.23,2.32,i%3?0x94613c:0xc18552);
   glitter.box(x,z+.12,1.29,.12,4.66,.36,0x79543b)
  }
 }
 add(glitter,lamps,0,unlit);
 // Lanterns on the two paths remain visible from inside.
 const fire=new B();
 for(let k of [-1,1])for(let j=0;j<24;j++){
  const a=(j/23-.5)*2.55;
  fire.pipe(321+k*48*Math.cos(a),-361+48*Math.sin(a),.36,2.1,.62,0xffbf5a,6)
 }
 const glow=add(fire,scene,0,unlit);
 const wood=new B();
 let shade;
 if(reading){
  // Use a deeper table and a wide centre pane for the film desk.
  wood.box(0,-.28,12,2.11,-1.2,1.2,0x633d29,0xedc59b);
  const paperProps=new B();
  paperProps.coords=reading.coords.slice();paperProps.colors=reading.colors.slice();
  const tint=add(paperProps,desk,0,unlit).geometry.attributes.color;
  // Fade the paper into warm reading light, independently of the plaza lamps.
  // Vertex colour also reaches the CPU renderer. Never tint the source copy.
  let prior=0;
  shade=night=>{
   if(prior===night)return;
   prior=night;
   const r=1-night*.55,g=1-night*.63,b=1-night*.65;
   for(let i=0;i<tint.array.length;i+=3){
    tint.array[i]=reading.colors[i]*r;
    tint.array[i+1]=reading.colors[i+1]*g;
    tint.array[i+2]=reading.colors[i+2]*b
   }
   tint.needsUpdate=true
  }
 }else wood.box(0,0,12,.95,-1.2,1.2,0x633d29,0xbf9269);
 const frame=reading?.775:.57;
 wood.box(0,frame,12,.18,-.28,.34,blue,0xffdda0);
 for(let x of (reading?[-3,-.82,.82,3]:[-3,-.47,.47,3]))wood.box(x,frame-.01,.064,.13,0,3.4,0x493627,bronze);
 wood.box(0,frame-.03,12,.085,1.92,.052,blue);
 if(!reading){
 // Legacy direct campus entry keeps its lightweight book.
 for(let s of [-1,1]){
  wood.box(s*.17,.04,.34,.46,.003,.012,0x842f21);
  for(let j=0;j<12;j++){
   const page=(x,z)=>[s*x,.044+.035*Math.sin(x*8)+j*.001,z];
   for(let n=0;n<8;n++){
    const x=n*.041,y=x+.041;
    wood.quad(page(x,-.17),page(x,.25),page(y,.25),page(y,-.17),j===11?paper:0xcdb899)
   }
  }
 }
 for(let j=0;j<10;j++)for(let k of [-1,1])wood.box(k*.17,-.1+.028*j,.16+.035*Math.sin(j),.003,.090,.001,0xb39d88);
 wood.box(0,-.1,.023,.58,.058,.004,red);
 wood.pipe(-.51,.15,.072,0,.19,paper,30,.085);wood.disc(-.51,.15,.078,.191,0x482619,32);
 }
 add(wood,desk,0);
 const party=new B(),two=new B(),crowd=Array.from({length:16},()=>new B());
 const bookmark=new B();
 bookmark.pipe(0,0,.94,0,2.9,0xd42d16,16);
 bookmark.arc(0,0,1.9,2.24,0,Math.PI*2,.05,0xd42d16,40);
 const mark=add(bookmark,section,0,unlit);
 function person(b,x,z,c){
  b.pipe(x,z,.22,.72,.74,c,7,.28);b.pipe(x,z,.17,1.46,.28,0x503a30,8);
  for(let k of [-1,1])b.pipe(x+k*.12,z,.086,.09,.65,blue,5)
 }
 party.pipe(321,-361,3,.12,1.15,0xf0bd80,40);
 party.pipe(321,-361,2.4,1.27,.9,paper,40);
 for(let i=0;i<172;i++){
  const a=i*.102,r=5+i*.136+rng()*1.7;
  person(crowd[i%16],321+r*Math.cos(a),-361+Math.sin(a)*r,[paper,blue,bronze,red,paper][i%5])
 }
 person(two,320.5,-361,red);person(two,321.5,-361,paper);
 add(party,people,0);const groups=crowd.map(b=>add(b,people,0));add(two,pair,0);
 return {dimThread,shade,groups,mark,skin,veil,section,slabs,lamps,lights,seats,desk,people,pair,glow}
}
