const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
(async()=>{
 const root=process.env.SHENSHA_TEST_DIST;if(!root)throw Error('SHENSHA_TEST_DIST required');
 const server=http.createServer((req,res)=>{const relative=new URL(req.url,'http://test').pathname;const file=path.resolve(root,'.'+(relative==='/'?'/index.html':relative));if(!file.startsWith(path.resolve(root)+path.sep)){res.writeHead(403).end();return}try{res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':'text/html');res.end(fs.readFileSync(file))}catch{res.writeHead(404).end()}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));let browser;
 try{
 browser=await chromium.launch({channel:'chrome',headless:true});const context=await browser.newContext();const page=await context.newPage(),errors=[];page.on('pageerror',error=>errors.push(error.message));const url=`http://127.0.0.1:${server.address().port}`;
 await page.goto(url+'/#shensha-settings');await page.getByRole('heading',{name:'Chart indicators · 神煞',exact:true}).waitFor();
 await page.getByLabel('Calculation time zone',{exact:true}).fill('America/Detroit');await page.getByRole('button',{name:'Save Chart indicators selections',exact:true}).click();
 await page.goto(url+'/?testProfile=01&review=1#shensha-settings');await page.getByText('Test profile 01 · Fictional, local only',{exact:true}).waitFor();
 assert.equal(await page.getByLabel('Calculation time zone',{exact:true}).inputValue(),'');
 const custom=page.locator('[data-setting=custom1]');await custom.getByRole('textbox',{name:'自定义① name',exact:true}).fill('我的贵人');await custom.locator('summary').click();for(const target of [...'子丑寅卯辰巳午未申酉戌亥'])await custom.getByRole('checkbox',{name:target,exact:true}).check();assert.equal(await custom.getByRole('checkbox',{name:'自定义①',exact:true}).isChecked(),false);await custom.getByRole('checkbox',{name:'自定义①',exact:true}).check();
 await page.getByRole('button',{name:'Load fictional test pillars',exact:true}).click();await page.getByRole('button',{name:'Initialize from pillars · Preview',exact:true}).click();
 const preview=page.getByRole('region',{name:'Initialization preview'});assert.match(await preview.textContent(),/天乙: 命 · 酉/);
 const row=page.locator('[data-setting=tianyi]');assert.equal(await row.getByRole('checkbox',{name:'天乙',exact:true}).isChecked(),false);
 await page.getByRole('button',{name:'Apply initialization to editor',exact:true}).click();assert.equal(await row.getByRole('checkbox',{name:'天乙 命',exact:true}).isChecked(),true);assert.equal(await row.locator('.shensha-chip').count(),1);
 await row.getByRole('checkbox',{name:'天乙 运',exact:true}).check();await page.getByRole('button',{name:'Save Chart indicators selections',exact:true}).click();
 await page.reload();assert.equal(await custom.getByRole('textbox',{name:'自定义① name',exact:true}).inputValue(),'我的贵人');assert.equal(await row.getByRole('checkbox',{name:'天乙 运',exact:true}).isChecked(),true);
 const downloaded=page.waitForEvent('download');await page.getByRole('button',{name:'Export Chart indicator settings',exact:true}).click();const file=await downloaded,archive=JSON.parse(fs.readFileSync(await file.path(),'utf8'));assert.equal(archive.settings.selections.custom1.name,'我的贵人');assert.equal(archive.settings.selections.tianyi.origin,'yun');
 await page.getByRole('button',{name:'Initialize from pillars · Preview',exact:true}).click();await page.getByLabel('月柱地支',{exact:true}).selectOption('亥');assert.equal(await page.getByRole('button',{name:'Apply initialization to editor',exact:true}).isDisabled(),true);
 page.once('dialog',dialog=>dialog.accept());await page.getByRole('button',{name:'Load saved selections',exact:true}).click();
 const defaults=page.getByRole('group',{name:'Calendar defaults',exact:true});await defaults.getByRole('button',{name:'命 On',exact:true}).click();await defaults.getByRole('button',{name:'运 On',exact:true}).click();assert.equal(await row.getByRole('checkbox',{name:'天乙 运',exact:true}).isDisabled(),true);assert.equal(await row.getByRole('checkbox',{name:'天乙 运',exact:true}).isChecked(),true);
 for(const width of [320,390,820,1280]){await page.setViewportSize({width,height:900});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);}
 await page.getByRole('button',{name:'Back to calendar',exact:true}).click();await page.getByRole('group',{name:'Calendar view'}).getByRole('button',{name:'Day',exact:true}).click();
 assert.match(await page.locator('.shensha-day .shensha-badges').allTextContents().then(rows=>rows.join(' ')),/我的贵人/);
 const dayControls=page.getByRole('group',{name:'This day only',exact:true});await dayControls.getByRole('button',{name:'运 Off',exact:true}).click();assert.equal(await dayControls.getByRole('button',{name:'运 On',exact:true}).getAttribute('aria-pressed'),'true');
 await page.getByRole('button',{name:'Next day',exact:true}).click();assert.equal(await dayControls.getByRole('button',{name:'运 Off',exact:true}).getAttribute('aria-pressed'),'false');await page.getByRole('button',{name:'Previous day',exact:true}).click();assert.equal(await dayControls.getByRole('button',{name:'运 On',exact:true}).getAttribute('aria-pressed'),'true');await dayControls.getByRole('button',{name:'Use Settings defaults',exact:true}).click();assert.equal(await dayControls.getByRole('button',{name:'运 Off',exact:true}).getAttribute('aria-pressed'),'false');
 await page.getByRole('textbox',{name:'Daily note',exact:true}).fill('Fictional test note only');await page.getByRole('button',{name:'Save',exact:true}).click();
 await page.getByText('Saved',{exact:true}).waitFor();
 await page.goto(url+'/#shensha-settings');assert.equal(await page.getByLabel('Calculation time zone',{exact:true}).inputValue(),'America/Detroit');
 assert.equal(await page.locator('[data-setting=tianyi]').getByRole('checkbox',{name:'天乙',exact:true}).isChecked(),false);
 await page.getByRole('button',{name:'Back to calendar',exact:true}).click();await page.getByRole('group',{name:'Calendar view'}).getByRole('button',{name:'Day',exact:true}).click();assert.equal(await page.getByRole('textbox',{name:'Daily note',exact:true}).inputValue(),'');
 await page.goto(url+'/?testProfile=01#shensha-settings');assert.equal(await page.getByText('Admin review · 管理员核对',{exact:true}).count(),0);
 await page.getByRole('button',{name:'Back to calendar',exact:true}).click();await page.getByRole('group',{name:'Calendar view'}).getByRole('button',{name:'Day',exact:true}).click();assert.equal(await page.getByRole('textbox',{name:'Daily note',exact:true}).inputValue(),'Fictional test note only');
 await page.getByRole('button',{name:'Profile',exact:true}).click();await page.getByRole('navigation',{name:'Profile sections'}).getByRole('button',{name:'Chart indicator settings',exact:true}).click();await custom.getByRole('checkbox',{name:'自定义①',exact:true}).uncheck();await page.getByRole('button',{name:'Save Chart indicators selections',exact:true}).click();await page.getByRole('button',{name:'Back to calendar',exact:true}).click();await page.getByRole('group',{name:'Calendar view'}).getByRole('button',{name:'Week',exact:true}).click();await page.locator('.week-column > button').first().click();assert.equal(await page.locator('.shensha-day').count(),0);
 assert.deepEqual(errors,[]);console.log('Passed: dedicated page, initialization preview/apply, stale-preview protection, manual persistence, note/settings isolation, admin visibility, mobile layout.');

 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exit(1)});
