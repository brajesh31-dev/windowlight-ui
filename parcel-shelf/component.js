
const $=id=>document.getElementById(id), rack=$('rack'), form=$('route'), status=$('status'), undo=$('undo');
const notes={a:['Cedar House','C1'],b:['Market Hall','M2'],c:['Clock Lane','L3'],d:['West Gate','W4']};
let order=['a','b','c','d'],previous=null,previousMove=null,lift=null,drag=null,ghost=null,suppressedUntil=0;const elements=new Map(),reduce=matchMedia('(prefers-reduced-motion: reduce)');
for(const [id,[name,code]] of Object.entries(notes)){
 const row=document.createElement('li');row.className='box';row.dataset.id=id;
 row.innerHTML='<button class="handle" type="button" aria-describedby="help"><span class="pos" aria-hidden="true"></span><span class="label"><span>Delivery '+code+'</span><strong>'+name+'</strong></span></button><button class="step up" type="button">↑</button><button class="step down" type="button">↓</button><input name="stops" type="hidden" value="'+code+'">';
 elements.set(id,row);
 const handle=row.querySelector('.handle');
 handle.addEventListener('click',e=>{
  if(e.detail!==0&&performance.now()<suppressedUntil)return;
  if(lift?.id===id){const {index}=lift;lift=null;commit(id,index);return}
  lift={id,index:order.indexOf(id)};marks();status.textContent='Lifted '+name+'. Use arrow keys to move.';
 });
 handle.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&(drag||lift)){e.preventDefault();cancel();return}
  if(lift?.id!==id)return;
  if(!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
  e.preventDefault();
  lift.index=clamp(e.key==='Home'?0:e.key==='End'?order.length-1:lift.index+(e.key==='ArrowDown'?1:-1));marks();
  status.textContent=name+' over position '+(lift.index+1)+'.';
 });
 for(const [sel,delta] of [['.up',-1],['.down',1]])row.querySelector(sel).addEventListener('click',()=>{lift=null;commit(id,clamp(order.indexOf(id)+delta),sel)});
 handle.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||drag)return;
  handle.setPointerCapture(e.pointerId);
  drag={id,ptr:e.pointerId,x:e.clientX,y:e.clientY,to:null,moved:false};
 });
 handle.addEventListener('pointermove',e=>{
  if(drag?.ptr!==e.pointerId)return;
  if(!drag.moved&&Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<8)return;
  drag.moved=true;lift=null;
  if(!ghost){ghost=document.createElement('span');ghost.className='float';ghost.setAttribute('aria-hidden','true');ghost.textContent=name;document.body.append(ghost)}
  ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';
  const r=rack.getBoundingClientRect();
  drag.to=e.clientX<r.left-14||e.clientX>r.right+14||e.clientY<r.top-12||e.clientY>r.bottom+12?null:order.reduce((best,id,k)=>Math.abs(mid(id)-e.clientY)<Math.abs(mid(order[best])-e.clientY)?k:best,0);
  marks();
 });
 handle.addEventListener('pointerup',e=>{
  if(drag?.ptr!==e.pointerId)return;
  const d=drag;if(d.moved)suppressedUntil=performance.now()+400;cleanDrag();
  if(d.moved&&d.to!==null)commit(id,d.to);
  else if(d.moved){status.textContent='Move cancelled. The route is unchanged.';handle.focus()}
 });
 for(const evt of ['pointercancel','lostpointercapture'])handle.addEventListener(evt,e=>{if(drag?.ptr===e.pointerId)cancel()});
}
const mid=id=>{const r=elements.get(id).getBoundingClientRect();return r.top+r.height/2};
function clamp(n){return Math.max(0,Math.min(order.length-1,n))}
function marks(){
 const target=drag?.moved?drag.to:lift?.index;
 for(const [i,id] of order.entries()){const e=elements.get(id);e.classList.toggle('target',target===i);e.classList.toggle('active',lift?.id===id);e.classList.toggle('dragging',!!drag?.moved&&drag.id===id)}
}
function cleanDrag(){drag=null;ghost?.remove();ghost=null;marks()}
function cancel(){const id=drag?.id??lift?.id;if(drag?.moved)suppressedUntil=performance.now()+400;lift=null;cleanDrag();if(id)elements.get(id).querySelector('.handle').focus();status.textContent='Move cancelled. The route is unchanged.'}
function draw(focus,sel,animate){
 const old=new Map([...elements].map(([id,e])=>[id,e.getBoundingClientRect().top]));
 for(const [i,id] of order.entries()){
  const e=elements.get(id), name=notes[id][0];
  // Insert only the elements that are out of place.
  if(rack.children[i]!==e)rack.insertBefore(e,rack.children[i]??null);
  e.querySelector('.pos').textContent=String(i+1).padStart(2,'0');
  e.querySelector('.handle').setAttribute('aria-label',name+', stop '+(i+1)+' of '+order.length+', lift or drop');
  const up=e.querySelector('.up'), down=e.querySelector('.down');
  up.setAttribute('aria-label','Move '+name+' up');down.setAttribute('aria-label','Move '+name+' down');
  up.setAttribute('aria-disabled',String(i===0));down.setAttribute('aria-disabled',String(i===order.length-1));
 }
 if(animate&&!reduce.matches)for(const [id,e] of elements){const y=old.get(id)-e.getBoundingClientRect().top;if(y)e.animate([{transform:'translateY('+y+'px)'},{transform:'none'}],{duration:275,easing:'cubic-bezier(.18,.75,.28,1)'})}
 if(focus)elements.get(focus).querySelector(sel||'.handle').focus();
 undo.disabled=previous===null;marks();
}
function commit(id,to,sel){
 const at=order.indexOf(id);if(at===to){marks();status.textContent=notes[id][0]+' remains stop '+(at+1)+'.';return}
 previous=[...order];previousMove=id;order.splice(at,1);order.splice(to,0,id);draw(id,sel,true);status.textContent=notes[id][0]+' is now stop '+(to+1)+'.';
}
undo.addEventListener('click',()=>{
 if(!previous)return;
 const affected=previousMove;order=previous;previous=null;previousMove=null;lift=null;
 draw(affected,'.handle',true);status.textContent='Previous route restored.';
});
form.addEventListener('submit',e=>e.preventDefault());
draw(null,null,false);
