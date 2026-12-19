// Direct manipulation in the existing hero. No second WebGL context or scene.
globalThis.bindSection=function({hero,panel,section,reduce,speed,onReturn,loadWindow,windowSeat}){
 const box=document.createElement('div');
 box.id='cut';box.hidden=true;box.setAttribute('role','region');box.setAttribute('aria-label','图书馆分层模型');
 box.innerHTML=`
  <svg class="cutGuide" aria-hidden="true"><path/></svg>
  <svg class="sixthGuide" aria-hidden="true"><path pathLength="1"/><circle r="4"/></svg>
  <button class="cutExit">← 返回镜头</button>
  <div class="cutScale"></div>
  <div class="cutHead" aria-live="polite"><small>LIBRARY　 /　 SECTION</small><strong></strong><p></p></div>
  <button id="cutRoof" aria-label="提起屋顶，也可以用上下方向键控制开合"><i></i><span>向上提起</span></button>
  <button id="cutDesk" hidden><span>坐到窗边　↗</span></button>
  <div class="cutRail" role="group" aria-label="抽出楼层" hidden></div>
  <div class="cutFoot">
   <div class="cutZoom" hidden><button aria-label="缩小">−</button><output></output><button aria-label="放大">＋</button></div>
   <button class="cutAction"></button>
  </div>`;
 hero.append(box);
 const q=s=>box.querySelector(s),roof=q('#cutRoof'),desk=q('#cutDesk'),rail=q('.cutRail'),action=q('.cutAction'),exit=q('.cutExit');
 const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),text=(el,s)=>{if(el.textContent!==s)el.textContent=s};
 const place=(el,p)=>{el.style.left=p[0]+'px';el.style.top=p[1]+'px'};
 const hands=new Map();
 let model,raf=0,animation,points,base,grip,returnAz,fast=false,lock=false;
 const showing=()=>!box.hidden;
 const line=q('.sixthGuide path'),pin=q('.sixthGuide circle'),foot=q('.cutFoot');
 function guide(){
  if(!model.invite||animation||grip||!points.lampEnd)return;
  const [x,y]=points.lampEnd;
  const area=box.getBoundingClientRect(),w=area.width,h=area.height;
  const side=w>1040&&w/h>1.30;
  foot.style.setProperty('--atLevel',y+'px');
  const button=action.getBoundingClientRect();
  const endX=side?button.left-area.left-9:button.right-area.left+9;
  const endY=button.top-area.top+button.height/2;
  const edge=Math.min(w-15,Math.max(endX+14,x+22,w*.89));
  // On narrow screens the leader travels down the margin, clear of the roof handle.
  const d=side?'M'+x+' '+y+' H'+endX:'M'+x+' '+y+' H'+edge+' V'+endY+' H'+endX;
  line.setAttribute('d',d);
  pin.setAttribute('cx',x);pin.setAttribute('cy',y)
 }
 function paint(){
  if(!showing())return;
  const moving=!!(animation||grip?.moved);
  if(fast!==moving){fast=moving;speed(moving)}
  const {sel,u,pull,zoom,seat,enter}=model,chosen=sel>=0,opened=u>.12;
  points=section.render(model,hero.clientWidth,hero.clientHeight);
  box.style.opacity=enter;
  box.classList.toggle('moving',!!animation);
  box.classList.toggle('flying',seat>0||enter<1);
  box.toggleAttribute('data-picked',chosen);
  box.classList.toggle('invited',model.invite);
  box.classList.toggle('waiting',model.invite&&enter===1&&!animation&&!grip);
  q('path').setAttribute('d',points.silk);q('path').style.opacity=Math.min(u*3,.79)*(1-pull);
  roof.hidden=chosen;
  if(!chosen){
   place(roof,points.roof);
   roof.classList.toggle('down',u>.85);
   text(q('#cutRoof span'),model.invite?'轻点或上拖屋顶':u>.85?'向下合拢':u>.015?'上下拖动':'向上提起');
   roof.setAttribute('aria-label',u>.85?'合拢屋顶':'提起屋顶，也可以用上下方向键控制开合')
  }
  rail.hidden=model.invite||!opened||chosen;
  // Project each tick at the slab centre. Thin crowded labels away from the reading room first.
  if(!rail.hidden){
   const used=[],ticks=rail.children;
   for(let i of [5,11,0,8,2,7,3,9,1,4,6,10]){
    const y=points.floors[i][1],b=ticks[i];
    b.hidden=used.some(v=>Math.abs(v-y)<27);
    if(!b.hidden){used.push(y);b.style.top=y+'px'}
   }
   for(let i=0;i<12;i++){
    const b=ticks[i],y=points.floors[i][1];
    if(!b.hidden)b.style.height=Math.min(48,...used.filter(v=>v!==y).map(v=>Math.abs(y-v)))+'px'
   }
  }
  desk.hidden=sel!==5||pull<1||seat>0;
  if(!desk.hidden)place(desk,points.desk);
  q('.cutZoom').hidden=!chosen;
  text(q('output'),Math.round(zoom*100)+'%');
  text(q('.cutScale'),chosen?String(sel+1).padStart(2,'0')+' F　/　12':'展开　'+Math.round(100*u)+' %');
  text(q('strong'),chosen?(sel===5?'六楼 · 阅览室':(sel+1)+' 楼 · 分层示意'):model.invite||opened?'哪一层还亮着？':'图书馆');
  text(q('.cutHead p'),chosen?'拖动旋转 · 双指或滚轮缩放':model.invite?'六楼靠窗的位子，还空着。':opened?'轻点楼板抽出一层':'提起屋顶，松手停在任意位置');
  text(exit,chosen?'返回全馆':'返回镜头');
  text(action,chosen?'放回楼层':model.invite||opened?'抽出六楼':'展开图书馆');
  guide()
 }
 function queue(){if(!raf)raf=requestAnimationFrame(step)}
 function step(now){
  raf=0;if(!showing())return;
  let done;
  if(animation){
   const {to,from,start,ms,end}=animation;
   const u=reduce?1:clamp((now-start)/ms,0,1),k=u*u*(3-2*u);
   for(let key in to)model[key]=u===1?to[key]:from[key]+(to[key]-from[key])*k;
   if(u===1){animation=null;done=end}
  }
  paint();done?.();if(animation)queue()
 }
 function go(to,ms,end){
  animation={from:{...model},start:performance.now(),ms,to,end};queue()
 }
 function focus(el){el.focus({preventScroll:true})}
 function clear(){
  hands.clear();grip=null;box.classList.remove('grip')
 }
 // An earlier scroll or keyboard focus may have tucked the return control
 // underneath the fixed site header. Realign on entry, never during a drag.
 function align(){
  if(hero.getBoundingClientRect().top< -3)window.scrollTo({top:0,behavior:'instant'})
 }
 function show(az,invite=false,frame=null){
  if(showing())return;
  align();section.remember();
  model={invite,u:0,az:clamp(az,-.9,.9),tilt:.82,pull:0,sel:-1,zoom:1,enter:0,seat:0};
  panel.inert=true;box.hidden=false;hero.classList.add('sectionOn','nocturne');
  // Continue at the joint seen in the scroll film. Complete the pull
  // before letting a reader rotate the slab or sit at the desk.
  if(frame!==null){
   const S=FilmLens.smooth;
   model.enter=1;model.u=S(12,44,frame);model.az+= (.14-model.az)*S(0,44,frame);
   if(frame<27){
    model.invite=true;
    go({u:Math.max(.32,model.u)},640,()=>focus(action));paint();return
   }
   if(frame<43){paint();pull(5);returnAz=.14;return}
   const narrow=1-S(.52,.95,hero.clientWidth/hero.clientHeight),k=S(44,72,frame);
   model.u=1;model.az=.14-(.53+.71*narrow)*k;model.pull=k;
   model.tilt+=.3*narrow*k;model.zoom+=.30*narrow*k;
   if(frame<72){paint();pull(5);returnAz=.14;return}
   returnAz=.14;model.sel=5;paint();focus(desk);
   if(frame>=85)arrive(frame);
   return
  }
  // One short demonstration on the real joints. No loop and no snap on release.
  go({enter:1},invite?640:760,()=>{
   if(model.invite)go({u:.32},890,()=>focus(action));
   else focus(roof)
  });paint()
 }
 function hide(){
  if(!showing())return;
  clear();animation=null;cancelAnimationFrame(raf);raf=0;lock=fast=false;speed(false);
  section.restore();box.hidden=true;panel.inert=false;hero.classList.remove('sectionOn')
 }
 function leave(){
  if(lock)return;
  if(model.sel>=0){putBack();return}
  model.invite=false;clear();lock=true;go({u:0,enter:0},580,()=>{hide();onReturn()})
 }
 function toggle(){
  if(lock||model.sel>=0)return;
  model.invite=false;align();go({enter:1,u:model.u>.85?0:1},720)
 }
 function pull(i){
  if(lock||model.enter<1||model.sel>=0)return;
  model.invite=false;align();clear();model.sel=i;returnAz=model.az%(2*Math.PI);if(returnAz>Math.PI)returnAz-=2*Math.PI;if(returnAz< -Math.PI)returnAz+=2*Math.PI;model.az=returnAz;
  if(i===5)loadWindow().catch(()=>{});
  const narrow=1-FilmLens.smooth(.52,.95,hero.clientWidth/hero.clientHeight);
  go({u:Math.max(model.u,.32),pull:1,az:-.39-.71*narrow,tilt:.82+.30*narrow,zoom:1+.30*narrow},1020,()=>focus(i===5?desk:action))
 }
 function putBack(){
  if(lock)return;
  align();clear();lock=true;
  go({pull:0,az:returnAz,zoom:1,tilt:.82,seat:0},790,()=>{
   model.sel=-1;lock=false;paint();focus(action)
  })
 }
 function arrive(frame=null){
  if(lock||model.sel!==5||model.pull!==1)return;
  clear();lock=true;
  base={az:model.az,tilt:model.tilt,zoom:model.zoom};
  const direct=typeof frame==='number';
  go({seat:1,az:0,tilt:section.page.angle,zoom:1},direct?Math.max(1,600*(1-FilmLens.smooth(85,96,frame))):1680,()=>{
   const modal=document.getElementById('living');
   modal.addEventListener('close',()=>{
    if(!showing())return;
    go({...base,seat:0},1090,()=>{
     lock=false;
     if(hero.getBoundingClientRect().bottom>innerHeight*.5&&!document.querySelector('dialog[open]'))focus(desk)
    })
   },{once:true});
   const page=section.reading();
   if(direct)page.storyFrame=frame;
   windowSeat(page)
  })
 }
 function scale(z){
  if(!lock&&model.pull===1)go({zoom:clamp(z,.72,5)},170)
 }
 for(let i=0;i<12;i++){
  const b=document.createElement('button');b.dataset.l=i;b.textContent=i+1;
  b.setAttribute('aria-label','抽出'+(i+1)+'楼');b.onclick=()=>pull(i);rail.append(b)
 }
 exit.onclick=leave;desk.onclick=arrive;
 action.onclick=()=>model.sel>=0?putBack():model.invite||model.u>.12?pull(5):toggle();
 q('.cutZoom button').onclick=()=>scale((animation?.to.zoom??model.zoom)/1.32);
 q('.cutZoom button:last-child').onclick=()=>scale((animation?.to.zoom??model.zoom)*1.32);
 // Pointer activation is handled on release so a lift can never turn into a click.
 roof.onclick=e=>{if(!e.detail)toggle()};
 const local=e=>{const r=box.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
 function distance(){
  const [a,b]=hands.values();return Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))
 }
 function down(e){
  if(e.button!==0||lock||model.enter<1||model.sel>=0&&model.pull<1||hands.size>=2)return;
  const b=e.target.closest('button');
  if(b&&b!==roof)return;
  const [x,y]=local(e);
  hands.set(e.pointerId,[x,y]);box.setPointerCapture(e.pointerId);
  if(hands.size===2){
   grip={multi:true,moved:true,z:model.zoom,len:distance()};return
  }
  animation=null;
  grip={x,y,az:model.az,tilt:model.tilt,top:points.roof[1],
   roof:model.sel<0&&(b===roof||Math.abs(y-points.roof[1])<33&&Math.abs(x-points.roof[0])<Math.min(220,box.clientWidth*.34))};
  box.classList.add('grip')
 }
 function move(e){
  if(!hands.has(e.pointerId)||!grip)return;
  const [x,y]=local(e);hands.set(e.pointerId,[x,y]);
  if(grip.multi){
   if(model.sel>=0&&hands.size===2){model.zoom=clamp(grip.z*distance()/grip.len,.72,5);queue()}
   return
  }
  const dx=x-grip.x,dy=y-grip.y;
  if(!grip.moved&&Math.hypot(dx,dy)<4)return;
  if(!grip.moved&&model.invite&&Math.abs(dx)<Math.abs(dy)&&
     Math.abs(grip.x-points.roof[0])<Math.min(300,box.clientWidth*.42)&&
     grip.y>points.roof[1]&&grip.y<points.floors[0][1]+28)grip.roof=true;
  grip.moved=true;
  model.invite=false;
  if(grip.roof)model.u=section.lift(model,grip.top+dy);
  else{
   model.az=grip.az-dx*3.65/Math.min(900,box.clientWidth);
   if(model.sel>=0)model.tilt=clamp(grip.tilt+dy*.004,.18,1.48)
  }
  queue()
 }
 function up(e){
  if(!hands.has(e.pointerId)||!grip)return;
  if(e.type==='pointerup'&&!grip.multi)move(e);
  hands.delete(e.pointerId);if(hands.size)return;
  const g=grip;clear();queue();
  if(g.moved||e.type!=='pointerup')return;
  if(g.roof){toggle();return}
  if(model.sel<0){
   if(model.u<=.12){toggle();return}
   const i=section.hit(g.x,g.y);
   // Include the dark gap either side of the lit slab on small touch screens.
   if(model.invite&&Math.abs(g.y-points.floors[5][1])<21&&
      Math.abs(g.x-points.floors[5][0])<Math.min(box.clientWidth*.38,box.clientHeight*.31)&&
      (i<0||Math.abs(i-5)<=1))pull(5);
   else if(i>=0)pull(i)
  }else if(model.sel===5&&Math.hypot(g.x-points.desk[0],g.y-points.desk[1])<40)arrive()
 }
 for(const [name,handler] of Object.entries({pointerdown:down,pointermove:move,pointerup:up,pointercancel:up,lostpointercapture:up}))box.addEventListener(name,handler);
 box.addEventListener('wheel',e=>{
  if(model.pull!==1||lock)return;
  e.preventDefault();scale((animation?.to.zoom??model.zoom)*Math.exp(clamp(-e.deltaY*.003,-.29,.29)))
 },{passive:false});
 function key(e){
  if(e.key==='Escape'){leave();return}
  if(lock||model.enter<1||animation&&model.sel>=0)return;
  const d=['ArrowRight','ArrowUp','+','='].includes(e.key)?1:-1;
  if(['ArrowLeft','ArrowRight'].includes(e.key))model.az+=d*.13;
  else if(['ArrowDown','ArrowUp','+','-','='].includes(e.key)){
   if(model.sel>=0){scale(model.zoom*Math.pow(1.28,d));e.preventDefault();return}
   model.invite=false;model.u=clamp(model.u+.08*d,0,1)
  }else return;
  model.invite=false;animation=null;e.preventDefault();queue()
 }
 return {show,hide,key,resize:queue,get picked(){return showing()&&model.sel>=0},get active(){return showing()}}
}
