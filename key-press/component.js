
const $=id=>document.getElementById(id), btn=$('copy'), code=$('code').textContent;
let copying=false,lastTimer;
function announce(state, message){
 const n=$('notice');
 if(n.dataset.state===state){delete n.dataset.state;void n.offsetWidth}
 n.dataset.state=state;$('status').textContent=message;
}
btn.addEventListener('click',async()=>{
 if(copying)return;copying=true;clearTimeout(lastTimer);
 btn.classList.remove('press');void btn.offsetWidth;btn.classList.add('press');
 $('fallback').hidden=true;
 try{
  if(typeof navigator.clipboard?.writeText!=='function')throw new Error('Clipboard unavailable');
  await navigator.clipboard.writeText(code);
  announce('ok','Copied '+code+' to your clipboard.');
  lastTimer=setTimeout(()=>announce('idle','Press the brass tag to copy.'),3400);
 }catch{
  $('fallback').hidden=false; $('manual').focus();$('manual').select();
  announce('fallback','Clipboard blocked. Copy the selected reference below.');
 }finally{copying=false}
});
$('manual').addEventListener('click',()=> $('manual').select());
