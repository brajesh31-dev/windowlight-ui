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
 await go('hall-pass');const expiry=p.locator('#expiry');
 assert.equal(await expiry.getAttribute('datetime'),'2026-12-23T21:30:00.000Z');await p.getByRole('radio',{name:/7 days/}).check();assert.equal(await expiry.getAttribute('datetime'),'2026-12-29T21:30:00.000Z');assert(await p.locator('.ticket').getAttribute('class').then(s=>s.includes('feed')));
 await p.getByRole('radio',{name:/7 days/}).press('ArrowLeft');assert.equal(await expiry.getAttribute('datetime'),'2026-12-23T21:30:00.000Z');assert(await p.locator('.ticket').getAttribute('class').then(s=>s.includes('rewind')));
 await p.getByRole('button',{name:'Undo'}).click();assert.equal(await expiry.getAttribute('datetime'),'2026-12-29T21:30:00.000Z');
 await p.getByRole('radio',{name:/2 hours/}).check();assert.equal(await expiry.getAttribute('datetime'),'2026-12-22T23:30:00.000Z');
 await p.getByRole('button',{name:'Reset'}).click();assert.equal(await expiry.getAttribute('datetime'),'2026-12-23T21:30:00.000Z');assert(!(await p.getByRole('button',{name:'Undo'}).isEnabled()));
 await go('letter-slot');const f=p.locator('#files'),q5=p.locator('#queue');
 const letter=(name,content)=>({name,mimeType:'text/markdown',buffer:Buffer.from(content)});
 await f.setInputFiles([letter('visit.md','Notes'),letter('reject.exe','invalid')]);await q5.locator('li').first().waitFor({timeout:3000}).catch(e=>{console.error(errs);throw e});assert.equal(await q5.locator('li').count(),1);assert.match(await p.locator('#line').textContent(),/unsupported type/);
 await f.setInputFiles([letter('invoice.pdf','%PDF valid in this filename-and-size demo'),letter('brief.md','Brief'),letter('extra.md','Extra')]);assert.equal(await q5.locator('li').count(),3);assert.match(await p.locator('#line').textContent(),/tray is full/);
 await p.getByRole('button',{name:'Remove invoice.pdf'}).click();assert.equal(await q5.locator('li').count(),2);await p.getByRole('button',{name:'Undo removal'}).click();assert.deepEqual(await q5.locator('li span').allTextContents(),['visit.md','invoice.pdf','brief.md']);assert(await p.getByRole('button',{name:'Remove invoice.pdf'}).evaluate(el=>el===document.activeElement));
 await go('letter-slot');const dt=await p.evaluateHandle(()=>{const t=new DataTransfer();t.items.add(new File(['local draft'],'dropped.md',{type:'text/markdown'}));return t;});await p.locator('#slot').dispatchEvent('drop',{dataTransfer:dt});assert.deepEqual(await q5.locator('li span').allTextContents(),['dropped.md']);await dt.dispose();
 await go('streetlight-proof'); const ink=p.locator('#ink'), bg=p.locator('#paper'), out=p.locator('#ratio');
 await ink.fill('#fff');await ink.press('Tab');await bg.fill('#000');await bg.press('Tab');assert.equal(await out.textContent(),'21.00:1');
 await p.getByRole('button',{name:'Swap colors'}).click();assert.equal(await out.textContent(),'21.00:1');assert.equal(await ink.inputValue(),'#000000');
 await p.getByRole('button',{name:'Undo',exact:true}).click();assert.equal(await ink.inputValue(),'#ffffff');
 await ink.fill('#777');await ink.press('Tab');await bg.fill('#fff');await bg.press('Tab');assert.match(await p.locator('#verdict').textContent(),/large text only/);assert.equal(await out.textContent(),'4.47:1');
 await ink.fill('nope');assert.equal(await ink.getAttribute('aria-invalid'),'true');assert.equal(await out.textContent(),'—');
 await p.getByRole('button',{name:'Reset'}).click();assert.equal(await ink.inputValue(),'#fff4d8');assert.equal(await ink.getAttribute('aria-invalid'),'false');
 for(const width of [320,390]){await p.setViewportSize({width,height:780});await p.emulateMedia({reducedMotion:'reduce'});for(const slug of ['quiet-hours','lantern-channel','door-note','hall-pass','letter-slot','streetlight-proof']){await go(slug);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+slug+' @ '+width);}}
 assert.deepEqual(errs,[]);console.log('Verified Quiet Hours, Lantern Channels, Door Note, Hall Pass, Letter Slot and Streetlight Proof in Chromium, including reverse, reset, keyboard, cancellation, focus and both mobile widths.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
