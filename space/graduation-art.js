// A new drawing of the imagined scene, using the nine caps and concave
// west/east wings from circle.mp4. Units are in the 1200 x 900 viewfinder.
(()=>{
 const W=1200,H=900,first=136,pitch=116;
 const place=i=>first+i*pitch;
 const pairAt=x=>Math.max(0,Math.min(7,Math.floor((x*W-first)/pitch)));
 const label=(i,name)=>'左起第'+(i+1)+'、'+(i+2)+'个，是'+(name?'我和'+name:'我们')+'。';
 function kit(c){
  function path(d,fill,line,width=1){
   const p=new Path2D(d);
   if(fill){c.fillStyle=fill;c.fill(p)}
   if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(p)}
  }
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function oval(x,y,w,h,color,angle=0){
   c.beginPath();c.ellipse(x,y,w,h,angle,0,2*Math.PI);c.fillStyle=color;c.fill()
  }
  function wash(top,bottom,...colors){
   const g=c.createLinearGradient(0,top,0,bottom);
   colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g
  }
  return {path,rect,oval,wash}
 }
 function campus(c){
  const {path,rect,oval,wash}=kit(c);
  let seed=130;
  function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
  rect(0,0,W,H,wash(0,540,'#709aaa','#b6ccd0','#ffeec6','#f5c88b'));
  oval(965,158,103,103,'#fff0ba');
  for(let k=0;k<31;k++){
   const x=rnd()*1350-190,y=40+rnd()*331;
   oval(x,y,25+rnd()*156,1+rnd()*6,'#fff0ce66',-.04)
  }
  path('M0 442H34V375H88V391H123V359H166V610H0ZM1010 580V395H1062V375H1110V425H1165V385H1200V620Z','#969997');
  for(let x=0;x<1200;x+=13)for(let y=437;y<580;y+=23)rect(x,y,8,12,rnd()>.5?'#d7c6ac':'#727e82');
  // Twin glazed stair towers, with a masonry reveal on the shaded side.
  for(const x of [129,960]){
   rect(x,211,111,406,'#cbb59a');
   rect(x+8,202,96,18,'#f8dab0');
   for(let y=222;y<609;y+=52){
    rect(x,y,111,46,'#72868a');rect(x+73,y,22,46,'#abbbb0');
    for(let i=0;i<7;i++)rect(x+i*17,y,2,46,'#d7c7ac');
    rect(x,y,111,8,'#41586688');rect(x,y+45,111,4,'#f4d5aa')
   }
  }
  rect(176,146,848,482,'#9c8576');
  rect(220,118,760,70,'#dfc4a1');
  rect(239,107,722,22,'#f0d1a6');
  for(let i=0;i<49;i++)rect(260+i*14,127,10,18,'#9e9083');
  for(const x of [176,955]){
   rect(x,145,69,485,'#e9be92');rect(x,145,14,485,'#967766');
   rect(x+63,145,6,485,'#ffe0ab');
   for(let y=151;y<605;y+=19)rect(x+14,y,49,1,'#bb8c6f')
  }
  const sag=x=>34*(1-((x-600)/355)**2);
  function band(y,h,color,lean=0){
   path('M245 '+y+'Q600 '+(y+68+lean)+' 955 '+y+'v'+h+' Q600 '+(y+68+h+lean)+' 245 '+(y+h)+'Z',color)
  }
  band(145,460,'#49626a');band(143,23,'#f9d7a8');band(166,11,'#825f55');
  for(let row=0;row<7;row++){
   const y=177+row*46;
   for(let j=0;j<30;j++){
    const x=245+j*710/30,a=y+sag(x),b=y+sag(x+24);
    const light=['#405764','#526976','#77898b','#465965','#6d8289','#344d5d','#d59a62'][Math.floor(rnd()*6.35)];
    path('M'+x+' '+a+'l24 '+(b-a)+'v39l-24 '+(a-b)+'Z',light);
    rect(x,a,2.4,41,'#efc9a0');rect(x,a,22,4,'#293f4c66');
    if(j%3===0){rect(x,a-3,7,46,'#c6a888');rect(x+5,a-3,3,46,'#fce0b0')}
    if(rnd()<.34)rect(x+10,a+9,10,13,'#fff2c539')
   }
   band(y+33,13,'#c2a58d');band(y+33,3,'#ffe2ae');band(y+45,3,'#785e59')
  }
  rect(320,502,560,121,'#38505b');
  for(let i=0;i<19;i++){
   rect(320+i*30,503,4,120,'#ac9c88');rect(324+i*30,578,25,44,i%3?'#bc956e':'#f4c384')
  }
  rect(305,496,590,14,'#694f46');rect(290,488,620,10,'#ffe1af');
  for(const x of [313,402,790,879])rect(x,503,11,130,'#e3bb94');
  rect(0,620,W,280,wash(620,900,'#caa98e','#eed8b4','#f6e1be'));
  for(let j=-11;j<12;j++)path('M600 553L'+(600+j*166)+' 900',null,'#a07e674a',1.5);
  for(let y of [622,629,638,650,668,697,744,821])rect(0,y,1200,2,'#98796745');
  path('M-115 913C65 781 971 747 1375 838',null,'#ba4b37',7);
  path('M-110 926C65 793 971 759 1375 850',null,'#fff4ce',3);
  for(let side of [0,1]){
   c.save();if(side){c.translate(W,0);c.scale(-1,1)}
   for(let i=0;i<6;i++){
    const x=38+i*50,y=435+23*i;
    rect(x-5,y,10,650-y,'#645445');
    for(let j=0;j<59;j++){
     const u=rnd()*Math.PI*2,r=rnd()*(90-9*i),dy=r*Math.sin(u);
     oval(x+r*Math.cos(u),y+dy,17+rnd()*14,10+rnd()*9,
      (dy>10?['#41554a','#606c4a','#748050']:['#879050','#a4a451','#d4b65b'])[Math.floor(rnd()*3)])
    }
   }
   for(let j=0;j<78;j++)oval(rnd()*300,603+rnd()*41,18,10,rnd()>.55?'#6c7847':'#465846');
   rect(0,647,281,10,'#b09476');rect(0,646,281,3,'#fde0a7');
   c.restore()
  }
  for(let i=0;i<10;i++){
   c.save();c.translate(271+i*40,83-42*Math.sin(i*.44)+rnd()*30);c.rotate(rnd()*.6-.3);
   path('M-13 -3Q-3 -4 0 3Q6 -6 14 -6Q4 -2 0 7Q-6 0 -13 -3','#384e58');c.restore()
  }
  // A few near branches frame the sky and throw broken shadows on the paving.
  for(let side of [0,1]){
   c.save();if(side){c.translate(W,0);c.scale(-1,1)}
   path('M-34 246Q45 129 73 61L230 -12M58 96L120 71L177 69M111 52L124 -2',null,'#455048',9);
   for(let i=0;i<540;i++){
    let x=rnd()*268,y=rnd()*255;
    if(x+1.14*y>197+rnd()*100)continue;
    oval(x,y,5+rnd()*21,4+rnd()*7,['#344f45','#65734c','#9f9f50','#c59f46','#e6bf59'][Math.floor(rnd()*5)],rnd()*3)
   }
   for(let i=0;i<115;i++){
    const x=rnd()*440,y=749+rnd()*155;
    if(x<y-525+rnd()*115)oval(x,y,8+rnd()*48,3+rnd()*10,'#694e441b',-.29)
   }
   c.restore()
  }
  for(let i=0;i<3400;i++)rect(rnd()*W,rnd()*H,1.5,1.5,'#fff8dc42')
 }
 function crowd(c,pair,progress){
  const {path,rect,oval}=kit(c);
  const hats=[.12,-.09,-.15,.07,-.06,.13,.07,-.08,.05];
  const heights=[.92,.99,1.04,.96,1.02,1,.97,.91,.98];
  const red='#bd3725',gold='#f9c166',ink='#192535';
  function cap(x,y,a,color){
   c.save();c.translate(x,y);c.rotate(a);
   path('M-30 -6H30L28 14Q0 5 -28 14Z',ink);
   path('M-54 -7L0 -22L55 -7L0 8Z','#2f3d50','#111e2a',3);
   path('M-54 -7L0 -22L55 -7',null,'#ffd590',1.6);
   path('M0 -7L36 -1L40 26',null,color,2.8);
   path('M40 21L39 43L48 40Z',color);c.restore()
  }
  for(let i=0;i<9;i++){
   const x=place(i);
   path('M'+(x+34)+' 786l-83 93 -95 -5 106 -91Z','#55474940');
   oval(x,789,57,6,'#493e3d55')
  }
  for(let i=0;i<9;i++){
   const chosen=pair===i||pair+1===i,side=i===pair?1:-1;
   const color=chosen?red:['#e3ae53','#e2c395','#98b8bd'][i%3];
   const skin=['#df9d6e','#f0b688','#c8865a','#efb487'][i%4];
   const hair=i%3===0?'#533832':'#29272b';
   const long=[0,3,5,7].includes(i);
   const throwing=progress>0&&(chosen||i===0||i===8);
   const t=Number(progress),lift=t*(2-t);
   c.save();c.translate(place(i),790);c.scale(1,heights[i]);
   if(chosen)c.rotate(side*.055);
   path('M-32 -96L-29 -9L-10 -8L0 -76L13 -8L32 -8L32 -96Z','#273342');
   path('M-29 -12Q-47 -8 -40 0H-9L-10 -12M13 -12V0H43Q43 -8 27 -12Z','#182330');
   if(long)path('M-26 -225Q-41 -210 -35 -148H36Q38 -217 19 -225Z',hair);
   rect(-12,-192,24,26,skin);
   oval(0,-205,30,34,skin);
   path('M-29 -191Q-41 -241 0 -242Q41 -242 29 -191L21 -207L19 -220Q0 -206 -19 -210L-24 -191Z',hair);
   oval(-10,-199,1.9,2.6,ink);oval(10,-199,1.9,2.6,ink);
   path('M-6 -188Q0 -182 6 -188',null,'#8a4938',2);
   if(i===2||i===5){
    for(const x of [-11,11]){c.beginPath();c.arc(x,-198,8,0,Math.PI*2);c.strokeStyle=ink;c.lineWidth=2;c.stroke()}
    rect(-3,-199,6,2,ink)
   }
   for(let arm of [-1,1]){
    c.save();c.scale(arm,1);
    const up=throwing&&arm===(chosen?-side:(i===0?-1:1));
    if(up){
     c.translate(36,-147);c.rotate((1-lift)*2.3);c.translate(-36,147);
     path('M25 -162L64 -223L88 -209L52 -126L24 -113Z',ink);
     path('M66 -225L78 -247Q82 -254 84 -242L93 -251Q104 -254 94 -232L84 -215Z',skin);
     path('M66 -222L87 -210',null,color,7)
    }else{
     path('M25 -165Q54 -158 54 -87L32 -81Z','#233145');
     oval(45,-84,7,11,skin);path('M39 -94L54 -99',null,color,5)
    }
    c.restore()
   }
   path('M-13 -173L-38 -160L-47 -57Q-4 -50 47 -57L38 -160L13 -173Z',ink);
   path('M-22 -165L-8 -124L-12 -55L-39 -58Z','#314052');
   path('M26 -153L38 -61L24 -61Z','#4b515d');
   path('M-17 -172L0 -143L17 -172L0 -158Z','#fff6d7');
   path('M-15 -175L-36 -161L-21 -145L-23 -77L-9 -84L-10 -143L0 -131L10 -143L9 -84L23 -77L21 -145L36 -161L15 -175L0 -146Z',color);
   path('M-32 -161L0 -133L32 -161M-21 -85L-11 -90M11 -90L21 -85',null,'#ffdb91',2);
   if(!throwing)cap(0,-232,hats[i],chosen?red:gold);
   c.restore();
   if(throwing){
    const x0=place(i)+(chosen?side*13:0),y0=790-232*heights[i];
    const dx=chosen?-side*68:(i===0?-53:53);
    const top=chosen?(side===1?386:431):482;
    cap(x0+dx*t,y0+(top-y0)*lift,hats[i]+(chosen?side:1)*.42*t,gold)
   }
  }
  const x=place(pair)+pitch/2;
  c.save();c.translate(x,807);
  path('M101 -13C-55 -44 -181 -4 -104 16C-19 39 156 12 119 -9Q108 -19 61 -22',null,red,4);
  c.restore()
 }
 function print(c,scene,pair,name){
  const {rect,path}=kit(c);
  c.save();c.scale(c.canvas.width/1280,c.canvas.height/1140);
  rect(0,0,1280,1140,'#fffaf0');c.drawImage(scene,40,40,1200,900);
  const serif='Song,"Songti SC","Noto Serif CJK SC",serif';
  c.fillStyle='#362a23';c.font='48px '+serif;
  c.fillText(label(pair,name),58,1024,1040);
  c.font='25px Body,sans-serif';c.fillStyle='#796955';
  c.fillText('2027   /   毕业想象     ·     下沙  世纪广场',60,1091);
  c.fillStyle='#aa3825';c.textAlign='center';c.font='31px '+serif;
  path('M1129 972h92v119h-92Z',null,'#aa3825',3);
  c.fillText('平行',1175,1019);c.fillText('浙理',1175,1062);c.restore()
 }
 window.GradArt={W,H,place,pairAt,label,campus,crowd,print}
})();
