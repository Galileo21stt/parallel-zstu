/* Interpretive architectural models. All distances here are drawing units.
 * Historic dimensions and exact relationships cannot be recovered from one photo.
 * One geometry serves the WebGL renderer and the software fallback. */
'use strict';
globalThis.Heritage=(()=>{
  const T=THREE,B=Model,E=Walk,PI=Math.PI,TAU=2*PI;
  const chalk=0xfff5d9,ink=0x354447,tile=0x526568,bronze=0x864628,
    frame=0x754931,stone=0xdfd0af,sand=0xf2e6c8,water=0x58b4ae;
  const models=new Map();
  const cameras={
    1897:[
      {aim:{look:[0,3,0],yaw:-22,pitch:30,span:118,vertical:70},tags:[['院内布局推测',[10,13,-8]],['水边围墙',[-16,5.9,8]]]},
      {aim:{look:[0,5,-2],yaw:2,pitch:8,span:86,vertical:34},tags:[['沿水的白墙',[-11,6,8]],['屋脊',[12,13.9,-8]]]}
    ],
    1988:Wenyi.views(false),
    2022:[
      {aim:{look:[-3,2,0],yaw:-15,pitch:37,span:144,vertical:90},tags:[['图文信息中心 · 3 号',[-32,12,3]],['教学楼 · 4 号',[2,9,-6]]]},
      {aim:{look:[0,3,-1],yaw:-16,pitch:28,span:66,vertical:40},tags:[['四楼大厅 · 展陈推测',[1,5,-8]]]}
    ]
  };
  function model(year,detail,removed){
    const b=new B.Batch(),rand=E.random(year),pick=seq=>seq[Math.floor(rand()*seq.length)];
    const green=[0x46805b,0x6e984e,0x65975e,0x48856b,0x90ab60,0x3e7258];
    function rod(a,c,r,color,n=6,top=r){
      const start=new T.Vector3(...a),end=new T.Vector3(...c),axis=end.clone().sub(start).normalize();
      const dir=Math.abs(axis.y)>.93?new T.Vector3(1,0,0):new T.Vector3(0,1,0);
      const u=dir.cross(axis).normalize(),v=axis.clone().cross(u).normalize();
      function point(o,s,k){
        return o.clone().addScaledVector(u,s*Math.cos(k*TAU/n)).addScaledVector(v,s*Math.sin(k*TAU/n)).toArray();
      }
      for(let i=0;i<n;i++){
        b.quad(point(start,r,i),point(start,r,i+1),point(end,top,i+1),point(end,top,i),color);
      }
    }
    function crown(x,y,z,r,h,col,rz=r){
      const phase=TAU*rand(),n=7,fac=()=>.92+rand()*.16;
      const belt=(s,dy,shift)=>Array.from({length:n},(_,i)=>{
        const a=phase+TAU*(i+shift)/n;
        return [x+r*s*Math.cos(a)*fac(),y+dy*h*fac(),z+rz*s*Math.sin(a)*fac()];
      });
      const lo=belt(.69,-.64,0),mid=belt(1,-.015,.46),hi=belt(.71,.58,.85);
      for(let i=0;i<n;i++){
        const j=(i+1)%n;
        b.tri([x,y-h,z],lo[i],lo[j],col);
        b.quad(lo[i],mid[i],mid[j],lo[j],col);
        b.quad(mid[i],hi[i],hi[j],mid[j],col);
        b.tri(hi[i],hi[j],[x+r*.13,y+h,z-rz*.06],col);
      }
    }
    function tree(x,z,h=8,width=.32,large=false){
      const r=h*width;
      const bark=pick([0x7f6041,0x6c5c49,0x756048]);
      const col=pick(green);
      b.pipe(x,z,h*.025,.1,h*.65,bark,7,h*.013);
      crown(x,h*.75,z,r*.88,r*1.16,col);
      for(let i=0;i<(large?8:3);i++){
        const a=(i/3.3)*TAU,h1=h*(.51+rand()*.3);
        const u=x+r*Math.cos(a)*.65,v=z+r*Math.sin(a)*.65;
        rod([x,h*.32,z],[u,h1,v],.014*h,bark,5,.006*h);
        crown(u,h1,v,r*(.46+rand()*.34),r*(.55+rand()*.39),i%2?col:pick(green));
      }
    }
    function board(w,d,hue){
      const corners=(w,d,r)=>[[-w+r,-d],[w-r,-d],[w,-d+r],[w,d-r],[w-r,d],[-w+r,d],[-w,d-r],[-w,-d+r]];
      const p=corners(w/2,d/2,2.3);
      b.prism(corners(w/2-.6,d/2-.6,1.9),-3.6,.9,0x557977,0x557977);
      b.prism(p,-2.7,2.3,0xd4bb91,chalk);
      b.prism(p,-.4,.45,0xffeed1,hue);
    }
    function ripples(p,count,x1,x2,z1,z2){
      b.flat(p,.16,water);
      for(let i=0;i<count;i++){
        const x=x1+(x2-x1)*rand(),z=z1+(z2-z1)*rand();
        if(B.inside(x,z,p))b.box(x,z,.6+rand()*2.5,.074,.175,0,pick([0x99d9c9,0x79c5b9,0x45a2a2]));
      }
    }
    // Tiled hipped roof with ridge caps, upturned corners and exposed eaves.
    function roof(x,z,w,d,e,rise,up,roofColor=tile){
      const slope=(side,t,s)=>{
        const width=w*.5-t*d*.36;
        const lift=up*(1-t)*Math.pow(Math.abs(s),5);
        return [x+width*s,e+rise*(.57*t+.43*t*t)+lift,z+side*(1-t)*d*.5];
      };
      for(const side of [-1,1]){
        for(let i=0;i<20;i++){
          const u=i/10-1,v=u+.1;
          for(let j=0;j<5;j++){
            const a=j/5,c=(j+1)/5;
            b.quad(slope(side,a,u),slope(side,a,v),slope(side,c,v),slope(side,c,u),i%4?roofColor:0x485a5c);
            if(!j)rod(slope(side,0,u),slope(side,0,v),.16,ink,5);
          }
        }
        for(let j=0;j<5;j++){
          const a=j/5,c=(j+1)/5;
          const A=slope(-1,a,side),C=slope(1,a,side),D=slope(1,c,side),F=slope(-1,c,side);
          b.quad(A,C,D,F,roofColor);rod(A,F,.115,ink,4);rod(C,D,.115,ink,4);
          if(!j)rod(A,C,.16,ink,5);
        }
      }
      const a=slope(1,1,-1),c=slope(1,1,1);
      rod(a,c,.22,ink);
      for(const k of [-1,1]){const q=k<0?a:c;rod(q,[q[0]+.6*k,q[1]+up*.53,q[2]],.2,ink)}
    }
    function hall(x,z,w,d,e){
      b.box(x,z,w+.8,d+.8,.09,.6,stone);
      b.box(x,z,w,d,.69,e-.65,chalk);
      b.box(x,z+d*.5,w-.9,.2,1.3,e-1.8,0x455048);
      for(let i=0;i<9;i++){
        const u=x-w*.5+(i+.16)*w/8.35;
        b.box(u,z+d*.5+.14,.23,.28,.66,e-.65,frame);
      }
      b.box(x,z+d*.5+.2,w,.3,e-1,.28,bronze);
      roof(x,z,w+3.3,d+2.9,e,e*.61,1.1);
    }
    function wall(a,c,z,n){
      b.box((a+c)/2,z,c-a,.79,.15,4.2,0xfdf1d4);
      b.box((a+c)/2,z,c-a,.88,.1,.75,0x526361);
      const step=(c-a)/n;
      for(let i=0;i<n;i++){
        const x=a+step*i,peak=i===0||i===n-1?1.78:2.52;
        const profile=[[x,4.33],[x+.13*step,4.4],[x+.5*step,4.4+peak],[x+.87*step,4.4],[x+step,4.33]];
        for(let j=1;j<profile.length;j++){
          const [u,y]=profile[j-1],[v,h]=profile[j];
          for(const k of [-1,1])b.quad([u,4.3,z+k*.395],[v,4.3,z+k*.395],[v,h,z+k*.395],[u,y,z+k*.395],chalk);
          rod([u,y,z],[v,h,z],.43,ink,6);
        }
      }
    }
    if(year===1897){
      board(90,60,0xa0b58a);
      b.box(0,-5,68,31,.08,.23,0xd7d1a7,0xdccfac);
      const bank=[[-44.9,15],[-38,12],[-22,12.5],[-10,11.2],[4,11],[21,12],[35,12.3],[44.9,10.2]];
      ripples([...bank,[44.9,27.6],[42.6,29.9],[-42.6,29.9],[-44.9,27.6]],136,-44,44,11.2,29.5);
      b.stroke(bank,1.1,.2,0x869774);
      for(let j=0;j<11;j++){
        const x=-42+j*8.5;
        tree(x,-24-rand()*2,6+rand()*6,.38);
      }
      for(const k of [-1,1])for(let j=0;j<4;j++)tree(k*(37.4+rand()*4),-15+7.4*j,6+rand()*7,.32);
      hall(9,-8,24,14,8.5);hall(-19,-9.2,15,11,6.8);
      hall(-5,3,13.7,6.5,4.6);
      b.box(-32,-5,.76,27,.17,4.1,chalk,ink);
      b.box(32,-5,.76,27,.17,4.1,chalk,ink);
      wall(-32,27,8.3,5);
      wall(30.1,32.4,8.3,1);
      b.box(28.6,8.3,3.4,.68,.1,3.9,ink);
      roof(28.6,8.3,5.1,2.7,4,.92,.42);
      for(let j=0;j<13;j++){
        const x=-39+rand()*77,z=11.8+rand()*3;
        for(let i=0;i<7;i++)rod([x+rand(),.18,z],[x+rand(),.6+rand()*1.1,z+rand()*.6],.057,0x88904a,3);
      }
    }
    function bicycle(x,z,paint){
      const local=(u,y,v=0)=>[x+u*.79+v*.61,y+.3,z+u*.61-v*.79];
      function tube(a,c,r=.038,col=paint){rod(local(...a),local(...c),r,col,4)}
      for(const u of [-.68,.68]){
        const rim=(i)=>[u+.4*Math.cos(i*PI/7),.425+.4*Math.sin(i*PI/7)];
        for(let i=0;i<14;i++)tube(rim(i),rim(i+1),.034,ink);
        for(let i=0;i<7;i++)tube([u,.425],rim(i*2),.011,0xafb4ac);
      }
      const pts=[[-.68,.425],[-.18,1.03],[.47,.98],[0,.36],[-.68,.425]];
      for(let i=1;i<pts.length;i++)tube(pts[i-1],pts[i]);
      tube([0,.36],[-.18,1.03]);tube([.68,.425],[.41,1.23]);
      tube([.43,1.23,-.25],[.43,1.23,.25],.046,ink);
      tube([-.32,1.05],[-.05,1.05],.077,ink);
    }
    if(year===1988){
      // One cut of the elevation, not an invented four-sided school building.
      // Keep objects stable when the foreground comparison removes only a tree.
      board(65,78,0x9eb892);
      b.box(0,12,61,52,.06,.17,0xe5d6b9);
      const W=Wenyi, [left,height]=W.eave,end=W.edge;
      const warm=0xe2cda9,cap=0xffefce,wallX=(left+end)*.5,span=end-left;
      b.box(wallX,-.72,span,1.44,.21,height-.62,warm);
      b.box(wallX,-.6,span+.28,1.57,.21,.75,0x9d9180);
      b.box(wallX,-.5,span+.63,1.94,height-.82,.49,cap);
      b.box(wallX,-.68,span+.8,2.5,height-.34,.32,ink);
      // Only the evidenced section has solid tiles, with a raised corner.
      const edge=(t,r)=>[left-.95+t*(span+.95)+r*5.15*(1-t),
        height+3.16*r+.65*(1-r)*Math.pow(1-t,7),.72-6.3*r];
      for(let j=0;j<20;j++){
        const u=j/20,v=(j+1)/20;
        b.quad(edge(u,0),edge(u,1),edge(v,1),edge(v,0),j%2?0x5e6e6d:0x627574);
        rod(edge(u,0),edge(v,0),.12,ink);
        if(j%2===0)rod(edge(u,0),edge(u,1),.049,0x80928a,4);
      }
      rod(edge(0,1),edge(1,1),.18,ink);
      rod(edge(0,0),edge(0,1),.15,ink);
      // Approximate rhythm in the visible wall. Colour and dimensions are illustrative.
      for(const offset of [0,-4.2,-8.5]){
        const fy=W.windowCenter[1]+offset;
        b.box(wallX,.06,span,.17,fy-1.37,.18,cap);
        for(const [x,n] of [[W.windowCenter[0],5],[left+2.85,2]]){
          b.box(x,.13,n*1.09+.23,.29,fy-1.04,2.06,frame);
          b.box(x,.25,n*1.09+.42,.46,fy-1.18,.17,cap);
          for(let j=0;j<n;j++){
            const a=x+(j-(n-1)*.5)*1.09;
            b.box(a,.29,.94,.15,fy-.92,1.81,pick([0x3d514b,0x5a6559,0x824f3d,0x294744]));
            b.box(a,.4,.95,.11,fy+.41,.065,stone);
            if(j===1&&offset===0)b.box(a+.39,.64,.09,.72,fy-.89,1.7,frame);
          }
        }
      }
      for(const x of [left+.25,left+5.45,end-.22]){
        b.box(x,.12,.46,.43,.26,height-1.1,0xefdfbb);
      }
      // Retain the visible landing and overhang. No centered portal or aisle.
      const [sx,,sz]=W.step;
      for(let j=0;j<4;j++)b.box(sx,sz+.72-j*.53,8.3-j*.24,.83,.23,.235*(j+1),stone,cap);
      b.box(sx,.95,8.7,3.9,4.72,.41,stone,tile);
      for(const dx of [-3.42,3.42])b.box(sx+dx,1.91,.54,.54,.53,4.2,cap);
      b.box(sx-.36,.16,2.2,.15,2.03,1.98,0x614736);
      // Neutral hatched cut indicates a lack of evidence, never inferred rooms.
      const missing=15.8,blank=0xf6edd9,line=0xb0a88e;
      b.box(end+missing/2,-.64,missing,1.28,.23,height-.48,blank);
      for(let x=-height;x<missing;x+=1.85){
        const lo=Math.max(0,-x),hi=Math.min(height-.95,missing-x);
        if(hi>lo+.12)rod([end+x+lo,.53+lo,.05],[end+x+hi,.53+hi,.05],.05,line,4);
      }
      for(let i=0;i<11;i++)b.box(end+.55+i*1.43,.055,.88,.16,height-.29,.13,0x887b58);
      for(let i=0;i<12;i++)b.box(end+missing,.055,.13,.16,.5+i*1.45,.84,0x887b58);
      const paint=()=>pick([0x973c26,0x286962,0x56615b,0xb37c3f,0x546577]);
      const [start,finish]=W.row;
      for(let j=0;j<25;j++){
        const t=j/24;
        bicycle(start[0]+(finish[0]-start[0])*t,start[2]+(finish[2]-start[2])*t+rand()*.44,paint());
      }
      for(let j=0;j<6;j++)bicycle(start[0]-.76-j*.86,start[2]+2.12+j*1.83,paint());
      for(const [i,[x,,z]] of W.lights.entries()){
        const h=i?10.18:8.51;
        b.pipe(x,z,.129,.23,h,ink);
        b.pipe(x,z,.38,.23,1.08,ink);
        for(let j=-1;j<=1;j++){
          const t=h-(j?.71:0);
          rod([x,h-1.24,z],[x+j*.85,t,z],.085,ink);
          crown(x+.87*j,t+.39,z,.46,.4,chalk);
        }
      }
      // A diagram rather than identification of trees or a plan of the campus.
      tree(-23,1,13,.39,true);
      tree(-15.56,4.7,11.5,.31,true);
      tree(-6.27,4,12.65,.29,true);
      tree(14.6,4.8,12.5,.35,true);
      for(let i=0;i<4;i++)tree(-25+i*10,-23,10+rand()*3,.36);
      const [tx,,tz]=W.tree;
      bicycle(tx-1.05,tz-.41,ink);
      if(!removed)tree(tx,tz,24.6,.359,true);
    }
    function modern(x,z,w,d,h,col=0xd2e0d9,count=4){
      b.box(x,z,w,d,.11,h,0x53818b);
      for(let i=0;i<=count;i++)b.box(x,z,w+.55,d+.64,.15+i*h/count,.43,col,i===count?0xd0dbd1:chalk);
      for(let i=-1;i<=1;i+=2){
        b.box(x+i*(w*.5-.52),z,1.5,d+.88,.1,h+.58,col);
        for(let j=-w/2+2;j<w/2-1;j+=2.55)b.box(x+j,z+i*d*.5,.15,.24,.33,h,0xb0c5bf);
      }
    }
    if(year===2022&&!detail){
      board(111,76,0xabc894);
      const pool=[[19,-24],[28,-22],[39,-12],[50,-7],[49,4],[41,10],[23,9],[16,20],[13,24],[11,16],[13,7],[22,2],[25,-6],[21,-9]];
      ripples(pool,158,13,49,-24,23);
      b.stroke(pool.concat([pool[0]]),1.5,.14,0x759c7c);
      for(const u of [-27,-1,15])b.box(u,-1,2.6,63,.16,0,sand);
      for(const v of [-15,16])b.box(-18,v,69,2.5,.17,0,sand);
      // Sports field and campus units are relative landmarks, not a surveyed plan.
      b.flat(B.loop(-38,-22,9.1,48,13),.22,0xc77960);
      b.flat(B.loop(-38,-22,7.6,48,11.6),.24,0x78ad74);
      b.stroke(B.rect(-38,-22,9,17),.19,.27,chalk);
      modern(-46,1,8,14,6,0xd6d0b9,2);
      modern(-32,1,16,13,11.3,0xede7d3);
      for(let i=0;i<9;i++){
        const x=-32+(i-4)*1.81,z=7.7+Math.abs(i-4)*.39;
        b.box(x,z,1.94,1+Math.abs(i-4)*.96,.2,11.3,0x53818b,0xf8f5e2);
        for(let j=0;j<5;j++)b.box(x,z+.62+Math.abs(i-4)*.48,1.9,.65,.24+j*2.83,.37,0xd9e5dd);
      }
      for(const z of [-8,7])modern(-6,z,26,4.4,8.4);
      for(const x of [-17,-5.5,5])modern(x,0,4.2,12.7,8.4);
      for(let i=-1;i<2;i++)for(let j=0;j<2;j++)modern(-5+i*13,-31+j*9,10,5,7.5,0xe2d8c5,3);
      modern(7,-20,9,7,6,0xc6e4df,3);
      for(let i=0;i<4;i++)modern(-18+i*11,26,8.5,11,6.8,0xe7dbbf,3);
      b.box(13.2,18,10.2,2.6,.12,1.19,0xe1d1a4,chalk);
      b.box(15,-5.5,4.5,5,.19,3,0xe9c5a4);roof(15,-5.5,6.4,6.2,3.2,2,.67);
      for(let j=0;j<8;j++)tree(16+rand()*4,-15+j*3.7,3+rand()*2,.31);
      for(let j=0;j<22;j++){
        tree(-46+j*2.63,13,2.2+rand()*2.1);
        tree(-24+j*1.7,-13,2+rand()*1.5);
      }
    }
    if(year===2022&&detail){
      board(50,36,0xe5d8be);
      b.box(0,0,47.8,33,.05,.3,0xe2d6be,0xf2e6cf);
      for(let x=-20;x<=22;x+=4)b.box(x,0,.025,33,.37,0,0xcdbda3);
      for(let z=-14;z<=14;z+=4)b.box(0,z,47.5,.025,.37,0,0xcdbda3);
      for(let j=0;j<=10;j++){
        const x=-21.7+j*4.3;
        b.box(x,-15.7,4.36,.51,.4,10,j%2?0x719a9f:0x8eb2af);
        b.box(x-2.1,-15.3,.35,.67,.4,10.3,chalk);
      }
      b.box(0,-15.42,47.9,1.2,10.25,.62,0xe0cfb5);
      for(const z of [-8,4]){
        b.box(-.5,z,39,6,.4,.74,0xb4966c,0xfff4d9);
        for(let i=0;i<4;i++){
          const x=-14.8+i*9.6,k=i+(z>0?4:0);
          const c=[0xb3593a,0x224a4a,0xb48244,0x9b4263,0x587872,0xd9a852,0xad6140,0x50658a][k];
          const timber=k%2?ink:frame;
          const h=3.1+(k%3)*.26;
          b.box(x,z,3.7,3.1,h,.46,c);
          for(const a of [-1,1])for(const j of [-1,1])
            rod([x+a*1.66,1.14,z+j*1.42],[x+a*1.28,h+.25,z+j*1.17],.134,timber);
          if(k!==2){
            for(const a of [-1,1])rod([x+a*1.41,h+.14,z-1.27],[x+a*1.48,h+2.61,z-1.61],.121,timber);
            if(k===0||k===6){
              for(let t=-2;t<=2;t++)b.box(x+.59*t,z-1.5,.29,.36,h+.65,2.1,c);
            }
            b.box(x,z-1.67,3.35,.51,h+1.9,1,c);
          }
          if(k===4||k===7)for(const j of [-1,1]){
            b.box(x+j*1.6,z,.22,2.97,h+1.44,.22,timber);
            b.box(x+j*1.6,z+1.22,.23,.22,h,1.48,timber);
          }
          b.box(x+2.68,z+.72,1.2,.74,1.14,.36,0xe9cd9a,chalk);
        }
      }
    }
    return b;
  }
  function geometry(year,inspect,removed=false){
    const key=year===2022&&inspect?'exhibition':year===1988&&removed?'visible-cut':year;
    if(models.has(key)){
      const item=models.get(key);
      return {...item,view:item.views[+inspect]};
    }
    const b=model(year,inspect,removed),views=year===1988?Wenyi.views(removed):cameras[year];
    const scene=new T.Scene();
    const mesh=b.mesh(scene,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
    const sun=new T.DirectionalLight(0xffeed4,2.35);
    sun.position.set(-43,94,54);sun.castShadow=true;
    sun.shadow.mapSize.set(1024,1024);
    Object.assign(sun.shadow.camera,{left:-75,right:75,top:75,bottom:-75,near:10,far:260});
    sun.shadow.bias=-.0002;sun.shadow.normalBias=.065;
    scene.add(sun,sun.target,new T.HemisphereLight(0xfffdf5,0xcac9c1,1.66));
    const item={scene,mesh,views};
    models.set(key,item);
    return {...item,view:views[+inspect]};
  }
  // Orthographic depth buffer fallback. Use the same triangle data, in local
  // drawing units, on devices that do not expose a WebGL context.
  function software(canvas,camera,mesh){
    const w=canvas.width,h=canvas.height,ctx=canvas.getContext('2d');
    const depth=new Float32Array(w*h);depth.fill(2);
    const img=ctx.createImageData(w,h),rgba=img.data;
    const m=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).elements;
    const attrs=mesh.geometry.attributes,verts=attrs.position.array,colors=attrs.color.array,normals=attrs.normal.array;
    const vx=[],vy=[],vz=[];
    for(let i=0;i<verts.length;i+=9){
      for(let j=0;j<3;j++){
        const k=i+3*j,x=verts[k],y=verts[k+1],z=verts[k+2];
        vx[j]=(1+m[0]*x+m[4]*y+m[8]*z+m[12])*w/2;
        vy[j]=(1-m[1]*x-m[5]*y-m[9]*z-m[13])*h/2;
        vz[j]=m[2]*x+m[6]*y+m[10]*z+m[14];
      }
      const minX=Math.max(0,Math.floor(Math.min(...vx))),maxX=Math.min(w-1,Math.ceil(Math.max(...vx)));
      const minY=Math.max(0,Math.floor(Math.min(...vy))),maxY=Math.min(h-1,Math.ceil(Math.max(...vy)));
      const area=(vy[1]-vy[2])*(vx[0]-vx[2])+(vx[2]-vx[1])*(vy[0]-vy[2]);
      if(Math.abs(area)<.00001||maxX<minX||maxY<minY)continue;
      const lum=.52+Math.abs(-.36*normals[i]+.80*normals[i+1]+.45*normals[i+2])*.61;
      const R=255*Math.pow(colors[i]*lum,.455),G=255*Math.pow(colors[i+1]*lum,.455),B=255*Math.pow(colors[i+2]*lum,.455);
      for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
        const u=x+.5-vx[2],v=y+.5-vy[2];
        const a=((vy[1]-vy[2])*u+(vx[2]-vx[1])*v)/area,c=((vy[2]-vy[0])*u+(vx[0]-vx[2])*v)/area;
        if(a<0||c<0||a+c>1)continue;
        const d=a*vz[0]+c*vz[1]+(1-a-c)*vz[2],n=y*w+x;
        if(d>=depth[n])continue;
        depth[n]=d;rgba[n*4]=R;rgba[n*4+1]=G;rgba[n*4+2]=B;rgba[n*4+3]=255;
      }
    }
    ctx.putImageData(img,0,0);
  }
  function render({year,inspect,angle,zoom,width:w,height:h,map,canvas,removed=false}){
    const {scene,mesh,view}=geometry(year,inspect,removed),{aim,tags}=view,aspect=w/h;
    const span=Math.max(aim.span/aspect,aim.vertical)/zoom;
    const camera=new T.OrthographicCamera(-span*aspect/2,span*aspect/2,span/2,-span/2,1,520);
    const a=(aim.yaw+angle)*PI/180,q=aim.pitch*PI/180,dist=215;
    const center=new T.Vector3(...aim.look);
    camera.position.set(dist*Math.cos(q)*Math.sin(a),dist*Math.sin(q),dist*Math.cos(q)*Math.cos(a)).add(center);
    camera.lookAt(center);
    camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
    if(map){
      const renderer=map.renderer;
      map.canvas.style.background='transparent';
      if(map.width!==w||map.height!==h){renderer.setSize(w,h,false);map.width=w;map.height=h}
      renderer.setScissorTest(false);renderer.setViewport(0,0,w,h);
      if(map.lastHeritage!==scene)renderer.shadowMap.needsUpdate=true;
      renderer.render(scene,camera);
      map.lastHeritage=scene;
      // Invalidate the other scene's cached camera and light after using its canvas.
      map.stamp='';map.lightKey='';
    }else{
      const density=Math.min(1.5,1050/w);
      canvas.width=Math.round(w*density);canvas.height=Math.round(h*density);
      software(canvas,camera,mesh);
    }
    return tags.map(([title,p])=>{
      const v=new T.Vector3(...p).project(camera);
      return {title,x:w*(1+v.x)*.5,y:h*(1-v.y)*.5};
    });
  }
  return {render,geometry,software};
})();
if(typeof module!=='undefined')module.exports=globalThis.Heritage;
