// Frame numbers correspond to render.cjs. Seeking is strictly driven by
// viewport position. No scroll locks, snap points or intercepted wheel/touch.
window.bindStory=function({hero,player,video,slow}){
 const $=id=>document.getElementById(id),opening=$('opening'),walk=$('walk'),photo=$('photo');
 const root=document.documentElement,action=$('flowAction'),next=$('flowNext'),resume=$('flowOn');
 const clip=$('flowFilm'),paper=$('flowStill'),ctx=paper.getContext('2d');
 if(!ctx||!CSS.supports('position','sticky'))return;
 const clamp=n=>Math.max(0,Math.min(1,n)),smooth=n=>clamp(n)**2*(3-2*clamp(n));
 const scenes=[
  [0,'下沙 · 图书馆','屋顶下，藏着十二层光。','提起屋顶'],
  [43,'六楼 · 阅览室','你常坐的，是哪一层？','抽出六楼'],
  [62,'六楼 · 西窗','靠窗的位子还空着。','转动六楼'],
  [85,'2022 · 校庆那天','从这里，能看见大圆盘。','坐到窗边'],
  [130,'2022 — 2027 · 想象','一晃，我们也毕业了。','拨动时间'],
  [156,'世纪广场 · 夜','那扇窗还亮着。','回到窗边'],
  [187,'世纪广场 · 夜','后来，有人又站回这里。','翻开合影']
 ];
 const followFrames=CampusMotion.rail();
 let hooks,wide,atlas,cell=-1,goal=0,frame=0,raf=0,scene=-1,idle=0;
 let visible=false,playing=false,lastY=scrollY,ready=false,scale=0;
 // The scroll timeline never waits for a video play(), media permission or
 // keyframe seek. Keep a bounded window of the original 201 model renderings.
 const pages=new Map();
 let serial=0,decoded=-1,last=-1,pending=-1,seeModel=false;
 function refresh(){
  if(visible&&!raf)raf=requestAnimationFrame(draw)
 }
 function requestPage(i){
  if(i<0||i>13||pages.has(i))return;
  const image=new Image(),id=serial;
  pages.set(i,image);image.decoding='async';
  image.onload=()=>{if(id===serial&&pages.get(i)===image)refresh()};
  image.onerror=()=>{if(id===serial)pages.set(i,null)};
  image.src='space/travel/'+(wide?'wide':'tall')+'-'+String(i).padStart(2,'0')+'.webp'
 }
 function windowAt(n){
  const slot=Math.floor(n/15);
  requestPage(slot);
  const dir=goal<frame?-1:1;
  requestPage(slot+dir);requestPage(slot-dir);
  if(visible)requestPage(slot+dir*2);
  for(const i of pages.keys())if(Math.abs(i-slot)>2)pages.delete(i)
 }
 function loadFrames(){
  const landscape=hero.clientWidth/hero.clientHeight>=.93;
  if(wide===landscape)return;
  wide=landscape;ready=false;cell=decoded=last=pending=-1;serial++;pages.clear();
  walk.classList.remove('videoFrame');
  const base='space/story-'+(wide?'wide':'tall');
  const sheet=atlas=new Image();
  sheet.onload=()=>{if(atlas===sheet){refresh()}};
  sheet.src=base+'.webp?v=64';
  requestPage(Math.floor(goal/15));
  if(clip.canPlayType('video/mp4')&&!navigator.connection?.saveData){
   clip.muted=clip.defaultMuted=clip.playsInline=true;
   clip.preload='metadata';clip.src=base+'.mp4';clip.load()
  }
 }
 function still(n){
  const i=Math.floor(n/15),img=pages.get(i);
  if(img?.complete&&img.naturalWidth){
   if(last===n)return;
   const w=img.naturalWidth/5,h=img.naturalHeight/3,k=n%15;
   if(paper.width!==w||paper.height!==h){paper.width=w;paper.height=h}
   ctx.drawImage(img,k%5*w,Math.floor(k/5)*h,w,h,0,0,w,h);last=n;cell=-1;
  }else if(atlas?.naturalWidth){
   // Only during first network paint. A missing sheet is never a prerequisite
   // for the real cutaway or for full-resolution video seeks.
   const k=Math.round(n/2);
   if(k===cell||last===n)return;
   cell=k;last=-1;const w=atlas.naturalWidth/11,h=atlas.naturalHeight/10;
   if(paper.width!==w||paper.height!==h){paper.width=w;paper.height=h}
   ctx.drawImage(atlas,k%11*w,Math.floor(k/11)*h,w,h,0,0,w,h)
  }
 }
 // Prefer full-resolution video when its *decoded* frame is current. During a
 // slow seek keep painting the independent track, never an old video frame.
 function seek(){
  if(!visible)return;
  const n=Math.round(frame);
  const sharp=ready&&!clip.seeking&&clip.readyState>=2&&decoded===n;
  walk.classList.toggle('videoFrame',sharp&&!seeModel);
  if(seeModel||!ready||clip.seeking||sharp||pending===n)return;
  if(clip.readyState>=2&&Math.abs(clip.currentTime-(n+.25)/30)<.015){
   decoded=n;walk.classList.add('videoFrame');return
  }
  try{pending=n;clip.currentTime=(n+.25)/30}catch{ready=false;pending=-1}
 }
 clip.onloadedmetadata=()=>{ready=true;seek()};
 clip.onloadeddata=()=>{if(!clip.seeking){decoded=Math.floor(clip.currentTime*30);seek()}};
 clip.onseeked=()=>{pending=-1;decoded=Math.floor(clip.currentTime*30);seek()};
 clip.onerror=()=>{ready=false;pending=decoded=-1;walk.classList.remove('videoFrame');refresh()};
 function draw(now){
  raf=0;if(!visible)return;

  frame=slow?goal:followFrames(frame,goal,now,.18,120);
  if(Math.abs(goal-frame)<.24)frame=goal;else raf=requestAnimationFrame(draw);
  let n=scenes.length-1;while(n>0&&frame<scenes[n][0])n--;
  if(n!==scene){
   scene=n;
   const [,place,phrase,cta]=scenes[n];
   $('flowPlace').textContent=place;$('flowPhrase').textContent=phrase;
   action.textContent=cta;next.textContent='继续下滑';
   next.hidden=n===6
  }
  if(n===0){
   const label=frame<27?'提起屋顶':'抽出六楼';
   if(action.textContent!==label)action.textContent=label
  }
  walk.style.setProperty('--travel',frame/2+'%');
  const nFrame=Math.round(frame);
  seeModel=!!hooks?.preview(frame);
  if(!seeModel||frame>53)windowAt(nFrame);
  if(!seeModel)still(nFrame);
  seek()
 }
 function show(on){
  if(visible===on)return;
  visible=on;hero.classList.toggle('guiding',on);walk.inert=!on;
  if(on){
   playing=!player.held;
   player.pause();hooks?.warm();
   if(clip.preload!=='auto'&&clip.getAttribute('src'))clip.preload='auto';
   frame=slow||goal>115?goal:0;
  }else{
   hooks?.preview(null);seeModel=false;
   clearTimeout(idle);walk.classList.remove('settled');
   if(playing&&scrollY<25&&!document.hidden&&!document.querySelector('dialog[open]')&&!hooks?.active())player.play()
  }
 }
 function sync(){
  const rect=opening.getBoundingClientRect(),y=-rect.top;
  const h=rect.bottom-photo.getBoundingClientRect().top;
  if(h<=0||rect.height<=2*h)return;
  scale=rect.height-2*h;
  const tail=(y-scale)/h,near=y<scale+h-1&&y> -h;
  if(near)loadFrames();
  if(!near&&!visible&&!hooks?.active()&&!photo.classList.contains('arriving'))return;
  if(hooks?.active()&&Math.abs(scrollY-lastY)>3&&!document.querySelector('dialog[open]'))hooks.reset();
  lastY=scrollY;
  const turning=tail>0&&y<scale+h-1;
  photo.classList.toggle('arriving',turning);
  hero.classList.toggle('onPaper',tail>.55&&turning);
  if(turning){
   hero.style.setProperty('--paperIn',smooth((tail-.08)/.83));
   photo.style.setProperty('--wordsIn',smooth((tail-.45)/.47))
  }
  if(!turning)hero.style.removeProperty('--paperIn');
  goal=200*clamp(y/scale);
  show(near&&y>(visible?5:18));
  if(!visible)return;
  walk.style.setProperty('--details',1-smooth(tail/.29));
  walk.inert=tail>.17||hero.classList.contains('handling');
  if(!raf)raf=requestAnimationFrame(draw);
  clearTimeout(idle);walk.classList.remove('settled');
  idle=setTimeout(()=>{if(visible)walk.classList.add('settled')},1500)
 }
 function go(f){
  if(f>=200){photo.scrollIntoView({behavior:slow?'instant':'smooth'});return}
  window.scrollTo({top:scale*f/200,behavior:slow?'instant':'smooth'})
 }
 const stops=[37,68,96,120,149,174,197];
 next.onclick=()=>go(stops.find(f=>f>goal+4)??200);
 action.onclick=()=>{
  if(scene===6){go(200);return}
  if(!hooks){$('lvStart').click();return}
  if(hooks.active()){hooks.reset();return}
  lastY=scrollY;hooks.take(frame)
 };
 // Match the closest still before releasing the model. Starting a smooth
 // scroll at zero exposed the cover, then replayed the whole roof sequence.
 let joining=0;
 resume.onclick=()=>{
  const picked=hooks?.picked(),target=Math.max(picked?100:46,goal);
  const from=slow?target:Math.max(picked?66:37,goal);
  hero.classList.add('joiningStory');
  clearTimeout(joining);
  walk.classList.remove('videoFrame');
  window.scrollTo({top:scale*from/200,behavior:'instant'});
  lastY=scrollY;
  hooks?.reset();sync();
  if(visible){
   cancelAnimationFrame(raf);raf=0;
   frame=goal;cell=-1;draw(performance.now());
   action.focus({preventScroll:true});
   if(target>from+.5)go(target)
  }
  joining=setTimeout(()=>hero.classList.remove('joiningStory'),slow?0:280)
 };
 root.classList.add('oneTake');
 const cue=hero.querySelector('.scrollCue');
 for(const link of document.querySelectorAll('a[href="#start"]')){
  link.addEventListener('click',e=>{
   e.preventDefault();hooks?.reset();
   if(location.hash!=='#start')history.pushState(null,'','#start');
   window.scrollTo({top:0,behavior:'instant'})
  })
 }
 cue.href='#start';cue.lastChild.nodeValue='向下翻阅';
 cue.onclick=e=>{e.preventDefault();go(37)};
 const follow=$('read');
 follow.innerHTML='跟着镜头走 <span aria-hidden="true">↓</span>';
 follow.href='#start';follow.onclick=cue.onclick;
 addEventListener('scroll',sync,{passive:true});addEventListener('resize',sync);
 addEventListener('pageshow',sync);
 new MutationObserver(()=>{walk.inert=!visible||hero.classList.contains('handling')}).observe(hero,{attributes:true,attributeFilter:['class']});
 sync();
 return {connect(api){hooks=api;if(visible)hooks.warm();refresh()},refresh,get active(){return visible}}
};
