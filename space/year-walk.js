// Scroll owns time. Orbit changes only the view, never scroll position.
(()=>{
 const clamp=x=>Math.max(0,Math.min(1,x)),year=p=>Math.round(clamp(p)*5);
 const pose=p=>({index:year(p),night:p>=.824,photo:p>=.953});
 const split=p=>({t:clamp(p),u:clamp((p-1)*270/172)});
 window.YearWalk={pose,split};
 if(typeof document==='undefined')return;
 const road=$('yearWalk'),stage=road.querySelector('.yearStage'),holder=years.parentElement;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const phrases=['那天，我也分到了一块。','春天，广场上又长出了新绿。','六月，风穿过一层层书架。','秋天，绕过一地的叶子。','再走一圈，就要毕业了。','这次，换我们站进照片里。'];
 const buttons=phrases.map((_,i)=>{
  const el=document.createElement('button');
  el.textContent=2022+i;el.onclick=()=>go(i/5);$('ticks').append(el);return el
 });
 let raf=0,travel=0,goal=0,pos=0,prev=0,trail,seen=false,drag=null,free=0;
 let turn=0,model=null,job=null,dirty=true,old='',oldDrag=false;
 const limit=1+172/270;
 window.YearWalk.ride=ride;
 let pair=3,auto=0,started=null,riding=false;
 const pinned=!reduced&&CSS.supports('position','sticky')&&CSS.supports('height','1svh');
 function prepare(){
  if(job)return;
  job=Promise.all(['three.min','paper','year-floor','sixth-room','years-model'].map(window.loadCampusPart))
    .then(()=>{model=makeYearModel(years);dirty=true;schedule()})
    .catch(()=>{holder.classList.add('outline');dirty=true;schedule()})
 }
 function paint(progress,moving){
  const {t,u}=split(progress),up=u>.025;
  const {index,night,photo}=pose(t);
  const caption=up?(u<.35?'有两点光，离开了毕业照。':u<.635?'沿着弯弯的窗，一层，又一层。':u<.88?'靠窗那两个位子，还空着。':'一坐下，就好像从没离开过。'):t>.032&&t<.145?'蛋糕上的红线，绕成了大圆盘。':
    t>=.84&&t<.932?'灯亮了，还是那扇窗。':phrases[index];
  const key=index+caption+photo+night+!!model+(t>.866);
  if(old!==key){
   old=key;
   $('dateFace').textContent=u>=.635?'六楼':2022+index;
   $('when').textContent=up?(u<.635?'世纪广场 · 夜':'图书馆 · 靠窗'):labels[index];
   road.classList.toggle('following',up);road.classList.toggle('atDesk',u>=.88);
   $('yearRoute').hidden=!up;$('joinPhoto').hidden=up;
   $('flyUp').hidden=!photo||up||!pinned||!model?.withRoom;
   $('toWindows').textContent=u>=.88?'去选两扇窗  →':'直接选窗  →';
   $('yearPhrase').textContent=caption;
   years.setAttribute('aria-label',(2022+index)+' 年，'+caption+(up?'':' 左右方向键旋转模型'));
   buttons.forEach((b,i)=>{
    b.classList.toggle('at',i===index);
    if(i===index)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')
   });
   road.classList.toggle('evening',night);$('bar').classList.toggle('nightYears',night);road.classList.toggle('hasPrint',photo);
   $('yearHint').textContent=up?(u>=.88?'下滑去选窗，也可以回看合影':'继续下滑，跟着光往上走'):photo?(pinned?'轻点合影，或下滑跟着光上楼':'轻点合影，或下滑去选窗'):t>.866?'再往下，站进毕业照':
    (reduced?'点年份':'下滑走过五年')+(model?' · 左右拖动旋转模型':' · 也可以轻点年份');
   through.setAttribute('aria-valuetext',(2022+index)+' 年，'+labels[index]);
   years.dataset.ready=photo?'yes':'no';years.dispatchEvent(new Event('yearframe'))
  }
  $('routeRange').value=Math.round(u*1000);
  $('routeRange').setAttribute('aria-valuetext',caption);
  $('routeRange').style.setProperty('--pct',u*100+'%');
  through.value=Math.round(t*1000);through.style.setProperty('--pct',100*t+'%');
  if(model){
   const color=model.draw(t,turn*(1-clamp((t-.75)/.115)),moving,u,pair);
   holder.style.setProperty('--edge',clamp((t-.838)/.106)*13+'%');
   if(color){
    stage.style.setProperty('--scene',color);holder.classList.add('built')
   }
  }else{
   holder.style.setProperty('--draw',t);
   holder.style.setProperty('--lift',Math.sin(t*Math.PI)*13+'px');
   holder.style.setProperty('--bearing',turn*17+'deg')
  }
 }
 const yearPan=CampusMotion.rail();
 function render(now){
  raf=0;
  const box=road.getBoundingClientRect(),vh=document.documentElement.clientHeight;
  if(box.top>vh*3.8||box.bottom< -vh*.2){trail?.hide();prev=0;return}
  prepare();
  const raw=travel?-box.top/travel:free;
  if(raw>=-.1&&raw<=limit+.15)seen=true;
  if(raw<-.1)seen=false;
  goal=Math.max(0,Math.min(limit,raw));
  const dt=prev?Math.min(70,now-prev):16;prev=now;
  const before=pos;
  if(riding||reduced||box.bottom<vh*.93||Math.abs(pos-goal)<.0007)pos=goal;
  else{pos=yearPan(pos,goal,now,.0007,.58);schedule()}
  const moving=riding||!!drag?.move||pos!==goal;
  if(dirty||before!==pos||moving!==oldDrag){
   dirty=false;paint(pos,moving);oldDrag=moving
  }
  if(!reduced&&seen&&pos>=.95&&box.bottom>0&&model?.withRoom){
   trail=trail||window.YearLights?.(years);trail?.show(split(pos).u,Math.max(0,1-box.bottom/stage.offsetHeight))
  }else trail?.hide()
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(render)}
 function refresh(){dirty=true;schedule()}
 function measure(){travel=pinned?Math.max(0,road.offsetHeight-stage.offsetHeight)/limit:0;refresh()}
 function go(p){
  free=Math.max(0,Math.min(limit,p));
  if(travel)window.scrollTo({top:scrollY+road.getBoundingClientRect().top+free*travel,behavior:'instant'});
  pos=free;refresh()
 }
 function stop(){
  if(!riding)return;
  cancelAnimationFrame(auto);riding=false;refresh()
 }
 function ride(chosen){
  if(!pinned||!travel||!model?.withRoom)return false;
  stop();
  if(Number.isInteger(chosen))pair=chosen;
  const start=chosen===undefined&&pos>1?split(pos).u:0;
  riding=true;started=null;go(1+start*(limit-1));
  const fly=now=>{
   if(!riding||document.hidden){stop();return}
   started??=now;
   const k=clamp((now-started-280)/Math.max(900,4900*(1-start)));
   go(1+(start+(1-start)*CampusMotion.glide(k,.18))*(limit-1));
   if(k===1){stop();return}
   auto=requestAnimationFrame(fly)
  };
  auto=requestAnimationFrame(fly);return true
 }
 for(const e of ['wheel','pointerdown','touchstart','keydown','pagehide','popstate'])addEventListener(e,stop,{passive:true});
 document.addEventListener('visibilitychange',stop);
 $('flyUp').onclick=()=>ride();
 $('returnPrint').onclick=()=>go(1);
 $('toWindows').onclick=()=>{
  if(riding)stop();window.NightPair?.destinations();
  $('dusk').scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'});
  $('dusk').focus({preventScroll:true})
 };
 $('routeRange').oninput=()=>go(1+Math.max(.026,+$('routeRange').value/1000)*(limit-1));
 through.oninput=()=>go(+through.value/1000);
 years.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,turn,move:false};years.setPointerCapture(e.pointerId)
 });
 years.addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId||pos>.866)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.move){
   if(Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>6){drag=null;return}
   if(Math.abs(dx)<7)return;
   drag.move=true
  }
  turn=(drag.turn-3.35*dx/holder.clientWidth)%(Math.PI*2);refresh()
 });
 years.onpointerup=e=>{
  const tap=drag?.id===e.pointerId&&!drag.move&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8;
  drag=null;refresh();
  if(tap&&pose(pos).photo){
   const u=split(pos).u;
   if(u>.88)$('toWindows').click();
   else if(u>.025)ride();
   else $('joinPhoto').click()
  }
 };
 years.onlostpointercapture=years.onpointercancel=()=>{drag=null;refresh()};
 years.onkeydown=e=>{
  if(e.key==='Enter'&&pose(pos).photo){if(split(pos).u>.88)$('toWindows').click();else if(pos>1.016)ride();else $('joinPhoto').click();return}
  if(pos>.866||!['ArrowLeft','ArrowRight','Home'].includes(e.key))return;
  e.preventDefault();turn=e.key==='Home'?0:turn+(e.key==='ArrowLeft'?-.17:.17);refresh()
 };
 years.addEventListener('repaint',refresh);
 for(const dialog of document.querySelectorAll('dialog')){
  dialog.addEventListener('close',refresh);
  dialog.addEventListener('beforetoggle',schedule)
 }
 if(pinned)road.classList.add('pinnedYears');
 if(location.hash==='#afterPhoto'){
  measure();go(1);
  addEventListener('load',()=>{if(Math.abs(pos-1)<.01)go(1)},{once:true})
 }
 for(const e of ['resize','pageshow','load'])addEventListener(e,measure);
 addEventListener('scroll',schedule,{passive:true});
 const size=new ResizeObserver(measure);size.observe(stage);size.observe(holder);measure()
})();
