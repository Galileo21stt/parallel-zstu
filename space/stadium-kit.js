// Round ends joined by two straights. The same curve supplies every lane,
// bleacher, lamp offset, projection and walking distance.
globalThis.stadiumKit=function(T){
 const {sin,cos,PI}=Math,half=42,total=r=>4*half+2*PI*r;
 function path(f,r=41,y=0){
  let d=((f%1+1)%1)*total(41),a=0,x=half;
  if(d<84)x-=d;
  else if((d-=84)<41*PI){x=-half;a=d/41}
  else if((d-=41*PI)<84){x=d-half;a=PI}
  else a=PI+(d-84)/41;
  return [x-sin(a)*r,y,cos(a)*r]
 }
 const scene=new T.Scene(),lit=[],tones=new Map(),V=(...p)=>new T.Vector3(...p);
 const col=c=>{if(!tones.has(c))tones.set(c,new T.Color(c));return tones.get(c)};
 let points=[],colors=[],seed=51;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function tri(a,b,c,paint,k=1){
  const v=col(paint);points.push(...a,...b,...c);
  for(let i=0;i<3;i++)colors.push(v.r*k,v.g*k,v.b*k)
 }
 function quad(a,b,c,d,p,k){tri(a,b,c,p,k);tri(a,c,d,p,k)}
 function box(x,y,z,w,h,d,c,a=0){
  const s=sin(a),t=cos(a);
  const p=(i,j,k)=>[x+(i*t*w+k*s*d)/2,y+j*h/2,z+(k*t*d-i*s*w)/2];
  const A=p(-1,1,-1),B=p(1,1,-1),C=p(1,1,1),D=p(-1,1,1),E=p(-1,-1,-1),F=p(1,-1,-1),G=p(1,-1,1),H=p(-1,-1,1);
  quad(A,B,C,D,c,1.1);quad(E,F,G,H,c,.28);quad(E,F,B,A,c,.51);quad(F,G,C,B,c,.44);quad(G,H,D,C,c,.82);quad(H,E,A,D,c,.92)
 }
 function rod(a,b,w,c){
  const v=V(...b).sub(V(...a)).normalize(),u=V(0,1,0);
  if(Math.abs(v.y)>.98)u.set(1,0,0);
  u.cross(v).normalize().multiplyScalar(w*.5);const z=v.cross(u);
  function ends(q){return [u,z,u.clone().negate(),z.clone().negate()].map(d=>V(...q).add(d).toArray())}
  const p=ends(a),q=ends(b);
  for(let i=0;i<4;i++)quad(p[i],q[i],q[(i+1)%4],p[(i+1)%4],c,[1,.8,.5,.65][i])
 }
 function belt(r,y,R,Y,c,n=128,k=1,from=0,to=1){
  let p=path(from,r,y),q=path(from,R,Y);
  for(let j=1;j<=n;j++){
   const f=from+(to-from)*j/n,a=path(f,r,y),b=path(f,R,Y);
   quad(p,q,b,a,c,k);p=a;q=b
  }
 }
 function flush(parent=scene,level=0){
  if(!points.length)return;
  const g=new T.BufferGeometry(),mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.computeBoundingSphere();const mesh=new T.Mesh(g,mat);
  parent.add(mesh);lit.push([mat,level]);points=[];colors=[];return mesh
 }
 function light(night,gold){
  for(const [mat,level] of lit){
   if(level===2)continue;
   const l=1-(level===1?.65:1)*night;
   mat.color.setRGB(.095+.905*l,.135+.865*l-.145*gold,.24+.76*l-.27*gold)
  }
 }
 return {scene,path,total,tri,quad,box,rod,belt,flush,light,random}
};
