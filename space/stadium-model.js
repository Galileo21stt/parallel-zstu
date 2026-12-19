// The four stops are cameras on one continuously reversible shot.
globalThis.makeStadium=function(canvas,overlay,windows,chosen){
 const T=THREE,K=stadiumKit(T),{scene,path}=K,{min,max,cos,sin,PI}=Math;
 const cam=new T.PerspectiveCamera(38,1,.5,660),projected=new T.Vector3();
 const opt={antialias:true,alpha:false,powerPreference:'low-power'};
 let renderer;
 try{
  const context=canvas.getContext('webgl2',opt)||canvas.getContext('webgl',opt);
  if(context)renderer=new T.WebGLRenderer({canvas,context,...opt})
 }catch{}
 renderer??=paperView(canvas,true);
 const cpu=!renderer.isWebGLRenderer,ctx=overlay?.getContext('2d');
 const shell=stadiumShell(K),life=stadiumLife(T,K);
 const exit=globalThis.makeTomorrow?.(T,K,life.duo);
 const home=windows&&globalThis.afterglow?.(T,K,windows);
 const dawn=new T.Color(0xffc389),day=new T.Color(0xb6ced8),night=new T.Color(0x102338),late=new T.Color(0x0b1b20);
 scene.background=dawn.clone();scene.fog=new T.Fog(dawn,110,210);
 const mix=(a,b,v)=>a+(b-a)*v,clamp=v=>min(1,max(0,v));
 const ease=v=>{v=clamp(v);return v*v*(3-2*v)};
 let close=0,size='',w,h,ratio;
 function project(p){
  const q=projected.fromArray(p).project(cam);
  return [(1+q.x)*.5*w,(1-q.y)*.5*h,q.z]
 }
 function glow(x,y,r,c,alpha){
  if(x< -r||y< -r||x>w+r||y>h+r||r<.01||alpha<=0)return;
  ctx.globalAlpha=clamp(alpha);
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'#fffbe2');g.addColorStop(.15,c);g.addColorStop(1,c+'00');
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
 }
 function light(t,f,show,blue){
  if(!ctx)return;
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
  const gold=1-ease(t*1.4);
  if(gold>0){
   const sky=ctx.createLinearGradient(0,0,0,h*.52);
   sky.addColorStop(0,'#101d32');sky.addColorStop(.35,'#452f45ee');sky.addColorStop(.59,'#b25b5399');
   sky.addColorStop(.76,'#ffba6a38');sky.addColorStop(1,'#f7bb7600');
   ctx.globalAlpha=gold;ctx.fillStyle=sky;ctx.fillRect(0,0,w,h*.52);ctx.globalAlpha=1
  }
  ctx.globalCompositeOperation='lighter';
  const unit=min(w/420,h/300,2.4);
  if(gold>0)glow(w*.23,h*.342,unit*52,'#ff9149',gold*.48);
  if(t>8&&exit){
   for(const p of exit.lights){
    const [x,y,z]=project(p),d=cam.position.distanceTo(projected.fromArray(p));
    if(z<0||z>1||d>32||p[2]>64&&cam.position.z<54)continue;
    const k=ease((t-8)/.56)*(1-ease((d-22)/10));
    if(p[2]<64){
     const [left]=project([p[0]-1.15,p[1],p[2]]);
     const radius=min(30*unit,Math.abs(left-x)*.38);
     for(let j=-3;j<=3;j++)glow(x+(x-left)*j/3,y,radius,'#ffc673',k*.16);
     continue
    }
    glow(x,y,unit*min(89,490/d),'#ff9f37',k*.51);
    glow(x,y,unit*min(26,177/d),'#ffda78',k*.8)
   }
  }
  if(t<8.3)for(const p of shell.lamps){
   const [x,y,z]=project(p);if(z>1||z<0)continue;
   glow(x,y,unit*24,'#ffdba0',blue*.67*(1-ease((t-8)/.3)))
  }
  if(show>.2){
   for(const [i,p] of life.beacons.entries()){
    const [x,y,z]=project(p.map(n=>n*show));if(z>1||z<0)continue;
    const [X,Y]=project([p[0]*1.78+24*sin(i*1.72+t*4),.15,26]);
    const g=ctx.createLinearGradient(x,y,X,Y);g.addColorStop(0,'#407aff');g.addColorStop(1,'#2fbdff00');
    ctx.globalAlpha=show*.7;ctx.fillStyle=g;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X-9*unit,Y);ctx.lineTo(X+11*unit,Y);ctx.fill();
    glow(x,y,unit*29,'#92d1ff',show)
   }
   for(const {g,p,v} of life.stars){
    if(!g.visible)continue;
    const [x,y]=project([g.position.x+p[0]*g.scale.x,p[1]*g.scale.y,p[2]*g.scale.z]);
    glow(x,y,unit*(1+2*v),'#ffe9b4',show*(.65+.27*sin(v*30+t*15)))
   }
  }
  if(close>.35&&t<8.45){
   const k=ease((close-.35)/.65);
   for(let j=0;j<=23;j++){
    const [x,y,z]=project(path(.12+j*.019,49.5,3.5));
    if(z>1||z<0)continue;
    glow(x,y,unit*4,'#ffac54',k*.88*(1-ease((t-8)/.45)))
   }
  }
  if(t>2.58&&close<.66){
   const k=ease((t-2.58)/.39)*(1-ease(close/.66));
   for(const [x,y,z] of shell.lamps){
    const [u,v]=project([x*.88,.13,z*.62]);
    glow(u,v,unit*51,'#ffd791',k*.19)
   }
   ctx.globalAlpha=k;ctx.lineJoin=ctx.lineCap='round';ctx.strokeStyle='#ef994a';
   ctx.shadowColor='#ff8d22';ctx.shadowBlur=8*ratio;ctx.lineWidth=2.4*unit;
   ctx.beginPath();
   for(let i=0;i<=Math.ceil(f*210);i++){
    const [x,y]=project(path(min(f,i/210),41,.35));
    if(!i)ctx.moveTo(x,y);else ctx.lineTo(x,y)
   }
   ctx.stroke();ctx.shadowBlur=0;
   for(let i=0;i<4;i++){
    const [x,y]=project(path(i/4,41,.5));
    glow(x,y,unit*4.8,'#ffc687',k*(f>=i/4?1:.6))
   }
   const [x,y]=project(path(f,41,1.4));
   glow(x,y,unit*(f?10:16),'#ffbb58',k*.77);
   for(const r of [40.18,41.8]){
    const [x,y]=project(path(f,r,2.9));
    glow(x,y,unit*3.7,'#ffda99',k)
   }
  }
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
 }
 function draw(t,turn=0,fast=false){
  w=canvas.clientWidth;h=canvas.clientHeight;if(!w||!h)return;
  const key=w+'x'+h+'/'+(fast&&cpu);
  if(key!==size){
   ratio=min(devicePixelRatio||1,2.7,Math.sqrt(2750000/(w*h)));
   if(!cpu)renderer.setPixelRatio(ratio);
   renderer.setSize(w,h,cpu&&fast);
   if(ctx){overlay.width=Math.round(w*ratio);overlay.height=Math.round(h*ratio)}
   size=key
  }
  const a=w/h,up=ease(t),dusk=ease(t-1),rise=ease(t-2),walk=clamp((t-3)/4);
  const between=(a,b,c,d)=>mix(mix(mix(a,b,up),c,dusk),d,rise);
  close=ease(t-7);
  const width=between(max(112,53*a),max(139,94*a),max(110,77*a),max(228,172*a));
  const tilt=between(.172,.662,.421,1.035);
  const yaw=between(.26,-.29,.36,.126)+turn*(1-rise);
  const dist=between(81,157,124,289)*max(1,a/1.73);
  const y=between(6,1,3.5,3),z=between(-41,0,-3,0);
  cam.aspect=a;
  const endW=max(6.8,4.4*a),endD=8.6;
  cam.fov=360/PI*Math.atan(mix(width/dist,endW/endD,close)/(2*a));
  cam.position.set(dist*cos(tilt)*sin(yaw),y+dist*sin(tilt),z+dist*cos(tilt)*cos(yaw));
  // Keep a high angle until we are past the floodlight and railing.
  // The camera eases into the same low position at the finish line.
  if(close>0){
   const d=dist*Math.pow(endD/dist,close),az=mix(yaw,1.025,close),el=mix(tilt,.073,close*close*close);
   const follow=1-(1-close)*d/dist;
   const focus=[42*follow,mix(y,1.06,follow),mix(z,41,follow)];
   cam.position.set(focus[0]+d*cos(el)*sin(az),focus[1]+d*sin(el),focus[2]+d*cos(el)*cos(az));
   cam.lookAt(...focus)
  }else cam.lookAt(0,y,z);

  const blue=ease((t-1.16)/.79),fade=ease((t-2.07)/.69);
  scene.background.copy(dawn).lerp(day,up).lerp(night,blue).lerp(late,fade);
  scene.fog.color.copy(scene.background);
  scene.fog.near=dist+between(12,38,27,72);
  scene.fog.far=dist+between(111,129,90,99);
  // Sink the skyline into haze before the model separates from its ground.
  shell.back.position.y=-38*ease((t-2.24)/.56);
  shell.back.visible=t<2.8;
  if(t>2.25)scene.fog.far=max(scene.fog.near+12,scene.fog.far-44*sin(PI*ease((t-2.25)/.75)));
  scene.fog.near=mix(scene.fog.near,56,close);
  scene.fog.far=mix(scene.fog.far,218,close);
  K.light(blue,.76*(1-up));const show=life.update(t,walk);
  exit?.update(min(t,12),cam,a);
  home?.update(t,cam,a,chosen?.()||[]);
  cam.updateProjectionMatrix();cam.updateMatrixWorld();
  renderer.render(scene,cam);light(t,walk,show,blue);
  if(ctx)home?.paint(ctx,project,glow,w,h);
  return '#'+scene.background.getHexString()
 }
 return {home,draw,scene,cam,cpu,project,path,duo:life.duo}
};
