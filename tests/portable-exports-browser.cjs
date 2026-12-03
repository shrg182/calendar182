async function openProfile(page,section='Settings'){await page.locator('header button').waitFor();const entry=page.getByRole('button',{name:'Profile',exact:true});if(await entry.isVisible())await entry.click();await page.getByRole('navigation',{name:'Profile sections'}).getByRole('button',{name:section,exact:true}).click()}
const assert=require('node:assert/strict');
const {mkdtempSync,readFileSync,readdirSync,rmSync,renameSync,mkdirSync}=require('node:fs');
const {tmpdir}=require('node:os');const {join}=require('node:path');const {spawn,execFileSync}=require('node:child_process');
const {chromium,webkit}=require(process.env.PLAYWRIGHT_PATH||'playwright');
(async()=>{
 const root=mkdtempSync(join(tmpdir(),'calendar-portable-test-')),data=join(root,'data'),copy=join(root,'selected-folder');mkdirSync(copy);
 const server=spawn('python3',['prototype/sync/server.py','--port','0','--data-dir',data,'--calendar-dist','/tmp/calendar182-portable-build','--backup-interval','0','--backup-copy-root',copy],{stdio:['ignore','pipe','pipe']});
 let browser;
 try{
  const base=await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Server startup timed out')),10000);server.stdout.on('data',chunk=>{const m=chunk.toString().match(/listening on 127\.0\.0\.1:(\d+)/);if(m){clearTimeout(timer);resolve(`http://127.0.0.1:${m[1]}`)}});server.once('error',reject)});
  const credentials=JSON.parse(readFileSync(join(data,'test-credentials.json'),'utf8'));
  browser=await(process.env.TEST_ENGINE==='webkit'?webkit:chromium).launch(process.env.TEST_ENGINE==='webkit'?{}:{channel:'chrome',headless:true});
  const page=await browser.newPage({viewport:{width:390,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/calendar/');await page.getByLabel('Test token',{exact:true}).fill(credentials['account-a']);await page.getByRole('button',{name:'Connect computer sync',exact:true}).click();
  await page.getByRole('button',{name:'Day',exact:true}).click();await page.getByLabel('Daily note',{exact:true}).fill('draft survives exports');
  await openProfile(page,'Backups & data');const panel=page.locator('.portable-exports');
  await panel.getByLabel('Enable automatic exports',{exact:false}).waitFor();
  const session=await (await page.request.get(base+'/api/session')).json();
  const settings=JSON.parse(execFileSync('python3',['-c',"import sys,json;sys.path.insert(0,'prototype/sync');from test_shensha import settings;print(json.dumps(settings('America/Detroit')))"],{encoding:'utf8'}));
  const post=(path,body,headers={})=>page.request.post(base+'/api/'+path,{data:body,headers:{Origin:base,'X-Calendar-Account':'account-a',...headers}});
  assert.equal((await post('portable-exports',{action:'configure',epoch:'stale',enabled:true,frequency:'monthly',zone:'UTC'})).status(),409);
  assert.equal((await post('portable-exports',{action:'configure',epoch:session.epoch,enabled:true,frequency:'monthly',zone:'Bad/Zone'})).status(),400);
  assert.equal((await page.request.get(base+'/api/portable-exports',{headers:{'X-Calendar-Account':'account-b'}})).status(),401);
  assert.equal((await page.request.post(base+'/api/portable-exports',{data:{action:'export',epoch:session.epoch}})).status(),403);
  for(const [id,text,deleted] of [['portable-old-00000001','older',false],['portable-new-00000002','saved current',false],['portable-dead-0000003','',true]]){
   assert.equal((await post('operations',{epoch:session.epoch,operation:{id,date:'2026-12-01',text,deleted}})).status(),200);
  }
  assert.equal((await post('shensha',{epoch:session.epoch,operation:{id:'portable-settings-00001',base:0,settings}})).status(),200);
  await panel.getByLabel('Enable automatic exports').check();await panel.getByLabel('Schedule time zone').fill('America/Detroit');
  await panel.getByRole('button',{name:'Save export schedule',exact:true}).click();await panel.getByText('Export schedule saved.',{exact:true}).waitFor();
  await panel.getByRole('button',{name:'Export now',exact:true}).click();await panel.getByText('Portable archive verified in the selected folder.',{exact:true}).waitFor();
  const walk=path=>readdirSync(path,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?walk(join(path,entry.name)):[join(path,entry.name)]);
  let files=walk(copy).filter(p=>p.endsWith('.json'));assert.equal(files.length,1);
  const archive=JSON.parse(readFileSync(files[0],'utf8'));assert.equal(archive.account,'account-a');assert.equal(archive.notesBackup.notes[0].deleted,true);assert.equal(archive.notesBackup.history.length,2);assert.equal(archive.settingsBackup.settings.zone,'America/Detroit');assert.equal(JSON.stringify(archive).includes('draft survives exports'),false);
  const {parseBackup}=await import('../src/notes.ts'),{parseShenshaBackup}=await import('../src/shenshaBackup.ts');assert.equal(parseBackup(archive).notes.length,1);assert.equal(parseShenshaBackup(JSON.stringify(archive)).settings.zone,'America/Detroit');
  renameSync(copy,copy+'-missing');await panel.getByRole('button',{name:'Export now',exact:true}).click();await panel.getByRole('alert').filter({hasText:'Portable export failed.'}).waitFor();
  renameSync(copy+'-missing',copy);await panel.getByRole('button',{name:'Export now',exact:true}).click();await panel.getByRole('alert').waitFor({state:'detached'});assert.equal(walk(copy).filter(p=>p.endsWith('.json')).length,2);
  for(const width of [320,1280]){await page.setViewportSize({width,height:900});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)}
  await page.setViewportSize({width:390,height:900});await panel.screenshot({path:'/tmp/calendar182-portable-settings.png'});
  await page.getByRole('button',{name:'Back to calendar',exact:true}).click();assert.equal(await page.getByLabel('Daily note',{exact:true}).inputValue(),'draft survives exports');assert.deepEqual(errors,[]);
  await page.screenshot({path:'/tmp/calendar182-portable-computer.png',fullPage:true});
  // Public local-only build: reminder and combined download with no backend.
  const local=await browser.newPage({acceptDownloads:true,viewport:{width:320,height:900}});
  await local.route('http://calendar182.test/calendar182/**',async route=>{
   const relative=new URL(route.request().url()).pathname.slice('/calendar182/'.length)||'index.html';
   const path=join(process.cwd(),'dist',relative);await route.fulfill({body:readFileSync(path),contentType:relative.endsWith('.js')?'text/javascript':relative.endsWith('.css')?'text/css':relative.endsWith('.svg')?'image/svg+xml':'text/html'});
  });
  await local.goto('http://calendar182.test/calendar182/');await openProfile(local,'Backups & data');const localPanel=local.locator('.portable-exports');
  await localPanel.getByLabel('Enable export reminders').check();await localPanel.getByLabel('Frequency',{exact:true}).selectOption('quarterly');await localPanel.getByRole('button',{name:'Save export schedule',exact:true}).click();await localPanel.getByText('Export schedule saved.',{exact:true}).waitFor();
  const downloading=local.waitForEvent('download');await localPanel.getByRole('button',{name:'Export now',exact:true}).click();const download=await downloading;const output=await download.path();const localArchive=JSON.parse(readFileSync(output,'utf8'));assert.equal(localArchive.format,'calendar182-portable');assert.equal(localArchive.scope,'this-browser');assert.equal(localArchive.settingsBackup.format,'calendar182-shensha');
  await local.evaluate(()=>{const key=Object.keys(localStorage).find(k=>k.startsWith('calendar182.portable-exports'));const value=JSON.parse(localStorage[key]);value.dueAt='2020-01-01T00:00:00Z';localStorage[key]=JSON.stringify(value)});await local.reload();await local.getByRole('button',{name:'Open export settings',exact:true}).waitFor();
  assert.equal(await local.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  console.log('PASS: portable account-scoped export, settings/history/deletion import, schedule, CSRF/epoch/account guards, failed destination/retry, draft retention, 320/1280 widths and public download/reminder');
 }finally{if(browser)await browser.close();server.kill('SIGTERM');await new Promise(resolve=>{if(server.exitCode!==null||server.signalCode!==null)resolve();else server.once('exit',resolve)});rmSync(root,{recursive:true,force:true})}
})().catch(error=>{console.error(error);process.exit(1)});
