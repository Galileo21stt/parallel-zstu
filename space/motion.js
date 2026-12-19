// Distance stays under the reader's control. Only soften individual scroll impulses.
globalThis.CampusMotion=(()=>{
 function rail(){
  let middle,previous,at;
  return (current,goal,now,epsilon,snap)=>{
   if(current===goal||Math.abs(goal-current)>snap||Math.abs(goal-current)<epsilon){
    previous=middle=goal;at=now;return goal
   }
   const dt=previous!==current||now-at>120?16:Math.max(1,Math.min(60,now-at));
   if(previous!==current||!Number.isFinite(middle)||(middle-current)*(goal-current)<0)middle=current;
   if(Math.abs(middle-current)>Math.abs(goal-current))middle=goal;
   // Exact update of a pair of identical damping stages for this interval.
   const z=dt/34,k=Math.exp(-z),delta=middle-goal;
   const result=goal+(current-goal+delta*z)*k;
   middle=goal+delta*k;at=now;previous=result;return result
  }
 }
 // A short acceleration and deceleration, with a constant pace between them.
 function glide(t,r=.15){
  if(t<=0||t>=1)return Math.min(1,Math.max(0,t));
  if(t>.5)return 1-glide(1-t,r);
  return (t<r?t*t*(1-t/(3*r))/r:t-r/3)/(1-2*r/3)
 }
 const x=[0,.38,.64,.94,1],y=[0,.27,.48,.86,1];
 const speed=x.slice(1).map((v,i)=>(y[i+1]-y[i])/(v-x[i]));
 const m=x.map((v,i)=>i===0||i===4?1:2/(1/speed[i-1]+1/speed[i]));
 function curve(v){
  let i=0;while(i<3&&x[i+1]<v)i++;
  const d=x[i+1]-x[i],t=(v-x[i])/d;
  return y[i]+(y[i+1]-y[i])*t*t*(3-2*t)+d*t*(1-t)*(m[i]*(1-t)-m[i+1]*t)
 }
 function retime(v,inverse=false){
  if(!inverse||v<=0||v>=1)return curve(v);
  let a=0,b=1;
  for(let i=0;i<26;i++){const mid=(a+b)*.5;if(curve(mid)<v)a=mid;else b=mid}
  return (a+b)*.5
 }
 return {rail,glide,retime}
})();
