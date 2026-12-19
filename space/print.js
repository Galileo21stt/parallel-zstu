/* One photo, one destination. Only the lens and the actual print move. */
globalThis.openFirstPrint=function(dialog,compose,reset,land){
 const html=document.documentElement,album=document.getElementById('photo');
 const print=document.getElementById('print'),img=print.querySelector('.front img');
 const controls=new AbortController(),options={signal:controls.signal,capture:true};
 const curve=(a,b,t)=>{
  const k=Math.min(1,Math.max(0,(t-a)/(b-a)));
  return k*k*(3-2*k)
 };
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let raf=0,limit=0,done=false,started,view;
 const paint=(name,value)=>album.style.setProperty(name,value);
 const goPage=()=>album.scrollIntoView({block:'start',behavior:'instant'});
 function measure(){
  print.style.removeProperty('transform');
  goPage();
  const w=dialog.clientWidth,h=dialog.clientHeight;
  const b=print.getBoundingClientRect(),r=img.getBoundingClientRect();
  if(!r.width||!h||Math.abs(album.getBoundingClientRect().top)>3)return false;
  const z=Math.min(w*1.48,h*1.32)/r.width;
  const x=b.left+b.width/2,y=b.top+b.height/2;
  view={z,dx:w/2-x-(r.left+r.width/2-x)*z,dy:h/2-y-(r.top+r.height/2-y)*z};
  return true
 }
 function finish(skip=false){
  if(done)return;
  done=true;controls.abort();cancelAnimationFrame(raf);clearTimeout(limit);
  html.classList.remove('printing');print.style.removeProperty('transform');
  for(const prop of ['--dusk','--edge','--fade'])album.style.removeProperty(prop);
  for(const prop of ['--scene','--tools'])dialog.style.removeProperty(prop);
  if(!skip){
   html.classList.add('arrived');
   setTimeout(()=>html.classList.remove('arrived'),2400)
  }
  land()
 }
 function skip(e){
  if(e.type==='keydown'&&!['Escape','Enter',' '].includes(e.key))return;
  e.preventDefault();e.stopImmediatePropagation();finish(true)
 }
 function draw(now){
  if(done)return;
  try{
   const t=now-started;
   if(still){
    dialog.style.setProperty('--scene',1-curve(0,420,t));
    if(t<420)raf=requestAnimationFrame(draw);else finish();
    return
   }
   compose?.(curve(0,780,t));
   const develop=curve(390,1430,t),border=curve(1100,1760,t);
   const rest=curve(1370,2460,t),k=1-rest;
   const {dx,dy,z}=view;
   dialog.style.setProperty('--tools',1-curve(0,320,t));
   dialog.style.setProperty('--scene',1-develop);
   paint('--dusk',1-curve(1220,2450,t));
   paint('--edge',border);
   paint('--fade',(1-border)*18+'%');
   print.style.transform='translate('+dx*k+'px,'+dy*k+'px) rotate('+(-5*rest)+'deg) scale('+(1+(z-1)*k)+')';
   if(t<2600)raf=requestAnimationFrame(draw);else finish()
  }catch(error){console.warn('合影转场已略过',error);finish(true)}
 }
 try{
  html.classList.remove('arrived');html.classList.add('printing');reset();
  if(!img.naturalWidth||!measure()){
   finish(true);return
  }
  if(still){
   paint('--dusk',0);paint('--edge',1);print.style.transform='rotate(-5deg)'
  }
  // Skip is available throughout. Closing, rotating and switching tabs cannot
  // leave the document locked behind an invisible modal.
  for(const event of ['click','cancel','keydown'])dialog.addEventListener(event,skip,options);
  dialog.addEventListener('close',()=>finish(true),options);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)finish(true)},options);
  window.addEventListener('resize',()=>{
   if(!measure())finish(true);
   else if(still)print.style.transform='rotate(-5deg)'
  },options);
  limit=setTimeout(()=>finish(true),4300);
  started=performance.now();draw(started)
 }catch(error){console.warn('合影已直接打开',error);finish(true)}
}
