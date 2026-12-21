const form=document.querySelector('form'), ink=document.querySelector('#ink'), paper=document.querySelector('#paper'), scene=document.querySelector('#scene'), sample=document.querySelector('#sample'), ratio=document.querySelector('#ratio'), verdict=document.querySelector('#verdict'), undo=document.querySelector('#undo');
const initial=['#fff4d8','#22223b'];let committed=[...initial],hist=[];
function normalize(s){let x=s.trim().replace(/^#/, '').toLowerCase();if(!/^(?:[0-9a-f]{3}|[0-9a-f]{6})$/.test(x))return null;if(x.length===3)x=[...x].map(c=>c+c).join('');return '#'+x;}
function lum(s){const k=[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);return .2126*k[0]+.7152*k[1]+.0722*k[2];}
function paint(){const a=normalize(ink.value),b=normalize(paper.value);ink.setAttribute('aria-invalid',String(!a));paper.setAttribute('aria-invalid',String(!b));scene.dataset.valid=String(!!(a&&b));if(!a||!b){ratio.value='—';verdict.textContent='Enter a valid hex color in both fields. The sign keeps its last valid colors.';delete scene.dataset.normal;return null;}
  sample.style.setProperty('--ink',a);sample.style.setProperty('--paper',b);const x=lum(a),y=lum(b),r=(Math.max(x,y)+.05)/(Math.min(x,y)+.05);
  ratio.value=(Math.floor(r*100+1e-10)/100).toFixed(2)+':1';scene.dataset.normal=String(r>=4.5);
  verdict.textContent=r>=4.5?'Meets the minimum for normal and large text.':r>=3?'Meets the minimum for large text only.':'Below the minimum for normal and large text.';
  return [a,b];
}
function remember(){const next=paint();if(next&&next.join()!==committed.join()){hist.push(committed);committed=next;}undo.disabled=!hist.length;}
function set(a,b){ink.value=a;paper.value=b;paint();}
form.addEventListener('submit',e=>e.preventDefault());
for(const field of [ink,paper]){field.addEventListener('input',paint);field.addEventListener('change',remember);}
document.querySelector('#swap').onclick=()=>{const a=normalize(ink.value),b=normalize(paper.value);if(!a||!b){paint();return} set(b,a);remember();};
undo.onclick=()=>{if(!hist.length)return;committed=hist.pop();set(...committed);undo.disabled=!hist.length;if(undo.disabled)ink.focus();};
form.addEventListener('reset',e=>{e.preventDefault();committed=[...initial];hist=[];undo.disabled=true;set(...initial);});paint();
