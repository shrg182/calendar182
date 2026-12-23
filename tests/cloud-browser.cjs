async function openProfile(page,section='Chart indicator settings'){await page.locator('header button').waitFor();const entry=page.getByRole('button',{name:'Profile',exact:true});if(await entry.isVisible())await entry.click();await page.getByRole('navigation',{name:'Profile sections'}).getByRole('button',{name:section,exact:true}).click()}
// Real browser/app/SQLite protocol; GitHub identity and remote storage are synthetic.
const assert=require('node:assert/strict');
const {createServer}=require('node:http');
const {readFileSync}=require('node:fs');
const {resolve}=require('node:path');
const {execFileSync}=require('node:child_process');
const {chromium,webkit}=require(process.env.PLAYWRIGHT_PATH||'playwright');
(async()=>{
 const {fixture}=await import('../prototype/sqlitecloud/test-support.mjs');
 const h=fixture(null,{LOCAL_TEST_ONLY:'true'}),dist=resolve('prototype/sqlitecloud/calendar-dist');
 const server=createServer(async(req,res)=>{
  try{
   const url=new URL(req.url,h.env.BACKEND_URL);
   if(url.pathname.startsWith('/calendar182/')){
    const file=resolve(dist,url.pathname.slice('/calendar182/'.length)||'index.html');
    if(!file.startsWith(dist+'/')){res.writeHead(403).end();return}
    res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':file.endsWith('.svg')?'image/svg+xml':'text/html');res.end(readFileSync(file));return;
   }
   const chunks=[];for await(const chunk of req)chunks.push(chunk);
   const response=await h.service.fetch(new Request(url,{method:req.method,headers:req.headers,...(chunks.length?{body:Buffer.concat(chunks)}:{})}),h.env);
   if(process.env.DEBUG_CLOUD_TEST)console.log(req.method,url.pathname,response.status,req.headers.origin||'no origin');
   res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));
  }catch(error){res.writeHead(500).end(String(error.message))}
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base=`http://127.0.0.1:${server.address().port}`;
 const frontend=createServer(server.listeners('request')[0]);await new Promise(resolve=>frontend.listen(0,'127.0.0.1',resolve));
 const uiBase=`http://127.0.0.1:${frontend.address().port}`;h.env.BACKEND_URL=base;h.env.CLIENT_URL=uiBase+'/calendar182/';
 let browser;
 try{
  execFileSync('npm',['run','build:cloud','--','--mode','cloud-test'],{env:{...process.env,VITE_SQLITE_CLOUD_API:base},stdio:'pipe'});
  browser=await(process.env.TEST_ENGINE==='webkit'?webkit:chromium).launch(process.env.TEST_ENGINE==='webkit'?{}:{channel:'chrome',headless:true});
  async function workspace(id=101){
   const context=await browser.newContext({viewport:{width:390,height:900},acceptDownloads:true});
   const errors=[];context.on('page',page=>page.on('pageerror',e=>errors.push(e.message)));
   await context.route('**/auth/start?**',async route=>{
    const response=await route.fetch({maxRedirects:0});
    assert.equal(response.status(),302);
    const authorize=new URL(response.headers().location),state=authorize.searchParams.get('state');
    assert.equal(authorize.origin,'https://github.com');
    const callback=`${base}/auth/callback?state=${state}&code=code-${id}`;
    await route.fulfill({status:200,headers:{'Content-Type':'text/html','Set-Cookie':response.headers()['set-cookie']},body:`<script>location.href=${JSON.stringify(callback)}</script>`});
   });
   const page=await context.newPage();page.setDefaultTimeout(15000);await page.goto(uiBase+'/calendar182/');
   await page.getByRole('button',{name:'Sign in with GitHub',exact:true}).click();
   try{await page.getByRole('complementary',{name:'Cloud synchronization',exact:true}).waitFor()}catch(error){console.log(await page.locator('body').innerText());for(const tab of context.pages())console.log('Test page:',tab.url(),await tab.locator('body').innerText().catch(()=>''));throw error}
   await page.getByRole('button',{name:'Day',exact:true}).click();
   return {context,page,errors,editor:page.getByLabel('Daily note',{exact:true})};
  }
  const a=await workspace(),peer=await workspace(),b=await workspace(202);
  const aSync=a.page.getByRole('complementary',{name:'Cloud synchronization',exact:true});
  await a.editor.fill('Cloud synthetic note 测试');await a.page.getByRole('button',{name:'Save',exact:true}).click();
  await a.page.getByText('Saved',{exact:true}).waitFor();
  await peer.page.getByRole('button',{name:'Sync now',exact:true}).click();
  await peer.page.waitForFunction(()=>document.querySelector('#daily-note')?.value==='Cloud synthetic note 测试');
  assert.equal(await b.editor.inputValue(),'');
  await peer.editor.fill('peer private draft');
  await a.editor.fill('Updated remote note');await a.page.getByRole('button',{name:'Save',exact:true}).click();
  await peer.page.getByRole('button',{name:'Sync now',exact:true}).click();assert.equal(await peer.editor.inputValue(),'peer private draft');
  // Save a cloud settings change and observe it independently.
  await openProfile(a.page,'Chart indicator settings');
  await a.page.getByLabel('Calculation time zone',{exact:true}).fill('America/Detroit');
  const uploadedSettings=a.page.waitForResponse(r=>r.url()===base+'/api/shensha'&&r.request().method()==='POST'&&r.status()===200,{timeout:30000});
  await a.page.getByRole('button',{name:'Save Chart indicators selections',exact:true}).click();await uploadedSettings;
  await aSync.getByText('Saved notes and Chart indicator settings synced. Unsaved drafts stay here.',{exact:true}).waitFor();
  await a.page.getByRole('button',{name:'Back to calendar',exact:true}).click();
  await a.page.evaluate(async()=>{await navigator.serviceWorker.ready});
  await a.page.getByRole('complementary',{name:'Offline availability',exact:true}).getByText('Offline app ready. Saved local notes can reopen in this browser without a connection.',{exact:true}).waitFor();
  const abortNetwork=route=>route.abort();
  if(process.env.TEST_ENGINE==='webkit')await a.context.route('**/*',abortNetwork);else await a.context.setOffline(true);
  await a.editor.fill('offline cloud queue');await a.page.getByRole('button',{name:'Save',exact:true}).click();
  await a.page.getByText('Saved',{exact:true}).waitFor();
  if(process.env.TEST_ENGINE!=='webkit'){await a.page.reload();await a.page.getByRole('button',{name:'Day',exact:true}).click()}
  assert.equal(await a.editor.inputValue(),'offline cloud queue');
  await openProfile(a.page,'Education');await a.page.getByRole('article',{name:'Tutorial'}).getByRole('link',{name:'1. The project map',exact:true}).click();await a.page.getByRole('article',{name:'Tutorial'}).getByRole('heading',{name:/The project map/}).waitFor();await a.page.getByRole('button',{name:'Back to calendar',exact:true}).click();
  if(process.env.TEST_ENGINE==='webkit')await a.context.unroute('**/*',abortNetwork);else await a.context.setOffline(false);
  // A restored connection requires the same GitHub identity before queued upload.
  // Observe durable acceptance, including uploads that finish as connectivity returns.
  const acceptedOffline=()=>h.db.prepare('SELECT text FROM c182_changes WHERE account=? ORDER BY revision DESC LIMIT 1').get('github-101')?.text==='offline cloud queue';
  if(process.env.TEST_ENGINE==='webkit')await a.page.getByRole('button',{name:'Sync now',exact:true}).click();else await a.page.getByRole('button',{name:'Sign in again with GitHub',exact:true}).click();
  await new Promise((resolve,reject)=>{const deadline=Date.now()+30000;function check(){if(acceptedOffline())resolve();else if(Date.now()>deadline)reject(Error('Offline edit was not accepted'));else setTimeout(check,50)}check()});
  await a.page.getByRole('complementary',{name:'Cloud synchronization',exact:true}).getByText('Saved notes and Chart indicator settings synced. Unsaved drafts stay here.',{exact:true}).waitFor();
  const rows=h.db.prepare('SELECT text FROM c182_changes WHERE account=? ORDER BY revision DESC').all('github-101');assert.equal(rows[0].text,'offline cloud queue');
  await openProfile(a.page,'Chart indicator settings');
  assert.equal(await a.page.getByLabel('Calculation time zone',{exact:true}).inputValue(),'America/Detroit');
  assert.equal(await a.page.getByText('Computer service & backups',{exact:true}).count(),0);
  await openProfile(a.page,'Backups & data');const panel=a.page.locator('.portable-exports');assert.equal(await panel.getByLabel('Enable export reminders',{exact:false}).count(),1);
  const downloading=a.page.waitForEvent('download');await panel.getByRole('button',{name:'Export now',exact:true}).click();const download=await downloading;
  const archive=JSON.parse(readFileSync(await download.path(),'utf8'));assert.equal(archive.notesBackup.provenance.storage,'sqlitecloud');assert.equal(archive.notesBackup.provenance.account,'github-101');
  assert.equal(archive.settingsBackup.settings.zone,'America/Detroit');assert.equal(JSON.stringify(archive).includes('test-secret'),false);
  require('fake-indexeddb/auto');
  const {parseBackup,configureCloudStorage,importNotes,readNotes,readNoteHistory}=await import('../src/notes.ts');
  const recovered=parseBackup(archive);configureCloudStorage('github-303','https://isolated-restore.test');await importNotes(recovered);
  assert.equal((await readNotes())[0].text,'offline cloud queue');assert.ok((await readNoteHistory((await readNotes())[0].date)).some(note=>note.text==='Cloud synthetic note 测试'));
  for(const width of [320,1280]){await a.page.setViewportSize({width,height:900});assert.equal(await a.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)}
  await a.page.setViewportSize({width:390,height:900});await a.page.screenshot({path:'/tmp/calendar182-cloud-preview.png',fullPage:true});
  // Expiry retains the peer's unsaved draft and gives an in-place sign-in path.
  h.advance(3601);await peer.page.getByRole('button',{name:'Sync now',exact:true}).click();await peer.page.getByRole('button',{name:'Sign in again with GitHub',exact:true}).waitFor();assert.equal(await peer.editor.inputValue(),'peer private draft');
  await peer.page.getByRole('button',{name:'Sign in again with GitHub',exact:true}).click();await peer.page.getByRole('button',{name:'Sign in again with GitHub',exact:true}).waitFor({state:'detached'});assert.equal(await peer.editor.inputValue(),'peer private draft');
  await openProfile(b.page,'Account');await b.page.getByRole('region',{name:'Account',exact:true}).getByRole('button',{name:'Sign out',exact:true}).waitFor();assert.equal(await b.page.getByRole('button',{name:'Sign out all devices',exact:true}).count(),1);
  assert.deepEqual([...a.errors,...peer.errors,...b.errors],[]);
  console.log(`PASS (${process.env.TEST_ENGINE||'chrome'}): cross-origin GitHub popup/proof exchange, separate accounts, two-client sync, private drafts, settings, offline save/reconnect, isolated portable restore, expiry recovery and 320/1280 layouts (synthetic identities/storage). ${process.env.TEST_ENGINE==='webkit'?'WebKit offline reload is unverified: Inspector blocks network-disabled navigations.':'Actual offline reload also passed.'}`);
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));await new Promise(resolve=>frontend.close(resolve));h.db.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
