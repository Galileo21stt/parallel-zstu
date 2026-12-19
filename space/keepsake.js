// The print is a still from the same camera as the scene, never a screen grab.
// A single overlapping viewport lets it leave the last shot without scroll locks.
(()=>{
 const id=n=>document.getElementById(n);
 const end=id('last');
 const page=id('paperFace');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const shots=[
  ['白线','再走一圈吧。','两个人牵着手站在蓝色跑道的起跑线上','再见面的时候，我们还从这条白线出发。走慢一点，好吗？'],
  ['路灯下','明天见。','路灯下，两个人面对面挥手道别','那天说了明天见。下次见面，换我在那盏灯下等你。'],
  ['岔路口','一人走一边。','俯瞰岔路，两个人沿着灯下的两条路走远','要不要再走一圈？这次，在岔路口等我一下，我们拍张照。']
 ];
 let choice=2,images=[],pending,ready=false;
 const current=()=>({image:images[choice],number:choice+1,place:shots[choice][0],caption:shots[choice][1],message:shots[choice][3]});
 function setShot(index,animate=true){
  choice=(index+3)%3;
  const img=id('paperView'),shot=current();
  img.src=shot.image.src;img.alt=shots[choice][2];
  id('paperTitle').textContent=shot.caption;
  id('paperLocation').textContent=shot.place;
  id('paperCount').textContent='0'+shot.number+' / 03';
  id('paperStatus').textContent='第'+shot.number+'张，'+shot.place+'。'+shot.caption;
  if(animate){
   if(!reduced.matches&&page.animate)page.animate([
    {transform:'perspective(800px) rotate(1deg) rotateY(-9deg) translateY(-5px)',opacity:.76},
    {transform:'perspective(800px) rotate(3deg) rotateY(0deg)',opacity:1}
   ],{duration:390,easing:'cubic-bezier(.2,.7,.3,1)'});
   window.campusAudio?.cue('sheet',.68)
  }
 }
 function step(delta){if(ready){setShot(choice+delta)}}
 // A sideways swipe changes prints. Vertical reading remains native.
 let press,swiped=false;
 page.style.touchAction='pan-y pinch-zoom';
 page.onpointerdown=e=>{
  if(!e.isPrimary)return;
  swiped=false;press=[e.clientX,e.clientY,e.pointerId];
 };
 page.onpointercancel=()=>{press=null};
 page.onpointerup=e=>{
  if(!press||e.pointerId!==press[2])return;
  const x=e.clientX-press[0],y=e.clientY-press[1];press=null;
  if(Math.abs(x)>42&&Math.abs(x)>1.5*Math.abs(y)){swiped=true;step(x<0?1:-1)}
 };
 page.addEventListener('click',e=>{
  if(swiped&&e.detail){e.stopImmediatePropagation();swiped=false}
 },true);
 id('paperPrev').onclick=page.onclick=()=>step(-1);
 id('paperNext').onclick=()=>step(1);
 id('endAlbum').addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
 });
 function prepare(){
  if(pending)return pending;
  pending=window.loadCampusPart('keepsake-prints').then(async()=>{
   if(window.zstuPrints?.length!==3)throw Error('Incomplete prints');
   images=window.zstuPrints.map(src=>{const img=new Image();img.src=src;return img});
   await Promise.all(images.map(img=>img.decode()));
   setShot(2,false);ready=true;
   end.classList.add('printed');id('endAlbum').hidden=false;
   id('writeLast').dataset.place='keepsake';
   id('writeLastLabel').textContent='用这张写卡';
  }).catch(()=>{pending=null});
  return pending
 }
 window.lastPrint={current,prepare,all:()=>images.slice()};
 new IntersectionObserver(([e])=>{if(e.isIntersecting)prepare()},{rootMargin:'175% 0px'}).observe(end);
})();
