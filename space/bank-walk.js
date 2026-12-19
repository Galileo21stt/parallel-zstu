// The quiet route uses normal document scrolling. Direct jumps, the camera
// handoff, the print's name field and a manual turn have priority.
(()=>{
 if(!CSS.supports('overflow','clip')||!CSS.supports('position','sticky'))return;
 const root=document.documentElement;
 root.classList.add('bankWalk');
 const el=id=>document.getElementById(id);
 const album=el('albumRun'),spread=album.querySelector('.spread');
 const clamp=n=>Math.min(1,Math.max(0,n));
 let raf=0,inset=0;
 function size(){
  const h=spread.offsetHeight;
  inset=Math.min(0,root.clientHeight-h);
  spread.style.setProperty('--paperTop',inset+'px');
  request()
 }
 function paint(){
  raf=0;
  if(root.classList.contains('printing'))return;
  const r=album.getBoundingClientRect(),range=r.height-spread.offsetHeight;
  if(range<=0)return;
  const p=(inset-r.top)/range;
  const u=clamp((p-.11)/.55);
  if(p>-1.2&&p<1.3)spread.style.setProperty('--inkLength',100*u+'%');
  window.printWalk?.(p<-.4?-1:u)
 }
 function request(){if(!raf)raf=requestAnimationFrame(paint)}
 new ResizeObserver(size).observe(spread);
 addEventListener('resize',size);addEventListener('pageshow',size);
 addEventListener('scroll',request,{passive:true});
 addEventListener('DOMContentLoaded',size,{once:true});
 size()
})();

// A highlight leaves the reflection of the setting sun. Its last ellipse
// and the first ellipse in the plaza share a centre and radius. Following
// the light is separate from feeding: no crumbs, sound or personal action.
if(document.documentElement.classList.contains('bankWalk')){
 window.bankLight=function({pool,section,send,still,line}){
  const root=document.documentElement,run=section.parentElement;
  const text=section.querySelector('.credit'),aside=section.querySelector('.afterFish');
  const clue=document.getElementById('asideText');
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
  let w=0,h=0,vh=0,lead=0,length=0,x=0,y=0,tx=0,ty=0,r=0,mobile=false;
  let t=0,a=0,exit=0,manual=false,raf=0;
  const spot={x:0,y:0,strength:0};
  function size(){
   const b=pool.getBoundingClientRect();
   w=b.width;h=b.height;vh=root.clientHeight;
   if(!w||!h)return;
   mobile=matchMedia('(max-aspect-ratio:4/5),(max-width:760px)').matches;
   lead=Math.max(0,h-vh);length=Math.max(1,run.offsetHeight-h);
   section.style.setProperty('--poolTop',-lead+'px');
   const base=aside.querySelector('.poolPaths').getBoundingClientRect().bottom-b.top;
   const upper=mobile?text.getBoundingClientRect().bottom-b.top:.22*h;
   tx=w*(mobile?.5:.704);
   ty=Math.min(.8*h,Math.max(upper+34,(upper+base-123)*.5));
   r=Math.min(w*.23,116,Math.max(42,(ty-upper)*1.07));
   if(!manual)send?.(tx/w,ty/h,r);
   update()
  }
  function update(){
   raf=0;if(manual||!h)return;
   const top=run.getBoundingClientRect().top;
   const walk=vh-top;
   const pin=(walk-h)/length;
   exit=clamp((walk-h-length)/vh);
   t=still?1:ease(.15*h,1.08*h,walk);
   a=still?1:ease(.02,.80,pin);
   const lit=still?0:ease(.08,.28,walk/h)*(1-ease(0,.14,exit));
   x=(mobile?.142:.298)*w;
   const swing=Math.sin(t*Math.PI);
   spot.x=x+(tx-x)*t+swing*Math.min(w*.38,260);
   spot.y=.066*h+(ty-.066*h)*t;
   spot.strength=lit*ease(.34,.76,t);
   spot.light=lit;
   section.style.setProperty('--bankNote',still?1:ease(.30,.84,pin));
   if((pin>.30||still)&&clue.textContent!==line)clue.textContent=line;
   else if(pin<=.30&&!still&&clue.textContent)clue.textContent=''
  }
  function request(){if(!manual&&!raf)raf=requestAnimationFrame(update)}
  function wave(c,time){
   if(manual||!spot.light)return;
   c.save();
   c.translate(spot.x,spot.y);
   const radius=5+(r-5)*a;
   // Short fragments of reflected light. They fade as the wave expands.
   for(let i=0;i<11;i++){
    const f=i/11,k=clamp(t-f*.078);
    const dx=x+(tx-x)*k+Math.sin(k*Math.PI)*Math.min(w*.38,260)-spot.x;
    const dy=.066*h+(ty-.066*h)*k-spot.y;
    c.globalAlpha=spot.light*(1-a)*(1-f)*.88;
    c.fillStyle='#ffdf99';c.beginPath();
    c.ellipse(dx+Math.sin(i*37+time*3)*11*f,dy,2+(1-f)*3,1,0,0,Math.PI*2);c.fill()
   }
   const shine=c.createRadialGradient(0,0,0,0,0,29);
   shine.addColorStop(0,'#fffbd7');shine.addColorStop(.13,'#ffc773a1');shine.addColorStop(1,'#ffb05500');
   c.globalAlpha=spot.light*(1-a*.86);c.fillStyle=shine;c.fillRect(-29,-29,58,58);
   c.fillStyle='#fff9db';c.beginPath();c.ellipse(0,0,5,2.5,0,0,Math.PI*2);c.fill();
   for(let i=0;i<3;i++){
    const rx=radius*(i===0?1:i===1?.83:1.21);
    c.globalAlpha=spot.light*(i===0?.84:.42)*ease(.81,1,t);
    c.beginPath();c.ellipse(0,0,rx,rx*.59,0,0,Math.PI*2);
    c.strokeStyle='#ffda94';c.lineWidth=i===0?1.35:1;
    if(i===2)c.setLineDash([1,17,4,10]);
    c.stroke()
   }
   c.restore()
  }
  function take(){
   manual=true;section.classList.add('handFed');
   clue.textContent='';spot.strength=0
  }
  const bounds=new ResizeObserver(size);
  for(const e of [pool,text,run])bounds.observe(e);
  addEventListener('scroll',request,{passive:true});addEventListener('resize',size);
  addEventListener('pageshow',size);
  size();
  return {spot,wave,take,point:()=>[tx,ty]}
 }
}
