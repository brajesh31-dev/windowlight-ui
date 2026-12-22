
const $=id=>document.getElementById(id),scene=$('scene'),browse=$('browse'), picker=$('picker'),status=$('status'), list=$('files'),undo=$('undo'),pocket=list.closest('.pocket');
const sound=$('sound'); let audio;
sound.addEventListener('click',async()=>{
 if(sound.getAttribute('aria-pressed')==='true'){sound.setAttribute('aria-pressed','false');sound.textContent='Sound off';return}
 try{audio??=new AudioContext();await audio.resume();sound.setAttribute('aria-pressed','true');sound.textContent='Sound on'}catch{sound.textContent='Sound unavailable'}
});
function clickTrack(reverse){
 if(sound.getAttribute('aria-pressed')!=='true'||audio?.state!=='running')return;
 const now=audio.currentTime;
 for(const [offset,hz,amp] of [[0,155,.05],[.21,295,.02]]){
  const osc=audio.createOscillator(),g=audio.createGain(),start=now+offset;
  osc.type='triangle';osc.frequency.setValueAtTime(reverse?hz*.88:hz,start);g.gain.setValueAtTime(amp,start);g.gain.exponentialRampToValueAtTime(.00001,start+.055);osc.connect(g).connect(audio.destination);osc.start(start);osc.stop(start+.065);
 }
}
let files=[], removed=null, counter=0,dragDepth=0,timer,flight;
const tell=msg=>{status.textContent=msg};
function motion(reverse){
 clickTrack(reverse);
 if(flight)flight.remove();
 flight=document.createElement('span');flight.className='flight'+(reverse?' out':'');flight.textContent='WINDOWLIGHT POST';flight.setAttribute('aria-hidden','true');scene.append(flight);flight.addEventListener('animationend',e=>e.target.remove(),{once:true});
 scene.classList.add('active');clearTimeout(timer);timer=setTimeout(()=>{if(dragDepth===0)scene.classList.remove('active')},535);
}
function render(focus){
 list.replaceChildren();
 files.forEach((x,index)=>{
  const li=document.createElement('li'), name=document.createElement('span'), btn=document.createElement('button');
  li.className='envelope';name.className='filename';name.textContent=x.file.name;name.title=x.file.name;btn.type='button';btn.textContent='Remove';btn.setAttribute('aria-label','Remove '+x.file.name);
  btn.addEventListener('click',()=>{files.splice(index,1);removed={x,index};motion(true);render('undo');tell('Removed '+x.file.name+'.')});li.append(name,btn);list.append(li);
  if(focus===x.id)btn.focus();
 });
 $('count').textContent=files.length+' / 3';
 $('empty').hidden=files.length!==0;
 undo.hidden=!removed||files.length>=3;
 if(focus==='undo')undo.focus();
}
const accepted={pdf:'application/pdf',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg'};
function receive(incoming){
 let n=0;const errors=[];
 for(const file of incoming){
  const ext=file.name.toLowerCase().split('.').pop();
  if(!Object.hasOwn(accepted,ext)||(file.type&&file.type!==accepted[ext])){errors.push(file.name+': unsupported type');continue}
  if(file.size>5000000||file.size===0){errors.push(file.name+': '+(file.size===0?'empty file':'over 5 MB'));continue}
  if(files.some(x=>x.file.name===file.name&&x.file.size===file.size&&x.file.lastModified===file.lastModified)){errors.push(file.name+': already added');continue}
  if(files.length>=3){errors.push(file.name+': slot is full');continue}
  files.push({id:++counter,file});n++;
 }
 if(n){motion(false);render();}
 tell([n?(n+' file'+(n===1?'':'s')+' added locally.'):null,...errors].filter(Boolean).join(' · ')||'No files selected.');
}
browse.addEventListener('click',()=>picker.click());
picker.addEventListener('change',()=>{receive([...picker.files]);picker.value=''});
undo.addEventListener('click',()=>{if(!removed||files.length>=3)return;const {x,index}=removed;removed=null;files.splice(Math.min(index,files.length),0,x);motion(false);render(x.id);tell('Restored '+x.file.name+'.')});
function hasFiles(e){return [...(e.dataTransfer?.types??[])].includes('Files')}
scene.addEventListener('dragenter',e=>{if(!hasFiles(e)||pocket.contains(e.target))return;e.preventDefault();dragDepth++;scene.classList.add('active')});
scene.addEventListener('dragover',e=>{if(!hasFiles(e))return;e.preventDefault();e.dataTransfer.dropEffect=pocket.contains(e.target)?'none':'copy'});
scene.addEventListener('dragleave',e=>{if(!hasFiles(e)||pocket.contains(e.target))return;dragDepth=Math.max(0,dragDepth-1);if(!dragDepth)scene.classList.remove('active')});
scene.addEventListener('drop',e=>{if(!hasFiles(e))return;e.preventDefault();dragDepth=0;scene.classList.remove('active');if(!pocket.contains(e.target))receive([...e.dataTransfer.files])});
window.addEventListener('dragend',()=>{dragDepth=0;scene.classList.remove('active')});
