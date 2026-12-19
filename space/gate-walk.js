// The viewport supplies the clock. The horizontal brush is optional.
(()=>{
 const el=id=>document.getElementById(id),road=el('gate'),stage=road.querySelector('.gateStage');
 const view=el('gateModel'),sand=el('sandstorm'),ctx=sand.getContext('2d');
 const clamp=x=>Math.max(0,Math.min(x,1)),ease=x=>x*x*(3-2*x);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const pinned=!reduced&&CSS.supports('height','1svh')&&CSS.supports('position','sticky');
 road.classList.toggle('throughWind',pinned);
 const start=el('dustButton'),again=el('gateAgain'),compare=el('gateCompare'),next=el('gateNext');
 const first=el('windWords').textContent;
 let live=false,ready=false,model,task,progress=0,last=-1,frame=0,auto=null,drag=null,travel=0;
 let entry=-1,angle=0,real=false,done=false,settle=0,dirty=true,fresh=true;
 let w,h,prevPaint=0,stroke=[],origin=.26;
 const veil=document.createElement('canvas'),rake=document.createElement('canvas');
 const grain=veil.getContext('2d'),brush=rake.getContext('2d');
 let seed=50;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const motes=Array.from({length:1030},()=>[rand(),rand(),rand(),rand()*6.28]);
 function prepare(){
  if(task||!window.loadCampusPart)return;
  task=Promise.all(['three.min','paper','gate-lettering','gate-model'].map(window.loadCampusPart))
   .then(()=>{model=makeGateModel(view);dirty=true;queue()}).catch(fallback)
 }
 function fallback(){
  model=null;ready=false;real=false;road.classList.remove('gateReady','gateReal');labels()
 }
 view.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
 view.addEventListener('webglcontextrestored',()=>{task=null;prepare()});
 function labels(){
  road.classList.toggle('cleared',done);road.classList.toggle('gateReal',real);
  view.tabIndex=ready&&done&&!real?0:-1;
  view.setAttribute('aria-hidden',String(!ready||real));
  road.querySelector('.gatePhoto').setAttribute('aria-hidden',String(ready&&!real));
  start.hidden=done;again.hidden=next.hidden=!done;compare.hidden=!ready||!done;
  compare.setAttribute('aria-pressed',String(real));compare.textContent=real?'回到校门':'看留影';
  el('windWords').textContent=done?'刚入学时，门口写的是另一个名字。':first;
  el('gateHint').textContent=done?(ready&&!real?'左右拖动，走近门石看一看':'再往下走，回到更名那天'):pinned?'横着轻拂校门，或继续下滑':'在校门上横着轻拂';
  el('gateLabel').textContent=(!ready||real?'南门 · 模型留影':'今日南门 · 三维示意')+(done?'':'　/　风沙为回忆意象')
 }
 function measure(){
  // Reserve the last part of the sticky range for looking around.
  travel=pinned?(road.offsetHeight-stage.offsetHeight)*.87:0;
  const scale=Math.min(devicePixelRatio||1,2,Math.sqrt(1080000/Math.max(1,sand.clientWidth*sand.clientHeight)));
  w=sand.width=Math.max(2,Math.round(sand.clientWidth*scale));
  h=sand.height=Math.max(2,Math.round(sand.clientHeight*scale));
  veil.width=rake.width=w;veil.height=rake.height=h;
  // Grain and long, wind-sheared drifts are baked only on resize.
  const img=grain.createImageData(w,h),a=img.data;
  for(let y=0;y<h;y++){
   const Y=y/h;
   for(let x=0;x<w;x++){
    const X=x/w,k=4*(y*w+x),v=Y+.06*X-.034*Math.sin(6*X+Y*4);
    const drift=10*Math.sin(21*v)+4*Math.cos(57*v-X*8)+2*Math.sin(v*210+X*24);
    const noise=(rand()-.5)*46+drift,b=Y*34;
    a[k]=253-b+noise;a[k+1]=234-1.31*b+noise;a[k+2]=195-1.34*b+noise;
    a[k+3]=Math.min(242,134+112*Y+drift*1.65+(rand()-.5)*27)
   }
  }
  grain.putImageData(img,0,0);stroke=[];dirty=true;fresh=true;read();
  // Resizing a canvas erases it before the next callback can run.
  if(live)dust(performance.now(),progress);
  queue()
 }
 function rub(x,y){
  const d=Math.min(w,h)*.224;
  const fade=brush.createRadialGradient(x,y,d*.41,x,y,d);
  fade.addColorStop(0,'#000');fade.addColorStop(.71,'#000b');fade.addColorStop(1,'#0000');
  brush.fillStyle=fade;brush.fillRect(x-d,y-d,2*d,2*d);
  if(!reduced)for(let j=0;j<19;j++)stroke.push({x,y,v:(rand()-.34)*d*2,l:rand()*d,t:performance.now(),s:.6+rand()*3});
  if(stroke.length>460)stroke.splice(0,stroke.length-460);
  fresh=true;queue()
 }
 function dust(t,p){
  ctx.clearRect(0,0,w,h);if(done)return;
  ctx.drawImage(veil,0,0);
  const T=reduced?0:t*.001;
  ctx.globalCompositeOperation='destination-out';
  ctx.drawImage(rake,0,0);
  if(p>0){
   ctx.save();ctx.scale(w,h);
   const f=ctx.createRadialGradient(origin,.55,0,origin,.55,.1+p*1.46);
   f.addColorStop(0,'#000');f.addColorStop(.52,'#000d');f.addColorStop(1,'#0000');
   ctx.globalAlpha=clamp(p*5);ctx.fillStyle=f;ctx.fillRect(0,0,1,1);ctx.restore()
  }
  ctx.globalCompositeOperation='source-over';
  // Near grains cross the view faster than those over the buildings.
  for(const [u,v,depth,phase] of motes){
   const near=.12+depth*depth,rate=.078+near*.18;
   const x=(u+T*rate+p*near*.67)%1;
   const y=v-.07*x+Math.sin(phase+T*1.55+x*6)*.032-p*p*near*.27;
   const size=near*(1.3+Math.min(w,h)/360);
   const spread=Math.hypot(x-origin,y-.55);
   ctx.globalAlpha=(.28+near*.35)*(1-clamp((p*1.52-spread)*2.5));
   ctx.fillStyle=phase>2.8?'#fff5d0':'#905530';
   ctx.fillRect(x*w,y*h,size*(1.34+p*5),size*.65)
  }
  stroke=stroke.filter(s=>(t-s.t)<820);
  for(const s of stroke){
   const f=clamp((t-s.t)/820);
   ctx.globalAlpha=1-f;ctx.fillStyle=s.v>0?'#ffe4a2':'#b78039';
   ctx.fillRect(s.x+s.v*f+s.l*f*f,s.y-s.l*2.8*f+h*.44*f*f,s.s*1.8,s.s)
  }
  ctx.globalAlpha=1
 }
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
 function queue(){if(live&&!frame&&!document.hidden)frame=requestAnimationFrame(paint)}
 const approach=CampusMotion.rail();let goal=null;
 function read(){
  if(!live)return;
  const y=road.getBoundingClientRect().top;
  const edge=reduced?0:ease(clamp(y/(stage.offsetHeight*.57)));
  if(edge!==entry){entry=edge;stage.style.setProperty('--entry',String(edge))}
  if(travel>0&&!auto){
   goal=clamp(-y/travel);
   if(last<0||reduced||drag||Math.abs(progress-goal)>.55){progress=goal;goal=null}
  }
  if(!travel&&y< -stage.offsetHeight*.09)progress=1;
  queue()
 }
 function clean(){
  brush.clearRect(0,0,w,h);stroke=[];origin=.26;real=false;fresh=true
 }
 function paint(t){
  frame=0;if(!live||document.hidden||document.querySelector('dialog[open]'))return;
  if(auto){
   const f=clamp((t-auto.at)/auto.ms);
   progress=auto.p+(auto.to-auto.p)*ease(f);
   if(travel>0)window.scrollTo({top:scrollY+road.getBoundingClientRect().top+auto.from+(auto.to*travel-auto.from)*ease(f),behavior:'instant'});
   if(f===1)auto=null
  }
  if(!auto&&goal!==null&&!drag){
   progress=approach(progress,goal,t,.00065,.55);
   if(progress!==goal)queue();else goal=null
  }
  if(last>=0&&last<.17&&progress>=.17&&progress-last<.42)window.campusAudio?.cue('sand');
  const changed=progress!==last;
  if(done!==(progress>=.936)){
   done=!done;if(!done)clean();
   const swap=document.activeElement===(done?start:again);
   labels();if(swap)(done?again:start).focus({preventScroll:true})
  }
  if(changed&&progress===0&&last>0){clean();angle=0}
  const fast=Boolean(auto||drag||changed&&last>=0);
  if(changed||dirty){
   if(model){
    try{
     model.draw(reduced?1:progress,angle*ease(clamp((progress-.69)/.3)),fast);
     if(!ready){ready=true;road.classList.add('gateReady');labels()}
    }catch{fallback()}
   }
   if(fast&&model?.cpu){
    clearTimeout(settle);settle=setTimeout(()=>{if(!drag&&!auto){dirty=true;queue()}},148)
   }
   sand.style.opacity=String(1-ease(clamp((progress-.42)/.51)));
   fresh=true;last=progress;dirty=false
  }
  if(fresh||!done&&!reduced&&t-prevPaint>32){dust(t,progress);prevPaint=t;fresh=false}
  if(auto||!done&&!reduced)queue()
 }
 function move(to){
  goal=null;
  if(!to){clean();dirty=true;labels()}
  if(!travel){progress=to;angle=0;queue();return}
  const pos=road.getBoundingClientRect().top;
  if(pos>4||pos< -(road.offsetHeight-stage.offsetHeight)-4){
   road.scrollIntoView({behavior:'instant',block:pos>4?'start':'end'});read()
  }
  frozen=0;auto={at:performance.now(),from:-road.getBoundingClientRect().top,p:progress,to,ms:Math.max(360,(to?1790:1150)*Math.abs(to-progress))};
  queue()
 }
 function interrupt(){if(auto){auto=null;dirty=true;read()}}
 for(const type of ['wheel','touchstart','keydown','pointerdown'])addEventListener(type,interrupt,{passive:true,capture:true});
 start.onclick=()=>move(1);
 again.onclick=()=>move(0);
 compare.onclick=()=>{real=!real;labels()};
 view.onkeydown=e=>{
  if(!done||real||!['ArrowLeft','ArrowRight','Home'].includes(e.key))return;
  e.preventDefault();
  angle=e.key==='Home'?0:Math.max(-1,Math.min(1,angle+(e.key==='ArrowRight'?.25:-.25)));
  dirty=true;queue()
 };
 const point=e=>{
  const b=sand.getBoundingClientRect();return [(e.clientX-b.left)*w/b.width,(e.clientY-b.top)*h/b.height]
 };
 sand.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||!w)return;
  const [x,y]=point(e);
  drag={x,y,initial:x,at:angle,id:e.pointerId,orbit:done};
  sand.setPointerCapture(e.pointerId);
  if(!done){origin=clamp(x/w);rub(x,y)}
 };
 sand.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const [x,y]=point(e);
  if(drag.orbit&&done&&!real){
   angle=Math.max(-1,Math.min(1,drag.at+(drag.initial-x)*2.6/w));dirty=true;queue()
  }else if(!done){
   const n=Math.ceil(Math.hypot(x-drag.x,y-drag.y)/(.059*Math.min(w,h)));
   for(let i=1;i<=n;i++)rub(drag.x+(x-drag.x)*i/n,drag.y+(y-drag.y)*i/n)
  }
  drag.x=x;drag.y=y
 };
 function end(e){
  if(!drag||drag.id!==e.pointerId)return;
  const orbit=drag.orbit;drag=null;dirty=true;queue();
  if(e.type!=='pointerup'){if(!orbit){clean();fresh=true}return}
  if(real)compare.click();else if(!orbit&&!done)move(1)
 }
 sand.onpointercancel=sand.onlostpointercapture=sand.onpointerup=end;
 new IntersectionObserver(([info])=>{
  if(info.isIntersecting)prepare()
 },{rootMargin:'75% 0px'}).observe(road);
 new IntersectionObserver(([info])=>{
  live=info.isIntersecting;if(!live){last=-1;goal=null}
  if(live){if(!w)measure();dirty=true;read()}else{auto=null;drag=null;cancelAnimationFrame(frame);frame=0}
 }).observe(road);
 new ResizeObserver(()=>{if(live||w)measure()}).observe(stage);
 addEventListener('scroll',read,{passive:true});
 document.addEventListener('visibilitychange',read);
 document.addEventListener('close',read,true);labels()
})();
