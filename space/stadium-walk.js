// The time rail, chapter links, drag, and normal document scroll share one
// continuous playhead. Leave the last 20svh for reading the final line.
(()=>{
 // Give the reply its own stretch of the scroll, with an exact inverse
 // for the rail and click-to-walk route. No wheel or touch events consumed.
 const retime=CampusMotion.retime;
 const stops=[0,.78,1.54,2.2,2.75,3.3,3.85,4.4,5.34,6.31,7.28,8.67,9.62,10.49,11.33,12.08];
 const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>x*x*(3-2*x);
 function time(s){
  for(let i=0;i<15;i++)if(s<stops[i+1]){
   const t=clamp((s-stops[i])/(stops[i+1]-stops[i]));
   return i+(i<3?ease(clamp((t-.115)/.81)):i===10?retime(t,true):t)
  }
  return 15
 }
 function distance(t){
  const i=Math.min(14,Math.floor(t)),p=t-i;
  const k=i===10?retime(p):i>=3||!p?p:.115+.81*(.5-Math.sin(Math.asin(1-2*p)/3));
  return stops[i]+k*(stops[i+1]-stops[i])
 }
 globalThis.stadiumTiming={time,distance};
 if(typeof document==='undefined')return;
 const id=x=>document.getElementById(x),road=id('field'),stage=road.querySelector('.fieldStage');
 const frame=road.querySelector('.fieldFrame'),view=id('stadiumView'),glow=id('stadiumGlow');
 const range=id('season'),rail=range.parentElement,next=id('lapNext'),again=id('lapReset'),compare=id('fieldCompare');
 const photos=Array.from(road.querySelectorAll('.layers img')),tabs=Array.from(road.querySelectorAll('[data-time]'));
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const useScroll=!reduced&&CSS.supports('position','sticky')&&CSS.supports('height','1svh');
 const chapters=[
  ['傍晚','再跑一圈吧','看台空下来的时候，<br>脚步声，听得特别清楚。','去运动会'],
  ['2024.10.24','队伍排到了场边','丁粲峰在场上宣誓。<br>从看台上望过去，方阵铺满了草坪。','等天黑'],
  ['2025.09.15','草坪成了礼堂','1989 级校友刘郴和他的数字人同台。<br>台下，坐着 2025 级的新生。','等人群散去'],
  ['看台熄灯之前','慢一点，还有一圈','有人在跑道上拼命往前赶。<br>也有人，想把这一圈走得长一点。','陪我走一段'],
  ['第一段','晚饭以后','蒙荷洁和程培瑞常来万体散步。<br>走着走着，又绕到了图书馆后面。','转过这个弯'],
  ['半圈','还记得那块红绸吗','2004 年的更名大会就在这里。<br>有人入学和毕业，念的是两个校名。','走到看台那边'],
  ['最后一个弯','那天，我也坐在里面','2025 年，跑道里摆满了椅子。<br>我第一次和全班同学坐在一起。','一起回到起点'],
  ['回到起点','绕回来了','我们又踩到了出发时的那条白线。','走近一点'],
  ['起跑线上','已经走完一圈了','你怎么还没松开我的手？','一起走回去'],
  ['看台下','灯还亮着','走过一盏，又一盏。<br>脚步声在身后跟了一路。','走到路口'],
  ['岔路口','就送到这儿吧','走到这盏灯下，<br>我们才松开手。','说声明天见'],
  ['岔路口','就送到这儿吧','走到这盏灯下，<br>我们才松开手。','回一句'],
  ['回去的路','一人走一边','走出好几步，<br>还能听见你的脚步声。','往下看']

 ];
 const original=tabs.map(b=>b.textContent),waypoints=[8,9.14,10.64,15],places=['白线','看台下','岔路口','回望'];
 const replies=[id('seeYou'),id('seeYouToo')];
 function along(v){
  if(v>2.5)return 12+(v-2.5)*6;
  if(v>2)return 10.64+(v-2)*2.72;
  const k=Math.min(2,Math.max(0,Math.floor(v)));
  return waypoints[k]+(waypoints[k+1]-waypoints[k])*(v-k)
 }
 function dialogue(){
  const fade=1-ease(clamp((t-11.22)/.24));
  replies.forEach((el,i)=>{
   const opacity=fade*ease(clamp((t-(i?10.76:10.38))/.145));
   el.hidden=opacity===0;if(el.hidden)return;
   const g=ready?model.duo[1-i]:null;
   const p=g?model.project([g.position.x,2.05,g.position.z]):[frame.clientWidth*(i?.68:.32),frame.clientHeight*.34];
   el.style.left=Math.max(frame.clientWidth*.21,Math.min(frame.clientWidth*.79,p[0]+(i?1:-1)*frame.clientWidth*.052))+'px';
   el.style.top=Math.max(.29*frame.clientHeight,p[1])+'px';
   el.style.opacity=opacity
  });
  if(!ready&&t>=8){
   const d=ease(clamp((t-11.2)/.8)),z=115-34*clamp((t-8)/2)-42*d;
   for(const j of [-1,1])id(j<0?'walkLeft':'walkRight').setAttribute('transform','translate('+(105+j*(6+48*d))+' '+z+')')
  }
 }
 const thumb=document.createElement('i');thumb.className='fieldThumb';thumb.setAttribute('aria-hidden','true');frame.append(thumb);
 let t=0,prev=-1,live=false,travel=0,model,loading,dirty=true,photo=false,turn=0,drag,auto,raf=0,tid=0;
 let ready=false,stamp='',mode=-1,shown=-1;
 function measure(){
  road.classList.toggle('fieldTravel',useScroll&&innerHeight>=540);
  travel=(road.offsetHeight-stage.offsetHeight)/12.44;
  dirty=true;read()
 }
 function prepare(){
  if(loading||!window.loadCampusPart)return;
  loading=Promise.all(['three.min','paper','stadium-kit','stadium-shell','stadium-pair','stadium-life','stadium-exit','stadium-model'].map(window.loadCampusPart).concat(
    Promise.all(['window-bank','afterglow'].map(window.loadCampusPart)).catch(()=>null)))
   .then(()=>{model=makeStadium(view,glow,typeof WindowBank==="undefined"?null:panes,()=>seats);dirty=true;queue()}).catch(fallback)
 }
 function fallback(){
  model=null;photo=false;ready=false;stamp='';road.classList.remove('liveField');labels()
 }
 view.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
 view.addEventListener('webglcontextrestored',()=>{loading=null;prepare()});
 function labels(){
  const i=t>=11.34?12:t>=10.55?11:t>=9.64?10:t>=8.57?9:t>7.78?8:t>6.988?7:t<2.63?Math.min(2,Math.floor(t+.5)):Math.max(3,Math.floor(t+.012));
  const lap=i>=3,out=i>=8;
  const k=t<waypoints[1]?0:t<waypoints[2]?1:2;
  const offset=t>12?2.5+clamp((t-12)/3)/2:t>10.64?2+(t-10.64)/2.72:k+clamp((t-waypoints[k])/(waypoints[k+1]-waypoints[k]));
  const j=out?Math.round(offset):Math.min(3,i);
  if(i!==mode)photo=false;
  const pct=out?offset/3:Math.min(1,t/3);
  range.value=String(3*pct);rail.style.setProperty('--frac',pct*100+'%');rail.style.setProperty('--value',pct);
  const watching=ready&&!!model?.home&&t>12;
  const settled=watching&&t>=14.62;
  const progress=watching?ease(clamp((t-12)/.51)):0;
  stage.style.setProperty('--away',String(1-progress));
  stage.style.setProperty('--reply',String(watching?ease(clamp((t-14.62)/.31)):0));
  stage.style.setProperty('--hush',String(1-progress*.64+.48*ease(clamp((t-14.7)/.3))));
  const state=[watching,settled,t>=14.93,i,photo,ready,t>3.015,t>=2.97,t>7.05,j,t>=10.77,t>=11.87].join('/');
  if(stamp===state)return;
  stamp=state;mode=i;
  const [when,title,story,action]=chapters[i];
  id('fieldWhen').textContent=when;
  id('fieldTitle').innerHTML=title+'<span>'+(i===5?'？':'。')+'</span>';
  id('fieldWords').innerHTML=story;
  next.querySelector('span').textContent=i===11&&t>=10.77||i===12&&t<11.87?'目送他们':action;
  if(i===12&&model?.home&&t>=11.87)next.querySelector('span').textContent=t>=14.93?'看相纸':t>12?'继续看':'回望图书馆';
  again.textContent=i>8?'回到白线':out?'再走一圈':'回到起点';
  tabs.forEach((b,k)=>b.textContent=(out?places:original)[k]);
  range.setAttribute('aria-label',out?'回去的路':'拨动万体的时间');
  view.setAttribute('aria-label',i>=11?'两人在岔路口挥手说「明天见」，分头走回去':out?'两个人牵手走过看台下的通道':'下沙万人体育场三维示意');
  if(settled&&!road.classList.contains('remembered')){
   road.classList.add('remembered');
   id('albumTitle').textContent='那天没拍的照片。';
   id('albumWords').innerHTML='总觉得，明晚还会来走这一圈。<br>连张照片都忘了拍。'
  }
  if(watching)view.setAttribute('aria-label',settled?
   '后来才知道，那是最后一次。图书馆'+(seats.length?seats.map(p=>p.key).join('、')+'还亮着。':'还亮着两扇窗。'):
   '越过树冠，回望图书馆');
  tabs.forEach((b,k)=>b.setAttribute('aria-pressed',k===j?'true':'false'));
  range.setAttribute('aria-valuetext',tabs[j].textContent);
  road.classList.toggle('lapMode',lap);road.classList.toggle('photoMode',photo);
  view.setAttribute('aria-hidden',String(!ready||photo));
  road.querySelector('.layers').setAttribute('aria-hidden',String(lap||ready&&!photo));
  id('fieldBackup').hidden=ready||!lap||out;
  id('forkBackup').hidden=ready||!out;
  road.classList.toggle('goingHome',out);
  compare.hidden=lap||!ready;compare.textContent=photo?'回到跑道':'看留影';
  compare.setAttribute('aria-pressed',String(photo));again.hidden=t<=3.015;
  const sel=Math.min(i,2);
  photos.forEach((p,k)=>{p.classList.toggle('visible',k===sel);p.setAttribute('aria-hidden',String(k!==sel))});
  if(sel!==shown){shown=sel;if(live)improve(photos[sel])}
  id('fieldHint').textContent=out?(i===12&&t>=11.87?(model?.home?(t>=14.93?'下滑，看看那天的留影':t>12?'':'再回头看一眼'):'再往下，就是尾声了'):i===11&&t<10.77?'轻点画面，回应她':travel?'继续下滑，或轻点画面':'轻点画面，继续走'):lap?(i===7?'轻点起跑线，走近他们':t<4?(ready?'沿亮点拖动，或轻点跑道':'轻点跑道，往前走一段'):'一起走过　'+(i-3)+' / 4　·　轻点继续')
   :photo||!ready?['看台上的晚霞 · 模型留影','运动会开幕 · 模型留影','迎新夜 · 模型留影'][j]
   :travel?'左右拖动看台，或继续下滑':'左右拖动看台，轻点切换时间'
 }
 addEventListener('campus-windows',()=>{dirty=true;stamp='';queue()});
 const track=CampusMotion.rail();let goal=null;
 let frozen=0;
 function hold(){
  if(!auto){frozen=0;return}
  if(document.hidden||document.querySelector('dialog[open]')){
   if(!frozen)frozen=performance.now()
  }else if(frozen){
   auto.at+=performance.now()-frozen;frozen=0;queue()
  }
 }
 const observer62=new MutationObserver(hold);
 for(const dialog of document.querySelectorAll('dialog'))observer62.observe(dialog,{attributes:true,attributeFilter:['open']});
 document.addEventListener('visibilitychange',hold);
 function queue(){if(live&&!raf&&!document.hidden)raf=requestAnimationFrame(paint)}
 function read(){
  if(!live)return;
  if(!auto&&travel>0&&!drag){
   const aim=time(-road.getBoundingClientRect().top/travel);
   if(prev<0||reduced||Math.abs(aim-t)>1.5){goal=null;t=aim}
   else goal=aim
  }
  queue()
 }
 function write(v){
  goal=null;
  t=Math.min(15,Math.max(0,v));
  if(travel>0)window.scrollTo({top:scrollY+road.getBoundingClientRect().top+distance(t)*travel,behavior:'instant'});
  queue()
 }
 function paint(now){
  raf=0;if(!live||document.hidden||document.querySelector('dialog[open]'))return;
  if(auto){
   const k=clamp((now-auto.at)/auto.ms);
   const blend=auto.out?CampusMotion.glide(k):ease(k);
   write(auto.from+(auto.to-auto.from)*blend);
   if(k===1){
    const follow=auto.follow;auto=null;
    if(follow)go(15)
   }
  }
  if(!auto&&!drag&&goal!==null){
   t=track(t,goal,now,.0008,1.5);
   if(t===goal)goal=null;else queue()
  }
  const changed=prev!==t;
  if(changed&&t>=12&&prev<12)stamp='';
  if(changed||dirty){
   const fast=!!(drag||auto||changed&&prev>=0);
   if(model){
    try{
     const sky=model.draw(t,turn,fast);
     if(!ready){ready=true;road.classList.add('liveField')}
     stage.style.setProperty('--sky',sky+'50');
     stage.style.setProperty('--nearTrack',String(1-ease(clamp(t-2)) +ease(clamp(t-7))));
    }catch{fallback()}
   }
   labels();dialogue();
   if(!photo&&ready&&prev>=0)window.campusAudio?.walk(prev,t);
   if(prev>=8&&t>prev&&t<11.4&&t-prev<.16){
    if(prev<10.77&&t>=10.77)tone(329.63,.062,2.2);
    else if(prev<10.38&&t>=10.38)tone(493.88,.052,1.75)
   }
   if(ready&&t>=2.97&&t<7.05){
    const [x,y]=model.project(model.path(clamp((t-3)/4),41,1.5));
    thumb.style.transform='translate('+x+'px,'+y+'px)';
   }
   thumb.hidden=!ready||t<2.97||t>=7.05;
   if(!ready)id('fieldBackupLine').style.strokeDashoffset=1-clamp((t-3)/4);
   if(fast&&model?.cpu){
    clearTimeout(tid);tid=setTimeout(()=>{if(!auto&&!drag){dirty=true;queue()}},145)
   }
   dirty=false;prev=t
  }
  if(auto)queue()
 }
 function stop(){if(auto){auto=null;dirty=true;read()}}
 function go(to,follow=false){
  stop();photo=false;stamp='';dirty=true;
  if(!live){road.scrollIntoView({block:'start',behavior:'instant'});live=true}
  if(reduced||Math.abs(to-t)<.01){write(to);return}
  const out=to>8&&to>t;
  const duration=out&&t>=12?(to-t)*3900:out?(to-t)*(t>=10.35?4280:3900):Math.min(2900,Math.abs(to-t)*(to<=3?1550:to===8?2480:1390));
  goal=null;frozen=0;auto={from:t,to,out,follow,at:performance.now(),ms:Math.max(580,duration)};
  queue()
 }
 function advance(){
  if(model?.home&&t>=11.87&&t<14.93){go(15);return}
  if(t>=11.87){stop();id('last').scrollIntoView({behavior:reduced?'instant':'smooth'});return}
  if(mode>=8){
   const to=t<10.55?10.64:reduced&&t<10.77?11:12;
   go(to,to===12&&!!model?.home);return
  }
  go(mode+1)
 }
 tabs.forEach((b,i)=>b.onclick=()=>{tone([293,440,523,369][i],.05);go(mode>=8?waypoints[i]:i)});
 range.oninput=()=>{stop();photo=false;stamp='';dirty=true;write(mode>=8?along(+range.value):+range.value)};
 next.onclick=advance;again.onclick=()=>go(mode>8?8:3);
 compare.onclick=()=>{photo=!photo;labels()};
 for(const event of ['wheel','touchstart','keydown','pointerdown'])addEventListener(event,stop,{passive:true,capture:true});
 frame.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,turn,lap:t>=2.97,moved:false};
  frame.setPointerCapture(e.pointerId)
 };
 frame.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5&&!drag.moved)return;
  drag.moved=true;
  if(!model||photo||t>7.05)return;
  if(!drag.lap){
   turn=Math.max(-.66,Math.min(.66,drag.turn+(drag.x-e.clientX)/frame.clientWidth*1.7));
   dirty=true;queue();return
  }
  const rect=frame.getBoundingClientRect(),progress=(t-3)/4;
  let closest=Math.max(45,rect.width*.09),at=null;
  for(let i=0;i<=240;i++){
   const f=i/240;if(Math.abs(f-progress)>.21)continue;
   const [x,y]=model.project(model.path(f,41,.5));
   const d=Math.hypot(x+rect.left-e.clientX,y+rect.top-e.clientY);
   if(d<closest){at=f;closest=d}
  }
  if(at!==null)write(3+4*(at>.986?1:at))
 };
 function release(e){
  if(!drag||drag.id!==e.pointerId)return;
  const click=e.type==='pointerup'&&!drag.moved;
  drag=null;dirty=true;read();
  if(click){if(photo)compare.click();else advance()}
 }
 frame.onpointerup=frame.onpointercancel=frame.onlostpointercapture=release;
 measure();labels();
 new ResizeObserver(measure).observe(stage);
 new IntersectionObserver(([e])=>{if(e.isIntersecting)prepare()},{rootMargin:'75% 0px'}).observe(road);
 new IntersectionObserver(([e])=>{
  live=e.isIntersecting;
  if(live){dirty=true;read()}else{auto=null;goal=null;prev=-1;drag=null;cancelAnimationFrame(raf);raf=0}
 }).observe(road);
 addEventListener('scroll',read,{passive:true});
 document.addEventListener('close',read,true);document.addEventListener('visibilitychange',read);
 function shortcut(){
  if(!travel&&['#lap','#tomorrow','#lights'].includes(location.hash))go(location.hash==='#lap'?3:location.hash==='#lights'?12:8)
 }
 addEventListener('hashchange',shortcut);shortcut()
})();
