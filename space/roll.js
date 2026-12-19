(()=>{
 const byId=k=>document.getElementById(k);
 const roll=byId('roll'),img=byId('rollPrint'),link=byId('rollSave'),hint=byId('rollHint');
 const wait=byId('rollWait'),edit=byId('rollEdit'),input=byId('rollNote');
 const zoom=byId('rollZoom');
 const buttons=[...roll.querySelectorAll('.rollFrames button')];
 const cache=new Map(),canvas=document.createElement('canvas');
 let objectUrl,groups,indices=[0,0,0],keys=[],generation=0,timer,shots;
 input.value=RollArt.note;
 async function load(key){
  if(key.startsWith('print'))return shots[Number(key.slice(-1))];
  if(cache.has(key))return cache.get(key);
  for(const src of [window.packPhotos?.[key],previews[key]]){
   if(!src)continue;
   const photo=new Image();photo.src=src;
   try{await photo.decode();cache.set(key,photo);return photo}catch{}
  }
  throw Error('missing frame')
 }
 function invalidate(){
  clearTimeout(timer);generation++;
  link.removeAttribute('href');zoom.disabled=true;link.setAttribute('aria-disabled','true');
 }
 async function update(){
  invalidate();
  const tag=generation,frames=indices.map((n,i)=>groups[i][n]);
  buttons.forEach((b,i)=>{
   b.textContent=frames[i].place;
   b.setAttribute('aria-label','第'+(i+1)+'格，'+frames[i].place+'，换一张');
  });
  try{
   const pics=await Promise.all(frames.map(f=>load(f.key)));
   if(!roll.open||generation!==tag)return;
   const lookup=Object.fromEntries(frames.map((f,i)=>[f.key,pics[i]]));
   RollArt.render(canvas.getContext('2d'),frames,lookup,drawWindowPrint,input.value);
   const blob=await new Promise(done=>canvas.toBlob(done,'image/jpeg',.94));
   if(!roll.open||generation!==tag)return;
   if(objectUrl)URL.revokeObjectURL(objectUrl);
   objectUrl=blob?URL.createObjectURL(blob):null;
   const url=objectUrl||canvas.toDataURL('image/jpeg',.94);
   if(!objectUrl&&!url.startsWith('data:image/'))throw Error('no canvas');
   img.src=link.href=url;zoom.hidden=zoom.disabled=false;
   link.removeAttribute('aria-disabled');link.hidden=img.hidden=false;wait.hidden=true;
   img.alt=frames.map(f=>f.place+'，'+f.line).join(' ')+(input.value.trim()||RollArt.note);
   hint.textContent='也可长按图片保存。文字只留在本页。';
  }catch{
   if(generation!==tag||!roll.open)return;
   zoom.hidden=img.hidden=link.hidden=true;wait.hidden=false;
   wait.textContent='这格没洗出来。试试换一张。';
   hint.textContent='也可以关闭后，单独写一张纪念卡。'
  }
 }
 function enlarge(show){
  roll.classList.toggle('zoomed',show);
  zoom.setAttribute('aria-pressed',String(show));
  zoom.textContent=show?'返回编辑':'查看原图';
  roll.scrollTop=0
 }
 zoom.onclick=()=>enlarge(!roll.classList.contains('zoomed'));
 roll.addEventListener('cancel',e=>{
  if(roll.classList.contains('zoomed')){e.preventDefault();enlarge(false)}
 });
 link.onclick=()=>{hint.textContent='若未下载，请查看原图，长按或右键保存。'};
 async function open(){
  if(roll.open)return;
  if(byId('nav').open)byId('nav').close();
  pauseOther();invalidate();
  const tag=generation;
  edit.disabled=true;zoom.hidden=img.hidden=link.hidden=true;
  wait.hidden=false;wait.textContent='正在冲洗…';hint.textContent='';
  enlarge(false);roll.showModal();roll.scrollTop=0;
  canvas.width=1080;canvas.height=1920;
  try{
   await Promise.all([window.lastPrint?.prepare(),document.fonts?.ready]);
   if(!roll.open||generation!==tag)return;
   const current=window.lastPrint?.current();
   shots=current?.image?.naturalWidth?window.lastPrint.all():null;
   const hasShots=!!shots;
   groups=RollArt.stories(company,seats.length,guidePair(),hasShots);
   // Only reset a frame if its own source in the story has changed.
   const next=[company,seats.map(s=>s.key).join('|'),hasShots?current.number:0];
   next.forEach((key,i)=>{
    if(keys[i]!==key)indices[i]=(i===2&&hasShots)?key-1:0;
    buttons[i].dataset.n='0'+(i+1);buttons[i].textContent=groups[i][indices[i]].place;
   });
   keys=next;
   edit.disabled=false;
   await update()
  }catch{
   if(generation===tag)wait.textContent='暂时无法冲洗，请关闭后重试。'
  }
 }
 buttons.forEach((button,i)=>button.onclick=()=>{
  indices[i]=(indices[i]+1)%groups[i].length;
  update()
 });
 input.oninput=()=>{invalidate();timer=setTimeout(update,130)};
 input.onchange=()=>{if(!link.hasAttribute('href'))update()};
 roll.addEventListener('close',()=>{
  if(roll.open)return;
  invalidate();cache.clear();shots=null;canvas.width=canvas.height=1;
  img.removeAttribute('src');
  if(objectUrl)URL.revokeObjectURL(objectUrl);
  objectUrl=null
 });
 document.querySelectorAll('[data-strip]').forEach(b=>b.onclick=open);
})();
