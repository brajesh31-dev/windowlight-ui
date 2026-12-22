
const $=id=>document.getElementById(id), scene=$('scene'), paper=$('paper'), range=$('duration-control'), undo=$('undo'), sound=$('sound');
const periods=['24 hours','2 days','7 days'], days=[1,2,7], start=Date.UTC(2026,11,22,18);
const format=new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
let current=0, previous=null, gesture=null, audio=null;
function render(n){
  range.value=String(n);
  const expiry=format.format(start+days[n]*86400000)+' UTC';
  range.setAttribute('aria-valuetext',periods[n]+', expires '+expiry);
  $('duration').textContent=periods[n];
  $('expiry').textContent='Until '+expiry;
  scene.style.setProperty('--raise',[-11,-25,-39][n]+'%');
  scene.style.setProperty('--tilt',[-1.8,0,1.4][n]+'deg');
}
function tick(){
  if(!audio||audio.state!=='running')return;
  const now=audio.currentTime; for(const [hz,amp] of [[402,.028],[727,.008]]){const os=audio.createOscillator(), g=audio.createGain();os.type='triangle';os.frequency.setValueAtTime(hz,now);os.frequency.exponentialRampToValueAtTime(hz*.62,now+.058);g.gain.setValueAtTime(amp,now);g.gain.exponentialRampToValueAtTime(.0001,now+.09);os.connect(g).connect(audio.destination);os.start();os.stop(now+.095);}
}
function commit(n){
 if(n===current){render(current);return}
 previous=current;current=n;undo.disabled=false;render(n);$('live').textContent=range.getAttribute('aria-valuetext');if(sound.getAttribute('aria-pressed')==='true')tick();
}
range.addEventListener('input',()=>render(Number(range.value)));
range.addEventListener('change',()=>commit(Number(range.value)));
undo.addEventListener('click',()=>{if(previous!==null)commit(previous)});
sound.addEventListener('click',async()=>{
 const on=sound.getAttribute('aria-pressed')==='true';
 if(on){sound.setAttribute('aria-pressed','false');sound.textContent='Sound off';return}
 try{audio??=new AudioContext();await audio.resume();sound.setAttribute('aria-pressed','true');sound.textContent='Sound on'}catch{sound.textContent='Sound unavailable'}
});
paper.addEventListener('pointerdown',e=>{
 if(gesture||!e.isPrimary||e.button!==0)return; paper.setPointerCapture(e.pointerId);gesture={id:e.pointerId,start:e.clientY,next:current};scene.classList.add('grab');paper.classList.add('dragging');
});
paper.addEventListener('pointermove',e=>{
 if(e.pointerId!==gesture?.id)return;
 gesture.next=Math.max(0,Math.min(2,current+Math.round((gesture.start-e.clientY)/38)));render(gesture.next);
});
function end(e,accept){
 if(e.pointerId!==gesture?.id)return;
 const n=gesture.next;gesture=null;scene.classList.remove('grab');paper.classList.remove('dragging'); if(accept)commit(n);else render(current);
}
paper.addEventListener('pointerup',e=>end(e,true));paper.addEventListener('pointercancel',e=>end(e,false));paper.addEventListener('lostpointercapture',e=>end(e,false));
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&gesture){const id=gesture.id;end({pointerId:id},false);if(paper.hasPointerCapture(id))paper.releasePointerCapture(id)}});
render(0);
