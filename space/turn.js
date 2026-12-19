/* The crease follows horizontal movement. Vertical gestures stay with the page. */
(()=>{
 const card=document.getElementById('print'),inner=card.querySelector('.printInner');
 const stack=card.parentElement,flipButton=document.getElementById('flip');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=n=>Math.min(1,Math.max(0,n));
 let manual=false;
 let drag=null,value=0,target=0,frame=0,ignoreClick=false;
 const back=()=>card.getAttribute('aria-pressed')==='true';
 function draw(k){
  value=k;
  const lift=Math.sin(k*Math.PI);
  inner.style.transform='translateY('+(-6*lift)+'%) rotateY('+(-180*k)+'deg) rotate('+(-6*k)+'deg)';
  inner.style.setProperty('--paper-shade',.23*lift);
  // Move the answer across only after the paper passes edge-on.
  if(back()!==(k>=.5))setPrintSide(k>=.5)
 }
 function clear(){
  cancelAnimationFrame(frame);frame=0;
  stack.classList.remove('turning');
  inner.style.removeProperty('transform');inner.style.removeProperty('--paper-shade')
 }
 function settle(to,auto=false){
  if(!auto)manual=true;
  const from=value,begin=performance.now(),length=170+630*Math.abs(to-from);
  cancelAnimationFrame(frame);
  if(!auto&&to!==target)window.campusAudio?.cue('sheet');
  target=to;
  if(to)card.dataset.flipped='yes';
  document.documentElement.classList.remove('arrived');
  stack.classList.add('turning');
  function tick(now){
   const t=reduced.matches||to===from?1:clamp((now-begin)/length);
   draw(from+(to-from)*(t*t*(3-2*t)));
   if(t<1)frame=requestAnimationFrame(tick);
   else{setPrintSide(!!to);clear()}
  }
  tick(begin)
 }
 function toggle(){settle(1-target)}
 function down(e){
  if(!e.isPrimary||e.button!==0||drag)return;
  ignoreClick=false;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,width:card.getBoundingClientRect().width,active:false};
  card.setPointerCapture(e.pointerId)
 }
 function move(e){
  if(!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.active){
   if(Math.max(Math.abs(dx),Math.abs(dy))<8)return;
   ignoreClick=true;
   if(Math.abs(dy)>Math.abs(dx)){drag=null;return}
   cancelAnimationFrame(frame);frame=0;
   manual=true;drag.active=true;drag.start=value;drag.origin=target;
   stack.classList.add('turning')
  }
  const fraction=clamp((Math.abs(dx)-8)/(.78*drag.width));
  drag.progress=fraction;
  if(!reduced.matches)draw(drag.start+(1-drag.origin-drag.start)*fraction)
 }
 function up(e){
  if(!drag||drag.id!==e.pointerId)return;
  const d=drag;drag=null;
  if(!d.active)return;
  const commit=e.type==='pointerup'&&d.progress>=.36;
  settle(commit?1-d.origin:d.origin)
 }
 card.addEventListener('pointerdown',down);
 card.addEventListener('pointermove',move);
 for(const name of ['pointerup','pointercancel','lostpointercapture'])card.addEventListener(name,up);
 card.onclick=e=>{
  if(e.detail&&ignoreClick){ignoreClick=false;return}
  toggle()
 };
 flipButton.onclick=toggle;
 card.addEventListener('keydown',e=>{
  if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
  e.preventDefault();settle(e.key==='ArrowLeft'?1:0)
 });
 // The scroll route, pointer and keyboard share the same paper and ink.
 // A deliberate action owns the print until the next visit from above.
 let last=-1,stop=0;
 const who=document.getElementById('who');
 who.addEventListener('focus',()=>{manual=true});
 window.printWalk=(u)=>{
  if(drag?.active||document.activeElement===who)return;
  if(u<0){
   if(last<0)return;
   manual=false;last=-1;
   if(stop)clearTimeout(stop);
   if(!who.value){target=value=0;clear();setPrintSide(false)}
   return
  }
  if(manual||u===last||who.value)return;
  last=u;
  if(stop)clearTimeout(stop);
  const k=u*u*(3-2*u);
  // Reduced motion changes only the side of the card.
  if(reduced.matches||u===0||u===1){
   const end=+(u>=.5);
   if(value===end&&!frame)return;
   clear();value=target=end;setPrintSide(!!end);
   return
  }
  cancelAnimationFrame(frame);frame=0;
  document.documentElement.classList.remove('arrived');
  stack.classList.add('turning');target=+(k>=.5);draw(k);
  // Do not strand a reader looking at the edge of a photograph.
  stop=setTimeout(()=>{if(!manual&&!drag?.active)settle(target,true)},165)
 };
 window.resetPrintTurn=()=>{
  manual=false;last=-1;if(stop)clearTimeout(stop);
  drag=null;ignoreClick=false;target=value=0;clear()
 };
})();
