const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
(async()=>{
 const root=process.env.SHENSHA_TEST_DIST;if(!root)throw Error('SHENSHA_TEST_DIST required');
 const server=http.createServer((req,res)=>{const relative=new URL(req.url,'http://test').pathname;const file=path.resolve(root,'.'+(relative==='/'?'/index.html':relative));if(!file.startsWith(path.resolve(root)+path.sep)){res.writeHead(403).end();return}try{res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':'text/html');res.end(fs.readFileSync(file))}catch{res.writeHead(404).end()}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));let browser;
 try{
 browser=await chromium.launch({channel:'chrome',headless:true});const context=await browser.newContext();const page=await context.newPage(),errors=[];page.on('pageerror',error=>errors.push(error.message));const url=`http://127.0.0.1:${server.address().port}`;
 await page.goto(url+'/?testProfile=01');
 await page.getByRole('button',{name:'Clean',exact:true}).click();assert.equal(await page.locator('.date-pillar-line').count(),0);
 await page.getByRole('button',{name:'With contents',exact:true}).click();assert.ok(await page.locator('.month-cell-body .date-pillar-line').count()>=28);
 const firstLine=page.locator('.month-cell-body .date-pillar-line').first();assert.equal(await firstLine.locator('[data-calendar-pillar]').count(),3);assert.match(await firstLine.getAttribute('aria-label'),/年柱 .+ · 月柱 .+ · 日柱 .+/);
 await page.setViewportSize({width:1280,height:900});await page.getByRole('region',{name:'Month calendar',exact:true}).screenshot({path:'/tmp/calendar182-pillars-month.png'});
 await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await page.getByRole('region',{name:'Month calendar',exact:true}).screenshot({path:'/tmp/calendar182-pillars-month-phone.png'});
 const views=page.getByRole('group',{name:'Calendar view'});await views.getByRole('button',{name:'Week',exact:true}).click();assert.equal(await page.locator('.week-preview .date-pillar-line').count(),7);assert.equal(await page.locator('.week-preview [data-calendar-pillar]').count(),21);await page.getByRole('region',{name:'Week calendar',exact:true}).screenshot({path:'/tmp/calendar182-pillars-week-phone.png'});
 for(const width of [320,390,820,1280]){await page.setViewportSize({width,height:900});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)}
 await views.getByRole('button',{name:'Day',exact:true}).click();await page.getByLabel('Find date',{exact:true}).fill('2026-10-22');await page.getByRole('button',{name:'Show date',exact:true}).click();
 assert.equal(await page.locator('[data-date-pillar=year] strong').innerText(),'丙午');assert.equal(await page.locator('[data-date-pillar=month] strong').innerText(),'戊戌');assert.equal(await page.locator('[data-date-pillar=day] strong').innerText(),'己巳');
 await page.getByRole('region',{name:'Day calendar',exact:true}).screenshot({path:'/tmp/calendar182-pillars-day-phone.png'});
 for(const width of [320,390,820,1280]){await page.setViewportSize({width,height:900});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)}
 assert.deepEqual(errors,[]);console.log('Passed: Clean has no pillars; Month/Week show year/month/day pillars; Day shows expected date year/month/day; responsive layout and screenshots.');
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exit(1)});
