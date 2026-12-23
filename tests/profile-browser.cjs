const assert=require('node:assert/strict');
const {chromium,webkit}=require(process.env.PLAYWRIGHT_PATH||'playwright');
(async()=>{
 const browser=await (process.env.TEST_ENGINE==='webkit'?webkit:chromium).launch(process.env.TEST_ENGINE==='webkit'?{}:{channel:'chrome',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},acceptDownloads:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.env.CALENDAR_TEST_URL||'http://127.0.0.1:4173/calendar182/');
  await page.getByRole('button',{name:'Day',exact:true}).click();
  await page.getByLabel('Daily note',{exact:true}).fill('Draft survives Profile and education');
  await page.getByRole('button',{name:'Profile',exact:true}).click();
  const nav=page.getByRole('navigation',{name:'Profile sections'});
  const open=async name=>nav.getByRole('button',{name,exact:true}).click();
  await page.getByRole('region',{name:'Account',exact:true}).getByText('This device · No account required.').waitFor();
  assert.equal(await page.getByRole('link',{name:'Open cloud calendar',exact:true}).getAttribute('href'),'/calendar182/cloud/');
  for(const name of ['Account','Settings','Backups & data','Help','Education','About']){
   await open(name);await page.getByRole('region',{name,exact:true}).waitFor();
   assert.equal(await nav.getByRole('button',{name,exact:true}).getAttribute('aria-current'),'page');
   for(const width of [320,390,1280]){await page.setViewportSize({width,height:900});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`${name} at ${width}`)}
  }
  await open('Settings');await page.getByLabel('Calculation time zone',{exact:true}).fill('Asia/Shanghai');
  await open('Backups & data');assert.equal(await page.getByLabel('Import notes backup',{exact:true}).isDisabled(),true);assert.equal(await page.getByRole('button',{name:'Export Chart indicator settings',exact:true}).isDisabled(),true);
  await open('Education');const readerLink=page.getByRole('link',{name:'Open in reader_notes',exact:true});assert.equal(new URL(await readerLink.getAttribute('href')).hash,'#learn=calendar182&lesson=README.md');const article=page.getByRole('article',{name:'Tutorial'});
  await article.getByRole('link',{name:'1. The project map',exact:true}).click();
  await article.getByRole('heading',{name:/The project map/}).waitFor();assert.equal(new URL(await readerLink.getAttribute('href')).hash,'#learn=calendar182&lesson=01-project-map.md');
  assert.equal(await article.evaluate(el=>document.activeElement===el),true);
  await page.getByRole('button',{name:'Glossary · 词汇表',exact:true}).click();await article.getByRole('heading',{name:/Glossary/i}).first().waitFor();
  await page.getByRole('button',{name:'Practice',exact:true}).click();await article.getByRole('heading',{name:/Practice/i}).first().waitFor();
  await page.getByRole('button',{name:'Learning guide',exact:true}).click();
  // Every shipped lesson renders locally; references to source files use the repository.
  const lessons=await article.getByRole('link').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')).filter(h=>h?.startsWith('#education/')));
  for(const href of lessons){await article.locator(`a[href="${href}"]`).first().click();assert.ok((await article.innerText()).length>300);assert.equal(await article.locator('script').count(),0);await page.getByRole('button',{name:'Learning guide',exact:true}).click()}
  await open('Help');await page.getByRole('heading',{name:'Move notes from Health Calendar',exact:true}).waitFor();
  await open('Settings');assert.equal(await page.getByLabel('Calculation time zone',{exact:true}).inputValue(),'Asia/Shanghai');
  await page.getByRole('button',{name:'Back to calendar',exact:true}).click();assert.equal(await page.getByLabel('Daily note',{exact:true}).inputValue(),'Draft survives Profile and education');
  await page.getByRole('button',{name:'Save',exact:true}).click();await page.getByText('1 note saved on this device.',{exact:true}).waitFor();
  await page.getByRole('button',{name:'Profile',exact:true}).click();await open('Settings');assert.equal(await page.getByLabel('Calculation time zone',{exact:true}).inputValue(),'Asia/Shanghai');
  await page.getByRole('button',{name:'Save Chart indicators selections',exact:true}).click();await open('Backups & data');
  const download=page.waitForEvent('download');await page.getByRole('button',{name:'Export Chart indicator settings',exact:true}).click();assert.ok((await download).suggestedFilename().startsWith('calendar182-shensha-'));
  assert.deepEqual(errors,[]);await page.screenshot({path:'/tmp/calendar182-profile.png',fullPage:true});
  console.log('PASS: local Profile sections, responsive layout, all lessons, focus, note and settings draft preservation, backup guards and export.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
