/* 平行浙理 · offline simulation. All lengths below are local planar metres. */
'use strict';
(function (env) {
  const site = env.XIASHA, EPS = 1e-6, MAX_EXTRA = 120;
  const distance = (a,b) => Math.hypot(b[0]-a[0], b[1]-a[1]);
  const mix = (a,b,t) => [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t];
  const length = p => p.slice(1).reduce((sum,b,i) => sum+distance(p[i],b),0);
  const clamp = (x,a,b) => Math.min(Math.max(a,x),b);
  function at(path,s) {
    let a=path[0];
    for(let i=1;i<path.length;i++) {
      const b=path[i], d=distance(a,b);
      if(s<=d && d>EPS) return mix(a,b,Math.max(0,s/d));
      s-=d; a=b;
    }
    return a;
  }
  function trim(path,from,to) {
    const result=[at(path,from)];
    let s=0;
    for(let i=1;i<path.length;i++) {
      s+=distance(path[i-1],path[i]);
      if(s>from+EPS && s<to-EPS)result.push(path[i]);
    }
    result.push(at(path,to));
    return result;
  }

  // Project only collinear overlap onto each walking edge, then union intervals.
  // Merely crossing another path or touching a roof end contributes no length.
  function overlap(a,b,c,d) {
    const len=distance(a,b);
    if(len<EPS) return null;
    const ux=(b[0]-a[0])/len, uz=(b[1]-a[1])/len;
    const offset=p=>(p[0]-a[0])*uz-(p[1]-a[1])*ux;
    if(Math.abs(offset(c))>EPS || Math.abs(offset(d))>EPS) return null;
    const project=p=>(p[0]-a[0])*ux+(p[1]-a[1])*uz;
    const x=project(c), y=project(d);
    const lo=Math.max(0,Math.min(x,y)), hi=Math.min(len,Math.max(x,y));
    return hi>lo+EPS ? [lo,hi] : null;
  }
  function exposure(path,covers=[]) {
    let walk=0, shaded=0;
    const bands=[];
    for(let i=1;i<path.length;i++) {
      const intervals=[];
      for(const roof of covers)for(let j=1;j<roof.length;j++){
        const r=overlap(path[i-1],path[i],roof[j-1],roof[j]);
        if(r)intervals.push(r);
      }
      intervals.sort((a,b)=>a[0]-b[0]);
      let end=0;
      for(const [lo,hi] of intervals){
        const start=Math.max(lo,end);
        if(hi>start) {
          shaded+=hi-start;
          bands.push([walk+start,walk+hi]);
          end=hi;
        }
      }
      walk+=distance(path[i-1],path[i]);
    }
    return {walk,shaded,open:Math.max(0,walk-shaded),bands};
  }

  // No proximity snapping or guessed links. Nodes must share a source coordinate.
  const walkIDs=[8,12,13,14,15,16,17,18,21,22,23,24,25,26,27,28,83,84,86,87,88,157,165];
  const positions=new Map(), edges=new Map();
  const key=p=>p.join(',');
  function add(a,b) {
    const k=key(a);
    positions.set(k,a);
    if(!edges.has(k))edges.set(k,new Map());
    edges.get(k).set(key(b),distance(a,b));
  }
  for(const id of walkIDs){
    const p=site[id].p;
    for(let i=1;i<p.length;i++) {
      add(p[i-1],p[i]); add(p[i],p[i-1]);
    }
  }
  const places={
    east:['2 号楼西侧',17,2],west:['3 号楼东侧',16,3],
    library:['图书馆前',12,3],plaza:['广场南口',12,14],
    lake:['湖畔路口',87,19],gate:['南门内侧',22,0],
    dining:['食堂方向',null,null]
  };
  const point=id=>{
    if(!places[id] || places[id][1]===null)return null;
    const [,f,i]=places[id];return site[f].p[i];
  };
  const cache=new Map();
  function paths(from,to) {
    if(!point(from)||!point(to))return [];
    const u=key(point(from)),v=key(point(to)),cid=u+'>'+v;
    if(cache.has(cid))return cache.get(cid);
    // Reverse Dijkstra gives an admissible lower bound. Enumerate every simple
    // path within shortest+120 m, then apply each person's stricter limit.
    const lower=new Map([[v,0]]),todo=new Set([v]);
    while(todo.size){
      let current;
      for(const id of todo)if(!current||lower.get(id)<lower.get(current))current=id;
      todo.delete(current);
      for(const [id,d] of edges.get(current)){
        const val=lower.get(current)+d;
        if(val<(lower.get(id)??Infinity)){
          lower.set(id,val);todo.add(id);
        }
      }
    }
    if(!lower.has(u))return [];
    const out=[],seen=new Set([u]),stack=[positions.get(u)],limit=lower.get(u)+MAX_EXTRA+EPS;
    function visit(node,s){
      if(node===v){out.push({path:stack.slice(),walk:s});return;}
      for(const [next,d] of edges.get(node)){
        if(seen.has(next)||s+d+lower.get(next)>limit)continue;
        seen.add(next);stack.push(positions.get(next));
        visit(next,s+d);stack.pop();seen.delete(next);
      }
    }
    visit(u,0);
    out.sort((a,b)=>a.walk-b.walk);
    cache.set(cid,out);
    return out;
  }
  function line(name,feature,indices){
    const p=indices.map(i=>site[feature].p[i]);return {name,feature,p,size:length(p)};
  }
  // These are positions along the mapped centrelines, not construction sites.
  const lines={
    east:line('东侧外环',12,[20,21,0,1,2,3]),
    west:line('西侧外环',12,[8,7,6,5,4,3]),
    inner:line('广场内弧',13,[0,1,2,3,4,5,6,7,8,9,10]),
    southE:line('东南外环',12,[20,19,18,17,16,15,14]),
    southW:line('西南外环',12,[8,9,10,11,12,13,14]),
    axis:line('林荫道西线',25,[4,3,2,1]),
    shore:line('笃信路湖畔',86,[8,7,6,5,4,3,2,1])
  };
  function corridor(id='east',fraction=0.5,metres=60){
    const line=lines[id];
    if(!line||!Number.isFinite(metres)||metres<=0||metres>line.size+EPS||!Number.isFinite(fraction))
      throw RangeError('雨廊需落在现有候选段内');
    const start=clamp(fraction,0,1)*(line.size-metres);
    return {id,name:line.name,fraction:clamp(fraction,0,1),metres,
      p:trim(line.p,start,start+metres),mid:at(line.p,start+metres/2)};
  }
  function random(seed){
    let n=seed>>>0;
    return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
  }
  const profiles=[
    {name:'小织',from:'east',to:'west',pace:1.25},
    {name:'阿澄',from:'west',to:'library',pace:1.12},
    {name:'小梭',from:'gate',to:'library',pace:1.40}
  ];
  const defaults={person:0,dest:'west',rain:true,extra:80,weight:2,seed:20261213,shift:0};
  function demand(params) {
    const {person,dest,seed,shift}=params;
    const rng=random(seed);
    const pairs=[
      ['east','west'],['west','east'],['east','library'],['west','library'],
      ['east','plaza'],['west','plaza'],['lake','library'],['plaza','east'],
      ['gate','library'],['plaza','west'],['east','lake'],['library','gate']
    ];
    const people=[];
    for(let i=0;i<60;i++){
      const [from,to]=pairs[Math.floor(rng()*pairs.length)];
      const p={id:i,from,to,offset:Math.round(rng()*180)-60,pace:1.05+rng()*.46,
        preference:[.4,.75,1,1.25,1.5][Math.floor(rng()*5)]};
      if(i<profiles.length)Object.assign(p,profiles[i],{offset:0,preference:1});
      if(i===person)Object.assign(p,{to:dest,offset:shift*60});
      people.push(p);
    }
    return people;
  }

  function choose(options,cost,extra) {
    const shortest=options[0].walk;
    let chosen=options[0],best=Infinity;
    for(const opt of options) {
      if(opt.walk>shortest+extra+EPS)break;
      const value=opt.walk+cost*opt.open;
      // Existing ordering breaks equal scores toward the shorter route.
      if(value<best-EPS){best=value;chosen=opt;}
    }
    return chosen;
  }
  function run(input={},roof=null) {
    const q={...defaults,...input};
    if(!profiles[q.person] || !point(q.dest))return {error:'食堂方向缺少已核连接，请改选有路网的终点。'};
    if(profiles[q.person].from===q.dest)return {error:'已经在这里，请换一个终点。'};
    if(!Number.isFinite(q.extra)||q.extra<0||q.extra>MAX_EXTRA || !Number.isFinite(q.weight)||q.weight<0)
      return {error:'绕行上限应在 0 到 120 米之间，避雨权重不能为负。'};
    const options=new Map(),people=demand(q);
    const totals={count:people.length,helped:0,detoured:0,saved:0,extra:0,longest:0,before:0,after:0};
    for(const p of people) {
      const id=p.from+':'+p.to;
      if(!options.has(id)){
        const candidates=paths(p.from,p.to);
        if(!candidates.length)return {error:'在当前路网中找不到连接，请更换终点。'};
        options.set(id,candidates.map(r=>({...r,...exposure(r.path,roof?[roof.p]:[])})));
      }
      const variants=options.get(id), base=variants[0];
      const before={...base,open:base.walk,shaded:0,bands:[]};
      const after=choose(variants,q.rain?q.weight*p.preference:0,q.extra);
      const saved=before.open-after.open, extra=after.walk-before.walk;
      Object.assign(p,{before,after,saved,extra});
      if(saved>EPS)totals.helped++;
      if(extra>EPS)totals.detoured++;
      totals.saved+=saved;totals.extra+=extra;
      totals.longest=Math.max(totals.longest,extra);
      totals.before+=before.open;totals.after+=after.open;
    }
    return {q,roof,people,me:people[q.person],totals};
  }
  function location(person,seconds,side='after') {
    const route=person[side],travelled=(seconds-person.offset)*person.pace;
    const s=clamp(travelled,0,route.walk),p=at(route.path,s);
    const a=at(route.path,Math.max(0,s-4)),b=at(route.path,Math.min(route.walk,s+4));
    const sheltered=route.bands.some(([lo,hi])=>s>=lo && s<=hi);
    return {p,s,travelled,heading:Math.atan2(b[0]-a[0],-(b[1]-a[1])),sheltered,
      status:travelled<0?'waiting':travelled>=route.walk?'arrived':'walking'};
  }
  const api={distance,length,at,mix,trim,exposure,walkIDs,places,point,paths,lines,corridor,
    defaults,profiles,demand,run,location,random,clamp};
  env.Walk=api;
  if(typeof module!=='undefined')module.exports=api;
})(globalThis);
