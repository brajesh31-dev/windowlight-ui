
const $=id=>document.getElementById(id), form=$('scene'), ink=$('ink'), board=$('board'), hanging=$('hanging');
function lum(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4).reduce((sum,n,i)=>sum+n*[.2126,.7152,.0722][i],0)}
function draw(swing){
 const colors=[ink.value,board.value];form.style.setProperty('--ink',colors[0]);form.style.setProperty('--board',colors[1]);
 const [min,max]=colors.map(lum).sort((x,y)=>x-y);const contrast=(max+.05)/(min+.05),passes=contrast>=4.5;
 $('ratio').value=contrast.toFixed(2)+':1';$('verdict').textContent=passes?'Meets AA for normal text':'Below AA for normal text';form.dataset.pass=passes?'yes':'no';
 if(swing){hanging.classList.remove('swing');void hanging.offsetWidth;hanging.classList.add('swing')}
}
form.addEventListener('input',()=>draw(false));
form.addEventListener('change',()=>draw(true));
$('swap').addEventListener('click',()=>{[ink.value,board.value]=[board.value,ink.value];draw(true)});
form.addEventListener('reset',()=>requestAnimationFrame(()=>draw(true)));
draw(false);
