/* Ring in the west-window projection, in 1080 x 607 display units. */
(()=>{
 const clamp=x=>Math.max(0,Math.min(1,x));
 const blend=(a,b,k)=>a+(b-a)*k;
 const ease=(a,b,t)=>{const k=clamp((t-a)/(b-a));return k*k*(3-2*k)};
 function frame(progress,photo,origin){
  const p=clamp(progress),move=ease(.015,.56,p);
  const unit=photo.width/1080;
  const cx=photo.left+537*unit,cy=photo.top+262*unit;
  const x=blend(origin.x,cx,move),y=blend(origin.y,cy,move);
  const start=origin.radius||12;
  const rx=blend(start,170*unit,move),ry=blend(origin.radius?start*.59:7,60*unit,move);
  const open=ease(.54,.95,p);
  const mx=rx+photo.width*.61*open,my=ry+photo.width*.36*open;
  const thread=ease(.52,.92,p);
  return {x,y,cx,cy,rx,ry,mx,my,thread,
   wave:ease(0,.11,p)*(1-ease(.54,.91,p)),paper:ease(.255,.57,p),
   caption:ease(.48,.68,p)}
 }
 function start(){
  const get=id=>document.getElementById(id);
  const plaza=get('plaza'),film=get('plazaFilm'),image=get('plazaPhoto');
  const ink=get('plazaInk'),caption=plaza.querySelector('figcaption'),link=get('toPlaza');
  const echo=ink.querySelector('.echo'),wake=ink.querySelector('.wake');
  const silk=ink.querySelector('.silk'),glint=ink.querySelector('.glint');
  const flecks=document.createElementNS('http://www.w3.org/2000/svg','ellipse');
  flecks.setAttribute('class','spray');ink.prepend(flecks);
  const pool=get('water'),chapter=get('circle');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let touch=null,near=false,raf=0;
  function align(node,f,r=1){
   node.setAttribute('cx',f.x);node.setAttribute('cy',f.y);
   node.setAttribute('rx',f.rx*r);node.setAttribute('ry',f.ry*r)
  }
  function paint(){
   raf=0;
   const box=plaza.getBoundingClientRect(),width=image.getBoundingClientRect().width;
   if(!box.width||!width)return;
   const vh=document.documentElement.clientHeight;
   // On landscape displays the center of the plaza sits much farther
   // down the page. Let the wave travel with it until it enters the view.
   const delay=Math.min(.21,clamp((film.offsetHeight/vh-.48)*.48));
   const raw=clamp((vh-box.top)/(vh*.93));
   const p=motion.matches?1:raw*(1-4*delay*raw*(1-raw));
   const from=touch||{x:.5,y:.87};
   const f=frame(p,{left:(box.width-width)*.5,top:image.offsetTop,width},
    {x:from.x*box.width,y:Math.max(-vh*.63,(from.y-1)*pool.clientHeight),radius:from.radius});
   if(pool.parentElement){
    const menu=pool.parentElement.querySelector('.afterFish');
    const opacity=motion.matches?1:1-ease(.025,.15,p);
    menu.style.setProperty('--paths',opacity);
    menu.classList.toggle('pastWater',opacity===0)
   }
   align(wake,f);align(echo,f,.83);align(silk,f);align(flecks,f,1.21);
   wake.style.opacity=f.wave;echo.style.opacity=.49*f.wave;
   silk.setAttribute('stroke-dasharray',f.thread+' 1');
   silk.style.opacity=f.thread>0?.95-.38*ease(.88,1,p):0;
   // Distance along an ellipse is not proportional to polar angle.
   if(f.thread>0&&f.thread<1){
    const point=silk.getPointAtLength(f.thread*silk.getTotalLength());
    glint.setAttribute('cx',point.x);glint.setAttribute('cy',point.y);
    glint.style.opacity=1
   }else glint.style.opacity=0;
   // Move the panorama with the opening. The people remain inside
   // the first small circle even before it reaches the plaza.
   film.style.opacity=f.paper;
   film.style.transform=p>=.56?'none':'translate('+(f.x-f.cx)+'px,'+(f.y-f.cy)+'px)';
   film.style.clipPath=p>=.95?'none':'ellipse('+f.mx+'px '+f.my+'px at '+f.cx+'px '+f.cy+'px)';
   caption.style.opacity=f.caption;
   ink.style.setProperty('--spray',f.wave*.78)

  }
  function request(){
   if(raf)return;
   // The transformed film can move outside an observer’s clip during
   // the sweep. The figure itself always occupies its place in the page.
   if(!near){
    const rect=plaza.getBoundingClientRect();
    if(!(rect.bottom>=-80&&rect.top<=document.documentElement.clientHeight+80))return
   }
   raf=requestAnimationFrame(paint)
  }
  function feedAt(x,y,radius){
   touch={x:clamp(x),y:clamp(y),radius};request()
  }
  new IntersectionObserver(([entry])=>{
   near=entry.isIntersecting;
   request()
  },{rootMargin:'160px 0px'}).observe(plaza);
  const resize=new ResizeObserver(request);resize.observe(film);resize.observe(pool);
  window.addEventListener('scroll',request,{passive:true});
  window.addEventListener('resize',request);
  window.addEventListener('pageshow',request);
  motion.addEventListener('change',request);
  window.PondShore?.pathToWater(link,chapter,motion.matches,chapter,2280);
  paint();
  return feedAt
 }
 window.PlazaRing={frame,start}
})();
