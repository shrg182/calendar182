const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
(async()=>{
 const root=process.env.SHENSHA_TEST_DIST;if(!root)throw Error('SHENSHA_TEST_DIST required');
 const server=http.createServer((req,res)=>{const relative=new URL(req.url,'http://test').pathname;const file=path.resolve(root,'.'+(relative==='/'?'/index.html':relative));if(!file.startsWith(path.resolve(root)+path.sep)){res.writeHead(403).end();return}try{res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':'text/html');res.end(fs.readFileSync(file))}catch{res.writeHead(404).end()}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));let browser;
 try{
 browser=await chromium.launch({channel:'chrome',headless:true});const context=await browser.newContext();const page=await context.newPage(),errors=[];page.on('pageerror',error=>errors.push(error.message));const url=`http://127.0.0.1:${server.address().port}`;

 await page.goto(url);
 async function period(year,month){await page.getByRole('button',{name:'Choose year and month',exact:true}).click();await page.getByLabel('Calendar year',{exact:true}).fill(String(year));if(month!==undefined)await page.getByLabel('Calendar month',{exact:true}).selectOption(String(month));await page.getByRole('button',{name:'Go',exact:true}).click()}
 await period(2048,1);assert.match(await page.getByRole('button',{name:'Choose year and month',exact:true}).textContent(),/February 2048/);
 await page.getByRole('group',{name:'Calendar view'}).getByRole('button',{name:'Year',exact:true}).click();await page.getByRole('button',{name:'Choose year and month',exact:true}).click();assert.equal(await page.getByLabel('Calendar month',{exact:true}).count(),0);await page.getByLabel('Calendar year',{exact:true}).fill('1900');await page.getByRole('button',{name:'Go',exact:true}).click();assert.equal(await page.getByRole('form',{name:'Choose calendar period'}).count(),1);await page.getByRole('button',{name:'Cancel',exact:true}).click();
 await page.getByRole('group',{name:'Calendar view'}).getByRole('button',{name:'Day',exact:true}).click();await page.getByLabel('Find date',{exact:true}).fill('2026-01-31');await page.getByRole('button',{name:'Show date',exact:true}).click();await page.getByLabel('Daily note',{exact:true}).fill('Keep this draft');await period(2028,1);assert.match(await page.getByRole('button',{name:'Choose year and month',exact:true}).textContent(),/Feb.*29, 2028/);await period(2026,0);await page.getByLabel('Find date',{exact:true}).fill('2026-01-31');await page.getByRole('button',{name:'Show date',exact:true}).click();assert.equal(await page.getByLabel('Daily note',{exact:true}).inputValue(),'Keep this draft');
 await page.getByRole('group',{name:'Calendar view'}).getByRole('button',{name:'Week',exact:true}).click();await period(2099,11);assert.equal(await page.getByRole('region',{name:'Week dates; scroll horizontally to see all seven days',exact:true}).count(),1);
 for(const width of [1280,390,320]){await page.setViewportSize({width,height:900});await page.getByRole('button',{name:'Choose year and month',exact:true}).click();assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await page.getByRole('button',{name:'Cancel',exact:true}).click()}
 assert.deepEqual(errors,[]);console.log('Passed: direct Year/Month/Week/Day navigation, range validation, leap-day clamp, draft retention and mobile width.');
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exit(1)});
