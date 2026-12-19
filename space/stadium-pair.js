// Two anonymous students, facing local +Z. Their wrists meet on the
// centreline even though the two figures are slightly different heights.
globalThis.buildTrackPair=function(T,K){
 const {scene,quad,tri,box,flush}=K,{PI,sin,cos}=Math;
 const skin=0xe2a077,hair=0x291e24,shoe=0xe9d8b8;
 function loft(color,rows,n=12){
  let prev;
  for(const [y,x,z,w,d] of rows){
   const ring=Array.from({length:n},(_,i)=>[x+cos(2*PI*i/n)*w,y,z+sin(2*PI*i/n)*d]);
   if(prev)for(let i=0;i<n;i++){
    const f=.42+Math.max(0,cos((i+1)*2*PI/n+.52))*.5+Math.max(0,sin((i+1)*2*PI/n))*.32;
    quad(prev[i],ring[i],ring[(i+1)%n],prev[(i+1)%n],color,f)
   }
   prev=ring
  }
 }
 function ball(x,y,z,w,h,d,c){
  loft(c,[-1,-.78,-.32,.32,.78,1].map(v=>[y+v*h,x,z,w*Math.sqrt(1-v*v),d*Math.sqrt(1-v*v)]))
 }
 function tube(a,b,r,s,c){
  const v=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize();
  const x=new T.Vector3(0,0,1);if(Math.abs(v.z)>.9)x.set(1,0,0);
  x.cross(v).normalize();const z=v.cross(x);
  const ring=(p,r)=>Array.from({length:9},(_,i)=>new T.Vector3(...p).addScaledVector(x,r*cos(i*PI/4)).addScaledVector(z,r*sin(i*PI/4)).toArray());
  const P=ring(a,r),Q=ring(b,s);
  for(let j=0;j<8;j++)quad(P[j],P[j+1],Q[j+1],Q[j],c,.7+.25*sin(j*PI/4))
 }
 function student(side){
  const g=new T.Group();scene.add(g);
  const tall=side===-1,h=tall?1.81:1.68,coast=tall?0xd05832:0xffe1a4,jeans=tall?0x23334a:0x415371;
  const shoulder=h-.345,hip=h*.51;
  // Grounded soles, bent knees and overlapping trouser hems.
  for(const j of [-1,1]){
   const leg=new T.Group();leg.position.y=hip;g.add(leg)
   const stride=j*side*(tall?.149:.102);
   const x=.096*j;
   loft(jeans,[[hip+.04,x,0,.098,.118],[hip-.12,x,0,.101,.102],[.5,x,.05+stride*.46,.084,.09],[.386,x,.022+stride*.64,.081,.084],[.126,x,stride,.067,.078],[.105,x,stride,.072,.082]]);
   ball(x,.075,stride+.046,.069,.068,.132,shoe);
   box(x,.029,stride+.043,.137,.041,.232,0xfbeccd)
   flush(leg,2).position.y=-hip
  }
  loft(coast,[[hip-.113,0,0,0,0],[hip-.108,0,0,.212,.151],[hip-.065,0,0,.223,.16],[hip+.015,0,0,.208,.149],
   [shoulder-.16,0,.01,.196,.14],[shoulder-.03,0,.01,.223,.125],[shoulder+.037,0,.014,.147,.106],[shoulder+.066,0,.015,0,0]]);
  ball(0,shoulder+.052,0,.069,.108,.072,skin);
  flush(g,2);
  const head=h-.155,neck=new T.Group();
  neck.position.set(0,shoulder+.065,0);g.add(neck);
  g.userData.neck=neck;g.userData.arms=[];
  ball(0,head,.021,.108,.142,.121,skin);
  for(const j of [-1,1])ball(j*.102,head-.014,.013,.02,.037,.027,skin);
  ball(0,head+.035,-.01,.121,.134,.135,hair);
  ball(0,head-.026,-.061,.102,.099,.083,hair);
  if(!tall){
   ball(0,head-.046,-.145,.045,.056,.055,0xb02f2c);
   loft(hair,[[head-.028,0,-.15,.046,.045],[head-.098,0,-.18,.064,.063],[head-.25,.022,-.182,.045,.047],[head-.31,.06,-.174,0,0]]);
  }
  flush(neck,2).position.y=-neck.position.y;
  if(!tall){
   // Canvas shoulder bag and webbing.
   tube([.179,shoulder+.023,-.043],[.26,hip+.104,-.13],.016,.016,0x8f592e);
   tube([.181,shoulder+.023,.061],[.263,hip+.104,.124],.016,.016,0x8f592e);
   box(.259,hip-.011,0,.088,.304,.291,0xbe8544);
   box(.259,hip+.14,0,.095,.026,.303,0xffcf82)
  }else{
   ball(0,shoulder-.04,-.115,.165,.104,.102,0xb43d21);
   for(const j of [-1,1])tube([j*.14,shoulder+.018,-.072],[j*.129,shoulder-.209,-.175],.026,.022,0x272f39);
   ball(0,shoulder-.255,-.168,.161,.23,.113,0x263341);
   box(0,shoulder-.3,-.248,.239,.166,.081,0x354253);
   box(0,shoulder-.254,-.292,.058,.031,.014,0xe9b85d)
  }
  flush(g,2);
  for(const j of [-1,1]){
   const inner=j!==side;
   const A=[j*.187,shoulder-.035,.006],B=[j*(inner?.333:.277),shoulder-.316,inner?.016:.052];
   const C=inner?[j*.456,.893,0]:[j*.326,shoulder-.584,.123];
   const arm=new T.Group(),elbow=new T.Group();
   g.add(arm);arm.add(elbow);arm.position.set(...A);
   elbow.position.set(...B).sub(arm.position);
   ball(...A,.086,.092,.094,coast);
   tube(A,B,.087,.076,coast);ball(...B,.076,.077,.073,coast);
   flush(arm,2).position.set(...A).negate();
   tube(B,C,.075,.049,coast);
   const hand=inner?[j*.5,.852,0]:[j*.331,shoulder-.647,.12];
   g.userData.arms.push({arm,elbow,inner,hand:new T.Vector3(...hand).sub(new T.Vector3(...B))});
   tube(C,hand,.042,.04,skin);ball(...hand,.044,.057,.046,skin);
   flush(elbow,2).position.set(...B).negate()
  }
  for(let i=0;i<22;i++){
   const point=a=>[.209*cos(a),.018,.335*sin(a)-.025];
   tri([0,.018,-.025],point(i*PI/11),point((i+1)*PI/11),0x27242b)
  }
  flush(g,2);
  return g
 }
 return [student(-1),student(1)]
};
