// Created only after an explicit press of the sound button.
globalThis.makeSoundscape=(audio,master)=>{
 const F=CampusFoley,cache=new Map(),loops=new Map(),last={};
 let running=false,place='',atStep=-1,stepNo=0;
 function take(key,vol,pan=0,when=0,repeat=false){
  if(!cache.has(key)){
   const data=F.sample(key),b=audio.createBuffer(1,data.length,F.rate);b.getChannelData(0).set(data);cache.set(key,b)
  }
  const source=audio.createBufferSource(),gain=audio.createGain();
  source.buffer=cache.get(key);source.loop=repeat;source.connect(gain);gain.gain.value=vol;
  if(audio.createStereoPanner&&pan){
   const node=audio.createStereoPanner();node.pan.value=pan;gain.connect(node);node.connect(master)
  }else gain.connect(master);
  source.start(audio.currentTime+when);return {source,gain}
 }
 function area(force=false){
  if(!running||document.hidden)return;
  const section=document.elementFromPoint(innerWidth/2,innerHeight*.55)?.closest('section');
  const id=document.querySelector('dialog[open]')?'quiet':section?.id||'start';
  if(place===id&&!force)return;
  place=id;
  const sky={quiet:.055,start:.33,gate:.78,pond:.5,field:.81,last:.28,dusk:.39};
  const levels={air:sky[id]??.2,water:id==='pond'?.75:0,score:id==='quiet'?.22:id==='field'?.55:.74};
  for(const [k,v] of loops)v.gain.gain.setTargetAtTime(levels[k],audio.currentTime,.39)
 }
 let queued=false;
 const follow=()=>{if(!running||queued)return;queued=true;requestAnimationFrame(()=>{queued=false;area()})};
 addEventListener('scroll',follow,{passive:true});addEventListener('resize',follow);
 const observer=new MutationObserver(follow);
 for(const dialog of document.querySelectorAll('dialog'))observer.observe(dialog,{attributes:true,attributeFilter:['open']});
 function play(){
  if(running||document.hidden)return;
  running=true;atStep=-1;
  for(const k of ['air','water','score'])loops.set(k,take(k,0,0,0,true));
  area(true)
 }
 function stop(){
  running=false;place='';
  for(const {source,gain} of loops.values()){
   gain.gain.setTargetAtTime(0,audio.currentTime,.022);source.stop(audio.currentTime+.14)
  }
  loops.clear()
 }
 function cue(key,vol=.85){
  if(!running||document.hidden)return;
  const now=audio.currentTime;
  if(now-(last[key]??-1)<.23)return;
  last[key]=now;take(key,vol)
 }
 function walk(prev,t){
  if(!running||document.hidden||document.querySelector('dialog[open]'))return;
  const pair=F.walk(prev,t),now=audio.currentTime;
  if(!pair||now-atStep<.205)return;
  atStep=now;const [gain,pan]=pair,flip=++stepNo%2;
  take('step',gain*(flip?.68:.8),-pan);
  take('other',gain*(flip?.64:.56),pan,flip?.125:.158)
 }
 return {play,stop,cue,walk}
};
