const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  const base=process.env.CALENDAR_TEST_URL||'http://127.0.0.1:4173/calendar182/';
  await page.goto(base);await page.getByRole('button',{name:'Day',exact:true}).click();
  await page.getByLabel('Daily note',{exact:true}).fill('Synthetic device-only note retained across cloud navigation');
  await page.getByRole('button',{name:'Save',exact:true}).click();await page.getByText('1 note saved on this device.',{exact:true}).waitFor();
  await page.getByRole('button',{name:'Profile',exact:true}).click();await page.getByRole('button',{name:'Account',exact:true}).click();
  await page.getByRole('link',{name:'Open cloud calendar',exact:true}).click();
  await page.getByRole('heading',{name:'Calendar182 cloud preview',exact:true}).waitFor();
  await page.getByRole('button',{name:'Sign in with GitHub',exact:true}).waitFor();
  assert.equal(await page.getByLabel('Daily note',{exact:true}).count(),0);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await page.getByRole('link',{name:'Open this device’s calendar',exact:true}).click();
  await page.getByRole('button',{name:'Day',exact:true}).click();
  assert.equal(await page.getByLabel('Daily note',{exact:true}).inputValue(),'Synthetic device-only note retained across cloud navigation');
  console.log('PASS: published local/cloud round trip retains saved local data and keeps cloud login separate.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
