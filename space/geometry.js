/* Original parametric campus model. World coordinates: [east, up, south], metres.
 * Geometry is accumulated by layer to keep the number of GPU draw calls small.
 */
'use strict';
globalThis.Model = (() => {
  const T=THREE,E=Walk,site=XIASHA,TAU=Math.PI*2;
  const cos=Math.cos,sin=Math.sin,forEachEdge=(p,fn)=>{for(let i=1;i<p.length;i++)fn(p[i-1],p[i],i-1);};
  const v=(p,y)=>[p[0],y,p[1]], pt=(x,z,r,a)=>[x+r*cos(a),z+r*sin(a)];
  const closed=p=>E.distance(p[0],p[p.length-1])<.001?p:p.concat([p[0]]);
  const loop=(x,z,r,n=24,rz=r)=>Array.from({length:n+1},(_,i)=>[x+r*cos(TAU*i/n),z+rz*sin(TAU*i/n)]);
  const rect=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2],[x-w/2,z-d/2]];
  const colors=new Map();
  class Batch {
    constructor(){
      this.coords=[];this.colors=[];
    }
    tri(a,b,c,hex) {
      let col=colors.get(hex);
      if(!col){col=new T.Color(hex);colors.set(hex,col);}
      this.coords.push(...a,...b,...c);
      for(let i=0;i<3;i++)this.colors.push(col.r,col.g,col.b);
    }
    quad(a,b,c,d,hex){
      this.tri(a,b,c,hex);this.tri(a,c,d,hex);
    }
    flat(p,y,color,holes=[]) {
      const pts=ring=>closed(ring).slice(0,-1).map(a=>new T.Vector2(...a));
      const contour=pts(p),inner=holes.map(pts);
      const faces=T.ShapeUtils.triangulateShape(contour,inner);
      const all=contour.concat(...inner).map(a=>[a.x,y,a.y]);
      for(const [a,b,c] of faces)this.tri(all[a],all[c],all[b],color);
    }
    wall(a,b,y,h,color) {this.quad(v(a,y),v(a,y+h),v(b,y+h),v(b,y),color);}
    prism(p,y,h,wall,roof=wall) {
      forEachEdge(closed(p),(a,b)=>this.wall(a,b,y,h,wall));
      this.flat(p,y+h,roof);
    }
    // Parallel slats, eaves, pilasters and beams with real thickness.
    beam(a,b,width,y,h,color,cap=color) {
      const d=E.distance(a,b);
      if(d<.0001)return;
      const u=(b[1]-a[1])*width/(2*d),w=(a[0]-b[0])*width/(2*d);
      const pa=[a[0]+u,a[1]+w],pb=[b[0]+u,b[1]+w],
        pc=[b[0]-u,b[1]-w],pd=[a[0]-u,a[1]-w];
      if(h>0){
        this.wall(pa,pb,y,h,color);this.wall(pb,pc,y,h,color);
        this.wall(pc,pd,y,h,color);this.wall(pd,pa,y,h,color);
      }
      this.quad(v(pa,y+h),v(pd,y+h),v(pc,y+h),v(pb,y+h),cap);
    }
    box(x,z,w,d,y,h,color,roof=color){
      this.beam([x-w/2,z],[x+w/2,z],d,y,h,color,roof);
    }
    pipe(x,z,r,y,h,color,n=10,rt=r) {
      for(let i=0;i<n;i++){
        const a=TAU*i/n,b=TAU*(i+1)/n,p=pt(x,z,r,a),q=pt(x,z,r,b),u=pt(x,z,rt,a),w=pt(x,z,rt,b);
        this.quad(v(p,y),v(u,y+h),v(w,y+h),v(q,y),color);
        if(rt>0)this.tri([x,y+h,z],v(w,y+h),v(u,y+h),color);
      }
    }
    stroke(p,width,y,color,round=false){
      forEachEdge(p,(a,b)=>this.beam(a,b,width,y,0,color));
      if(round)for(const a of p)this.disc(...a,width/2,y,color,10);
    }
    disc(x,z,r,y,color,n=24) {
      for(let i=0;i<n;i++)this.tri([x,y,z],v(pt(x,z,r,(i+1)*TAU/n),y),v(pt(x,z,r,i*TAU/n),y),color);
    }
    arc(x,z,r1,r2,a0,a1,y,color,n=36,h=0) {
      for(let i=0;i<n;i++){
        const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n;
        const p=pt(x,z,r1,a),q=pt(x,z,r1,b),u=pt(x,z,r2,a),w=pt(x,z,r2,b);
        this.quad(v(p,y+h),v(q,y+h),v(w,y+h),v(u,y+h),color);
        if(h){this.wall(p,q,y,h,color);this.wall(w,u,y,h,color);
          if(!i)this.wall(u,p,y,h,color);if(i===n-1)this.wall(q,w,y,h,color);}
      }
    }
    mesh(group,material,cast=true) {
      if(!this.coords.length)return;
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(this.coords,3));
      g.setAttribute('color',new T.Float32BufferAttribute(this.colors,3));
      g.computeVertexNormals();g.computeBoundingSphere();
      const m=new T.Mesh(g,material);
      m.castShadow=cast;m.receiveShadow=true;group.add(m);
      this.coords=[];this.colors=[];
      return m;
    }
  }

  const palette={brick:0xd89a76,cream:0xf5e3ca,chalk:0xfff5e2,edge:0x778389,glass:0x447381,
    pale:0xb9d2d2,glass2:0x698f9c,stone:0xe8c9b4,roof:0x4d6470,girder:0xedddbf,
    turf:0x92b97c,water:0x63b1b2,road:0xc7c9bc,walk:0xf8e5c6};
  const P=palette;
  function signed(ring){
    let s=0;forEachEdge(ring,(a,b)=>s+=a[0]*b[1]-b[0]*a[1]);return Math.sign(s);
  }
  function inside(x,z,poly){
    let on=false;
    for(let i=0,j=poly.length-1;i<poly.length;j=i++){
      const a=poly[i],b=poly[j];
      if((a[1]>z)!==(b[1]>z) && x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])on=!on;
    }
    return on;
  }
  function setup(shell=null){
    const rng=E.random(50923), pick=a=>a[Math.floor(rng()*a.length)];
    const stone=new Batch(),windows=new Batch(),ground=new Batch(),nature=new Batch(),
      additions=new Batch(),city=new Batch(),history=new Batch(),laterGlass=new Batch(),
      labWall=new Batch(),labGlass=new Batch(),oldGround=new Batch();
    const cx=321,cz=-361;
    // OSM footprints and roads. Draw the local forecourt separately so its
    // visual detail can be hidden in the evidence-limited 2003 reconstruction.
    ground.box(340,-350,4800,4800,-.50,0,0xb5cdba);
    for(const f of site){
      if(f.layer==='ZONES')ground.flat(f.p,-.36,0xa7bf91);
      if(f.layer==='GREEN')ground.flat(f.p,-.29,pick([0x89ad7c,0x94bc82,0x9db981]));
      if(f.layer==='SPORT')ground.flat(f.p,-.255,0x93bd8d);
      if(f.layer==='PLAZA')ground.flat(f.p,-.20,0xe6d8c8);
      if(f.layer==='BANKS')ground.stroke(f.p,4,-.26,0x85bdba);
      if(f.layer==='STREETS')ground.stroke(f.p,12,-.18,0xc1c9c2,true);
    }
    for(const f of site){
      if(f.layer==='TRACK'){
        const ring=f.p,inner=f.holes?.[0];
        ground.flat(ring,-.12,0xd77d64,f.holes);
        if(inner) {
          ground.flat(inner,-.13,0x75ad77);
          for(const k of [0,.2,.4,.6,.8,1]){
            const center=ring.reduce((p,q)=>[p[0]+q[0]/ring.length,p[1]+q[1]/ring.length],[0,0]);
            const line=ring.map(a=>{
              const d=E.distance(a,center);return E.mix(a,center,k*7.3/d);
            });
            ground.stroke(line,.21,-.09,0xffebce);
          }
        }
      }
      if(f.layer==='WATER'){
        ground.stroke(f.p,3,-.15,0x789974,true);
        ground.flat(f.p,-.08,P.water);
        if(f===site[47]){
          for(let j=0;j<95;j++){
            const x=202+88*rng(),z=-292+68*rng();
            if(inside(x,z,f.p))ground.box(x,z,1+rng()*4,.23,-.04,0,pick([0x84c9c5,0x4d9fa4]));
          }
        }
      }
    }
    for(const [x,z] of [[721.8,-247.5],[815.9,-503.4]]){
      for(let i=0;i<10;i++)ground.box(x,z-47.25+i*10.5,62,10.48,-.06,0,i%2?0x6fae82:0x79b585);
      const white=0xfbf3d8;
      ground.stroke(rect(x,z,62,105),.35,-.035,white);
      ground.box(x,z,62,.38,-.03,0,white);
      ground.arc(x,z,9,9.4,0,TAU,-.025,white);
      for(const k of [-1,1])ground.stroke(rect(x,z+k*44.5,37,16),.32,-.02,white);
    }
    for(const f of site){
      if(f.layer!=='ROADS' && f.layer!=='PATHS')continue;
      const walk=f.layer==='PATHS', width=walk?4.4:7.5;
      ground.stroke(f.p,width+1.1,-.1,walk?0xc6bcad:0xaaa99b,true);
      ground.stroke(f.p,width,-.055,walk?P.walk:0xdddad0,true);
    }
    // The centre and planters are interpretations of the published south view.
    ground.disc(cx,cz,55.8,.005,0xe8d8cb,96);
    ground.arc(cx,cz,53.5,58.0,0,TAU,.02,0xf4e2c6,96);
    for(let r=8;r<55;r+=4)ground.arc(cx,cz,r,r+.085,0,TAU,.026,0xcab9a1,96);
    for(let j=0;j<48;j++)ground.beam(pt(cx,cz,8,j*TAU/48),pt(cx,cz,55,j*TAU/48),.08,.029,0,0xd3bfa7);
    ground.disc(cx,cz,9.2,.03,0xe4cebb,48);
    ground.arc(cx,cz,8.7,9.1,0,TAU,.04,0x847161,60);
    ground.arc(cx,cz,4.7,5.1,0,TAU,.042,0xa28b72,48);
    ground.stroke(loop(cx,cz,8.6,3).map(([x,z])=>[cx+(z-cz),cz-(x-cx)]),.42,.045,0x9a7963);
    for(const angle of [-2.77,-1.57,-.37,.86,Math.PI-.86]){
      const lower=angle>0;
      const arc=lower?.34:angle===-1.57?.37:.30;
      const start=angle-arc,end=angle+arc;
      const r=lower?29:38;
      additions.arc(cx,cz,r,r+11,start,end,.04,0xd2b9a0,26,.35);
      additions.arc(cx,cz,r+.4,r+10.6,start+.02,end-.02,.4,0x90b35e,28,.20);
      additions.arc(cx,cz,r+.45,r+1.9,start+.02,end-.02,.6,0xae5b47,32,.36);
      additions.arc(cx,cz,r+8.7,r+10.4,start+.04,end-.04,.6,0x568353,26,.59);
    }
    for(const k of [-1,1]){
      // Paired pools around the southern plaza and a long reflecting channel.
      const a=k>0?.29:Math.PI/2+.20,b=k>0?Math.PI/2-.20:Math.PI-.30;
      additions.arc(cx,cz,59.7,68.0,a,b,-.02,0xece0c8,30,.25);
      additions.arc(cx,cz,60.5,67.3,a+.015,b-.015,.24,0x589fa6,32);
      additions.arc(cx,cz,67.3,68,a+.04,b-.04,.25,0xb96651,32,.36);
    }
    for(let i=0;i<3;i++){
      const z=-260+i*19;
      additions.box(320.8,z,5.1,18.5,0,.18,0xd0b493);
      additions.box(320.8,z,4.3,17.2,.2,0,0x5397a1);
      for(const k of [-1,1])additions.box(320.8+4*k,z,2.1,16.8,.05,.62,0x719451,0x96b84c);
    }
    additions.pipe(320.8,-269,3.7,0,.29,0xd9c3a8,28);
    additions.disc(320.8,-269,3.18,.3,0x65acae);
    for(const x of [318.5,321,323.5])additions.pipe(x,-369,.085,0,11,0x777268,5);

    function facade(batch,glass,ring,h,levels,brick,cap,detail=1,y0=0){
      batch.prism(ring,y0,h,brick,cap);
      const winding=signed(ring),fh=h/levels;
      forEachEdge(ring,(a,b)=>{
        const d=E.distance(a,b);
        if(d<2)return;
        const normal=[winding*(b[1]-a[1])/d,winding*(a[0]-b[0])/d];
        function dot(t,off){const p=E.mix(a,b,t);return [p[0]+off*normal[0],p[1]+off*normal[1]];}
        const inset=Math.min(.175,1.3/d);
        for(let j=0;j<levels;j++){
          const y=y0+j*fh;
          glass.wall(dot(inset,.07),dot(1-inset,.07),y+fh*.22,fh*.55,j%3===1?P.glass2:P.glass);
          if(detail)batch.beam(dot(0,.12),dot(1,.12),.39,y+fh*.85,.19,P.chalk);
        }
        if(detail || d>28){
          const count=Math.floor(d/(detail?3.75:7.1));
          for(let j=1;j<count;j++){
            const t=j/count;
            if(t<inset||t>1-inset)continue;
            batch.wall(dot(t-.23/d,.11),dot(t+.23/d,.11),y0,h-.2,brick);
          }
        }
        batch.beam(dot(0,.1),dot(1,.1),.65,y0+h-.1,.55,P.chalk);
      });
    }
    function library(stone,windows){
      const ring=site[92].p;
      facade(stone,windows,ring,48,11,0xe8c2aa,0x909ea0,0);
      // Faceted arc follows the measured polygon. Subdivide the bays within it.
      const front=ring.slice(1,7), len=E.length(front);
      const curved=(s,d)=>{const p=E.at(front,s);return [p[0]+(p[0]-324)*d/74,p[1]+d];};
      for(let i=0;i<18;i++){
        const s=i*len/18,t=(i+1)*len/18;
        windows.wall(curved(s,.38),curved(t,.38),2,43,i%3===0?0x608695:0x7396a4);
        for(let j=0;j<10;j++){
          const y=3+j*4.2;
          stone.beam(curved(s,.48),curved(t,.48),.48,y,.93,0xebd6c4);
          stone.beam(curved(s,.65),curved(t,.65),.46,y+1.18,.15,0xfcf1de);
          windows.wall(curved(s,.68),curved(t,.68),y+1.35,.16,0x365f6d);
        }
        for(let m=0;m<3;m++){
          const u=s+(t-s)*m/3;
          stone.beam(curved(u,.46),curved(u,.95),m===0?.48:.11,1.2,44,m===0?0xf5e5cf:0xb6c7c3);
        }
        stone.beam(curved(s,.36),curved(t,.36),1.95,44.6,4,0xead1bd,0xf8ede1);
        stone.beam(curved(s,.96),curved(t,.96),1.1,48.6,.5,0xfbf1df);
      }
      for(const [i,k] of [[1,-1],[6,1]]){
        const [x,z]=ring[i];
        stone.box(x-k*1.5,z-5,5.1,12,0,49,0xe7c5b0,0xfaf0dd);
        windows.pipe(x+k*4.5,z-4,4.2,.3,39,0x85a3a6,18);
        for(let j=0;j<10;j++)stone.pipe(x+k*4.5,z-4,4.38,.8+j*4.16,.56,0xe4d2bd,18);
      }
      const upper=[[288,-443],[301,-449],[317,-452],[336,-452],[350,-447],[360,-443]];
      forEachEdge(upper,(a,b)=>{
        stone.beam(a,b,6.8,47,7.7,0xe6cebe,0xf8e9d3);
        windows.beam(a,b,7,49.2,2.5,0x73949e);
        stone.beam(a,b,7.2,54.7,.3,0xf7e6d8);
      });
      // Stepped approach, low foyer, glazed drum and thin cantilever roof.
      for(let j=0;j<8;j++)stone.box(323,-426.9-j*.6,44-j*.84,10,0,.27*(j+1),0xd0b19b,0xf0d6bf);
      const foyer=[[299,-432],[307,-428],[323,-427],[338,-428],[347,-432],[347,-443],[299,-443],[299,-432]];
      stone.prism(foyer,1.8,10.4,0x416474,0x405a64);
      forEachEdge(foyer.slice(0,5),(a,b)=>{
        for(let i=0;i<6;i++){
          const [x,z]=E.mix(a,b,i/6);
          stone.box(x,z,.18,.35,2.1,10.5,0xabc3c5);
        }
        for(let i=0;i<3;i++)stone.beam(a,b,.51,3.6+3*i,.13,0x8ca7ac);
      });
      for(const x of [299,309,337,347])stone.pipe(x,-425.8,.53,1,12,0xeedcc6,10);
      const eaves=[[295,-432],[302,-425],[322,-423.8],[342,-425],[351,-432],[346,-441],[300,-441],[295,-432]];
      stone.prism(eaves,12.25,1.2,0x455f63,0x6e8585);
      forEachEdge(eaves.slice(0,5),(a,b)=>stone.beam(a,b,.34,12.7,.61,0xeec48b));
    }
    // The atlas keeps its combined batches. The section view can peel off B25.
    if(shell){shell.stone=new Batch();shell.windows=new Batch();library(shell.stone,shell.windows)}
    else library(stone,windows);
    // Documentary layer. Only the axis and bodies attested in the period
    // description. The lake and approximate court reuse modern plan geometry.
    oldGround.box(340,-350,4800,4800,-.51,0,0xd9d6bd);
    oldGround.disc(cx,cz,56,-.06,0xe2ccb0,90);
    oldGround.arc(cx,cz,53,56,0,TAU,-.04,0xc8ad8e,90);
    oldGround.flat(site[47].p,-.04,0x689a9c);
    oldGround.stroke(site[47].p,2,-.025,0x899e7c,true);
    oldGround.box(320,-203,25,206,-.059,0,0xeeceaa);
    oldGround.box(321,-354,199,8,-.054,0,0xe7d2b2);
    oldGround.box(321,-401,14,82,-.044,0,0xe7d2b2);
    function lab(){
      const high=rect(440,-579,29.5,32.5);
      facade(labWall,labGlass,high,73.5,19,0xc79075,0x728088,1);
      labWall.box(440,-579,18,17,73.5,2.1,0xa38d7f,0x84867e);
      for(const [x,z,w,d] of [[389.5,-578.8,65,34.7],[400.75,-552.99,88.7,17.7]]){
        facade(labWall,labGlass,rect(x,z,w,d),22.5,5,0xd29b75,0x788587,1);
      }
      labWall.box(423.5,-580,4,8,7,9,0xc79c80);
      labWall.box(460,-578.9,11,31,0,12.4,0xd19d85,0x809293);
    }
    lab();
    const connectors=new Set([13,14,22,23]);
    for(const f of site.filter(f=>f.layer==='BUILDINGS')){
      const code=f.code,i=+code.slice(1);
      if(i===25||i===60)continue;
      const height=Study.buildings[code].estimate;
      const teaching=[11,12,20,21].includes(i);
      const early=teaching;
      const b=early?stone:additions,g=early?windows:laterGlass;
      if(connectors.has(i)){
        const x=({13:436,14:510,22:132,23:201})[i];
        const z1=Math.min(...f.p.map(p=>p[1])),z2=Math.max(...f.p.map(p=>p[1]));
        for(let j=1;j<=5;j++){
          stone.box(x,(z1+z2)/2,6.2,z2-z1,4.1*j-.6,.77,P.brick,P.cream);
          if(j<5)for(const k of [-1,1])stone.box(x+k*3,(z1+z2)/2,.24,z2-z1,4.1*j+.2,.79,P.cream);
        }
        for(let j=0;j<6;j++)for(const k of [-1,1])stone.box(x+2.7*k,z1+(z2-z1)*j/5,.74,.8,0,20.9,P.brick);
        stone.box(x,(z1+z2)/2,8,7.3,0,22.7,P.brick,P.roof);continue;
      }
      const tint=teaching?0xce8e70:pick([0xe8b58f,0xe8c6a4,0xe7ac85,0xe6d3bd,0xdbab8e]);
      if([9,10,62,63].includes(i)){
        facade(b,g,f.p,height,3,0xe6cdb2,0x8da3a7,0);
      }else{
        facade(b,g,f.p,height,Math.max(1,Math.round(height/4.25)),tint,teaching?0x576973:0x8d9997,teaching?1:0);
      }
      if(teaching){
        const xs=f.p.map(p=>p[0]),zs=f.p.map(p=>p[1]),xmin=Math.min(...xs),xmax=Math.max(...xs),
          midZ=(Math.min(...zs)+Math.max(...zs))/2, east=i<20;
        const end=east?xmin+4:xmax-4;
        stone.box(end,midZ,8,19.2,0,25.6,tint,P.roof);
        windows.box(end+(east?-4:4),midZ,1.6,11.7,.4,21.9,0x597f8d);
        for(let j=1;j<=5;j++)stone.box(end,midZ,9.9,19.5,4.15*j,.36,P.chalk);
        for(let j=0;j<4;j++) {
          const x=xmin+14+j*(xmax-xmin-28)/3;
          stone.box(x,midZ,9,9,height,1.8,0xb5b6a9,0xa7b0a9);
          stone.box(x,midZ,7,6.2,height+1.8,.4,P.cream);
        }
      }
    }
    // Urban context is scenography only. Fields and low campus plots remain readable.
    for(let i=0;i<155;i++){
      const x=-800+2200*rng(),z=-820-520*rng();
      const h=22+80*rng();
      city.box(x,z,18+44*rng(),30+27*rng(),-.4,h,pick([0xcedad6,0xb6cacc,0xdedfd5]),0xe9e9df);
    }
    return {stone,windows,ground,nature,additions,city,history,laterGlass,labWall,labGlass,oldGround};
  }
  return {Batch,setup,closed,rect,loop,pt,palette,inside,forEachEdge};
})();
