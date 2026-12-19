// Project the two red stoles from the actual graduation camera.
window.YearLights=function(screen){
 const layer=svgNode('svg',{'aria-hidden':'true',id:'yearLights'});
 layer.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:4;pointer-events:none;stroke:none;display:none';
 const bloom=svgNode('radialGradient',{id:'fromPaper'});
 for(const [offset,color,a] of [[0,'#fffde6',1],[.15,'#ffc249',.96],[.38,'#ef861d',.45],[1,'#fb952f',0]])
  bloom.append(svgNode('stop',{offset,'stop-color':color,'stop-opacity':a}));
 const defs=svgNode('defs',{});defs.append(bloom);layer.append(defs);
 const lights=[-1,1].map(sign=>{
  const path=svgNode('path',{fill:'none',stroke:'#ffd294','stroke-width':1.35,pathLength:1});
  const point=svgNode('g',{});
  point.append(svgNode('circle',{r:24,fill:'url(#fromPaper)'}),svgNode('circle',{r:3,fill:'#fffee0'}));
  layer.append(path,point);
  return {path,point,sign}
 });
 document.body.append(layer);
 const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
 function hide(){layer.style.display='none'}
 function show(u,exit){
  if(exit>.99||document.querySelector('dialog[open]')||!screen.yearTrails)return hide();
  const b=screen.getBoundingClientRect();
  const targets=u>.85?window.NightPair?.destinations():null;
  if(exit>0&&!targets)return hide();
  const ends=targets?.map(el=>el.getBoundingClientRect());
  layer.style.display='block';
  lights.forEach(({path,point,sign},i)=>{
   const points=screen.yearTrails[i].map(([x,y])=>[b.left+b.width*x,b.top+b.height*y]);
   const [x,y]=points[0];
   let head=[x,y],opacity=1-.35*smooth((u-.76)/.18);
   if(exit>0&&ends){
    const r=ends[i],X=r.left+r.width/2,Y=r.top+r.height/2;
    const reach=sign*b.width*.27;
    const d='M'+x+' '+y+' C'+(x+reach)+' '+(y+.14*(Y-y))+' '+(X+reach*.71)+' '+(Y-.26*(Y-y))+' '+X+' '+Y;
    path.setAttribute('d',d);
    const k=smooth((exit-i*.032)/.86),tail=smooth((exit-.14-i*.032)/.81);
    const p=path.getPointAtLength(path.getTotalLength()*k);head=[p.x,p.y];
    path.style.strokeDasharray=Math.max(0,k-tail)+' 2';
    path.style.strokeDashoffset=-tail;
    path.style.opacity=.8;opacity=1-smooth((exit-.8)/.18)
   }else{
    path.setAttribute('d','M'+points.map(p=>p.join(' ')).join('L'));
    path.style.strokeDasharray='none';path.style.strokeDashoffset=0;
    path.style.opacity=.85*smooth(u/.085)*(1-smooth((u-.72)/.085))
   }
   point.setAttribute('transform','translate('+head.join(' ')+') scale('+( .72+.38*Math.sin(u*Math.PI) )+')');
   point.style.opacity=opacity
  })
 }
 return {show,hide}
};
