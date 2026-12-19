// The illustration is local. Keep the chosen pair and developed print only
// for this visit. No video decode or network is required for the shutter.
(()=>{
 const $=id=>document.getElementById(id),art=window.GradArt;
 const dialog=$('graduation'),trigger=$('joinPhoto'),view=$('gradView'),print=$('gradPrint');
 const step=$('gradPosition'),name=$('gradName'),frame=$('gradFrame'),save=$('gradSave');
 const hint=$('gradHint'),instruction=hint.textContent;
 const modelCanvas=$('years'),quiet=matchMedia('(prefers-reduced-motion: reduce)');
 let pair=3,developed=false,lastName='',background=null,motion=null;
 let flight=0,photoURL='',shotId=0;
 function clearPrint(){
  window.NightPair?.forget();
  if(photoURL)URL.revokeObjectURL(photoURL);
  photoURL='';print.removeAttribute('src');save.removeAttribute('href')
 }
 function idle(){
  cancelAnimationFrame(flight);flight=0;
  dialog.removeAttribute('aria-busy');hint.textContent=instruction;
  $('gradControls').inert=frame.inert=false
 }
 const who=()=>name.value.trim();
 const surface=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
 // Only the still needs the 1800px artwork. Keep the moving viewfinder
 // economical on narrow screens, and cache the building at the same scale.
 function paint(shot,full=false){
  const scale=full?1.5:(matchMedia('(max-width:760px)').matches?.75:1);
  if(view.width!==art.W*scale){
   view.width=art.W*scale;view.height=art.H*scale;background=null
  }
  if(!background){
   background=surface(view.width,view.height);
   const b=background.getContext('2d');b.scale(scale,scale);art.campus(b)
  }
  const c=view.getContext('2d');
  c.save();c.drawImage(background,0,0);c.scale(scale,scale);art.crowd(c,pair,shot);c.restore()
 }
 function update(i){
  pair=i;step.value=i;
  const position='左起第'+(pair+1)+'、'+(pair+2)+'个';
  step.setAttribute('aria-valuetext',position);
  $('gradCount').textContent=position;
  frame.style.setProperty('--center',(art.place(i)+58)*100/art.W+'%');
  paint(false)
 }
 function travel(el,keyframes,duration){
  motion?.cancel();motion=null;
  if(!quiet.matches&&el.animate)motion=el.animate(keyframes,{duration,easing:'cubic-bezier(.2,.75,.2,1)'})
 }
 function open(){
  const modelBox=modelCanvas.getBoundingClientRect();
  pauseOther();
  if(lastName!==$('who').value.trim()){developed=false;clearPrint()}
  if(!developed)$('gradTitle').textContent='往我这边，挤一挤。';
  name.value=$('who').value;
  dialog.dataset.taken=String(developed);
  if(!developed)update(pair);
  dialog.showModal();dialog.scrollTop=0;
  const area=(developed?print:frame).getBoundingClientRect();
  const dx=modelBox.left+modelBox.width/2-area.left-area.width/2;
  const dy=modelBox.top+modelBox.height/2-area.top-area.height/2;
  // Match the width of the graduating class in the model.
  const scale=Math.max(.22,modelBox.width*(modelCanvas.dataset.ready==='yes'?.86:1)/area.width);
  travel(developed?print:frame,[{transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')',opacity:.3},{transform:'none',opacity:1}],780)
 }
 function snap(){
  if(developed||dialog.hasAttribute('aria-busy'))return;
  name.blur();drag=null;hint.textContent='看镜头，扔帽子啦！';
  dialog.setAttribute('aria-busy','true');
  $('gradControls').inert=frame.inert=true;
  const id=++shotId,begin=performance.now();
  function toss(now){
   if(!dialog.open||id!==shotId)return;
   const t=quiet.matches?1:Math.min(1,Math.max(0,(now-begin)/480));
   paint(t,t===1);
   if(t<1){flight=requestAnimationFrame(toss);return}
   hint.textContent='正在冲印合影…';
   const paper=surface(1920,1710);
   art.print(paper.getContext('2d',{willReadFrequently:true}),view,pair,who());
   background=null;
   paper.toBlob(blob=>{
    if(id!==shotId||!dialog.open)return;
    clearPrint();
    if(blob)photoURL=URL.createObjectURL(blob);
    save.href=print.src=photoURL||paper.toDataURL('image/png');
    develop()
   },'image/png')
  }
  flight=requestAnimationFrame(toss)
 }
 function develop(){
  idle();
  const text=who();lastName=text;
  if($('who').value!==text){
   $('who').value=text;$('who').dispatchEvent(new Event('input',{bubbles:true}))
  }
  print.alt='2027 年毕业想象，图书馆前九人合影。'+art.label(pair,text);
  developed=true;dialog.dataset.taken='true';
  $('gradCaption').textContent=art.label(pair,text);
  $('gradTitle').textContent='二十年后，还站这儿。';
  tone(698,.055,.45);tone(1046,.043,.65,.12);
  travel(print,[{transform:'scale(1.055)',filter:'brightness(1.55) saturate(.35)'},{transform:'rotate(-2deg) scale(.97)',offset:.68},{transform:'rotate(-1.3deg)',filter:'none'}],910);
  save.focus({preventScroll:true})
 }
 function invite(){
  const ready=modelCanvas.dataset.ready==='yes';
  trigger.classList.toggle('arrivedAtPhoto',ready);
  const label=developed?'看看我们的合影':'站进毕业照';
  if($('joinLabel').textContent!==label)$('joinLabel').textContent=label
 }
 function reset(){
  developed=false;dialog.dataset.taken='false';motion?.cancel();
  $('gradTitle').textContent='往我这边，挤一挤。';
  clearPrint();
  update(pair);step.focus({preventScroll:true});invite()
 }
 // The native range supplies keyboard and AT support. The entire picture
 // maps directly to the midpoint between adjacent figures.
 step.oninput=()=>update(+step.value);
 let drag=null;
 function pick(ev){
  const r=step.getBoundingClientRect();
  const i=art.pairAt((ev.clientX-r.left)/r.width);
  if(i!==pair){update(i);tone(392*2**(i/12),.04,.34)}
 }
 step.addEventListener('pointerdown',ev=>{
  if(!ev.isPrimary||ev.button!==0)return;
  ev.preventDefault();step.focus({preventScroll:true});drag=ev.pointerId;
  step.setPointerCapture(drag);pick(ev)
 });
 step.addEventListener('pointermove',ev=>{if(drag===ev.pointerId)pick(ev)});
 step.onlostpointercapture=step.onpointercancel=step.onpointerup=()=>{drag=null};
 $('gradLeft').onclick=()=>update((pair+7)%8);
 $('gradRight').onclick=()=>update((pair+1)%8);
 name.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)name.blur()};
 trigger.onclick=open;
 modelCanvas.addEventListener('yearframe',invite);
 $('gradSnap').onclick=snap;$('gradAgain').onclick=reset;
 $('gradNight').onclick=event=>{
  if(!window.NightPair?.enter(event,dialog,print,pair))dialog.close()
 };
 dialog.addEventListener('close',()=>{shotId++;background=null;idle();motion?.cancel();drag=null;invite()});
 for(const source of [$('who'),$('to')])source.addEventListener('input',()=>{
  if(developed&&$('who').value.trim()!==lastName){developed=false;clearPrint();invite()}
 });
 invite()
})();
