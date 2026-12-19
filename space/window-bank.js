// Project each illustrated bay onto a curved facade in world coordinates.
// At the closing view the corners return to the same relative positions.
globalThis.WindowBank=(()=>{
 const depth=x=>x<530?95:x<=756?88-.066*(x-540)-.00030*(x-640)**2:x<=811?70+(x-756)*.18:81-3*Math.cos((x-850)*.047);
 const at=(x,y,front=0)=>{
  const z=depth(x);
  return [37-(x-690)*z/550,20+(307-y)*z/550,160+z-front]
 };
 function select(all,picks){
  if(picks.length)return new Set(picks.map(p=>p.id));
  return new Set(all.filter(p=>p.area==='弧形正面'&&p.row===4&&(p.col===6||p.col===7)).map(p=>p.id))
 }
 const S=(a,b,x)=>{const k=Math.min(1,Math.max(0,(x-a)/(b-a)));return k*k*(3-2*k)};
 function build(T,K,parent,all){
  const {quad,box,rod,random:r,flush}=K;
  const strip=(a,b,c,d,paint,f=0,k=1)=>quad(...[a,b,c,d].map(([x,y])=>at(x,y,f)),paint,k);
  function rect(x,y,u,v,color,f=0,k=1){strip([x,y],[u,y],[u,v],[x,v],color,f,k)}
  // Recessed wings, curved parapet, end core and skylights.
  for(let i=0;i<12;i++){
   const a=540+i*18,b=a+18,top=x=>243-.095*(x-540)-.001*(x-540)**2;
   const h=top(a),j=top(b);
   strip([a,h],[b,j],[b,424],[a,424],0x415a70);
   strip([a,h-2],[b,j-2],[b,j],[a,h],0x93a9ba,.12);
   strip([a,h+1],[b,j+1],[b,j+5],[a,h+5],0x25374d,.11);
   const p=at(a,h),q=at(b,j),back=([x,y,z])=>[x,y,z+12];
   quad(p,q,back(q),back(p),0x233248);
  }
  rect(498,278,528,405,0x43566a);rect(528,267,539,412,0x293c52);
  rect(756,171,811,431,0x314558);rect(811,167,893,434,0x445b70);
  rect(814,172,889,211,0x26394d,.1);rect(842,207,893,220,0x42576e,.2);
  for(let x=763;x<808;x+=3)rect(x,190,x+1.25,427,0x233549,.22);
  for(let x of [760,808,812,840,888])rect(x,181,x+2,428,0x607383,.34);
  for(let x=814;x<893;x+=4)rect(x,166,x+4,169,0x839db7,.2);
  for(let i=0;i<12;i++){
   const p=at(542+i*17.5,373),q=at(559.5+i*17.5,373);
   rod(p,q,.27,0x8496a4)
  }
  // Tie the curved screen to a continuous plinth and recessed colonnade.
  box(38,.4,242,58,1.45,35,0x233447);
  for(let x=498;x<893;x+=4){
   const y=307+19*550/depth(x),edge=x<529?397:x<756?413:429;
   rect(x,edge,x+4,y,0x243449,.035);
   if(x>=756&&x<809)rect(x,178,x+4,186,0x455a6c,.34);
  }
  for(let j=0;j<=12;j++){
   const x=541+17.65*j;
   const y=243-.095*(x-540)-.001*(x-540)**2;
   rod(at(x,y,.32),at(x,418,.32),.16,0x526981);
  }
  for(const x of [497,529,538,754,811,892]){
   const y=x<535?275:x<550?243:175;
   const a=at(x,y,.56),b=at(x,422,.56);b[1]=.92;
   rod(a,b,.48,0x435870);
  }
  for(let j=0;j<7;j++)box(46,1.12-j*.17,224.2-j*.59,38+j*.48,.24,1.24,0x354655);
  const pane=(points,u,v)=>{
   const p=points.map(([x,y])=>[x,y]);
   return [0,1].map(i=>(1-v)*((1-u)*p[0][i]+u*p[1][i])+v*((1-u)*p[3][i]+u*p[2][i]))
  };
  for(const f of all){
   const v=f.vertices;
   strip(...v,0x637b90,.49);
   strip(...[ [.05,.05],[.95,.05],[.95,.96],[.05,.96] ].map(([x,y])=>pane(v,x,y)),0x0d192a,.61);
   const I=f.inset;
   const rail=(a,b,c,d,color,offset)=>strip(...[[a,b],[c,b],[c,d],[a,d]].map(([u,v])=>pane(I,u,v)),color,offset);
   if(f.area!=='屋顶天窗'){
    rail(.476,0,.524,1,0x293545,1.13);
    rail(0,.28,1,.323,0x27384a,1.12);
    rail(0,.81,1,.84,0x3b4752,1.11);
    if(f.area==='大厅'||f.area==='右侧转角'){
     rail(.21,.63,.25,1,0x1a2940,1.1);rail(.74,.6,.77,1,0x293545,1.1)
    }
   }
  }
  flush(parent,2);
  const bays=all.map(f=>{
   const k=r(),on=r()<.24;
   const [a,b,c,d]=f.inset,side=(p,q)=>p.map((n,i)=>n+(q[i]-n)*.57);
   const u=side(a,d),v=side(b,c);
   strip(a,b,v,u,0x14283a,.91);strip(u,v,c,d,0x162839,.91);
   return {id:f.id,position:at(f.x,f.y,1.17),on,fall:13.24+.78*k,shade:r(),level:0}
  });
  const glass=flush(parent,2),attr=glass.geometry.attributes.color;
  const dark=new T.Color(0x1b3046),amber=new T.Color(0xffb661),pale=new T.Color(0xffefb2);
  function update(t,picks){
   const chosen=select(all,picks);
   for(let i=0;i<bays.length;i++){
    const b=bays[i],held=chosen.has(b.id);
    b.level=held?.76+.24*S(13.68,14.22,t):b.on?.68*(1-S(b.fall,b.fall+.24,t)):0;
    for(let k=0;k<2;k++){
     const shine=k?amber:pale,d=(1-b.level)*(.66+.64*b.shade+.18*k);
     for(let j=0;j<6;j++)attr.setXYZ(i*12+k*6+j,d*dark.r+shine.r*b.level,d*dark.g+shine.g*b.level,d*dark.b+shine.b*b.level)
    }
   }
   attr.needsUpdate=true
  }
  return {bays,update}
 }
 return {at,build,select}
})();
