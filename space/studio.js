// Decode the film master's indexed batches once. Keep the expensive desktop
// detail on level 6 out of distant views. Coordinates stay in studio units.
globalThis.loadStudio=async function(){
 const T=THREE,smooth=FilmLens.smooth;
 const encoded=zstuFilmData.join('');
 const gz=typeof Uint8Array.fromBase64==='function'?Uint8Array.fromBase64(encoded):decode(encoded);
 function decode(text){
  const bytes=atob(text),result=new Uint8Array(bytes.length);
  for(let i=0;i<bytes.length;i++)result[i]=bytes.charCodeAt(i);
  return result
 }
 const raw=await new Response(new Blob([gz]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const scene=new T.Scene(),mats=new Map(),groups=[],sky=new T.Color();
 scene.background=sky;scene.fog=new T.Fog(0xffffff,.1,85);
 let off=0,triangles=0;
 const read=(Type,n)=>{let a=new Type(raw,off,n);off+=n*Type.BYTES_PER_ELEMENT;return a};
 let lastTask=performance.now();
 const tick=async()=>{
  if(performance.now()-lastTask>12){
   await new Promise(resolve=>setTimeout(resolve,0));lastTask=performance.now()
  }
 };
 while(off<raw.byteLength){
  let [level,n,v,k]=read(Uint16Array,4);level--;triangles+=n;
  const xyz=read(Float32Array,3*v),palette=read(Float32Array,3*k),indices=read(Uint16Array,3*n),ci=read(Uint8Array,n),type=read(Uint8Array,n);
  const bins=new Map();
  for(let i=0;i<n;i++){
   let id=type[i];
   if(level===5&&id===0){
    let x=indices[i*3],y=indices[i*3+1];
    if(Math.abs(xyz[x]-.268)<.31&&Math.abs(xyz[v+x]-7.796)<.24&&Math.abs(xyz[y]-.268)<.31)id=21
   }
   if(!bins.has(id))bins.set(id,[]);
   bins.get(id).push(i)
  }
  for(const [id,list] of bins){
   const pos=new Float32Array(list.length*9),col=new Float32Array(pos.length);
   const g=new T.BufferGeometry(),a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3();
   const special=id===3||id===4||id===8||id===9||id===5||id===2;
   for(let j=0;j<list.length;j++){
    const i=list[j],p=j*9;
    for(let c=0;c<3;c++){
     const ix=indices[i*3+c],base=p+c*3;
     pos[base]=xyz[ix];pos[base+1]=xyz[ix+v*2];pos[base+2]=-xyz[ix+v]
    }
    a.fromArray(pos,p);b.fromArray(pos,p+3).sub(a);d.fromArray(pos,p+6).sub(a);b.cross(d).normalize();
    if(b.y<-.01||Math.abs(b.y)<.01&&b.z<0)b.negate();
    const hemi=.59+.23*b.y-.09*b.x+.08*b.z;
    const sun=Math.max(0,-.675*b.x+.325*b.z+.663*b.y);
    const shade=level>=0&&a.z< -7.81&&b.y>.6&&level!==12?.73:1;
    const color=ci[i]*3;
    for(let c=0;c<3;c++){
     let val=palette[color+c]*shade*((.47+.063*c)*hemi+(.94-.094*c)*sun);
     if(id===3)val=val*.52+.015+.02*c;
     if(id===2)val+=.05+.065*c;
     if(id===7)val=palette[color+c]*1.16;
     val=Math.min(1,val*(2.19*val+.088)/(val*(2.06*val+.734)+.112));
     col[p+c]=col[p+c+3]=col[p+c+6]=val
    }
   }
   g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(col,3));
   const materialKey=level+':'+(special?id:'clay')+':'+(id===7?'land':'');
   if(!mats.has(materialKey))mats.set(materialKey,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));
   const object=new T.Mesh(g,mats.get(materialKey));scene.add(object);g.computeBoundingSphere();
   groups.push({object,level,id,detail:level===5&&(id>=5||id===21),base:pos})
  }
  await tick()
 }
 if(triangles!==218190)throw Error('Incomplete geometry');
 let prev=-1;
 let key,fill,mask='';
 function shadows(renderer){
  if(!renderer.isWebGLRenderer)return;
  const mapped=new Map();
  for(const {object:o,id,level} of groups){
   if(id===4||id===8)continue;
   if(!mapped.has(o.material))mapped.set(o.material,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,shadowSide:T.DoubleSide}));
   o.material=mapped.get(o.material);
   o.receiveShadow=true;o.castShadow=id!==7
  }
  key=new T.DirectionalLight(0xffecd6,1.28);
  fill=new T.AmbientLight(0xfffaff,2.56);scene.add(key,key.target,fill);
  key.castShadow=true;key.shadow.mapSize.set(1024,1024);
  renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.type=T.PCFSoftShadowMap
 }
 function positionLight(h,renderer){
  if(!key)return;
  // While orbiting, light stays in world space. Only rerecord depth when
  // moving floors or crossing between the campus, room and page scales.
  const zone=h.dist>12?0:h.dist>1.8?1:h.dist>.32?2:3;
  const code=zone+':'+Math.round(Math.min(8.6,Math.max(4.1,h.t))*10)+':'+Math.round(h.shift[6]*25)+':'+(h.t>15.3);
  if(mask===code)return;
  mask=code;
  const size=[20,8,.89,.19][zone],c=key.shadow.camera;
  key.target.position.set(zone?.268:0,zone?h.shift[5]+2.2:1,zone?-7.796:-3);
  key.position.copy(key.target.position).add(new T.Vector3(-.96,.947,.46).multiplyScalar(size*2));
  Object.assign(c,{left:-size,right:size,top:size,bottom:-size,near:size*.02,far:size*6});
  c.updateProjectionMatrix();key.shadow.bias=-.00025;key.shadow.normalBias=size*.0018;
  renderer.shadowMap.needsUpdate=true
 }
 const day=new T.Color(.723,.71,.688),blue=new T.Color(.019,.035,.073),white=new T.Color(1,1,1),night=new T.Color(.145,.26,.46);
 function light(h){
  if(prev===h.t)return;prev=h.t;
  const {t,shift,dist}=h,s=(a,b)=>smooth(a,b,t);
  const evening=s(3.6,7.3);
  sky.copy(day).lerp(blue,evening);
  scene.fog.color.copy(sky);scene.fog.near=dist*1.05;scene.fog.far=dist*1.94;
  for(const {object:o,level:l,id,detail} of groups){
   o.visible=(!detail||dist<7)&&(t<15.3||l===5||l===6);
   if(!o.visible)continue;
   const color=o.material.color;
   color.copy(white).lerp(night,evening);
   if(l<0&&id===7)color.lerp(new T.Color(.022,.045,.095),evening);
   if(l>=0)o.position.y=shift[l];
   if(id===3){
    const k=1-s(4.35+l*.023,5.99+l*.021);
    o.visible=k>.008;o.scale.y=Math.max(.001,k);o.position.y+=(l*.413+.052)*(1-k);
    color.lerp(new T.Color(4.6,2.65,1.14),s(3.9,4.94));
   }else if(l===5){
    color.lerp(new T.Color(1.24,.81,.52),s(4.65,7.12)).lerp(new T.Color(.92,.79,.68),h.inner);
    if(id===8)color.multiplyScalar(1.48);
    if(id===5)color.multiplyScalar(.57);
    if(id===21||id===0)color.multiplyScalar(1-.18*h.inner)
   }else if(id===4)color.lerp(new T.Color(1.5,.94,.37),evening)
  }
 }
 return {scene,light,groups,shadows,positionLight}
}
