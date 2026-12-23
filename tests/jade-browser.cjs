const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
(async()=>{
 const root=process.env.SHENSHA_TEST_DIST;if(!root)throw Error('SHENSHA_TEST_DIST required');
 const server=http.createServer((req,res)=>{const relative=new URL(req.url,'http://test').pathname;const file=path.resolve(root,'.'+(relative==='/'?'/index.html':relative));if(!file.startsWith(path.resolve(root)+path.sep)){res.writeHead(403).end();return}try{res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':'text/html');res.end(fs.readFileSync(file))}catch{res.writeHead(404).end()}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));let browser;
 try{
 browser=await chromium.launch({channel:'chrome',headless:true});const context=await browser.newContext();const page=await context.newPage(),errors=[];page.on('pageerror',error=>errors.push(error.message));const url=`http://127.0.0.1:${server.address().port}`;

 const {emptySettings}=await import('../src/shensha.ts');const seed=emptySettings();seed.zone='UTC';seed.selections.tiande={enabled:true,targets:['丙'],origin:'yun'};seed.selections.yuede={enabled:true,targets:['丙'],origin:'yun'};seed.selections.taohua={enabled:true,targets:['子','午'],origin:'yun',effect:'positive'};
 await page.goto(url);await page.evaluate(seed=>localStorage.setItem('calendar182.shensha.v1:calendar182.notes.v1',JSON.stringify(seed)),seed);await page.reload();
 for(const width of [1280,390,320]){
  await page.setViewportSize({width,height:1000});
  for(const view of ['Month','Week','Day','Year']){await page.getByRole('group',{name:'Calendar view'}).getByRole('button',{name:view,exact:true}).click();assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`${view} ${width}`);if(width!==320&&view!=='Year')await page.screenshot({animations:'disabled',path:`/tmp/calendar182-jade-${view.toLowerCase()}-${width}.png`})}
  await page.getByRole('button',{name:'Profile',exact:true}).click();await page.getByRole('navigation',{name:'Profile sections'}).getByRole('button',{name:'Chart indicator settings',exact:true}).click();assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`settings ${width}`);if(width!==320)await page.screenshot({animations:'disabled',path:`/tmp/calendar182-jade-settings-${width}.png`});await page.getByRole('button',{name:'Back to calendar',exact:true}).click();
 }
 await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await page.locator('header button').evaluate(el=>getComputedStyle(el).transitionDuration),'0s');assert.deepEqual(errors,[]);console.log('Passed: Jade Month/Week/Day/Year/settings at 1280/390/320, no overflow, reduced motion; screenshots saved.');
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exit(1)});
