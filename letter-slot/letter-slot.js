const target=document.querySelector('#slot'),picker=document.querySelector('#files'),pick=document.querySelector('#pick'),undo=document.querySelector('#undo'),line=document.querySelector('#line'),queue=document.querySelector('#queue');
const items=[];let last=null,depth=0,ending=0;
const keyOf=file=>[file.name,file.size,file.lastModified].join('\u0000');
function anim(name){
  clearTimeout(ending);
  target.classList.remove('feed','no','undo');void target.offsetWidth;
  target.classList.add(name);ending=setTimeout(()=>target.classList.remove(name),520);
}
function draw(note){
  queue.replaceChildren();items.forEach((f,i)=>{
    const row=document.createElement('li'),name=document.createElement('span'),remove=document.createElement('button');
    name.textContent=f.name;
    remove.type='button';remove.textContent='Remove';remove.setAttribute('aria-label','Remove '+f.name);
    remove.onclick=()=>{last={file:items.splice(i,1)[0],index:i};draw('Removed '+f.name+'.');const next=queue.querySelectorAll('button');(next[i]||next[i-1]||undo).focus();};
    row.append(name,remove);queue.append(row);
  });
  undo.disabled=!last||items.length>=3;
  const count=items.length?items.length+' of 3 attachments selected.':'No attachments selected.';
  line.textContent=note?note+' '+count:count;
}
function add(files){
  const rejected=[];let added=0;
  for(const f of files){
    if(!/\.(pdf|md|markdown)$/i.test(f.name)){rejected.push(f.name+': unsupported type');continue;}
    if(!f.size||f.size>2*1024*1024){rejected.push(f.name+': must be non-empty and 2 MiB or smaller');continue;}
    if(items.some(x=>keyOf(x)===keyOf(f))){rejected.push(f.name+': already selected');continue;}
    if(items.length>=3){rejected.push(f.name+': tray is full');continue;}
    items.push(f);added++;
  }
  if(added)anim('feed');else if(rejected.length)anim('no');
  draw((added?'Accepted '+added+'. ': '')+rejected.slice(0,3).join('; ')+(rejected.length>3?' and '+(rejected.length-3)+' more.':''));
}
pick.onclick=()=>picker.click();
picker.addEventListener('change',()=>{add(picker.files);picker.value='';});
function fileDrag(e){return Array.from(e.dataTransfer?.types||[]).includes('Files');}
target.addEventListener('dragenter',e=>{if(!fileDrag(e))return;e.preventDefault();depth++;target.classList.add('drag');});
target.addEventListener('dragover',e=>{if(fileDrag(e)){e.preventDefault();e.dataTransfer.dropEffect='copy';}});
target.addEventListener('dragleave',()=>{depth=Math.max(0,depth-1);if(!depth)target.classList.remove('drag');});
target.addEventListener('drop',e=>{if(!fileDrag(e))return;e.preventDefault();depth=0;target.classList.remove('drag');add(e.dataTransfer.files);});
undo.onclick=()=>{if(!last||items.length>=3)return;const {file,index}=last;last=null;if(items.some(f=>keyOf(f)===keyOf(file)))return draw('Already present.');items.splice(index,0,file);anim('undo');draw('Restored '+file.name+'.');queue.querySelectorAll('button')[index].focus();};
