// R33: a single canvas in the original film rectangle. No modal or scroll
// jump on takeover. Capture only a horizontal drag, preserving pan-y and seek.
globalThis.bindCamera=function({hero,story,video,player,portrait,load,loadWindow,windowSeat,legacy,reduce}){
 const get=id=>hero.querySelector('#'+id),cover=hero.querySelector('.cover'),stage=get('cine'),panel=get('cinePanel');
 const start=get('lvStart'),back=get('cineBack'),hint=get('cineNote'),next=get('cineGo'),dial=get('cineTime');
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),last=389/24;
 let job,world,camera,renderer,silk,frame=0,serial=0,tracing=false,active=false,busy=false;
 let turn=0,vel=0,zoom=1,center=0,clock=0,motion=0,drag=null,coast=false,presented=-1,opening=0,queuedTap=false;
 let route,home,returning=false,fast=false;
 let table,thread,bookmark,section;
 let introduced=false;
 const idleNote=()=> '试着抽出六楼，去窗边坐一会儿。';
 hint.textContent=idleNote();
 function cancelCue(){
  if(hero.classList.contains('findingRoof')){
   hero.classList.remove('findingRoof');route=null
  }
 }
 hero.addEventListener('pointerdown',cancelCue,true);
 hero.addEventListener('keydown',cancelCue,true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelCue()});
 addEventListener('scroll',()=>{if(hero.classList.contains('findingRoof')&&hero.getBoundingClientRect().top< -18)cancelCue()},{passive:true});
 const open=document.createElement('button');open.id='cineOpen';open.textContent='去窗边';panel.append(open);
 const style=document.createElement('link');style.rel='stylesheet';style.href='space/section.css?v=54';document.head.append(style);
 function unfold(){
  if(!active||returning||table.active)return;
  if(hero.getBoundingClientRect().top< -3)window.scrollTo({top:0,behavior:'instant'});
  cancelCue();
  if(clock>3.42){
   hero.classList.add('findingRoof');
   const saved={clock,turn,center,zoom};
   travel(2.82,()=>{bookmark=saved;unfold()},Math.min(1550,640+(clock-3)*82));return
  }
  opening=0;coast=false;route=null;drag=null;tracing=false;
  cancelAnimationFrame(frame);frame=0;
  hero.classList.remove('dragging');
  table.show(FilmLens.pose(clock,portrait).az+turn,!introduced);
  introduced=true
 }
 next.onclick=unfold;next.textContent='打开图书馆';
 const fit=()=>{
  const style=getComputedStyle(video).objectPosition.split(' ').map(x=>parseFloat(x)/100);
  return [video.videoWidth||(portrait?558:1104),video.videoHeight||(portrait?968:676),...style]
 };
 function dims(){
  if(!renderer)return;
  const w=hero.clientWidth,h=hero.clientHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75,Math.sqrt(2050000/(w*h))));
  renderer.setSize(w,h,fast)
 }
 function draw(){
  const w=hero.clientWidth,h=hero.clientHeight,p=FilmLens.pose(clock,portrait);
  if(!renderer.isWebGLRenderer){
   const moving=!!(tracing||route||coast||opening);
   if(moving!==fast){fast=moving;dims()}
  }
  const crop=fit(),sw=Math.max(w,h*crop[0]/crop[1]);
  const f=FilmLens.align(camera,p,w,h,turn,0,center,zoom,crop);
  world.light(p);world.positionLight(p,renderer);silk(p,camera,f,sw);
  renderer.render(world.scene,camera);
  dial.value=clock;dial.style.setProperty('--pct',clock/last*100+'%');
  hero.classList.toggle('nocturne',clock>3.95);
  const name=clock<4?'中轴广场':clock<8.6?'图书馆剖面':clock<13?'六楼阅览室':'书页';
  if(get('cineName').textContent!==name)get('cineName').textContent=name;
  open.hidden=clock<5.85;
  const action=clock<9?'去窗边':'回望广场';
  if(open.textContent!==action)open.textContent=action;
  dial.setAttribute('aria-valuetext',name+'，第 '+clock.toFixed(1)+' 秒');
 }
 async function prepare(){
  await Promise.all(['three.min','paper','lens','studio','thread','section','worktable','cine-0','cine-1','cine-2'].map(load));
  world=await loadStudio();silk=silkModel(world.scene);
  thread=world.scene.children.at(-1);camera=new THREE.PerspectiveCamera();
  const opts={alpha:false,antialias:true,powerPreference:'low-power'};
  const gl=stage.getContext('webgl2',opts)||stage.getContext('webgl',opts);
  renderer=gl?new THREE.WebGLRenderer({canvas:stage,context:gl,...opts}):paperView(stage);
  world.shadows(renderer);dims();
  table=bindSection({hero,panel,section:(section=librarySection(world,renderer,camera,thread)),reduce,loadWindow,windowSeat,
   speed:m=>{if(!renderer.isWebGLRenderer&&fast!==m){fast=m;dims()}},
   onReturn:()=>{
    const saved=bookmark;bookmark=null;
    if(saved){
     travel(saved.clock,()=>next.focus({preventScroll:true}),Math.min(1780,680+103*(saved.clock-clock)),saved.center);
     route.endTurn=saved.turn;route.endZoom=saved.zoom
    }else{draw();next.focus({preventScroll:true})}
   }
  });
  if(!busy&&hero.getBoundingClientRect().bottom>0&&!story?.active){clock=player.time;draw()}
  player.install(coverShot);
  story?.refresh()
 }
 function preload(){
  if(!job)job=prepare().catch(e=>{job=null;throw e});
  return job
 }
 if(video.requestVideoFrameCallback){
  function shown(now,meta){presented=meta.mediaTime;video.requestVideoFrameCallback(shown)}
  video.requestVideoFrameCallback(shown)
 }
 // Borrow the same model and camera as the interactive cutaway. No synthetic
 // clicks, scroll locks or controls are needed for the read-only scroll shot.
 let previewing=false,contextLost=false,poor=false,slowFrames=0;
 function endPreview(){
  if(!previewing)return;
  previewing=false;section.restore();
  hero.classList.remove('scrollModel')
 }
 function coverShot(seconds){
  if(contextLost||!renderer||!table||active||busy||story?.active)return false;
  endPreview();clock=seconds;turn=center=0;zoom=1;
  try{draw();return true}catch{return false}
 }
 function preview(f){
  if(f==null||f>72||f<1||poor||contextLost||active||busy||!table||!renderer?.isWebGLRenderer){
   endPreview();return false
  }
  const start=performance.now();
  try{
   if(!previewing){
    clock=2.82;turn=center=0;zoom=1;draw();section.remember();previewing=true
   }
   const S=FilmLens.smooth,az=FilmLens.pose(2.82,portrait).az;
   const narrow=1-S(.52,.95,hero.clientWidth/hero.clientHeight),pull=S(44,72,f);
   const model={enter:S(0,14,f),u:S(12,44,f),sel:f<44?-1:5,pull,
    az:az+(.14-az)*S(0,44,f)-(.53+.71*narrow)*pull,
    tilt:.82+.30*narrow*pull,zoom:1+.30*narrow*pull,seat:0};
   section.render(model,hero.clientWidth,hero.clientHeight);
   slowFrames=performance.now()-start>80?slowFrames+1:0;
   if(slowFrames>=2)poor=true;
   hero.classList.add('scrollModel');return true
  }catch{
   poor=true;endPreview();return false
  }
 }
 function warm(){
  if(hero.getBoundingClientRect().bottom>0)preload().catch(()=>player.install(false))
 }
 if(hero.getBoundingClientRect().bottom>0&&hero.getBoundingClientRect().top<=0)warm();
 video.addEventListener('playing',warm,{once:true});
 function tick(now){
  frame=0;if(!active||table.active)return;
  const dt=clamp((now-motion)/1000,0,.08);motion=now;
  if(route){
   if(!reduce&&now<route.at){schedule();return}
   const f=reduce?1:clamp((now-route.at)/route.ms,0,1),k=f*f*(3-2*f);
   clock=route.c+(route.to-route.c)*k;
   turn=route.a*(1-k)+(route.endTurn??0)*k;center=route.center+(route.dest-route.center)*k;
   zoom=(route.endZoom??1)*k+route.zoom*(1-k);
   if(f===1){const callback=route.done;route=null;draw();callback?.();return}
  }else{
   if(opening){
    const u=clamp((now-opening)/720,0,1);center=u*u*(3-2*u);
    if(u===1)opening=0;else if(u===0&&!coast){schedule();return}
   }
   if(coast&&!drag){
    const resistance=Math.exp(-6.3*dt);
    turn=clamp(turn+vel*(1-resistance)/6.3,-limit(),limit());
    vel*=resistance;coast=Math.abs(vel)>.012
   }
  }
  draw();
  if(route||coast||opening)schedule()
 }
 function schedule(){if(!frame&&!table?.active)frame=requestAnimationFrame(tick)}
 function travel(to,done,ms,dest=1){
  opening=0;coast=false;vel=0;
  route={c:clock,to,a:turn,center,dest,zoom,at:performance.now(),ms:ms||clamp(Math.abs(clock-to)*238,640,2580),done};
  schedule()
 }
 function limit(){return clock<8.7?1.01:clock<12?.36:.45}
 function reset(){
  cancelCue();bookmark=null;table?.hide();serial++;active=busy=returning=tracing=false;route=null;opening=0;drag=null;coast=false;
  cancelAnimationFrame(frame);frame=0;
  hero.classList.remove('handling','preparing','dragging','nocturne');
  panel.inert=true;for(const e of hiddenControls)e.inert=false;
  hero.classList.remove('quick');
  start.removeAttribute('aria-busy');hint.textContent=idleNote();
  if(panel.contains(document.activeElement))start.focus({preventScroll:true})
 }
 function resume(){
  const held=home?.held;
  reset();
  if(!story?.active&&!held&&!video.ended&&document.visibilityState!=='hidden'&&hero.getBoundingClientRect().bottom>8)player.play(true)
 }
 function release(){
  if(returning)return;
  if(!active){if(busy)resume();return}
  returning=true;drag=null;hero.classList.remove('dragging');
  const at=clock>=last-.07?0:Math.round(clock*24)/24;
  player.seekTo(at);
  travel(at,()=>{
   let finished=false;
   const ticket=serial;
   function finish(){
    if(finished||ticket!==serial)return;
    finished=true;video.removeEventListener('seeked',finish);
    reset();
    // Hold the matched video frame until the canvas has faded out.
    const id=serial;
    setTimeout(()=>{if(!story?.active&&serial===id&&!active&&!busy&&!document.hidden&&hero.getBoundingClientRect().bottom>10&&!document.querySelector('dialog[open]'))player.play(true)},reduce?0:230)
   }
   if(video.seeking){video.addEventListener('seeked',finish,{once:true});setTimeout(finish,850)}
   else finish()
  },at===0&&clock>12?1920:510,0)
 }
 const hiddenControls=[cover,get('movieStart'),hero.querySelector('.playbar'),hero.querySelector('.slip')];
 function fail(){
  reset();hint.textContent='暂时无法转动，仍可看完整影片';
  if(!story?.active&&!home?.held)player.play();
  start.textContent='走进图书馆';start.onclick=legacy
 }
 async function begin(tap=false,lead=false,storyFrame=null){
  if(active||busy||returning)return;
  // A short screen, keyboard focus or an earlier scroll can leave the
  // cover partly off screen. Align only on a deliberate control activation.
  if((lead||tap)&&hero.getBoundingClientRect().top< -3)window.scrollTo({top:0,behavior:'instant'});
  const key=++serial;
  endPreview();home={held:player.held};
  busy=true;queuedTap=tap;player.pause();
  start.setAttribute('aria-busy','true');hero.classList.add('preparing');
  hint.textContent='正在打开图书馆…';
  if(!renderer)setTimeout(()=>{if(key===serial&&busy)hint.textContent='正在载入建筑，可轻点取消'},1100);
  try{
   await preload();if(key!==serial)return;
   if(hero.getBoundingClientRect().bottom<80||document.querySelector('dialog[open]')){resume();return}
   clock=storyFrame!==null?2.82:player.virtual?player.time:clamp(presented>=0&&Math.abs(video.currentTime-presented)<.085?presented:Math.floor(video.currentTime*24)/24,0,last);
   turn=0;center=0;zoom=1;vel=0;coast=false;
   draw();
   active=true;busy=false;panel.inert=false;
   if(document.activeElement===start)back.focus({preventScroll:true});
   for(const e of hiddenControls)e.inert=true;
   hero.classList.toggle('quick',tracing);hero.classList.remove('preparing');hero.classList.add('handling');
   motion=performance.now();opening=reduce?0:motion+(tracing?45:255);
   if(reduce)center=1;
   if(drag){drag.a=0;drag.scale=limit();applyDrag(drag.x,drag.time)}
   if(storyFrame!==null){
    opening=0;introduced=true;
    table.show(FilmLens.pose(clock,portrait).az,false,storyFrame)
   }else if(queuedTap||lead){
    // The cover explicitly promises a lifted roof, even after a previous visit.
    if(lead)introduced=false;
    unfold()
   }else schedule()
  }catch(e){if(key===serial){console.warn('接管未完成',e);fail();legacy()}}
 }
 function hitLibrary(x,y){
   if(!active||clock>=5.85)return false;
   const r=stage.getBoundingClientRect();
   const ray=new THREE.Raycaster();
   ray.setFromCamera({x:2*(x-r.left)/r.width-1,y:1-2*(y-r.top)/r.height},camera);
   return !!ray.ray.intersectBox(new THREE.Box3(new THREE.Vector3(-5.13,0,-9.74),new THREE.Vector3(5.67,5.55+FilmLens.pose(clock,portrait).shift[12],-5.52)),new THREE.Vector3())
  }
 function applyDrag(x,t){
  const dx=(x-drag.startX)/Math.max(240,Math.min(hero.clientWidth,740));
  const scale=Math.min(1,drag.scale/.85),a=clamp(drag.a-dx*1.76*scale,-limit(),limit());
  const delta=t-drag.time;
  if(delta>0)vel=clamp(.34*vel+.66*(a-turn)*1000/Math.max(8,delta),-2.5,2.5);
  turn=a;schedule()
 }
 function down(e){
  if((story?.active&&!active)||table?.active||!e.isPrimary||e.button!==0||returning||busy||e.target.closest('button,a,input,.playbar,#cinePanel'))return;
  if(active){route=null;vel=0;coast=false}
  drag={id:e.pointerId,startX:e.clientX,startY:e.clientY,x:e.clientX,time:e.timeStamp,a:turn,scale:limit()};
  hero.setPointerCapture(e.pointerId)
 }
 function move(e){
  if(!drag||drag.id!==e.pointerId)return;
  const x=e.clientX,dx=Math.abs(x-drag.startX),dy=Math.abs(e.clientY-drag.startY);
  if(!tracing){
   if(Math.max(dx,dy)<6)return;
   if(dx<dy*1.15){drag=null;return}
   tracing=true;hero.classList.add('dragging');
   if(!active)begin()
  }
  if(active)applyDrag(x,e.timeStamp);
  drag.x=x;drag.time=e.timeStamp
 }
 function up(e){
  if(!drag||drag.id!==e.pointerId)return;
  const cancelled=e.type!=='pointerup';
  if(tracing&&!cancelled&&active&&!reduce&&e.timeStamp-drag.time<92){motion=performance.now();coast=true;schedule()}
  if(!cancelled&&!tracing){
   if(active&&hitLibrary(e.clientX,e.clientY))unfold();
   else if(!active&&!busy&&!player.problem){
    const r=hero.getBoundingClientRect(),u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height;
    if(player.time<4.25&&u>(portrait?.15:.44)&&u<(portrait?.88:.93)&&v>.12&&v<.6)begin(true)
   }
  }
  if(busy&&tracing&&!cancelled){
   const pending=drag;
   job?.then(()=>{if(active&&!drag){turn=clamp((pending.startX-pending.x)*1.45/Math.min(hero.clientWidth,740),-limit(),limit());schedule()}}).catch(()=>{})
  }
  drag=null;tracing=false;hero.classList.remove('dragging');if(active)schedule()
 }
 for(const [name,fn] of Object.entries({pointerdown:down,pointermove:move,pointerup:up,pointercancel:up,lostpointercapture:up}))hero.addEventListener(name,fn);
 hero.addEventListener('dragstart',e=>{if(!e.target.closest('a'))e.preventDefault()});
 document.addEventListener('keydown',e=>{
  if(!(active||busy)||returning||document.querySelector('dialog[open]'))return;
  if(table?.active){table.key(e);return}
  if(!e.repeat)cancelCue();
  if(e.key==='Escape')release();
  else if(active&&e.target!==dial&&['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();route=null;turn=clamp(turn+(e.key==='ArrowRight'?1:-1)*.09,-limit(),limit());schedule()
  }
 });
 start.onclick=()=>busy?resume():begin(false,true);back.onclick=release;
 open.onclick=()=>{
  if(returning)return;
  if(clock>=9)travel(1.45);
  else{
   const before=serial;
   // Stay over the selected model frame through load and after close.
   loadWindow().catch(()=>{});travel(11.4,()=>{if(before===serial&&active)windowSeat()},1180)
  }
 };
 dial.oninput=()=>{if(!returning){cancelCue();route=null;coast=false;clock=+dial.value;turn=0;zoom=1;schedule()}};
 for(const b of panel.querySelectorAll('[data-frame]'))b.onclick=()=>{if(!returning)travel(+b.dataset.frame)};
 new ResizeObserver(()=>{if(renderer){dims();if(table?.active)table.resize();else if(active)schedule();else story?.refresh()}}).observe(hero);
 new IntersectionObserver(entries=>{if(!entries[0].isIntersecting&&(busy||active))reset()}).observe(hero);
 stage.addEventListener('webglcontextlost',e=>{e.preventDefault();contextLost=true;endPreview();story?.refresh();if(active||busy)fail()});
 stage.addEventListener('webglcontextrestored',()=>{contextLost=false;story?.refresh();start.textContent='提起屋顶';start.onclick=()=>begin(false,true);if(renderer)dims()});
 story?.connect({preview,warm,active:()=>active||busy,reset,take:f=>begin(true,false,f),picked:()=>table?.picked});
 return ()=>active||busy
}
