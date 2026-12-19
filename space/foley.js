// Offline score. Render small mono buffers once, then place them in stereo.
// No sample downloads, microphone, or timers driving the walk.
globalThis.CampusFoley=(()=>{
 const rate=24000,{sin,PI,exp,min,max}=Math,tau=2*PI;
 const env=(x,a,b)=>x<0?0:(1-exp(-x/a))*exp(-x/b);
 const ease=x=>{x=max(0,min(1,x));return x*x*(3-2*x)};
 const sounds=new Map();
 function sample(key){
  if(sounds.has(key))return sounds.get(key);
  const seconds={air:12,water:8,sheet:.53,step:.39,other:.38,splash:.89,sand:1.35,score:24}[key];
  const data=new Float32Array(Math.round(rate*seconds));
  let seed=1307+key.length*11,lo=0,hi=0,bass=0;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1);
  if(key==='score'){
   // A felt attack, a faint second string, then a long rest.
   const notes=[[0,146.83,.122],[.52,293.66,.062],[1.39,440,.067],[2.72,493.88,.044],
    [5.4,123.47,.11],[6.18,369.99,.047],[6.91,293.66,.049],[7.8,220,.056],
    [10.82,98,.11],[11.26,293.66,.048],[11.91,369.99,.044],
    [16.91,110,.086],[17.7,220,.048],[18.13,329.63,.055],[19.62,293.66,.037]];
   for(const [s,hz,volume] of notes){
    const start=Math.round(s*rate),decay=.67+98/hz;
    for(let i=start;i<min(data.length,start+rate*6);i++){
     const t=(i-start)/rate,a=t*hz*tau;
     data[i]+=volume*env(t,.015,decay)*(.76*sin(a)+.23*sin(a*1.0021)+.27*exp(-t*2.3)*sin(2.001*a)+.14*exp(-t*5)*sin(3.006*a))
    }
   }
   for(let i=0;i<data.length;i++){
    data[i]+=(data[i-3524]||0)*.16+(data[i-6251]||0)*.093;
    data[i]*=ease((data.length-i)/rate/.8)
   }
  }else{
   for(let i=0;i<data.length;i++){
    const t=i/rate,n=rnd();
    lo+=.074*(n-lo);hi+=.57*(n-hi);bass+=.011*(lo-bass);
    const hiss=hi-lo,mid=lo-bass;
    let y=0;
    if(key==='air'){
     const gust=.68+.22*sin(tau*t/6)+.13*sin(tau*t*5/12+.8);
     y=(mid*.092+hiss*.009+bass*.13)*gust
    }else if(key==='water'){
     y=(.064*mid+.021*hiss)*(.7+.35*sin(t*2.6)+.12*sin(t*5.3));
     for(const s of [.21,1.8,2.15,4.44,6.72]){
      const x=t-s;
      if(x>=0&&x<.4)y+=.029*env(x,.007,.044)*sin(tau*(620*x+1580*x*x))
     }
    }else if(key==='step'||key==='other'){
     const u=key==='other'?t*1.15:t;
     y=env(u,.004,.036)*(.24*sin(tau*(104*u+2.5*(1-exp(-u*30))))+.57*mid)
       +env(u-.067,.012,.041)*(.32*mid+.134*hiss)+.07*env(u-.119,.015,.036)*hiss
    }else if(key==='sheet'){
     y=(.22*hiss+.31*mid)*(.15+sin(t*48)**2)*(.57*env(t,.016,.078)+1.32*env(t-.12,.041,.068)+.8*env(t-.294,.005,.022))
    }else if(key==='sand'){
     y=(.17*mid+.046*hiss)*env(t,.21,.47)*(.75+.21*sin(t*13))
    }else if(key==='splash'){
     y=(.15*mid+.055*hiss)*env(t,.009,.18);
     for(const [a,f] of [[0,480],[.079,695],[.215,935]]){
      const x=t-a;if(x>0)y+=.092*env(x,.004,.047)*sin(tau*(f*x+1310*x*x))
     }
    }
    data[i]=y*ease(t/.008)*ease((seconds-t)/.036)
   }
   if(key==='step'||key==='other'){
    for(let i=0;i<data.length;i++){
     data[i]+=.115*(data[i-1265]||0)+.085*(data[i-2340]||0)+.045*(data[i-3318]||0)
    }
   }
   if(key==='air'||key==='water'){
    // Cross the loop seam on matching samples, without a gap.
    const len=rate*.3;
    for(let i=0;i<len;i++){
     const a=i/len;data[i]=data[i]*Math.sqrt(a)+data[data.length-len+i]*Math.sqrt(1-a)
    }
    const loop=data.slice(0,-len);sounds.set(key,loop);return loop
   }
  }
  sounds.set(key,data);return data
 }
 // The positions below use the same arc, stopping distance and fork as stadium-exit.
 function distance(t){
  const u=t-8,ramp=x=>x<.3?x*x/.6:x-.15;
  const along=(5*PI/2+28)*(u<1?ramp(max(0,u))/1.7:1-ramp(max(0,2-u))/1.7);
  return [along,6.44*ease((u-3.19)/.81)]
 }
 function walk(prev,t){
  if(prev<0||t<=prev||t-prev>.16)return;
  if(t>=3&&t<7&&Math.floor((t-3)*7)>Math.floor((prev-3)*7))return [.39,.1];
  if(t<8||t>12)return;
  const k=t>11?1:0,a=distance(prev)[k],b=distance(t)[k],span=k?1.21:3.12;
  if(b<=a||Math.floor(b/span+.32)===Math.floor(a/span+.32))return;
  return k?[.98-.11*b,.16+b*.084]:[.78+.14*sin(b*.7),.12]
 }
 return {rate,sample,walk,distance}
})();
