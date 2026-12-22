
const $=id=>document.getElementById(id), form=$('press'),title=$('headline'),body=$('body'),notice=$('status'),mark=$('mark'),restore=$('restore');
const key='windowlight.notice-printer.v1', sample={title:'The mending table',body:'Bring one small repair to the workshop.\nSaturday, 10 am to noon. All skill levels welcome.'};
const same=(a,b)=>a&&b&&a.title===b.title&&a.body===b.body;
let saved=null;
function validate(o){return o&&typeof o.title==='string'&&typeof o.body==='string'&&o.title.trim()&&o.body.trim()&&o.title.length<=42&&o.body.length<=210}
function read(){return {title:title.value,body:body.value}}
function set(o){title.value=o.title;body.value=o.body;reflect()}
function reflect(){
 const draft=read(),mode=same(saved,draft)?'saved':!saved&&same(sample,draft)?'sample':'draft';
 mark.dataset.state=mode;mark.textContent=mode==='saved'?'Saved on this browser':mode==='sample'?'Sample notice':'Unsaved edits';
 restore.disabled=!saved||same(saved,draft);
 $('print-title').textContent=draft.title;$('print-body').textContent=draft.body;
}
function check(){
 for(const field of [title,body]){field.setCustomValidity(field.value.trim()?'':'Add some text before continuing.');if(!field.reportValidity())return false}
 return true;
}
function feed(){const sheet=$('sheet');sheet.classList.remove('feed');void sheet.offsetWidth;sheet.classList.add('feed')}
try{const raw=localStorage.getItem(key);if(raw){const candidate=JSON.parse(raw);if(validate(candidate))saved=candidate}}catch{}
set(saved??sample);
if(saved) notice.textContent='Previous draft restored from this browser.';
form.addEventListener('input',e=>{e.target.setCustomValidity?.('');reflect();notice.textContent=''});
form.addEventListener('submit',e=>{
 e.preventDefault();if(!check())return;
 const draft=read();
 try{localStorage.setItem(key,JSON.stringify(draft));saved=draft;reflect();feed();notice.textContent='Draft saved in this browser.'}
 catch{notice.textContent='Draft not saved. Browser storage is unavailable.'}
});
restore.addEventListener('click',()=>{if(!saved)return;set(saved);for(const f of [title,body])f.setCustomValidity('');feed();title.focus();notice.textContent='Restored the last saved draft.'});
$('print').addEventListener('click',()=>{if(!check())return;reflect();window.print()});
window.addEventListener('beforeprint',reflect);
