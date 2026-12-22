
const board=document.querySelector('.calendar'), rows=document.querySelector('#days'), status=document.querySelector('#status'), clear=document.querySelector('#clear');
const unavailable=new Set([6,7,17,24,25]), dates=new Map();
const offset=4,last=31;let anchor=null,pair=null,active=1;
const label=d=>d+' January 2027';
for(let i=0;i<Math.ceil((offset+last)/7);i++){
 const row=document.createElement('tr');
 for(let j=0;j<7;j++){
  const cell=document.createElement('td'),d=i*7+j-offset+1;
  if(d<1||d>last){cell.textContent='–';cell.className='none';row.append(cell);continue}
  const b=document.createElement('button');b.type='button';b.className='day';b.dataset.day=d;b.textContent=d;b.setAttribute('aria-disabled',String(unavailable.has(d)));
  b.addEventListener('focus',()=>{active=d;for(const [k,node] of dates)node.tabIndex=k===active?0:-1});
  b.addEventListener('click',()=>choose(d));
  cell.append(b);row.append(cell);dates.set(d,b);
 }
 rows.append(row);
}
function paint(){
 for(const [d,b] of dates){
  const within=pair&&d>=pair[0]&&d<=pair[1],edge=pair&&pair.includes(d);
  b.classList.toggle('selected',!!within);b.classList.toggle('endpoint',!!edge);b.classList.toggle('anchor',d===anchor);
  b.setAttribute('aria-pressed',String(Boolean(within||d===anchor)));
  b.setAttribute('aria-label',label(d)+(unavailable.has(d)?', unavailable':edge?', range endpoint':within?', in selected range':d===anchor?', pickup date':''));
  b.tabIndex=d===active?0:-1;
 }
 clear.disabled=anchor===null&&pair===null;
}
function choose(d){
 if(unavailable.has(d)){status.textContent=label(d)+' is unavailable.';return}
 if(anchor===null||pair){anchor=d;pair=null;status.textContent='Pickup: '+label(d)+'. Choose a return date.';paint();return}
 if(d<anchor){anchor=d;status.textContent='Pickup moved to '+label(d)+'. Choose a return date.';paint();return}
 const busy=Array.from(unavailable).find(k=>k>=anchor&&k<=d);
 if(busy!==undefined){status.textContent='That range crosses '+label(busy)+', which is unavailable.';return}
 pair=[anchor,d];const days=d-anchor+1;
 status.textContent=days===1?label(d)+' · 1 day selected.':anchor+' to '+label(d)+' · '+days+' days selected.';
 paint();
}
function reset(){anchor=null;pair=null;active=1;status.textContent='Dates cleared. Choose a pickup date.';paint();dates.get(1).focus()}
clear.addEventListener('click',reset);
board.addEventListener('keydown',e=>{
 const b=e.target.closest('[data-day]');if(!b)return;const d=Number(b.dataset.day);
 if(e.key==='Escape'){e.preventDefault();reset();return}
 const next={ArrowLeft:d-1,ArrowRight:d+1,ArrowUp:d-7,ArrowDown:d+7,Home:d-(d+offset-1)%7,End:d+6-(d+offset-1)%7}[e.key];
 if(next!==undefined){e.preventDefault();dates.get(Math.max(1,Math.min(last,next))).focus()}
});
paint();
