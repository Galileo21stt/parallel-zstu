// Two suggested windows follow the two red stoles in the graduation print.
// These are illustrated positions on the facade, never assigned seats.
(()=>{
 const join=$('sitTogether'),stage=$('dusk'),zoom=$('switch'),map=$('windows');
 const quiet=matchMedia('(prefers-reduced-motion: reduce)');
 let fromFilm=false,suggested=[],stop=()=>{};
 const targets=pair=>[pair+3,pair+4].map(col=>panes.find(f=>f.area==='弧形正面'&&f.row===4&&f.col===col));
 function highlight(on){
  for(const group of windowMaps)for(const f of suggested){
   group.children[f.id]?.classList.toggle('pairHint',on);
  }
  stage.classList.toggle('pairWaiting',on);
  magnify.classList.toggle('pairWaiting',on);
  join.hidden=!on;
  if(!on)return;
  const [left]=suggested;
  const {x,y}=center();
  $('pairMark').setAttribute('transform','translate('+x+' '+y+')');
  setRoving(map,map.children[left.id]);
 }
 function refresh(){
  if(!suggested.length)return;
  const n=seats.length;
  highlight(!n);
  const together=n===2&&suggested.every(f=>seats.includes(f));
  stage.classList.toggle('pairLit',together);
  if(!n){
   $('nightTitle').textContent='还坐一起吗？';
   const name=friend&&[...friend].length<6?'你和'+friend:'你们俩';
   $('nightMessage').textContent=name+'站的那边，刚好有两个位子。\n点别的窗，也能换个地方。';
   if(fromFilm){
    $('nightTitle').textContent='还坐老地方吗？';
    const invite=friend&&[...friend].length<6?'你和'+friend:'你们俩';
    $('nightMessage').textContent='靠窗的两个位子，给'+invite+'留着。\n也可以点别的窗，换个地方。'
   }
   zoom.className='smallAction';
   q('#switch span').textContent='自己选窗';
   $('zoomTitle').textContent='挑一扇窗，也可以换个位置';
  }else if(together){
   $('nightTitle').textContent='嗯，还是靠窗。';
   if(fromFilm){
    $('nightMessage').textContent='从这里望下去，正好看见大圆盘。\n还记得入学那天的蛋糕吗？';
    return
   }
   $('nightMessage').textContent='从这里往下看，正好能看见\n刚才拍毕业照的地方。';
  }
 }
 function forget(){
  if(!suggested.length)return;
  stop();highlight(false);suggested=[];fromFilm=false;
  stage.classList.remove('pairLit','pairVisit');
  nightText()
 }
 join.onclick=()=>{
  if(seats.length||suggested.length!==2)return;
  stop();
  const focused=document.activeElement===join;
  // Use the same models, light paths, card text and keyboard controls as
  // individual clicks. Both choices remain reversible.
  suggested.forEach(selectSeat);
  if(focused)$('lvVisit').focus({preventScroll:true})
 };
 function enter(event,dialog,print,pair){
  if(!event||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return false;
  const next=targets(pair);
  if(!next.every(Boolean))return false;
  event.preventDefault();stop();
  makeWindows();
  const box=print.getBoundingClientRect();
  const start={x:box.left+box.width/2,y:box.top+box.height/2,w:print.offsetWidth,h:print.offsetHeight};
  const lights=seats.length?null:next;
  if(suggested.length)highlight(false);
  fromFilm=false;suggested=next;
  dialog.close();
  clearTimeout(tipTimer);
  stage.classList.add('pairVisit');
  nightText();
  if(!quiet.matches&&window.YearWalk?.ride?.(pair)){
   $('years').focus({preventScroll:true});
   return true
  }
  if(location.hash!=='#dusk'){
   try{history.pushState(null,'','#dusk')}catch{}
  }
  stage.scrollIntoView({block:'start',behavior:'instant'});
  stage.focus({preventScroll:true});
  updateBar();
  if(!quiet.matches&&start.w>0&&print.complete&&print.naturalWidth){
   try{stop=animateArrival(print,start,pair,lights)}catch{document.getElementById('pairFlight')?.remove()}
  }
  return true
 }
 // Keep the original print in screen coordinates while the actual night
 // photograph appears underneath. Only the two points move between scenes.
 function animateArrival(print,start,pair,lights){
  const layer=document.createElement('div');
  layer.id='pairFlight';layer.setAttribute('aria-hidden','true');
  const shade=document.createElement('div'),photo=print.cloneNode(false);
  photo.removeAttribute('id');photo.alt='';photo.className='pairPaper';
  Object.assign(photo.style,{left:start.x-start.w/2+'px',top:start.y-start.h/2+'px',width:start.w+'px',height:start.h+'px'});
  const W=innerWidth,H=innerHeight;
  const sheet=svgNode('svg',{viewBox:'0 0 '+W+' '+H,preserveAspectRatio:'none'});
  const defs=svgNode('defs',{}),bloom=svgNode('radialGradient',{id:'pairBloom'});
  for(const [p,c,a] of [[0,'#fffde0',1],[.14,'#ffdf87',.93],[.37,'#ffa536',.44],[1,'#ff9c25',0]])
   bloom.append(svgNode('stop',{offset:p,'stop-color':c,'stop-opacity':a}));
  defs.append(bloom);sheet.append(defs);
  const paths=(lights||[]).map((f,i)=>{
   const end=map.children[f.id].querySelector('.touch').getBoundingClientRect();
   const X=end.left+end.width/2,Y=end.top+end.height/2;
   const dx=((40+GradArt.place(pair+i))/1280-.5)*start.w,dy=(685/1140-.5)*start.h;
   const a=-1.3*Math.PI/180;
   const x=start.x+dx*Math.cos(a)-dy*Math.sin(a),y=start.y+dy*Math.cos(a)+dx*Math.sin(a);
   const reach=Math.max(40,Math.min(H*.20,Math.abs(X-x)*.48+Math.abs(Y-y)*.42));
   const sign=i?1:-1;
   const stroke=svgNode('path',{d:'M'+x+' '+y+' C'+(x+sign*reach*.58)+' '+(y-reach)+' '+(X+sign*reach*.54)+' '+(Y-reach*.72)+' '+X+' '+Y,fill:'none',stroke:'#ffd389','stroke-width':1.5});
   const star=svgNode('g',{});
   star.append(svgNode('circle',{r:26,fill:'url(#pairBloom)'}),svgNode('circle',{r:3.1,fill:'#fffce3'}));
   sheet.append(stroke,star);
   return {stroke,star,pane:map.children[f.id].querySelector('.touch')}
  });
  layer.append(shade,photo,sheet);document.body.append(layer);
  const removers=[];
  let frame=0,done=false;
  function end(){
   if(done)return;
   done=true;cancelAnimationFrame(frame);layer.remove();
   for(const off of removers)off();
   stop=()=>{}
  }
  try{
   for(const o of paths)o.len=o.stroke.getTotalLength();
   const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
   let startTime=performance.now(),settled=false;
   const draw=now=>{
    // Closing a modal restores the scrollbar on some browsers. Check the
    // actual projection again after layout, before the light leaves the paper.
    if(!settled&&now>startTime){
     settled=true;
     for(const o of paths){
      const r=o.pane.getBoundingClientRect();
      const x=r.left+r.width/2,y=r.top+r.height/2;
      o.stroke.setAttribute('d',o.stroke.getAttribute('d').replace(/ [^ ]+ [^ ]+$/, ' '+x+' '+y));
      o.len=o.stroke.getTotalLength()
     }
     startTime=now
    }
    const t=now-startTime;
    if(t>=(paths.length?1570:590)||document.hidden){end();return}
    const drift=smooth((t-125)/650);
    shade.style.opacity=1-smooth(t/690);
    photo.style.opacity=1-smooth((t-165)/530);
    photo.style.transform='translateY('+(drift*start.h*.19)+'px) rotate('+(-1.3-5*drift)+'deg) scale('+(1-.19*drift)+')';
    paths.forEach(({stroke,star,len},i)=>{
     const age=t-85*i,progress=smooth((age-120)/1080);
     const p=stroke.getPointAtLength(len*progress);
     const tail=smooth((age-385)/1040);
     const strength=smooth(age/150)*(1-smooth((age-1150)/315));
     star.setAttribute('transform','translate('+p.x+' '+p.y+') scale('+(.64+.4*strength+.36*smooth((age-930)/250))+')');
     star.style.opacity=strength;
     stroke.style.strokeDasharray=Math.max(0,(progress-tail)*len)+' '+(len+2);
     stroke.style.strokeDashoffset=-tail*len;
     stroke.style.opacity=.74*strength
    });
    frame=requestAnimationFrame(draw)
   };
   for(const key of ['resize','pointerdown','keydown','wheel','touchstart','popstate','pagehide','scroll']){
    const fn=key==='scroll'?()=>{
     if(Math.abs(stage.getBoundingClientRect().top)>45)end()
    }:key==='resize'?()=>{
     if(Math.abs(innerWidth-W)>22||Math.abs(innerHeight-H)>100)end()
    }:end;
    window.addEventListener(key,fn,{passive:true});removers.push(()=>window.removeEventListener(key,fn))
   }
   draw(startTime)
  }catch{end()}
  return end
 }
 function center(){
  if(!suggested.length)return null;
  const [a,b]=suggested;
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2}
 }
 // A preview never reserves seats or overrides a deliberate choice.
 function preview(){
  if(seats.length||(!fromFilm&&suggested.length))return null;
  if(!suggested.length){
   const next=targets(3);
   if(!next.every(Boolean))return null;
   makeWindows();fromFilm=true;suggested=next;
   stage.classList.add('pairVisit');
   refresh()
  }
  return suggested.map(f=>map.children[f.id].querySelector('.touch'))
 }
 function destinations(){
  if(seats.length)return null;
  if(!suggested.length)return preview();
  return suggested.map(f=>map.children[f.id].querySelector('.touch'))
 }
 window.NightPair={enter,forget,refresh,center,preview,destinations};
})();
