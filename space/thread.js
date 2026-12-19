// Depth-tested silk follows the cut's 3D road, coils and bookmark.
// Shared triangles for software and hardware, expanded in camera space.
globalThis.silkModel=function(scene){
 const T=THREE,S=FilmLens.smooth,{PI,sin,cos,min,max}=Math;
 const g=new T.BufferGeometry(),mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});
 const mesh=new T.Mesh(g,mat);mesh.frustumCulled=false;mesh.renderOrder=2;
 const pos=new Float32Array(90000),color=new Float32Array(pos.length);
 const vertex=(a)=>new T.BufferAttribute(a,3).setUsage(T.DynamicDrawUsage);
 g.setAttribute('position',vertex(pos));g.setAttribute('color',vertex(color));scene.add(mesh);
 const point=new T.Vector3(),prev=new T.Vector3(),view=new T.Vector3(),side=new T.Vector3(),A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),D=new T.Vector3();
 const crimson=new T.Color(0xb4170f),flame=new T.Color(0xffb769),ink=new T.Color();
 let n=0,scale,cam;
 function put(v){pos[n]=v.x;color[n++]=ink.r;pos[n]=v.y;color[n++]=ink.g;pos[n]=v.z;color[n++]=ink.b}
 function line(first,x,y,z,width){
  point.set(x,z,-y);
  if(!first&&width>0){
   view.subVectors(cam.position,point);
   side.subVectors(point,prev).cross(view).normalize().multiplyScalar(width*scale*view.length());
   A.copy(prev).sub(side);B.copy(prev).add(side);C.copy(point).add(side);D.copy(point).sub(side);
   put(A);put(B);put(C);put(C);put(D);put(A)
  }
  prev.copy(point)
 }
 return (h,camera,focal,sw)=>{
  const {t}=h,m=(a,b)=>S(a,b,t),level=h.shift[5]+2.065;
  n=0;cam=camera;scale=sw/1536/focal;
  if(t<6.53){
   ink.copy(crimson).lerp(flame,m(3.25,5.59));
   for(let dir of [-1,1])for(let j=0;j<3;j++){
    const head=min(5.82,t+.02)-.047*j;
    for(let i=0;i<202;i++){
     const u=head-.0192*i,a=max(0,min(1,(u-.88)/2.54))*PI;
     let x,y,z=.31;
     if(u<.88){
      if(dir===1)break;
      x=2.3*sin((u-.88)*1.65)**2-.83*(u-.88)**2;y=-5.21+(u-.88)*4.44;z+=.34*sin(2.1*u)**2
     }else if(u<=3.42){
      x=dir*5.19*sin(a)+.134*(1-cos(a));y=-5.19*cos(a);z+=.25*sin(2*a)**2
     }else if(u<=4.24){let k=(u-3.42)/.82;x=.268;y=5.19+1.52*k;z+=1.02*k*k}
     else{let k=(u-4.24)/1.62;x=.268+dir*5.54*sin(k*PI/2);y=6.71-2.38*sin(k*2.01)**2;z+=1.02+1.82*k}
     const q=7.2*u+.48*j-2.9*t;
     line(i===0,x+j*.083*sin(q)*cos(a),y+j*.083*sin(q)*sin(a),z+j*.083*cos(q)+.14*sin(4*u),(j?.66:2.65)*(1-S(1.14,3.75,head-u))*(1-m(5.35,6.48)))
    }
   }
  }
  if(t>4.73&&t<12.4){
   for(let k=0;k<2;k++)for(let j=0;j<4;j++){
    for(let i=0;i<=295;i++){
     const u=i*.0213;if(u>(t-4.84)*1.93-j*.062)break;
     const a=1.64*u+.4*sin(1.54*u)+k*PI+(t-8.3)*1.08;
     const phase=j*.76+u*2.08-t*.63,r=j*.12*sin(phase)+.21*sin(4*a+.6*u);
     ink.copy(flame).lerp(crimson,.26+.24*sin(u*3+j*.5-t));
     line(i===0,.268+(6.54+r+.73*sin(u*2.17))*cos(a),7.72+(4.36+r+.32*sin(u*2.17))*sin(a),
      .74+u*1.64+.47*sin(a+1.14)+.24*sin(2.5*u+t*.83)+j*.11*cos(phase),
      (j?.62:1.73)*S(0,.95,u)*(1-S(5.03,6.28,u))*m(4.73,6.37)*(1-m(9.91,11.82)))
    }
   }
  }
  if(t>9.08&&t<14.55){
   ink.copy(flame);
   for(let i=0;i<166;i++){
    const u=min(1,(t-8.59)*.216-.004*i);if(u<=0)break;
    line(!i,.268+4.2*(1-u)**1.65*sin((u+.02)*8.41)+.08*sin(15*u)*u,2.76+5.05*u,level+.175+(1-u)*(.48+.822*sin(u*10.4)),1.7*m(9.08,10.3)*(1-m(12.83,14.55))*(1-S(.073,.48,.004*i)))
   }
  }
  if(t>13.62){
   const u=m(13.33,16.61),flight=1-S(.26,1,u);
   ink.copy(flame).lerp(crimson,m(14.28,16.4));
   for(let i=0;i<=194;i++){
    const k=1.2*u-.0062*i;if(k<0)break;
    line(!i,.268+.073*flight*sin(k*5.41+t*1.91)-.009*(1-S(0,.26,k))-.0047*S(.896,1.48,k),7.834-.066*k,
     level+.13785+(.115+.047*cos(k*6))*flight*(1-.39*k)+.001*S(.893,1.045,k)-.00594*S(.884,1.064,k),m(13.68,14.3)*min(6,1.75+.00021/scale/h.dist))
   }
  }
  g.setDrawRange(0,n/3);mesh.visible=n>0;
  g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true
 }
}
