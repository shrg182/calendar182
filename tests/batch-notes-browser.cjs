async function openProfile(page,section='Settings'){await page.locator('header button').waitFor();const entry=page.getByRole('button',{name:'Profile',exact:true});if(await entry.isVisible())await entry.click();await page.getByRole('navigation',{name:'Profile sections'}).getByRole('button',{name:section,exact:true}).click()}
const assert=require('node:assert/strict');
const {chromium,webkit}=require(process.env.PLAYWRIGHT_PATH||'playwright');
(async()=>{
 const browser=await (process.env.TEST_ENGINE==='webkit'?webkit:chromium).launch(process.env.TEST_ENGINE==='webkit'?{}:{channel:'chrome',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  await page.goto('http://127.0.0.1:4173/calendar182/');
  await page.getByRole('button',{name:'Day',exact:true}).click();
  const editor=page.getByRole('textbox',{name:'Daily note',exact:true});
  const save=page.getByRole('button',{name:'Save',exact:true});
  const status=page.locator('.notebook-status').first();
  await editor.waitFor();
  for(const width of [320,390,1280]){
   await page.setViewportSize({width,height:900});
   for(const view of ['Week','Day']){
    await page.getByRole('button',{name:view,exact:true}).click();
    const boxes=await page.locator('.horizontal-toolbar .navigation button').evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect();return {top:r.top,right:r.right}}));
    assert.equal(new Set(boxes.map(b=>b.top)).size,1);
    assert.ok(boxes.every(b=>b.right<=width));
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   }
  }
  assert.equal(await save.getAttribute('aria-describedby'),'note-save-status');
  assert.equal(await page.locator('.note-actions [role=status]').count(),1);
  assert.equal(await save.isEnabled(),true);
  assert.equal(await page.getByRole('button',{name:'Delete note',exact:true}).count(),0);
  assert.equal(await page.locator('label[for="daily-note"]').count(),0);
  await save.click();await status.filter({hasText:'No unsaved note changes.'}).waitFor();
  for(let i=0;i<7;i++){
   await editor.fill(`Week plan ${i}`);
   if(i<6)await page.getByRole('button',{name:'Next day',exact:true}).click();
  }
  await openProfile(page,'Settings');
  await page.getByRole('button',{name:'Back to calendar',exact:true}).click();
  await page.evaluate(()=>{window.originalTransaction=IDBDatabase.prototype.transaction;IDBDatabase.prototype.transaction=function(...args){if(args[1]==='readwrite')throw new DOMException('Injected failure','QuotaExceededError');return window.originalTransaction.apply(this,args)}});
  await save.click();await status.filter({hasText:'Could not save.'}).waitFor();
  for(let i=6;i>=0;i--){assert.equal(await editor.inputValue(),`Week plan ${i}`);if(i)await page.getByRole('button',{name:'Previous day',exact:true}).click()}
  await page.evaluate(()=>{IDBDatabase.prototype.transaction=window.originalTransaction});
  await save.click();await status.filter({hasText:'7 notes saved on this device.'}).waitFor();
  await page.reload();await page.getByRole('button',{name:'Day',exact:true}).click();
  for(let i=0;i<7;i++){assert.equal(await editor.inputValue(),`Week plan ${i}`);if(i<6)await page.getByRole('button',{name:'Next day',exact:true}).click()}
  await editor.fill('');assert.equal(await save.isEnabled(),true);
  await save.click();await status.filter({hasText:'1 note saved on this device.'}).waitFor();
  await page.locator('.history summary').click();
  await page.locator('#note-version option').filter({hasText:'Week plan 6'}).waitFor({state:'attached'});
  await save.click();await status.filter({hasText:'No unsaved note changes.'}).waitFor();
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  console.log('PASS: seven-date one-click save, retained drafts on failure, retry/reload, empty save deletion/history, clean mobile editor');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)});
