/* Demand-rendered view. Only load after the reader enters the campus. */
globalThis.openLiving=function(root,leave,initial=0,reading=null){
 const T=THREE,el=id=>root.querySelector('#'+id),canvas=el('livingCanvas');
 const opts={antialias:true,alpha:true,powerPreference:'low-power'};
 const context=canvas.getContext('webgl2',opts)||canvas.getContext('webgl',opts);
 const renderer=context?new T.WebGLRenderer({canvas,context,...opts}):paperView(canvas);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(44,1,.08,1200);
 const sun=new T.DirectionalLight(0xffdfad,2.15),sky=new T.HemisphereLight(0xfffafa,0xffecd1,1.54);
 sun.target.position.set(321,0,-398);sun.position.set(212,93,-315);
 Object.assign(sun.shadow.camera,{left:-101,right:101,top:105,bottom:-105,near:2,far:340});
 sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.12;sun.shadow.bias=-.00035;
 sun.castShadow=true;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 renderer.shadowMap.autoUpdate=false;
 scene.add(sky,sun,sun.target);scene.fog=new T.FogExp2(0xffebcc,.0037);
 const m=makeFolio(scene,reading),v=(...p)=>new T.Vector3(...p),mix=T.MathUtils.lerp;
 const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>x*x*(3-2*x);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const fogDay=new T.Color(0xffeed9),fogNight=new T.Color(0x24354c);
 const gradEntry=!reading&&root.dataset.gradEntry==='yes'&&root.dataset.windowEntry==='yes';
 const p={orbit:-.31,open:0,seat:initial,inside:0,year:0,gaze:reading&&!reduce?0:1};
 let page=0,raf=0,last='',touch,dead=false,dirty=true;
 const close=root.querySelector('.close'),ordinaryClose=close.onclick;
 let withdrawing=false,crossing=false,chosen=initial;
 const light=el('lvLight');
 p.distance=0;p.shutter=0;p.print=0;
 // Reverse the sightline across the sill. Track the actual bay until the
 // camera comes to rest on the square, behind the two graduates.
 function exterior(){
  const bay=m.lights[Math.round(p.seat)],a=p.orbit,k=p.distance;
  const point=bay.position.clone(),wide=camera.aspect;
  const near=point.clone().add(v(0,.07,Math.max(7.6,8.8/wide)).applyQuaternion(bay.quaternion));
  const radius=103+5*clamp(1-wide);
  const far=v(321+radius*Math.sin(a),3.3,-434+radius*Math.cos(a));
  camera.position.lerpVectors(near,far,k);
  camera.position.y+=6*Math.sin(Math.PI*k);
  const amount=ease(k);
  const target=v(322,17.8,-432);
  target.x=mix(point.x,322,Math.min(1,wide*1.28));
  // The towers span about half the alumni photograph. Centre them before
  // the night view dissolves into the actual print on the following page.
  target.lerp(v(326,33.5,-432),p.print);
  camera.lookAt(point.clone().lerp(target,amount));
  camera.fov=mix(36,mix(48,60,clamp(1.5-wide)),amount);
  if(p.print){
   const width=Math.min(1.48*wide,1.32);
   const fov=360/Math.PI*Math.atan(87/(2*(radius-7)*.455*width));
   camera.fov=mix(camera.fov,fov,p.print)
  }
  camera.updateProjectionMatrix();camera.updateMatrixWorld();
  const pt=point.project(camera);
  const span=Math.max(1,root.clientHeight*4.36/(camera.position.distanceTo(bay.position)*2*Math.tan(camera.fov*Math.PI/360)));
  light.style.setProperty('left',(pt.x+1)*50+'%');
  light.style.setProperty('top',(1-pt.y)*50+'%');
  light.style.setProperty('--bay',span+'px')
 }
 function changeSide(to){
  crossing=true;touch=null;canvas.style.cursor='';
  const out=to===3;
  light.hidden=true;el('lvPanel').inert=true;
  root.dataset.gaze='turn';
  const arrive=()=>{
   crossing=false;root.dataset.gaze='out';el('lvPanel').inert=false;
   if(out)light.hidden=false;
   root.dataset.look=out?'square':'desk'
  };
  const cut=()=>{
   page=to;
   p.inside=p.open=out?0:1;p.seat=chosen;
   p.year=out?1:+el('lvRange').value/100;p.orbit=0;
   p.distance=0;
   ui();
   if(out)animate({shutter:0},290,()=>animate({distance:1},2150,arrive,250));
   else animate({shutter:0},390,arrive)
  };
  if(out)animate({shutter:1},240,cut);
  else animate({distance:0},1120,()=>animate({shutter:1},210,cut))
 }
 // Both camera lenses are evaluated in desk coordinates. The down-facing
 // first frame coincides with the film's copy of the page even in portrait.
 function lookUp(){
  const k=p.gaze;
  const dist=reading.frame(camera.aspect)*reading.scale*1.44;
  const pivot=v(...reading.center),eye=pivot.clone().add(v(0,dist*Math.sin(reading.angle),-dist*Math.cos(reading.angle)));
  m.desk.localToWorld(pivot);m.desk.localToWorld(eye);
  const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(eye,pivot,camera.up));
  camera.position.lerp(eye,1-k);
  camera.quaternion.slerp(q,1-k);
  camera.fov=mix(360/Math.PI*Math.atan(.5/1.44),camera.fov,k)
 }
 function render(){
  if(dead)return;
  const wide=camera.aspect,zoom=Math.max(1,1.19/wide),t=p.open,s=p.inside,u=p.seat,n=p.year;
  const focus=v(323,16,-400).lerp(v(323,39,-441),t);
  const a=p.orbit+.05*t,r=mix(166,144+16*clamp(1-wide),t)*Math.pow(zoom,.64);
  const pos=focus.clone().add(v(Math.sin(a)*r,r*mix(.55,.43,t),Math.cos(a)*r));
  const x=mix(m.seats[0][0],m.seats[1][0],u),z=mix(m.seats[0][1],m.seats[1][1],u);
  const y=23.55;
  m.desk.position.set(x+(321-x)*.015,y-.92,z+.43);
  // At the desk the eye looks south. Ease the turn while above the cornice.
  const eye=v(x,y+(reading?.135:0),z-1.09);m.desk.rotation.y=Math.atan2(321-x,-361-eye.z)*.6;
  const bend=Math.sin(s*Math.PI);
  camera.position.copy(pos).lerp(eye,s).add(v(-37*bend,24*bend,-29*bend));
  const view=v(321,1,-361).sub(eye).normalize();
  camera.lookAt(focus.lerp(eye.clone().addScaledVector(view,35),s).add(v(20*bend,-16*bend,0)));
  camera.fov=mix(43,mix(47,65,clamp(1.6-wide)),s);
  if(reading&&p.gaze<1)lookUp();
  camera.updateProjectionMatrix();
  if(reading&&s>.92){camera.projectionMatrix.elements[9]-=.17*p.gaze*ease(clamp((s-.92)/.08));camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()}
  if(reading){
   if(page===3)exterior();
   root.style.setProperty('--shutter',p.shutter)
  }
  m.skin.visible=t<.32;m.veil.opacity=clamp(1-t/.32);
  m.section.visible=t>.06&&s<.82;
  m.slabs.forEach((o,i)=>{o.position.y=i*(4.2+3.18*t)+(i>5?6*t:0);o.position.z=i===5?12*t:0});
  m.desk.visible=s>.93;
  m.mark.position.set(x,m.slabs[5].position.y+.55,z+m.slabs[5].position.z-2.5);
  if(m.desk.visible)m.shade?.(n);
  m.people.visible=n<.74;
  m.groups.forEach((g,i)=>{g.visible=n<(i+1)*.043});
  
  m.pair.visible=n>=.74;
  m.glow.visible=n>.44;m.lamps.visible=n>.41&&m.skin.visible;
  m.lights.forEach((b,i)=>b.visible=i===Math.round(u));
  sun.intensity=2.1*(1-n)+.14;sky.intensity=1.35*(1-n)+.57;
  sky.color.set(0xfffaff).lerp(new T.Color(0x889bc7),n);
  sky.groundColor.set(0xffebce).lerp(new T.Color(0x84604a),n);
  scene.fog.color.copy(fogDay).lerp(fogNight,n);
  scene.fog.density=mix(.00148,.0019,n);
  root.style.setProperty('--night',n);
  const key=[m.skin.visible,m.section.visible,m.desk.visible,t.toFixed(1),n.toFixed(1)].join();
  if(last!==key||dirty){renderer.shadowMap.needsUpdate=true;last=key;dirty=false}
  renderer.render(scene,camera);
 }
 function size(){
  const w=root.clientWidth,h=root.clientHeight;if(!w||!h)return;
  camera.aspect=w/h;renderer.setPixelRatio(Math.min(devicePixelRatio,1.75,Math.sqrt(2100000/w/h)));
  renderer.setSize(w,h,false);render()
 }
 const observer=new ResizeObserver(size);observer.observe(root);
 function animate(to,ms=850,finish,delay=0){
  cancelAnimationFrame(raf);const start=performance.now()+(reduce?0:delay),from={...p};
  function frame(now){
   if(dead)return;
   if(now<start&&!reduce){raf=requestAnimationFrame(frame);return}
   const k=reduce?1:clamp((now-start)/ms);
   for(let key in to)p[key]=mix(from[key],to[key],ease(k));
   if(reading&&page===2&&'year' in to&&!withdrawing){
    el('lvRange').value=Math.round(p.year*100);timeLabel()
   }
   render();raf=k<1?requestAnimationFrame(frame):0;
   if(k===1)finish?.()
  }
  frame(start)
 }
 function ui(){
  const name=['沿中轴回到下沙','把六楼抽出来','从这扇窗望出去','有一盏灯，是你留的'][page];
  el('lvHeading').textContent=name;
  el('lvNum').textContent=reading&&page===2?'六楼 · '+(Math.round(p.seat)?'东窗':'西窗'):'0'+(page+1)+'   /   04';
  el('lvPrev').hidden=!page;
  el('lvNext').textContent=['展开图书馆','坐到窗边','退回广场','翻开第一张照片'][page]+'　→';
  el('lvSeats').hidden=page!==1&&page!==2;el('lvTime').hidden=page!==2;
  el('lvHint').textContent=['左右拖动，绕着广场看一看','六楼 · 选一个靠窗的位子','左右拖动换座，滑动年份看五年后','从前坐过的位子，今晚还亮着。'][page];
  for(let i=0;i<2;i++)el('lvSeat'+i).setAttribute('aria-pressed',Math.round(p.seat)===i);
  if(reading&&page===3){
   const side=Math.round(p.seat)?'东窗':'西窗';
   el('lvNum').textContent='世纪广场 · 夜';
   el('lvHeading').textContent='那扇窗还亮着';
   el('lvHint').textContent='轻点那盏灯，回到刚才的座位';
   light.setAttribute('aria-label','回到六楼'+side);
   light.querySelector('span').textContent='六楼 · '+side
  }
  timeLabel()
 }
 function timeLabel(){
  const yr=+el('lvRange').value;
  if(gradEntry&&page===2){
   el('lvHint').textContent=yr>=50?'往左拖，回到入学那天':'往右拖，回到毕业那晚';
   el('lvNum').textContent='六楼 · '+(Math.round(p.seat)?'东窗':'西窗');
  }
  if(reading&&page===2)el('lvHint').textContent=yr<50?'轻点书页，看五年后　·　左右拖动换座':'轻点书页，回到校庆　·　左右拖动换座';
  el('lvRange').style.setProperty('--pct',yr+'%');
  el('lvCaption').textContent=yr<25?'2022 · 大一那年，我在这里分到一块蛋糕。':yr<78?'五年里，我从这里望出去多少次？':'2027 · 想象中，我们在原地拍了毕业照。'
 }
 function go(to){
  if(withdrawing||crossing)return;
  if(reading&&((page===2&&to===3)||(page===3&&to===2))){changeSide(to);return}
  if(reading&&page===2&&to===1){goBack();return}
  if(to===4){
   if(!reading){leave('photo');return}
   crossing=true;touch=null;
   const angle=p.orbit;
   leave('photo',k=>{
    if(dead||p.print===k)return;
    p.orbit=angle*(1-k);p.print=k;m.dimThread(ease(clamp(k*1.16)));render()
   });
   return
  }
  page=to;ui();
  const targets={open:to===1||to===2?1:0,inside:to===2?1:0,year:to===3?1:to===2?+el('lvRange').value/100:0,seat:Math.round(p.seat)};
  if(to===3)targets.orbit=-.14;
  animate(targets,to>=2?1390:960)
 }
 function goBack(){
  if(withdrawing||dead)return;
  if(crossing||page!==2||p.inside<.99||reduce){leave();return}
  withdrawing=true;touch=null;root.dataset.gaze='back';
  el('lvPanel').inert=true;
  animate({gaze:0,year:0,seat:Math.round(p.seat)},Math.max(240,920*p.gaze),()=>leave())
 }
 function cancel(e){e.preventDefault();goBack()}
 function sit(i){
  if(withdrawing||crossing)return;
  chosen=i;
  if(raf){p.seat=i;go(page);return}
  animate({seat:i},620,ui);
  for(let j=0;j<2;j++)el('lvSeat'+j).setAttribute('aria-pressed',i===j)
 }
 if(reading)light.onclick=()=>{if(page===3)go(2)};
 el('lvNext').onclick=()=>go(page+1);el('lvPrev').onclick=()=>go(page-1);
 el('lvSeat0').onclick=()=>sit(0);el('lvSeat1').onclick=()=>sit(1);
 el('lvRange').oninput=e=>{p.year=e.target.value/100;if(raf){cancelAnimationFrame(raf);raf=0;p.inside=p.open=1;if(reading)p.seat=chosen}ui();render()};
 // Pick on the plane of the bound pages. The window, cup and notebooks
 // remain free for orbit/seat gestures even after a resize or seat change.
 function onBook(e){
  if(!reading||page!==2||p.gaze<1||p.inside<.99)return false;
  const box=canvas.getBoundingClientRect(),ray=new T.Raycaster();
  ray.setFromCamera({x:2*(e.clientX-box.left)/box.width-1,y:1-2*(e.clientY-box.top)/box.height},camera);
  ray.ray.applyMatrix4(m.desk.matrixWorld.clone().invert());
  const c=reading.center,hit=ray.ray.intersectPlane(new T.Plane(v(0,1,0),-c[1]),v());
  return hit&&Math.abs(hit.x-c[0])<.39&&Math.abs(hit.z-c[2])<.32
 }
 function orbit(angle){
  const limit=reading&&page===3?.48:.95;
  return T.MathUtils.clamp(angle,-limit,limit)
 }
 canvas.onpointerdown=e=>{
  if(!e.isPrimary||raf||withdrawing||crossing)return;
  canvas.setPointerCapture(e.pointerId);touch={x:e.clientX,y:e.clientY,seat:p.seat,a:p.orbit,book:onBook(e)}
 };
 canvas.onpointermove=e=>{
  if(!e.isPrimary)return;
  if(!touch){
   if(reading)canvas.style.cursor=!raf&&onBook(e)?'pointer':'';
   return
  }
  if(touch.book){
   if(Math.hypot(e.clientX-touch.x,e.clientY-touch.y)<8)return;
   touch.book=false
  }
  const dx=(e.clientX-touch.x)/Math.min(570,canvas.clientWidth);
  if(page===2){p.seat=clamp(touch.seat+dx*1.8);ui()}
  else p.orbit=orbit(touch.a-dx*1.65);
  render()
 };
 canvas.onpointerup=canvas.onpointercancel=e=>{
  if(!touch||!e.isPrimary)return;
  if(touch.book&&e.type==='pointerup'&&Math.hypot(e.clientX-touch.x,e.clientY-touch.y)<8){
   const year=p.year<.5?1:0;
   animate({year},Math.max(650,2350*Math.abs(year-p.year)))
  }else if(page===2)sit(Math.round(p.seat));
  else if(page===0&&Math.abs(e.clientX-touch.x)<6&&e.type==='pointerup')go(1);
  touch=null
 };
 canvas.onkeydown=e=>{
  if(crossing||withdrawing||p.gaze<1||!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();const d=e.key==='ArrowLeft'?-1:1;
  if(page===2)sit(d===1?1:0);else {p.orbit=orbit(p.orbit+d*.15);render()}
 };
 el('lvRange').value=0;
 if(reading){
  page=2;p.open=p.inside=1;
  root.dataset.gaze='page';el('lvPanel').inert=true;
  close.onclick=goBack;root.addEventListener('cancel',cancel);
  close.setAttribute('aria-label','返回六楼模型');
  if(reading.storyFrame!=null){
   p.year=FilmLens.smooth(120,148,reading.storyFrame);
   el('lvRange').value=Math.round(100*p.year);
   p.gaze=FilmLens.smooth(96,120,reading.storyFrame)
  }
  ui();size();
  animate({gaze:1},Math.max(1,1610*(1-p.gaze)),()=>{
   root.dataset.gaze='out';el('lvPanel').inert=false
  },reading.storyFrame==null?410:0)
 }else if(gradEntry){
  // Begin at the window, on the same evening as the illustrated print.
  p.year=1;el('lvRange').value=100;
  p.open=p.inside=1;page=2;ui();size()
 }else if(root.dataset.arrival==='cine'){
  p.open=p.inside=1;page=2;ui();size()
 }else{ui();size();if(initial!==0||root.dataset.windowEntry==='yes')go(2)}
 return ()=>{
  if(reading)canvas.style.cursor='';
  dead=true;observer.disconnect();cancelAnimationFrame(raf);
  if(reading){
   light.hidden=true;light.onclick=null;root.style.setProperty('--shutter',0);
   close.onclick=ordinaryClose;close.setAttribute('aria-label','回到原页');
   root.removeEventListener('cancel',cancel);delete root.dataset.gaze;delete root.dataset.look;el('lvPanel').inert=false
  }
  scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});
  sun.shadow.dispose();renderer.dispose()
 }
}
