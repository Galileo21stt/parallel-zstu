// All coordinates are on a 1080 × 1920 print. No names, uploads or stored identifiers.
(()=>{
 const gate=['你们一直送我到宿舍门口。','我又站了一会儿，等你先走。','我放下箱子，给家里发了句「到了」。'];
 const night={near:'我把书包挪开，给你留了个位子。',far:'隔了几层楼，约好了闭馆一起走。',apart:'隔着一排窗，我们一起读到闭馆。'};
 const last=[['白线','再走一圈吧。'],['路灯下','明天见。'],['岔路口','到了路口，一人走一边。']];
 function stories(who,count,pair,prints){
  const frames=[
   [['gate','下沙南门',gate[who]||'第一次来，只记得这几个大字。'],['party','六楼靠窗','从这里望出去，广场刚好是个圆。'],['group','毕业合影','快门响过，还有人没舍得走。']],
   [['night','图书馆',night[pair]||(count?'窗边那盏灯，还亮着。':'从外面看，分不清哪一扇是我们的窗。')],['room','自习室','你看你的书，我画我的图。'],['library','闭馆前','合上书，等楼下那声「走吧」。']],
   prints?last.map(([loc,copy],i)=>['print'+i,loc,copy]):[['stadium','万人体育场','最后一圈，我们走得很慢。'],['training','看台','等天黑，再回去。']]
  ];
  return frames.map(group=>group.map(([key,place,line])=>({key,place,line})))
 }
 const note='下次见面，我们再走一圈。';
 function render(c,frames,images,drawLights,line=note){
  const ink='#222723',red='#b2402a',gray='#68685e';
  function type(str,x,y,size,font='Body',color=ink,width=960,align='left'){
   c.fillStyle=color;c.textAlign=align;c.font=size+'px '+font+(font==='Song'?',serif':',sans-serif');
   c.fillText(str,x,y,width)
  }
  c.save();c.fillStyle='#f8f4e9';c.fillRect(0,0,1080,1920);
  type('我们曾在这里',53,108,62,'Song');
  type('平行浙理   /   下沙',1021,104,29,'Body',gray,440,'right');
  frames.forEach(({key,place,line},i)=>{
   const img=images[key],w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;
   const x=58,y=159+525*i,W=964,H=425;
   c.save();c.beginPath();c.rect(x,y,W,H);c.clip();
   if(key==='night'){
    // Project the original seat paths and the image through the exact same transform.
    c.translate(x+W/2,y+H/2+25);c.scale(W/980,W/980);c.translate(-540,-375);
    const z=Math.max(980/w,650/h);
    c.drawImage(img,540-z*w/2,375-z*h/2,z*w,z*h);
    drawLights(c,img)
   }else{
    const z=Math.max(W/w,H/h),focus={gate:.55,party:.45,group:.92,library:.59,print0:.54,print1:.67,print2:.55}[key]??.5;
    c.drawImage(img,x+(W-w*z)/2,y+(H-h*z)*focus,w*z,h*z)
   }
   c.restore();
   type('0'+(i+1),x,y+H+54,34,'Body',red);
   type(place,126,y+H+53,31,'Body',gray,185);
   type(line,1022,y+H+54,35,'Song',ink,695,'right')
  });
  c.strokeStyle='#c8c4b9';c.lineWidth=1.5;c.beginPath();c.moveTo(58,1757);c.lineTo(1022,1757);c.stroke();
  type(line.trim()||note,56,1852,43,'Song',ink,813);
  c.strokeStyle=red;c.lineWidth=3.4;c.beginPath();c.moveTo(907,1837);c.bezierCurveTo(950,1837,954,1775,977,1816);c.bezierCurveTo(995,1851,925,1853,958,1817);c.bezierCurveTo(993,1779,1016,1860,1083,1828);c.stroke();
  c.fillStyle=red;c.beginPath();c.arc(907,1837,6,0,2*Math.PI);c.fill();c.restore()
 }
 if(typeof module==='object'&&module.exports)module.exports={stories,render,note};
 else window.RollArt={stories,render,note};
})();
