// Xiasha south entrance. Relative dimensions from front and oblique views.
// Baked facet light so the geometry also works offline in paperView.
globalThis.makeGateModel=function(canvas){
 const T=THREE,{sin,cos,PI,max,min,abs}=Math,V=(...a)=>new T.Vector3(...a);
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.2,240);
 scene.background=new T.Color(0xc8dfea);scene.fog=new T.Fog(scene.background,30,124);
 const opt={antialias:true,alpha:false,powerPreference:'low-power'};
 let r;
 try{const context=canvas.getContext('webgl2',opt)||canvas.getContext('webgl',opt);
  if(context)r=new T.WebGLRenderer({canvas,context,...opt})
 }catch{}
 r??=paperView(canvas,true);
 const cpu=!r.isWebGLRenderer,unit=g=>g.index?g.toNonIndexed():g;
 const cube=unit(new T.BoxGeometry()),leaf=unit(new T.IcosahedronGeometry(1,0)),round=unit(new T.CylinderGeometry(1,1,1,16));
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 let pts=[],cols=[],seed=5050;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const A=V(),B=V(),C=V();
 function put(g,color,fn,power=1,shadow=false){
  const a=g.attributes.position.array,col=new T.Color(color);
  for(let i=0;i<a.length;i+=9){
   if(shadow&&a[i+2]+a[i+5]+a[i+8]<12.5)continue;
   for(let j=i;j<i+9;j+=3)pts.push(...fn(a[j],a[j+1],a[j+2]));
   A.fromArray(pts,pts.length-9);B.fromArray(pts,pts.length-6).sub(A);C.fromArray(pts,pts.length-3).sub(A);
   B.cross(C).normalize();
   const f=shadow?1:power*(.38+.13*B.y+.07*B.z+.78*max(0,.46*B.x+.71*B.y+.53*B.z));
   for(let j=0;j<3;j++)cols.push(col.r*f,col.g*f,col.b*f)
  }
 }
 function shape(g,x,y,z,w,h,d,c,a=0,b=0,light=1){
  const u=cos(a),v=sin(a),s=sin(b),t=cos(b);
  put(g,c,(X,Y,Z)=>{
   const l=X*w*t-Y*h*s;
   return [x+l*u+Z*d*v,y+X*w*s+Y*h*t,z+Z*d*u-l*v]
  },light)
 }
 const box=(...a)=>shape(cube,...a),bud=(...a)=>shape(leaf,...a);
 function flush(){
  // For the software path, drop only triangles facing away from the
  // entire camera envelope. Test both extreme ends of the arc.
  if(cpu){
   let n=0;
   for(let i=0;i<pts.length;i+=9){
    A.fromArray(pts,i);B.fromArray(pts,i+3).sub(A);C.fromArray(pts,i+6).sub(A);B.cross(C);
    if(18*abs(B.x)+max(7*B.z,25*B.z)+max(B.y,2*B.y)<A.dot(B))continue;
    for(let j=0;j<9;j++,n++){pts[n]=pts[i+j];cols[n]=cols[i+j]}
   }
   pts.length=cols.length=n
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3));
  g.computeBoundingSphere();scene.add(new T.Mesh(g,mat));pts=[];cols=[]
 }
 const step=3.54,tilt=.172;
 function stone(i,x,y,z){return [(i-2.5)*step+x,y*cos(tilt)+z*sin(tilt),z*cos(tilt)-y*sin(tilt)]}
 gateLetters(T,(i,g)=>{
  const tone=[0xede1ce,0xeadfcc,0xe7dcc9,0xefe3d0,0xe9decf,0xe8decd][i];
  // Slabs, bevelled arrises and two polished top/side catches.
  const outline=new T.Shape();
  outline.moveTo(-1.1,0);outline.lineTo(1.1,0);outline.lineTo(1.1,2.7);outline.lineTo(-1.1,2.7);outline.closePath();
  const slab=new T.ExtrudeGeometry(outline,{depth:.91,bevelSize:.022,bevelThickness:.022,bevelSegments:1});
  put(slab,tone,(x,y,z)=>stone(i,x,y,z-.91));slab.dispose();
  // Natural variation in the face, laid on its local inclined plane.
  for(let j=0;j<(cpu?180:800);j++){
   const x=2.18*(rand()-.5),y=.35+rand()*2.34,s=.002+rand()*.009;
   pts.push(...stone(i,x-s,y,.024),...stone(i,x+s,y,.024),...stone(i,x+s,y+s*1.7,.024));
   const c=new T.Color(rand()<.45?0xbdb4a2:0xfff8eb);
   for(let k=0;k<3;k++)cols.push(c.r,c.g,c.b)
  }
  // Flip the position along y and reverse triangle winding for lighting.
  const a=g.attributes.position.array;
  for(let k=0;k<a.length;k+=9)for(let j=k;j<k+3;j++)[a[j],a[j+3]]=[a[j+3],a[j]];
  put(g,0x756757,(x,y)=>stone(i,(x-50)*.0187-.052,2.51-y*.0192-.083,.026),1,true);
  put(g,0xfff6e5,(x,y,z)=>stone(i,(x-50)*.0187,2.51-y*.0192,.034+z*.021),1.08);
  flush()
 });
 box(0,.65,-1.7,35,1.3,.85,0x946e5c);
 box(0,1.31,-1.7,35,.055,.92,0xd1aa89);
 for(let i=-10;i<=10;i++)box(i*1.67,.66,-1.269,.012,1.28,.015,0x584e43);
 // Small cast English capitals on each return of the wall.
 const alphabet={Z:'00600666',H:'0006 6066 0363',E:'60000666 0343',J:'00606556160605',I:'103050 3036 1656',A:'06204066 1353',N:'06006660',G:'6110010516566333',S:'61501001021353645516',C:'601001051666',T:'0060 3036',U:'000516566560',V:'003660',R:'06005061625303 3366',Y:'003360 3336','-':'1353'};
 function line(x,y,s){
  for(const l of s){
   for(const stroke of (alphabet[l]||'').split(' ')){
    for(let j=2;j<stroke.length;j+=2){
     const a=+stroke[j-2],b=+stroke[j-1],u=+stroke[j],v=+stroke[j+1];
     box(x+(u+a)*.017,y-(v+b)*.02,-1.241,.015+Math.hypot((u-a)*.034,(v-b)*.04),.038,.046,0xffefda,0,Math.atan2((b-v)*.04,(u-a)*.034))
    }
   }
   x+=.26
  }
 }
 for(const x of [-16.77,11.79]){line(x,1.09,'ZHEJIANG');line(x,.72,'SCI-TECH UNIVERSITY')}
 flush();
 // Long kerb, planting beds and paving courses.
 box(0,-.106,0,180,.2,115,0xd0c2ab);
 for(let j=0;j<25;j++)for(let i=-12;i<13;i++){
  box((i+(j%2)*.5)*1.83,-.022,2.81+j*.92,1.817,.044,.908,[0xe6dccc,0xe1d7c8,0xded4c5,0xd9cebf][Math.floor(rand()*4)])
 }
 box(0,.092,1.02,25,.2,2.52,0xa57c63);
 box(0,.196,1.02,25.05,.064,2.57,0xe1c7a6);
 box(0,.224,1,24.7,.07,2.16,0x455137);
 for(let i=-12;i<=12;i++)box(i,.103,2.285,.011,.18,.012,0x644d3e);
 box(-.14,.006,2.418,25,.012,.23,0x958571);
 for(let i=-4;i<=4;i++)for(let j=0;j<10;j++)
  bud(step*i+rand()-.5,.51+rand()*.26,-.51+rand()*.61,.45,.46,.39,j%2?0x465735:0x622f2a,rand());
 // Contact shadows below the clipped hedge and the flower heads.
 box(-.09,.276,1.77,24.37,.038,.69,0x323a22);
 for(let i=0;i<180;i++){
  const x=(rand()-.5)*24;
  bud(x,.32,.39+rand()*.74,.25+rand()*.47,.21+rand()*.19,.37,rand()<.5?0x435835:0x788340,rand())
 }
 const blooms=[0x9c2330,0xd43328,0xf14c33,0xd9382f,0xfa8b48,0xffc65f,0xffe6a1];
 for(let i=0;i<(cpu?475:880);i++){
  const x=(rand()-.5)*24.2,z=1.14+rand()*.86,y=.405+.1*cos(x*1.3)+rand()*.09;
  bud(x,y-.12,z,.19,.15,.18,rand()<.5?0x485832:0x738344,rand());
  const hue=sin(x*1.55+z*2)+sin(x*2.2)>.81?4:0;
  bud(x,y,z,.105,.074+rand()*.075,.1,blooms[hue+Math.floor(rand()*(hue?3:4))],rand(),rand())
 }
 flush();
 // Orient the final frame on the same library axis as the night scene.
 // The concave reading rooms sit behind two round glazed stairs.
 const limestone=0xdbc5ae,glass=0x436377,alum=0xb8c7c1;
 const arc=x=>-57+.011*x*x;
 for(let i=-7;i<=7;i++){
  const x=i*2,az=-Math.atan(.022*x),z=arc(x);
  box(x,10,z-1,2.08,19,2,glass,az);
  for(let level=0;level<10;level++){
   const y=1+level*1.68;
   box(x,y,z+.1,2.1,.24,.43,limestone,az);
   box(x,y+.26,z+.08,2.08,.21,.19,0x223845,az);
   if((level+i)%3===1)box(x,y+.93,z+.06,1.8,.94,.08,0x7e959d,az);
  }
  for(let j=-1;j<1;j++)box(x+j,9.22,arc(x+j)+.2,j?.135:.057,16.65,.31,alum,az);
  box(x,18.38,z+.28,2.06,1.36,.91,limestone,az);
  box(x,19.12,z+.28,2.1,.145,1.01,0xfff1da,az);
  if(abs(i)<6)box(x,19.96,z-1.1,2.08,.65,2,limestone,az)
 }
 for(const sign of [-1,1]){
  box(sign*17.3,9.42,-56.6,4.8,18.84,5.3,limestone);
  box(sign*15.6,9.36,-54.1,1.44,18.72,2.36,0xeddcc7);
  shape(round,sign*18.36,7.8,-54,2.05,15.6,2.05,0x47828d);
  for(let j=0;j<10;j++)shape(round,sign*18.36,1+j*1.64,-54,2.12,.21,2.12,limestone);
  for(let j=0;j<6;j++){
   const a=j*PI/5;
   box(sign*18.36+2.04*cos(a),8,-54+2.04*sin(a),.083,14,.086,0x23454d)
  }
 }
 box(0,5.14,-51.8,21,.61,7,0xe6d5b8);
 for(let i=-4;i<=4;i++)box(i*2.35,2.5,-49,.25,5,.25,0x71665e);
 flush();
 // Brick facades and the canopy extending out from the colonnade.
 for(const side of [-1,1]){
  for(let row=0;row<2;row++){
   const x=side*(row?44:33),z=row?4:-20;
   box(x,4.36,z-4,21,8.8,8,0xa95639);
   for(let j=0;j<4;j++){
    const y=1.2+j*2.04;
    box(x,y,z+.04,20,1.04,.14,0x324a51);
    for(let i=-16;i<=16;i++)box(x+i*.59,y,z+.12,.059,1.04,.08,0xa6aba4);
    box(x,y-.62,z+.08,21,.12,.26,0xffecd5)
   }
   for(let i=-3;i<=3;i++)box(x+i*3.31,4.35,z+.22,.46,8.7,.62,0xc37452);
   box(x,9.11,z-4,22,.22,10,0xece5ce);
   box(x-side*4,9.14,z+1.55,30,.21,2.15,0xfff5de);
   box(x-side*4,8.92,z+2.14,29.8,.19,.27,0x7e7569);
   for(let i=0;i<7;i++){
    const x1=x-side*(i*2.65+.7);
    box(x1,3.77,z+1.46,.84,7.54,.84,0xb35e40);
    box(x1,7.24,z+1.46,.45,3.54,.45,0xf9eacf);
    box(x1,8.88,z+.3,.25,.31,4.2,0xfff4d6);
    for(let j=1;j<=4;j++)box(x1,j*1.7,z+1.46,.87,.115,.87,0xfff7d7)
   }
  }
  // Secondary tower just to the east of the library.
  if(side===1){
   box(29,9,-52,10,18,7,0x8c4b39);
   box(29,9,-48.4,9.5,17.6,.16,glass);
   for(let i=0;i<8;i++)box(24.5+i*1.28,9,-48.1,.23,17.9,.61,0xb26a4e);
   for(let j=0;j<13;j++)box(29,1.44*j,-48.21,9.9,.17,.31,0xffe7c9)
  }
  flush();
  for(let i=0;i<15;i++){
   const x=side*(8+rand()*22),z=-4-rand()*16,y=2+rand()*2;
   box(x,y*.5,z,.14,y,.14,0x66523a);
   for(let j=0;j<6;j++)bud(x+rand()*2-1,y+rand(),z+rand(),1.2,1.36,1.48,[0x536831,0x365848,0x82914b][j%3],rand())
  }
  for(let i=0;i<5;i++){
   const x=side*(6+2*i),z=-8-i*2,y=3.6+2*rand();
   shape(round,x,y*.5,z,.135,y,.135,0x715034);
   for(let j=0;j<16;j++){
    const a=j*2.4,u=cos(a),v=-sin(a),b=rand()*.8,c=j%2?0x477350:0x92a243;
    bud(x+.62*u,y+.52*b,z+.62*v,.81,.093,.19,c,a,b);
    bud(x+1.69*u,y+b-.24,z+1.69*v,.8,.083,.19,c,a,-.52)
   }
  }
  flush()
 }
 let size='';
 function draw(p,turn=0,fast=false){
  const w=canvas.clientWidth,h=canvas.clientHeight,a=w/h;
  const key=[w,h,cpu&&fast].join('/');
  if(key!==size){
   if(!cpu)r.setPixelRatio(min(devicePixelRatio||1,2.7,Math.sqrt(3200000/(w*h))));
   r.setSize(w,h,cpu&&fast);size=key
  }
  const k=p*p*(3-2*p),s=1-k;
  turn*=k;
  const orbit=Math.min(1,abs(turn)),theta=-.78*s+.84*turn;
  const x=-5.6*s+5.6*turn,d=24-11*s-10*orbit;
  const wide=min(1,max(0,(a-.84)/.98));
  const width=max(22.1,12.7*a)*(1-.55*s-.56*orbit);
  cam.aspect=a;cam.fov=360/PI*Math.atan(width/(2*a*d));
  cam.position.set(x+d*sin(theta),1.43+k*.49,d*cos(theta));
  cam.lookAt(x,1.75+.81*k-.72*orbit+wide*(.4+.44*k-.43*orbit),0);
  cam.updateProjectionMatrix();cam.updateMatrixWorld();
  scene.fog.near=d+2;scene.fog.far=d+115;
  r.render(scene,cam)
 }
 return {draw,cpu,scene,cam}
};
