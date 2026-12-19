/* Draw the very same print on the bank and in the moving surface below.
   All coordinates in the source photograph use its 554 x 369 frame. */
(()=>{
 const clamp=x=>Math.max(0,Math.min(1,x));
 function ease(a,b,x){
  const t=clamp((x-a)/(b-a));return t*t*(3-2*t)
 }
 function gradient(ctx,height,stops){
  const g=ctx.createLinearGradient(0,0,0,height);
  stops.forEach(([k,color])=>g.addColorStop(k,color));return g
 }
 function printAtDusk(img){
  if(!img.complete||!img.naturalWidth)return null;
  const crop=document.createElement('canvas');crop.width=554;crop.height=369;
  const ctx=crop.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(img,0,0,554,369);
  // Separate the pale sky from the raised hands, roof and palm leaves.
  let pixels;
  try{pixels=ctx.getImageData(0,0,554,369)}catch{return null}
  const data=pixels.data;
  for(let y=0,k=0;y<369;y++)for(let x=0;x<554;x++,k+=4){
   const l=(data[k]*.3+data[k+1]*.58+data[k+2]*.12)/255;
   const edge=Math.min(x,553-x);
   const sky=(1-ease(202,226,y))*ease(.74,.915,l);
   const light=Math.pow(l,2.42),shirt=ease(210,244,y);
   const v=light*(1-.55*shirt);
   data[k]=12+v*200+shirt*l*9;
   data[k+1]=35+v*139+shirt*l*13;
   data[k+2]=42+v*91+shirt*l*14;
   data[k+3]=255*(1-sky)*ease(0,64,edge)*ease(52,99,y);
  }
  ctx.putImageData(pixels,0,0);
  return crop
 }
 function drawBank(canvas,img,w,h,d,portrait){
  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
  const g=canvas.getContext('2d');
  g.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
  let seed=1897;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const center=portrait?w*.5:w*.686,scale=Math.min(h/343,w/(portrait?446:717));
  const base=h*.978;
  g.fillStyle=gradient(g,h,[[0,'#f4f0e6'],[.13,'#f2ebdd'],[.36,'#edd5b4'],[.64,'#eda575'],[.94,'#bb7463'],[1,'#293d42']]);
  g.fillRect(0,0,w,h);
  function halo(x,y,r,color){
   const a=g.createRadialGradient(x,y,0,x,y,r);
   a.addColorStop(0,color);a.addColorStop(1,color.slice(0,7)+'00');
   g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r)
  }
  const sun=portrait?w*.142:w*.298;
  halo(sun,h*.61,h*.55,'#ffe4a4e0');
  for(let i=0;i<74;i++){
   const x=random()*w,y=h*(.17+random()*.52),l=h*(.013+random()**3*.38);
   g.fillStyle=i%3?'#ffefcc40':'#ac606118';
   g.beginPath();g.ellipse(x,y,l,random()*1.2+.2,-.03,0,7);g.fill();
  }
  g.fillStyle='#fff4cd';g.beginPath();g.arc(sun,h*(portrait?.482:.591),h*.053,0,7);g.fill();
  for(let i=0;i<6;i++){
   const x=sun+(.15+i*.071)*h,y=h*(.37+.037*Math.sin(i*1.7)-i*.022),s=h*(.009+random()*.009);
   g.strokeStyle='#57453899';g.lineWidth=Math.max(.8,s*.28);
   g.beginPath();g.moveTo(x-s,y-s*.47);g.quadraticCurveTo(x-s*.45,y-s*.47,x,y);
   g.quadraticCurveTo(x+s*.32,y-s*.69,x+s,y-s*.8);g.stroke()
  }
  // A low, distant campus skyline keeps the photograph's edges in the trees.
  for(let i=0;i<3;i++){
   const color=['#b67761','#775857','#374044'][i];
   for(let x=-h*.2;x<w;){
    const ww=h*(.04+.24*random()),y=h*(.67+.063*i+random()*.108);
    g.fillStyle=color;g.fillRect(x,y,ww+1,h-y);
    g.fillRect(x+ww*.15,y-h*.012,ww*.39,h*.016);
    g.fillStyle=i?'#ffcf8669':'#ffa76355';
    for(let j=2;j<ww-3;j+=h*.018)for(let b=1;b<5;b++)if(random()<.22)g.fillRect(x+j,y+b*h*.018,h*.01,1.4);
    x+=ww
   }
  }
  for(let i=0;i<Math.min(1700,2*w);i++){
   const x=random()*w,y=h*(.87+.05*Math.cos(16*x/h)+.085*random()),r=h*(.008+.043*random());
   g.fillStyle=['#253d40','#304441','#273c3d'][i%3];
   g.beginPath();g.arc(x,y,r,0,7);g.fill()
  }
  const crop=printAtDusk(img);
  if(crop){
   g.save();g.translate(center-277*scale,base-350*scale);g.scale(scale,scale);
   g.drawImage(crop,0,0);
   // Sparse amber lights follow the curved grid of the same facade.
   for(let col=0;col<13;col++)for(let row=0;row<5;row++){
    if(random()>.25)continue;
    const x=180+col*14.55,y=164+row*10.8-(6-row*.86)*((col-6)/6)**2;
    halo(x+3,y,10,'#ffab4e73');
    g.fillStyle=random()<.3?'#ffbd71':'#ffe1a1';g.fillRect(x,y-1,6.4,3.8)
   }
   g.restore()
  }
  // Layer uneven branches in front of the two sides of the original print.
  for(const sign of [-1,1]){
   for(let j=0;j<28;j++){
    const x=center+sign*scale*(224+random()*178);
    const reach=(Math.abs(x-center)/scale-224)/178;
    const y=base-scale*(47+(1-reach)*55+random()*22+12*Math.cos(j*.51));
    const r=scale*(9+random()*23);
    g.fillStyle=j<14?'#273c40':j<27?'#19323a':'#112932';
    g.beginPath();g.moveTo(x-r*.91,y);g.lineTo(x+r*.91,y);
    g.lineTo(x+sign*85*scale+r,h);g.lineTo(x-r*1.5,h);g.fill();
    g.beginPath();g.arc(x,y,r,0,7);g.fill();
    for(let k=0;k<27;k++){
     const a=random()*6.29,r2=r*(.77+.31*random());
     g.beginPath();g.arc(x+Math.cos(a)*r2,y+Math.sin(a)*r2,r*(.055+random()*.17),0,7);g.fill()
    }
   }
  }
  // Deep foreground leaves break up the vertical contour beside the group.
  for(let i=0;i<540;i++){
   const sign=i%2?1:-1;
   const pos=random(),x=center+sign*scale*(204+pos*210);
   const y=base-scale*(8+random()*55+12*Math.sin(pos*13));
   g.fillStyle=i%3?'#102830':'#162e34';
   g.beginPath();g.arc(x,y,scale*(6+17*random()),0,7);g.fill()
  }
  g.fillStyle=gradient(g,h,[[0,'#081e2800'],[.84,'#081e2800'],[.963,'#091f29de'],[1,'#091e28']]);
  g.fillRect(0,h*.84,w,h*.16);
  for(let i=0;i<Math.ceil(w/23);i++){
   const x=random()*w,y=h*(.95+random()*.043);
   if(Math.abs(x-center)<195*scale)continue;
   halo(x,y,7,'#ffa74f94');
   g.fillStyle='#ffcf86';g.fillRect(x-1.1,y,2.2,1.4)
  }
  g.fillStyle='#112833';g.fillRect(0,h-1,w,1)
 }
 // Cache a vertically inverted view. Only its narrow, displaced strips are
 // recomposited over the pond on each frame. No per-frame pixel readback.
 function mirror(bank,w,h,d,portrait){
  const height=Math.min(h*(portrait?.29:.54),bank.clientHeight*.94);
  const film=document.createElement('canvas');
  film.width=bank.width;film.height=Math.max(1,Math.ceil(height*d));
  const g=film.getContext('2d');
  g.translate(0,film.height);g.scale(1,-1);
  g.drawImage(bank,0,0,film.width,film.height);
  g.setTransform(1,0,0,1,0,0);
  g.globalCompositeOperation='source-atop';
  g.fillStyle='#0d4d5c3a';g.fillRect(0,0,film.width,film.height);
  g.globalCompositeOperation='destination-in';
  g.fillStyle=gradient(g,film.height,[[0,'#000'],[.3,'#000b'],[.54,'#0008'],[.78,'#0002'],[1,'#0000']]);
  g.fillRect(0,0,film.width,film.height);
  return (ctx,time)=>{
   const phase=time*1.23;
   const step=Math.max(1,Math.round(film.height/172));
   const dx=w/film.width,dy=height/film.height;
   ctx.save();
   for(let j=0;j<film.height;j+=step){
    const s=j/film.height,y=j*dy;
    const amplitude=Math.min(8,w*.014)*(.12+s*1.5);
    const shift=amplitude*(Math.sin(y*.21+phase)+.5*Math.sin(y*.63-phase*1.54)+.3*Math.sin(y*2+phase));
    const sample=Math.max(0,Math.min(film.height-step,Math.round(j+amplitude*d*.68*Math.sin(.71*y-phase))));
    ctx.drawImage(film,0,sample,film.width,step,shift-6*dx,y,w+12*dx,dy*step+.5/d)
   }
   // Thin, broken streaks under the sun and in the path of the windows.
   ctx.fillStyle='#ffd184';
   for(let i=0;i<86;i++){
    const f=i/86,ray=i%3!==0,depth=ray?.34+f*.46:.22+f*.53;
    const x=ray?w*(portrait?.142:.298):w*(portrait?.48:.681);
    const size=(ray?1:.58)*(1.7+Math.sin(i*71+phase)*1.14)*(.011*w+4)*(.38+f);
    const offset=Math.cos(i*43.4+phase*.39)*(ray?.016+.047*f:.12)*Math.min(w,770);
    ctx.globalAlpha=(ray?.51:.28)*(1-f)*(.52+.46*Math.sin(i*21-phase*1.33));
    ctx.fillRect(x+offset-size*.5,depth*height,size,1.14)
   }
   ctx.restore()
  }
 }
 // Refract only the annulus crossed by a wave. A self-copy is sampled
 // before writing, so lights, food and the moving fish all bend together.
 function refract(ctx,canvas,d,x,y,u,radius){
  const a=radius,b=a*.59,lift=(1-u)*Math.min(5,a*.13);
  ctx.save();ctx.beginPath();
  ctx.ellipse(x,y,a,b,0,0,Math.PI*2);
  ctx.ellipse(x,y,a*.85,b*.85,0,0,Math.PI*2);
  ctx.clip('evenodd');
  ctx.drawImage(canvas,(x-a)*d,(y-b)*d,a*2*d,b*2*d,x-a-lift,y-b-lift*.8,a*2+lift*2,b*2+lift*1.4);
  ctx.restore()
 }
 // This short camera move belongs to the optional link only. Direct
 // scrolling never snaps. Wheel, touch, navigation and keys take over.
 function pathToWater(link,bank,still,destination,duration){
  if(still||!link)return;
  link.addEventListener('click',event=>{
   if(event.defaultPrevented||event.button||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
   const start=window.scrollY;
   const distance=bank.getBoundingClientRect().top-(parseFloat(getComputedStyle(bank).scrollMarginTop)||0);
   if(distance<100)return;
   event.preventDefault();
   const controller=new AbortController(),now=performance.now();
   const length=duration||1150+420*Math.min(1,distance/innerHeight);
   let raf;
   function stop(){cancelAnimationFrame(raf);controller.abort()}
   for(const name of ['wheel','pointerdown','touchstart','keydown','hashchange','pagehide','popstate']){
    window.addEventListener(name,stop,{passive:true,capture:true,signal:controller.signal})
   }
   function tick(clock){
    if(document.hidden){stop();return}
    const t=clamp((clock-now)/length);
    window.scrollTo({top:start+distance*(.5-.5*Math.cos(Math.PI*t)),behavior:'instant'});
    if(t<1){raf=requestAnimationFrame(tick);return}
    stop();
    if(location.hash!==link.hash){try{history.pushState(null,'',link.hash)}catch{}}
    (destination||document.getElementById('pond')).focus({preventScroll:true})
   }
   raf=requestAnimationFrame(tick)
  })
 }
 window.PondShore={drawBank,mirror,refract,pathToWater}
})();
