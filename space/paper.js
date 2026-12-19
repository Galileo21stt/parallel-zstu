// Small flat-shaded depth renderer for webviews with WebGL disabled.
// Projects the same unindexed batches. Clip the near plane before division.
globalThis.paperView=function(canvas,fine=false){
 const ctx=canvas.getContext('2d'),T=THREE,matrix=new T.Matrix4(),proj=new T.Matrix4();
 let W,H,depth,img,pixels;
 function setSize(w,h,fast=false){
  const s=fine?Math.min(fast?1.25:2.6,Math.sqrt((fast?390000:1550000)/(w*h))):Math.min(fast?.88:1.45,Math.sqrt((fast?295000:790000)/(w*h)));
  W=canvas.width=Math.round(w*s);H=canvas.height=Math.round(h*s);
  img=ctx.createImageData(W,H);pixels=new Uint32Array(img.data.buffer);depth=new Float32Array(W*H)
 }
 function raster(x,y,z,u,v,w,a,b,c,rgb){
  const L=Math.max(0,Math.ceil(Math.min(x,u,a))),R=Math.min(W-1,Math.floor(Math.max(x,u,a)));
  const top=Math.max(0,Math.ceil(Math.min(y,v,b))),end=Math.min(H-1,Math.floor(Math.max(y,v,b)));
  if(L>R||top>end)return;
  u-=x;v-=y;a-=x;b-=y;
  const det=u*b-v*a;if(Math.abs(det)<.025)return;
  const dx=b/det,dy=-a/det,ex=-v/det,ey=u/det;
  for(let j=top;j<=end;j++){
   let l=(L-x)*dx+(j-y)*dy,r=(L-x)*ex+(j-y)*ey;
   for(let i=L,k=j*W+L;i<=R;i++,k++,l+=dx,r+=ex){
    if(l<-.00001||r<-.00001||l+r>1.00001)continue;
    const d=z+(w-z)*l+(c-z)*r;
    if(d>depth[k]){pixels[k]=rgb;depth[k]=d}
   }
  }
 }
 const coord=new Float64Array(9),cut=new Float64Array(12);
 const ch=x=>Math.min(255,Math.floor(Math.sqrt(Math.max(0,x))*255));
 function render(scene,camera){
  depth.fill(0);pixels.fill(0);scene.updateMatrixWorld();camera.updateMatrixWorld();
  proj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  const fog=scene.fog.color,night=+canvas.parentNode.style.getPropertyValue('--night');
  const studio=scene.fog.isFog,near=camera.near;
  if(studio) pixels.fill(0xff000000|ch(fog.r)|ch(fog.g)<<8|ch(fog.b)<<16);
  const frustum=new T.Frustum().setFromProjectionMatrix(proj);
  scene.traverseVisible(o=>{
   if(!o.isMesh||studio&&o.frustumCulled&&!frustum.intersectsObject(o)||o.material.opacity<.45)return;
   const m=matrix.multiplyMatrices(proj,o.matrixWorld).elements;
   const {position,color,normal}=o.geometry.attributes,P=position.array,C=color.array,N=normal?.array,clr=o.material.color;
   for(let i=0,end=Math.min(P.length,o.geometry.drawRange.count*3);i<end;i+=9){
    let mask=31,sum=0,clip=false;
    for(let k=0;k<9;k+=3){
     const x=P[i+k],y=P[i+k+1],z=P[i+k+2];
     const a=m[0]*x+m[4]*y+m[8]*z+m[12],b=m[1]*x+m[5]*y+m[9]*z+m[13],d=m[3]*x+m[7]*y+m[11]*z+m[15];
     mask&=(a< -d?1:0)|(a>d?2:0)|(b< -d?4:0)|(b>d?8:0)|(d<near?16:0);
     coord[k]=a;coord[k+1]=b;coord[k+2]=d;sum+=d;if(d<near)clip=true
    }
    if(mask)continue;
    let rgb;
    if(studio){
     rgb=0xff000000|ch(C[i]*clr.r)|ch(C[i+1]*clr.g)<<8|ch(C[i+2]*clr.b)<<16
    }else{
    const light=.52+.52*Math.max(0,-.66*N[i]+.55*N[i+1]+.51*N[i+2]);
    const lit=o.material.isMeshBasicMaterial, haze=1-Math.exp(-((Math.max(sum,0)*scene.fog.density/3)**2));
    const power=lit?1:light*(1-.81*night);
    const r=ch(C[i]*power*(1-haze)+fog.r*haze),g=ch(C[i+1]*power*(lit?1:.94)*(1-haze)+fog.g*haze);
    const b=ch(C[i+2]*power*(lit?1:.87+night*.95)*(1-haze)+fog.b*haze);rgb=0xff000000|r|g<<8|b<<16;
    }
    let n=0;
    for(let j=0;j<9;j+=3){
     const prev=(j+6)%9,d=coord[j+2],p=coord[prev+2];
     if(clip&&(d<near)!==(p<near)){
      const f=(near-p)/(d-p);
      cut[n++]=W*.5*(1+(coord[prev]+f*(coord[j]-coord[prev]))/near);
      cut[n++]=H*.5*(1-(coord[prev+1]+f*(coord[j+1]-coord[prev+1]))/near);
      cut[n++]=1/near
     }
     if(d>=near){cut[n++]=W*.5*(1+coord[j]/d);cut[n++]=H*.5*(1-coord[j+1]/d);cut[n++]=1/d}
    }
    for(let k=6;k<n;k+=3)raster(cut[0],cut[1],cut[2],cut[k-3],cut[k-2],cut[k-1],cut[k],cut[k+1],cut[k+2],rgb)
   }
  });
  if(studio){
   // Fog belongs to the fragment, not the triangle centroid (the book
   // and the entire desktop can occupy the same pixel).
   const nearFog=scene.fog.near,range=scene.fog.far-nearFog;
   const r=ch(fog.r),g=ch(fog.g),b=ch(fog.b);
   for(let i=0;i<depth.length;i++){
    if(!depth[i])continue;
    // Symmetric comparisons cancel flat, sloping surfaces, so shadows
    // gather at corners, under eaves and along the spine of the book.
    const z=depth[i],c0=img.data,k=i*4;
    if(W*H>295500&&z*nearFog>.78&&i>7*W&&i<depth.length-7*W&&i%W>7&&i%W<W-7){
     const a=(depth[i-3]+depth[i+3]-2*z)/z;
     const b=(depth[i-3*W]+depth[i+3*W]-2*z)/z;
     const l=(depth[i-6+6*W]+depth[i+6-6*W]-2*z)/z;
     const shade=1-Math.min(.255,(a>.002&&a<.54?.08:0)+(b>.002&&b<.54?.09:0)+(l>.003&&l<.6?.084:0));
     c0[k]*=shade;c0[k+1]*=shade;c0[k+2]*=shade
    }
    if(depth[i]*nearFog>=1)continue;
    let f=Math.min(1,(1/depth[i]-nearFog)/range);f=f*f*(3-2*f);
    const j=i*4,c=img.data;
    c[j]+=(r-c[j])*f;c[j+1]+=(g-c[j+1])*f;c[j+2]+=(b-c[j+2])*f
   }
  }
  ctx.putImageData(img,0,0)
 }
 return {setSize,render,shadowMap:{},setPixelRatio(){},dispose(){depth=img=pixels=null}}
}
