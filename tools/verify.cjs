const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const args=process.env.CHROMIUM_DIR ? ['--no-sandbox','--disable-dev-shm-usage'] : [];
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_DIR||undefined,args});
 try{
 const p=await browser.newPage({viewport:{width:880,height:850}});
 const root=process.env.WINDOWLIGHT_ROOT||resolve(__dirname,'..');
 const go=(slug)=>p.goto(pathToFileURL(resolve(root,slug,'index.html')).href);
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await go('quiet-hours'); const q=p.getByRole('slider');
 await q.press('Home');assert.equal(await p.locator('.scene').getAttribute('data-closed'),'0');
 await q.press('End');assert.equal(await p.locator('#start').textContent(),'02:00');assert.equal(await p.locator('.scene').getAttribute('data-closed'),'20');
 await p.getByRole('button',{name:'Undo'}).click();assert.equal(await p.locator('#start').textContent(),'18:00');
 await p.locator('.scene image').evaluate(async e=>{const i=new Image();i.src=e.getAttribute('href');await i.decode();if(i.naturalWidth!==1180)throw Error('Artwork missing')});
 const box=await q.boundingBox(); const y=box.y+box.height/2;
 async function drag(a,b){await p.mouse.move(box.x+box.width*a,y);await p.mouse.down();await p.mouse.move(box.x+box.width*b,y,{steps:10});await p.mouse.up();}
 await drag(.04,.80);const mid=+await q.inputValue();assert(mid>=10);await drag(.80,.22);assert(+await q.inputValue()<mid);
 const saved=await q.inputValue();await q.dispatchEvent('pointerdown',{pointerId:20});await q.evaluate(e=>{e.value=16;e.dispatchEvent(new Event('input',{bubbles:true}));});await q.dispatchEvent('pointercancel',{pointerId:20});assert.equal(await q.inputValue(),saved);
 await go('lantern-channel');const email=p.getByRole('checkbox',{name:'Email'}),push=p.getByRole('checkbox',{name:'Push'}),sms=p.getByRole('checkbox',{name:'SMS'});
 assert(await email.isChecked());assert(!(await push.isChecked()));await push.press('Space');await sms.press('Space');assert.deepEqual(await p.locator('form').evaluate(f=>new FormData(f).getAll('channel')),['email','push','sms']);await push.press('Space');assert.deepEqual(await p.locator('form').evaluate(f=>new FormData(f).getAll('channel')),['email','sms']);await p.getByRole('button',{name:'Reset'}).click();assert.deepEqual(await p.locator('form').evaluate(f=>new FormData(f).getAll('channel')),['email']);
 await go('door-note');const door=p.locator('#door'),note=p.locator('#note');assert(!(await note.isVisible()));await door.press('Enter');assert(await note.isVisible());assert(await p.locator('#note-title').evaluate(n=>n===document.activeElement));await p.keyboard.press('Escape');assert(!(await note.isVisible()));assert(await door.evaluate(n=>n===document.activeElement));await door.click();await p.getByRole('button',{name:'Close note'}).click();assert.equal(await door.getAttribute('aria-expanded'),'false');

 const manifest=JSON.parse(require('node:fs').readFileSync(resolve(root,'candidate-manifest.json'),'utf8'));
 for(const width of [930,390,320]){
  await p.setViewportSize({width,height:900});await p.emulateMedia({reducedMotion:'reduce'});
  for(const {slug} of manifest){
   await go(slug);
   const info=await p.evaluate(async()=>{
    const images=Array.from(document.images);
    await Promise.all(images.map(i=>i.decode().catch(()=>null)));
    return {overflow:document.documentElement.scrollWidth>innerWidth,broken:images.filter(i=>!i.naturalWidth).length,controls:document.querySelectorAll('button,input,select,textarea,[tabindex]').length};
   });
   assert(!info.overflow,'Overflow '+slug+' @ '+width);
   assert.equal(info.broken,0,'Broken artwork '+slug);
   assert(info.controls>0,'No controls '+slug);
  }
 }
 assert.deepEqual(errs,[]);
 console.log('Verified the original three core interactions and all 24 demos across three widths.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
