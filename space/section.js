// Temporary pose of the film scene. The shot we interrupted is restored verbatim.
globalThis.librarySection=function(world,renderer,cam,thread){
 const T=THREE,{sin,cos,min,max,PI}=Math,S=FilmLens.smooth;
 const mix=(a,b,t)=>a+(b-a)*t, vec=(...a)=>new T.Vector3(...a);
 const scene=world.scene,stack=world.groups,levels=[],ray=new T.Raycaster(),pick=[];
 const ink=new T.Color(.008,.019,.043),moon=new T.Color(.31,.49,.72),amber=new T.Color(1.52,.94,.42);
 const startCam=cam.clone(),startSky=scene.background.clone();
 const scratch=vec(),target=vec(),eye=vec(),aim=new T.Quaternion(),view=new T.Matrix4();
 let snapshot,oldSilk,oldFog,w,h,focus,ratio;
 const gap=[],pitch=.413,X=.268,Z=-7.65;
 for(const {object,level,id} of stack){
  if(level>=0&&level<12&&id===0){levels[object.id]=level;pick.push(object)}
 }
 // A reading lamp on the real book. Precompute once per mesh, updating
 // the existing buffer in place so the film materials and GPU allocation survive.
 const lights=new Map();
 function lamp(o,k,id){
  if(!k&&!lights.has(o))return;
  const a=o.geometry.attributes.color,d=a.array;
  if(!lights.has(o)){
   const base=d.slice(),lit=d.slice(),pos=o.geometry.attributes.position.array;
   for(let i=0;i<d.length;i+=9){
    const x=(pos[i]+pos[i+3]+pos[i+6])/3-X,z=(pos[i+2]+pos[i+5]+pos[i+8])/3+7.796;
    const r=x*x+z*z*1.7,t=Math.exp(-r*.75),w=Math.exp(-r*10);
    for(let j=i;j<i+9;j+=3){
     lit[j]*=.118+1.19*t+.76*w;
     lit[j+1]*=.24+.52*t+.42*w;
     lit[j+2]*=.468-.13*t+.14*w;
     if(id===8||id===4){lit[j]+=.8;lit[j+1]+=.38;lit[j+2]+=.065}
    }
   }
   lights.set(o,{base,lit,step:0})
  }
  const b=lights.get(o);if(b.step===k)return;
  b.step=k;
  if(!k)d.set(b.base);
  else if(k===1)d.set(b.lit);
  else for(let i=0;i<d.length;i++)d[i]=mix(b.base[i],b.lit[i],k);
  a.needsUpdate=true
 }
 function remember(){
  oldSilk=thread.visible;oldFog=[scene.fog.near,scene.fog.far];
  startCam.copy(cam);startSky.copy(scene.background);
  snapshot=stack.map(({object:o})=>({p:o.position.clone(),s:o.scale.clone(),c:o.material.color.clone(),v:o.visible}))
 }
 function restore(){
  stack.forEach(({object:o},i)=>{
   lamp(o,0);const b=snapshot[i];o.position.copy(b.p);o.scale.copy(b.s);o.material.color.copy(b.c);o.visible=b.v
  });
  cam.copy(startCam);thread.visible=oldSilk;scene.background.copy(startSky);scene.fog.color.copy(startSky);
  [scene.fog.near,scene.fog.far]=oldFog;
  if(renderer.shadowMap)renderer.shadowMap.needsUpdate=true
 }
 // Normalize the delayed opening of each joint to keep the roof attached to the pointer.
 function joints(u){
  let n=0;gap[0]=0;
  for(let i=1;i<=12;i++){
   // At a shallow opening, let a little more light escape above the reading room.
   // The total rise stays unchanged so a hand can take over mid-gesture.
   const early=1-S(.28,.73,u);
   const weight=i===6?1.35+early*2.5:i===5?1.35+early*1.3:1;
   n+=(.16+.84*S(0,.63,u-.035*(12-i)))*weight;
   gap[i]=n
  }
  const distance=u*(10+min(8,max(0,1/ratio-1)*7));
  for(let i=1;i<=12;i++)gap[i]*=distance/n;
  return 5.53+distance
 }
 function project(x,y,z){
  scratch.set(x,y,z).project(cam);
  return [(1+scratch.x)*w/2,(1-scratch.y)*h/2]
 }
 // Rebase the original book, pencil, cup and notebooks onto the south-facing desk.
 const page={angle:1.46,scale:10,frame:aspect=>Math.max(.075,.069/aspect)};
 function reading(){
  const coords=[],colors=[];
  for(const {object:o,level,id,base:a} of stack){
   if(level!==5||![21,11,9].includes(id))continue;
   const tint=o.material.color,c=o.geometry.attributes.color.array;
   for(let i=0;i<a.length;i+=9){
    let onPage=true;
    for(let j=i;j<i+9;j+=3){
     if(Math.abs(a[j]-X)>.095||Math.abs(a[j+2]+7.796)>.078||
        a[j+1]<2.197-1e-5||a[j+1]>2.223){onPage=false;break}
    }
    if(!onPage)continue;
    for(let j=i;j<i+9;j+=3){
     coords.push((X-a[j])*10,(a[j+1]-2.197)*10,-.33-(a[j+2]+7.796)*10);
     colors.push(c[j]*tint.r,c[j+1]*tint.g,c[j+2]*tint.b)
    }
   }
  }
  return {...page,coords,colors,center:[0,.0585,-.33]}
 }
 function pose(state,width,height){
  w=width;h=height;ratio=w/h;
  let {u,az,sel,zoom,pull,enter,seat,tilt}=state;
  const H=joints(u),a=az*(1-seat),el=mix(mix(.26,.135,u),tilt,pull);
  const d=6*S(0,.83,pull),l=max(0,sel),levelY=l*pitch+gap[l];
  const dx=d*sin(az),dz=d*cos(az);
  const span=max(10.2+7.23*u, H+1.9);
  // Leave lower floors above the touch controls on tall screens. Keep
  // the top of the travel reachable as the view pulls back.
  const compact=ratio<1.31||w<=1040;
  const margin=compact?(h<750?.102:.076):0;
  const wide=max(span/(.726-margin),13.7/ratio),close=max(9.8,13.15/ratio)/zoom;
  const start=mix(wide,close,S(.15,1,pull));
  const frame=start*Math.pow(page.frame(ratio)/start,seat);
  const dist=frame*mix(2.5,1.44,seat);
  focus=[X+dx,levelY+.13785,-7.796+dz];
  target.set(X,H*.5,Z).lerp(scratch.set(...focus),S(0,.94,pull));
  eye.set(sin(a)*cos(el),sin(el),cos(a)*cos(el)).multiplyScalar(dist).add(target);
  aim.setFromRotationMatrix(view.lookAt(eye,target,cam.up));
  cam.position.copy(startCam.position).lerp(eye,enter);
  cam.quaternion.copy(startCam.quaternion).slerp(aim,enter);
  cam.aspect=ratio;cam.fov=mix(startCam.fov,360/PI*Math.atan(frame/(2*dist)),enter);
  cam.near=mix(startCam.near,dist*.002,enter);cam.far=max(startCam.far,dist*5);
  cam.updateProjectionMatrix();
  const m=cam.projectionMatrix.elements,n=startCam.projectionMatrix.elements;
  m[8]=mix(n[8],ratio<1&&pull<1?.053*u*(1-pull):0,enter);
  m[9]=mix(n[9],mix(.188-(.134+margin*.89)*u,0,pull),enter);
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();cam.updateMatrixWorld();
  return {dx,dz,H,dist,roof:project(X,H,Z),desk:project(...focus)}
 }
 function render(state,width,height){
  const p=pose(state,width,height),{sel,pull,enter,u,seat}=state;
  const out=S(0,.72,pull),sky=scene.background.copy(startSky).lerp(ink,enter);
  scene.fog.color.copy(sky);scene.fog.near=mix(oldFog[0],p.dist*1.18,enter);scene.fog.far=mix(oldFog[1],p.dist*1.69,enter);
  thread.visible=false;
  for(let i=0;i<stack.length;i++){
   let {level:l,id,object:o,detail}=stack[i],b=snapshot[i],chosen=l===sel&&l>=0;
   if(l===5)lamp(o,chosen?Math.round(14*S(.15,.86,pull)*(1-.73*S(.54,1,seat)))/14:0,id);
   let pane=id===3?1-S(0,.28,u+.009*(l-11)):1;
   o.visible=enter===0?b.v:l<0?out<.97:(!detail||chosen&&pull>.18)&&(chosen||out<.999)&&pane>.001;
   if(!o.visible)continue;
   let c=o.material.color;
   if(l<0){
    c.setRGB(.057,.094,.16).lerp(ink,out);
    if(id===4)c.setRGB(1,.62,.25).multiplyScalar(1-out);
    if(id===7)c.copy(ink);
   }else{
    o.position.set(chosen?p.dx:0,mix(b.p.y,gap[l]+(1-pane)*(l*pitch+.052),enter),chosen?p.dz:0);
    o.scale.y=mix(b.s.y,pane,enter);
    c.copy(moon);
    if(id===4)c.setRGB(1.29,.84,.42);
    if(id===3)c.setRGB(.41,.66,.94);
    if(l===5)c.lerp(amber,.32+.68*S(0,.29,u));
    if(l===12&&state.invite)c.lerp(amber,.52*S(0,.12,u)*(1-S(.12,.31,u)));
    if(chosen){
     c.lerp(scratchColor.setRGB(1.05,.94,.8),out);
     if(id===8||id===21)c.multiplyScalar(1.4);
     if(id===5)c.multiplyScalar(.65)
    }else c.multiplyScalar(1-.94*out)
   }
   c.lerp(b.c,1-enter)
  }
  if(renderer.shadowMap)renderer.shadowMap.needsUpdate=true;
  renderer.render(scene,cam);
  const floors=gap.map((y,i)=>project(X,i*pitch+y+.16,Z));
  // The filament runs around the moving floors, behind the core on the far side.
  const silk=[];
  if(u>0&&pull<1){
   for(let i=0;i<=144;i++){
    const level=i/12,k=Math.floor(level),t=level-k;
    const a=level*PI/3-PI/6+u*1.2;
    const y=level*pitch+mix(gap[k],gap[min(k+1,12)],t)+.18;
    const v=project(X+5.66*sin(a),y,Z+2.12*cos(a));
    silk.push((i&&cos(a-state.az)>-.18?'L':'M')+v[0].toFixed(1)+' '+v[1].toFixed(1))
   }
  }
  // The leader follows a point on the lit sixth slab, in the camera's own space.
  const lampEnd=state.invite?project(X+3.8,5*pitch+gap[5]+.16,Z+.62):null;
  return {...p,floors,lampEnd,silk:silk.join(' ')}
 }
 const scratchColor=new T.Color();
 function hit(x,y){
  ray.setFromCamera({x:x*2/w-1,y:1-y*2/h},cam);
  const first=ray.intersectObjects(pick,false)[0];
  return first?levels[first.object.id]:-1
 }
 function lift(state,y){
  let lo=0,hi=1;
  for(let i=0;i<12;i++){
   let u=(lo+hi)*.5;
   if(pose({...state,u},w,h).roof[1]>y)lo=u;else hi=u
  }
  return hi<.001?0:lo>.999?1:(lo+hi)/2
 }
 return {remember,restore,render,hit,lift,reading,page}
}
