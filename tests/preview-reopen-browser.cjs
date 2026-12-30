const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  for(const path of ['/?entryTrial=1','/']){
   const context=await browser.newContext(),page=await context.newPage();
   const response=await page.goto('http://127.0.0.1:8782'+path);assert.equal(response.status(),200);assert.equal(response.request().redirectedFrom(),null);
   await page.evaluate(()=>navigator.serviceWorker.ready);
   await page.reload();await page.reload();assert.match(await page.title(),/^Calendar(?:182 Trial · 测试版)?$/);assert.match(page.url(),/entryTrial=1/);
   await page.evaluate(async()=>{localStorage.setItem('reopen-sentinel','keep');await new Promise((resolve,reject)=>{const r=indexedDB.open('calendar182.reopen-sentinel',1);r.onupgradeneeded=()=>r.result.createObjectStore('notes');r.onsuccess=()=>{const tx=r.result.transaction('notes','readwrite');tx.objectStore('notes').put('keep','note');tx.oncomplete=()=>{r.result.close();resolve()}};r.onerror=()=>reject(r.error)})});
   await page.goto('http://127.0.0.1:8782/refresh-preview');await page.waitForURL('**/?entryTrial=1');await page.evaluate(()=>navigator.serviceWorker.ready);await page.reload();
   assert.equal(await page.evaluate(()=>localStorage.getItem('reopen-sentinel')),'keep');assert.equal(await page.evaluate(()=>new Promise((resolve,reject)=>{const r=indexedDB.open('calendar182.reopen-sentinel');r.onsuccess=()=>{const q=r.result.transaction('notes').objectStore('notes').get('note');q.onsuccess=()=>{r.result.close();resolve(q.result)}};r.onerror=()=>reject(r.error)})),'keep');
   await context.close();
  }
  console.log('PASS: independent fresh windows, bare/trial URLs, offline-worker reloads and recovery preserve localStorage/IndexedDB.');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)});
