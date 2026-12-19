// Xiasha, after track resurfacing. Photographic reconstruction, not a survey.
globalThis.stadiumShell=function(K){
 const {scene,path,tri,quad,box,rod,belt,flush,random}=K;
 const chalk=0xfff5d9,stone=0xd6ac85,brick=0x95513d,white=0xfff1d5;
 const patch=(x,z,w,d,c,y=.06)=>quad([x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],c);
 for(let i=0;i<144;i++)tri([0,-.04,0],path(i/144,50,-.04),path((i+1)/144,50,-.04),0x2879b7);
 belt(35.1,.001,46.6,.001,0x277fbc,160);
 for(let i=0;i<=8;i++)belt(36.3+1.22*i,.04,36.48+1.22*i,.04,0xd6ebed,160,1.04);
 for(const s of [-1,1]){
  patch(s*42,s*41.24,.25,9.9,chalk);
  for(let j=0;j<8;j++)for(let i=1;i<=6;i++)patch(s*(42-i*2.1),s*(36.95+j*1.22),.095,.28,white)
 }
 belt(46.6,0,49.9,.02,0x28689a);
 for(let j=0;j<16;j++)patch((j-7.5)*6.75,0,6.75,69.6,j%2?0x739945:0x7fa650,.05);
 for(const s of [-1,1]){
  patch(0,s*33.9,105,.24,chalk);
  patch(s*52.4,0,.24,68,chalk);
  for(const [length,depth] of [[16.5,40.3],[5.5,18.3]]){
   patch(s*(52.4-length),0,.22,depth,chalk);
   for(const k of [-1,1])patch(s*(52.4-length/2),k*depth/2,length,.22,chalk)
  }
  for(const k of [-1,1]){
   box(s*52.5,1.2,k*3.65,.22,2.4,.22,white);
   rod([s*52.5,2.35,k*3.65],[s*54.35,.12,k*3.65],.14,chalk);
   box(s*53.4,.12,k*3.65,1.9,.14,.14,white);
   box(s*52.5,1,s*34*k,.085,2,.085,white);
   tri([s*52.5,2,s*34*k],[s*52.5,1.15,s*34*k],[s*52.5+.98,1.8,s*34*k],0xff602f)
  }
  for(let i=-3;i<=3;i++)rod([s*52.5,2.34,i],[s*54.35,.12,i],.05,white);
  box(s*52.5,2.38,0,.2,.2,7.54,chalk);
  box(s*54.35,.12,0,.15,.14,7.54,chalk);
  patch(s*41.5,0,.51,.51,chalk);
 }
 patch(0,0,.23,68,chalk);patch(0,0,.56,.56,chalk);
 for(let i=0;i<60;i++){
  const p=(j,r)=>[Math.cos(j*Math.PI/30)*r,.08,Math.sin(j*Math.PI/30)*r];
  quad(p(i,9),p(i,9.26),p(i+1,9.26),p(i+1,9),chalk)
 }
 flush(scene,1);
 // Perimeter wall, recessed service rooms, stair aisles and seat ribbons.
 // A six-metre opening through the inner and outer wall, centred at x=37.
 // Split only the intersected spans, leaving the upper seating continuous.
 function rim(r,y,R,Y,c,n=128,k=1,start=0,end=1){
  const lo=2/K.total(41),hi=8/K.total(41);
  if(start>=hi||end<=lo||Math.min(y,Y)>=3.45)return belt(r,y,R,Y,c,n,k,start,end);
  for(let i=0;i<n;i++){
   const a=start+i*(end-start)/n,b=start+(i+1)*(end-start)/n;
   if(a<lo)belt(r,y,R,Y,c,1,k,a,Math.min(lo,b));
   if(b>hi)belt(r,y,R,Y,c,1,k,Math.max(a,hi),b);
   if(a<hi&&b>lo&&Y>3.45)belt(r,3.45,R,Y,c,1,k,Math.max(lo,a),Math.min(hi,b))
  }
 }
 rim(49.8,0,49.8,3.65,0x996b53);rim(49.8,3.65,51,3.65,stone);
 rim(49.7,3.45,49.7,3.78,white);rim(63.5,-2,63.5,10.25,brick,128,.8);
 rim(63.5,-2,64,-2.6,0x4f3730);rim(64,-2.6,64,-4,0x242d33);
 rim(63.5,10.28,62,10.28,stone);rim(62,10.28,62,9.2,0xb88968);
 rim(62,9.2,60.8,9.2,stone);
 for(let i=0;i<160;i++){
  const f=i/160;
  rim(49.68,.9,49.68,2.35,0x543c35,1,1,f,f+.0038);
  rim(49.59,.97,49.59,2.29,0x5b6973,1,1,f,f+.0037);
  rim(49.5,.92,49.5,2.32,0xa2876a,1,1,f+.0017,f+.002);
  rim(63.64,-1.3,63.64,6.62,0x403d3a,1,1,f,f+.0049);
  rim(63.7,6.6,63.7,6.85,stone,1,1,f,f+.0051);
  rim(63.71,-1.3,63.71,6.6,0xb58464,1,1,f,f+.0006)
 }
 flush();
 const mid=.5+42/K.total(41);
 for(let j=0;j<12;j++){
  const r=51+j*.8,y=3.75+j*.457;
  belt(r,y-.46,r,y,0x6e5549,120);
  belt(r,y,r+.8,y,0xb8987b,120);
  for(let k=0;k<32;k++){
   const f=mid+(k-16)/32,to=f+1/32-.0038;
   const n=Math.abs(k-15.5);
   const c=n<4?0xb44340:n<6||n>10&&n<13?0x3585b3:0xeab451;
   const tunnel=(n<4?n===2.5:k%4===1)&&j>=4&&j<10;
   const N=n<3||n>13?1:5;
   belt(r+.13,y+.055,r+.13,y+.46,c,N,.82,f,to);
   belt(r+.13,y+.46,r+.68,y+.46,c,N,1,f,to);
   belt(r,y+.06,r+.8,y+.06,0x497856,1,1,to,f+1/32);
   if(tunnel){
    belt(r,y+.54,r+.8,y+.54,j>7?0x574639:0x997962,1,1,f+.011,f+.021);
    belt(r,y+.55,r,y+.09,0x574133,1,1,f+.011,f+.021);
    for(const q of [f+.011,f+.021])rod(path(q,r,y+.61),path(q,r+.8,y+1.05),.21,white);
    if(j===9)belt(r+.76,y+.55,r+.76,y+1,stone,1,1,f+.011,f+.021)
   }
  }
 }
 for(let i=0;i<32;i++){
  const f=mid+i/32-.001;
  rod(path(f,51,4.45),path(f,60.8,10.04),.133,white);
  rod(path(f,51,3.71),path(f,51,4.46),.14,white)
 }
 belt(50.6,4.4,50.6,4.5,white,144);
 flush();
 // Three overlapping cantilevered roofs. Their high central span, crossed
 // stays and projecting press room distinguish the main stand.
 for(const i of [-1,0,1]){
  const center=i*33.8,y=i?14.26:15.64,w=i?31.6:39.7;
  box(center,y,-55,w,.49,15.7,0xe6ded0);
  box(center,y-.44,-47.1,w,.51,.42,0x996c4a);
  box(center,y+.07,-47.14,w,.16,.34,white);
  for(let x=center-w/2+1;x<center+w/2;x+=1.2)box(x,y+.27,-55,.08,.066,15.5,white);
  for(let j=0;j<=6;j++){
   const x=center-w*.45+j*w*.15;
   box(x,(y+8.96)/2,-59.2,.72,y-8.8,.84,0x99614a);
   box(x,y-.62,-54.7,.38,.85,15.3,0x7e4a38);
   box(x,y+2.54,-59.2,.24,5.26,.24,white);
   const high=[x,y+5.12,-59.2];
   for(const k of [-1,1]){
    rod(high,[x+k*1.2,y+.22,-47.37],.134,white);
    if(j+k>=0&&j+k<=6)rod(high,[x+k*w*.15,y+.18,-59.2],.131,white)
   }
  }
 }
 box(0,5.6,-54,22,7.3,8,0xbb8967);
 box(0,9.23,-54,22.8,.35,8.3,white);
 box(0,10.7,-54,21.6,2.75,7.98,0x473d37);
 box(0,10.75,-49.92,21.1,2.15,.22,0x8dabad);
 for(let k=-6;k<=6;k++)box(k*1.65,10.76,-49.75,.15,2.3,.12,0x654a37);
 box(0,12.29,-54,23,.43,8.94,0xb17753);
 box(0,1.92,-48.7,26,3.84,3.22,0xc58e70);
 box(0,3.92,-47.42,24,.15,.29,white);
 box(0,2.08,-47.04,4.94,3.38,.17,0x514546);
 for(let k=-3;k<=3;k++)box(.8*k,2,-46.91,.09,3.45,.1,white);
 for(const s of [-1,1]){
  for(let i=0;i<13;i++)box(s*(5.8+i*.54),i*.3+.15,-46.86,.57,.31,2.13,stone);
  for(const z of [-45.78,-47.62]){
   rod([s*5.4,1,z],[s*12.6,4.92,z],.14,white);
   for(let j=0;j<=6;j++)box(s*(5.4+j*1.2),.52+j*.65,z,.09,1,.09,white)
  }
 }
 for(let i=0;i<3;i++)for(let j=0;j<35;j++)box(.69*j-11.73,4.15+i*.47,-47.77-i*.75,.58,.63,.48,0xc73032);
 flush();
 const lamps=[];
 for(const s of [-1,1])for(const k of [-1,1]){
  const x=s*59,z=k*63;
  box(x,14,z,.47,28,.47,0xb6afa1);
  box(x,28,z,5.2,3.45,.6,0x635d54);
  for(let a=-2;a<=2;a++)for(let b=-1;b<=1;b++)box(x+a,28+b,z-.38*k,.84,.8,.19,white);
  lamps.push([x,28,z])
 }
 flush(scene,2);
 // The edge of the campus visible over the stands.
 for(let i=-4;i<=4;i++){
  const x=i*26,z=-104-random()*26,h=11+Math.floor(random()*6)*3;
  box(x,h/2,z,22,h,15,0xb97854);
  for(let j=2;j<h;j+=3)box(x,j,z+7.64,21.7,1.86,.22,0x516575);
  for(let j=-5;j<=5;j++)box(x+j*2,h/2,z+7.94,.3,h,.49,stone);
  box(x,h,z,23,.7,16,white)
 }
 box(0,-.7,-114,265,1.2,97,0x4f6346);
 for(let i=0;i<56;i++){
  const x=random()*224-112,y=5+8*random(),z=-75-random()*15;
  const a=[x-5,5,z],b=[x,6,z+3],c=[x+6,6,z],d=[x,y+3,z],e=[x,0,z];
  tri(a,b,d,0x536a4e);tri(b,c,d,0x3b563c);tri(a,b,e,0x3d5134);tri(b,c,e,0x304c3b)
 }
 return {lamps,back:flush()}
};
