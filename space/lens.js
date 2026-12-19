// The time origin in places/render/cinema.cpp precedes the cut by 1.6 s.
// Film coordinates (east, north, up) map to Three (east, up, south).
globalThis.FilmLens=(()=>{
 const keys=[
 [-2,64,1.02,1.2,38,59,0,.731],[0,54.4,1.2,.96,31,51,0,.714],
 [1.6,43,.9,.67,18,45,.04,.715],[3.3,34.4,2.53,1.57,2,33,.14,.717],
 [4.9,27.1,5.65,2.28,-15,22,.26,.716],[6.08,25.6,7.55,3.44,-26,18,.268,.72],
 [8.45,33.45,7.88,5.19,-35,16.1,.268,.758],[9.32,32.9,7.88,5.15,-32,15.1,.268,.754],
 [10.3,22.1,7.85,4.68,-20,11,.268,.75],[11.33,10.5,7.84,4.37,-7.2,6.2,.268,.742],
 [12.45,3.48,7.84,4.334,1.7,3.25,.268,.745],[13.46,1.11,7.818,4.307,7.52,4.05,.268,.805],
 [14.47,.436,7.80,4.22,9.9,9.6,.268,.86],[15.38,.187,7.795,4.198,7.9,22,.268,.89],
 [16.75,.126,7.796,4.193,1.33,56,.268,.879],[17.6,.119,7.796,4.193,-1.7,64,.268,.87],
 [18.5,.118,7.796,4.193,-2,65,.268,.87],[21,.1,7.796,4.193,-2,65,.268,.87]];
 const clamp=x=>Math.max(0,Math.min(1,x));
 function smooth(a,b,x){const f=clamp((x-a)/(b-a));return f*f*(3-2*f)}
 function pose(seconds,portrait){
  const t=Math.max(0,Math.min(389/24,seconds))+1.6;
  let k=1;while(keys[k+1][0]<t)k++;
  const dt=keys[k+1][0]-keys[k][0],r=(t-keys[k][0])/dt;
  function at(j){
   const get=i=>j===1?Math.log(keys[i][j]):keys[i][j];
   const a=get(k),b=get(k+1),m=(b-get(k-1))*dt/(keys[k+1][0]-keys[k-1][0]),n=(get(k+2)-a)*dt/(keys[k+2][0]-keys[k][0]);
   return a+(b-a)*r*r*(3-2*r)+r*(1-r)*((1-r)*m-r*n)
  }
  const s=(a,b)=>smooth(a,b,t),shift=[0];
  for(let i=1;i<=12;i++)shift[i]=shift[i-1]+(.28+(i===5?.57:i===6?.86:0))*s(5.05+.125*i,7.14+.125*i)*(i===6?1-.98*s(9.56,13.42):1);
  const cx=portrait?.5-.042*(1-s(1.45,3.55)):.669+.023*s(3,6)-.04*(1-s(1.35,3.36))-.04*s(13,15);
  const cy=portrait?.438-.026*s(4,7)-.051*s(12.7,16):.555-.046*s(12.55,14.24)+.002*s(14.24,16.24);
  const focal=(portrait?1.53-.09*s(5.5,7.5)+.24*s(12,14.2)-.45*s(14.6,16.9):.877+.14*s(9.2,14.3)-.15*s(14.43,16.59))/at(7);
  return {t,shift,cx,cy,focal,portrait,night:s(3.48,8.45),inner:s(12.5,14.62),dist:Math.exp(at(1)),
   x:at(6),y:at(2),z:at(3)-.021*s(10.2,14.9),az:at(4)*Math.PI/180,el:at(5)*Math.PI/180}
 }
 function align(camera,h,w,height,turn=0,lift=0,center=0,zoom=1,fit){
  const {x,y,z,dist,portrait}=h;
  const [ow,oh,ox,oy]=fit||[portrait?558:1104,portrait?968:676,portrait?.5:.66,portrait?.5:.49];
  const scale=Math.max(w/ow,height/oh),sw=ow*scale,sh=oh*scale;
  const u=h.cx*sw+(w-sw)*ox,v=h.cy*sh+(height-sh)*oy;
  const f=h.focal*sw*zoom;
  const a=h.az+turn,e=h.el+lift;
  camera.position.set(x+dist*Math.sin(a)*Math.cos(e),z+dist*Math.sin(e),-y+dist*Math.cos(a)*Math.cos(e));
  camera.lookAt(x,z,-y);
  camera.aspect=w/height;camera.fov=360/Math.PI*Math.atan(height/(2*f));camera.near=Math.max(.00045,dist*.003);camera.far=Math.max(4,dist*8);
  camera.updateProjectionMatrix();
  camera.projectionMatrix.elements[8]=(1-2*u/w)*(1-center);
  camera.projectionMatrix.elements[9]=(2*v/height-1)*(1-center);
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();camera.updateMatrixWorld();
  return f
 }
 return {pose,align,smooth}
})();
