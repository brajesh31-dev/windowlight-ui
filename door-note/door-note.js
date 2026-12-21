const door=document.querySelector('#door'),note=document.querySelector('#note'),heading=document.querySelector('#note-title'),close=document.querySelector('#close');
function set(open,focus=true){door.setAttribute('aria-expanded',String(open));door.setAttribute('aria-label',open?'Close arrival details':'Open arrival details');note.hidden=!open;if(focus)(open?heading:door).focus({preventScroll:true});}
door.addEventListener('click',()=>set(note.hidden));
close.addEventListener('click',()=>set(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!note.hidden){e.preventDefault();set(false);}});
