
const places=[
{id:1,name:"Pottery studio",cat:"shop",x:20,y:28,info:"Northwest corner · step-free entrance beside the pottery display."},
{id:2,name:"Glasshouse",cat:"community",x:50,y:28,info:"North side · enter through the central greenhouse doors."},
{id:3,name:"Courtyard café",cat:"shop",x:80,y:28,info:"Northeast corner · entrance next to the outdoor tables."},
{id:4,name:"Reading room",cat:"community",x:20,y:76,info:"Southwest corner · front door between the two arched windows."},
{id:5,name:"Cycle repair",cat:"services",x:50,y:76,info:"South side · bicycle rack immediately outside the workshop."},
{id:6,name:"Community hall",cat:"community",x:80,y:76,info:"Southeast corner · wide doorway facing the fountain."}];
const cats={shop:"Shops & food",community:"Community",services:"Services"},filter=[...document.querySelectorAll(".filters input")];let selected=null,ac;
const el=id=>document.getElementById(id); const visible=p=>filter.some(f=>f.value===p.cat&&f.checked);
function clickSound(){if(!el("sound").checked)return;try{ac??=new AudioContext();ac.resume();const o=ac.createOscillator(),g=ac.createGain();o.type="sine";o.frequency.setValueAtTime(520,ac.currentTime);o.frequency.exponentialRampToValueAtTime(300,ac.currentTime+.1);g.gain.setValueAtTime(.04,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.12);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+.13)}catch{}}
for(const p of places){const pin=document.createElement("button");pin.className="pin";pin.type="button";pin.dataset.id=p.id;pin.style.setProperty("--x",p.x+"%");pin.style.setProperty("--y",p.y+"%");pin.textContent=p.id;pin.setAttribute("aria-label",p.name+" on map");pin.addEventListener("click",()=>select(p));el("pins").append(pin);const item=document.createElement("button");item.className="entry";item.type="button";item.dataset.id=p.id;item.append(Object.assign(document.createElement("span"),{textContent:"0"+p.id}),document.createTextNode(p.name));item.setAttribute("aria-label",p.name);item.addEventListener("click",()=>select(p));el("legend").append(item);}
function render(){const p=places.find(x=>x.id===selected);for(const q of places){const pin=document.querySelector(".pin[data-id='"+q.id+"']"),entry=document.querySelector(".entry[data-id='"+q.id+"']");pin.disabled=!visible(q);entry.hidden=!visible(q);for(const b of [pin,entry])b.setAttribute("aria-pressed",String(q.id===selected));}
const n=places.filter(visible).length;el("count").textContent=n+" "+(n===1?"place":"places")+" shown";
el("placeCat").textContent=p?cats[p.cat]:"Courtyard guide";el("placeTitle").textContent=p?p.name:n?"Choose a place":"No places match";el("placeInfo").textContent=p?p.info:n?"Select a numbered marker or a place below to see its entrance.":"Turn on a category or choose Show all.";el("index").textContent=p?"0"+p.id:"⌖";}
function select(p){if(!visible(p))return;selected=selected===p.id?null:p.id;render();el("announce").textContent=selected?p.name+". "+p.info:"Selection cleared.";clickSound();}
filter.forEach(f=>f.addEventListener("change",()=>{const prev=places.find(x=>x.id===selected);if(prev&&!visible(prev)){selected=null;el("announce").textContent="Selection cleared because "+prev.name+" is filtered out.";}render()}));
el("reset").addEventListener("click",()=>{filter.forEach(f=>f.checked=true);render()});render();
