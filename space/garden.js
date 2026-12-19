/* Seeded illustrative foliage. The crown distribution is not a tree inventory. */
'use strict';
globalThis.plant = function (batches) {
  const E=Walk,B=Model,n=batches.nature,random=E.random(2201),tau=Math.PI*2;
  const tint=[0x548559,0x73a76d,0x86ae65,0x649159,0x739766,0x609267,0x4c805d,0x98b865];
  const pick=a=>a[Math.floor(random()*a.length)];
  const blocked=XIASHA.filter(f=>['BUILDINGS','TRACK','SPORT','WATER','PLAZA','ROADS','PATHS'].includes(f.layer))
    .map(f=>{
      const xs=f.p.map(p=>p[0]),zs=f.p.map(p=>p[1]);
      return {...f,minX:Math.min(...xs),maxX:Math.max(...xs),minZ:Math.min(...zs),maxZ:Math.max(...zs)};
    });
  function onLine(x,z,p,clear) {
    for(let i=1;i<p.length;i++){
      const [u,w]=p[i-1],[v,y]=p[i],a=v-u,b=y-w;
      const t=E.clamp(((x-u)*a+(z-w)*b)/(a*a+b*b||1),0,1);
      if((u+a*t-x)**2+(w+b*t-z)**2<clear**2)return true;
    }
    return false;
  }
  function allowed(x,z,r){
    if((x-321)**2+(z+361)**2<72*72 || x>290 && x<349 && z>-301)return false;
    for(const f of blocked){
      const road=f.layer==='ROADS'||f.layer==='PATHS',d=road?4+r:1+r;
      if(x<f.minX-d||x>f.maxX+d||z<f.minZ-d||z>f.maxZ+d)continue;
      if((!road&&B.inside(x,z,f.p))||onLine(x,z,f.p,d))return false;
    }
    return true;
  }
  // A faceted crown has a wide middle tier and a narrow, off-centre top.
  function crown(x,z,y,r,color,slim=1,sides=6){
    const phase=random()*tau,dx=(random()-.5)*r*.5;
    const point=(i,radius,h)=>[x+Math.cos(phase+i*tau/sides)*r*radius,y+r*h*slim,z+Math.sin(phase+i*tau/sides)*r*radius];
    for(let i=0;i<sides;i++){
      const a=point(i,1,-.16),b=point(i+1,1,-.16),c=point(i,.61,.62),d=point(i+1,.61,.62);
      n.tri(a,[x,y-r*.87*slim,z],b,color);n.quad(a,c,d,b,color);
      n.tri(c,[x+dx,y+r*slim,z+.16*r],d,color);
    }
  }
  function tree(x,z,h,near){
    const r=h*(.25+.13*random());
    n.pipe(x,z,.12+h*.016,-.3,h*.68,0x775942,near?6:3);
    crown(x,z,h*.75,r,pick(tint),.94+random()*.4,near?7:5);
    if(near && h>6.5){
      crown(x+r*.52,z+r*.4,h*.63,r*.65,pick(tint),1.15);
      crown(x-r*.45,z-r*.5,h*.75,r*.66,pick(tint),1.2);
    }
  }
  for(let i=0;i<5300;i++){
    const x=12+random()*878,z=-620+random()*494;
    const h=5.5+random()*8.5;
    if(allowed(x,z,h*.23))tree(x,z,h,x>150&&x<500&&z>-469);
  }
  for(let j=0;j<320;j++){
    const x=-75+random()*920,z=-807+random()*161;
    const h=9+random()*11;
    if(allowed(x,z,3))tree(x,z,h,false);
  }
  for(let j=0;j<300;j++){
    const x=240+random()*164,z=-458+random()*170;
    if(allowed(x,z,1.1))tree(x,z,4.6+random()*5,true);
  }
  for(const k of [-1,1]){
    for(let j=0;j<8;j++){
      const x=320+k*(j<5?21:38),z=-266+j*15;
      if(allowed(x,z,1))tree(x,z,5.7+.9*random(),true);
    }
    for(let j=0;j<6;j++){
      const a=.35+.16*j;
      const x=321+k*47*Math.cos(a),z=-361+47*Math.sin(a);
      n.pipe(x,z,.24,0,6.8,0x87684a,6,.17);
      for(let t=0;t<10;t++){
        const angle=t*tau/10+j*.14;
        const wing=(r,y,s)=>[x+Math.cos(angle)*r+Math.sin(angle)*s,y,z+Math.sin(angle)*r-Math.cos(angle)*s];
        const color=t%2?0x537d3f:0x749344;
        const height=t%3===0?8.55:7.66;
        n.tri(wing(0,6.6,0),wing(1.3,height,-.49),wing(1.3,height,.49),color);
        n.tri(wing(1.3,height,.49),wing(1.3,height,-.49),wing(2.8,height-1.4,0),color);
      }
    }
  }
  for(const k of [-1,1]){
    for(let j=0;j<6;j++){
      const a=.3+j*.195,x=321+k*45*Math.cos(a),z=-361-45*Math.sin(a);
      if(j===3)continue;
      crown(x,z,1.35,1.7,pick(tint),.95);
      crown(x+k*1.4,z+1.1,1,1.6,pick(tint),.77);
    }
  }
};
