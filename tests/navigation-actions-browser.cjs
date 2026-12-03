const assert=require('node:assert/strict');
const {chromium,webkit}=require(process.env.PLAYWRIGHT_PATH||'playwright');
(async()=>{
 const browser=await (process.env.TEST_ENGINE==='webkit'?webkit:chromium).launch(process.env.TEST_ENGINE==='webkit'?{}:{channel:'chrome',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},timezoneId:'America/Detroit'});
  await page.clock.install({time:new Date('2026-12-02T17:00:00Z')});
  await page.goto(process.env.CALENDAR_TEST_URL||'http://127.0.0.1:4173/calendar182/');
  const button=name=>page.getByRole('button',{name,exact:true});
  const day=()=>page.locator('.focused-day').getAttribute('data-focused-date');
  async function find(date){await page.getByLabel('Find date',{exact:true}).fill(date);await button('Show date').click()}
  await find('2026-10-22');await button('Day').click();await page.getByLabel('Daily note',{exact:true}).fill('Draft retained by Home, Today and weekly navigation');
  for(const view of ['Year','Month','Week','Day']){
   await button(view).click();await button('Today').click();assert.equal(await day(),'2026-12-02');assert.equal(await button('Day').getAttribute('aria-pressed'),'true');
   await page.getByRole('link',{name:'Calendar',exact:true}).click();assert.equal(await button('Month').getAttribute('aria-pressed'),'true');assert.equal(await page.locator('.date.selected').count(),0);assert.equal(await page.locator('.details').count(),0);assert.equal(await page.locator('.toolbar h2').textContent(),'December 2026');
  }
  await button('Profile').click();await page.getByRole('link',{name:'Calendar',exact:true}).click();await page.getByRole('region',{name:'Month calendar',exact:true}).waitFor();
  await find('2026-10-22');await button('Day').click();assert.equal(await page.getByLabel('Daily note',{exact:true}).inputValue(),'Draft retained by Home, Today and weekly navigation');
  await button('Week').click();const first=()=>page.locator('.week-column').first().getAttribute('data-date');const selected=()=>page.locator('.week-column.chosen').getAttribute('data-date');
  assert.equal(await first(),'2026-10-18');await button('Next week').click();assert.equal(await first(),'2026-10-25');assert.equal(await selected(),'2026-10-29');
  await button('Previous week').click();assert.equal(await first(),'2026-10-18');assert.equal(await selected(),'2026-10-22');
  await button('Select 2026-10-20').click();await button('Next week').click();assert.equal(await selected(),'2026-10-27');await button('Previous week').click();assert.equal(await selected(),'2026-10-20');await button('Select 2026-10-22').click();
  const region=page.getByRole('region',{name:'Swipe week calendar',exact:true});
  await region.dispatchEvent('pointerdown',{pointerId:1,button:0,clientX:280,clientY:200});await region.dispatchEvent('pointerup',{pointerId:1,button:0,clientX:80,clientY:200});assert.equal(await first(),'2026-10-25');assert.equal(await selected(),'2026-10-29');
  await region.focus();await page.keyboard.press('ArrowLeft');assert.equal(await first(),'2026-10-18');assert.equal(await selected(),'2026-10-22');
  await region.dispatchEvent('wheel',{deltaX:80,deltaY:0});await page.locator('.week-column[data-date="2026-10-25"]').waitFor();assert.equal(await first(),'2026-10-25');
  await button('Day').click();assert.equal(await day(),'2026-10-29');await button('Previous day').click();assert.equal(await day(),'2026-10-28');await button('Next day').click();assert.equal(await day(),'2026-10-29');
  await find('2026-10-22');assert.equal(await page.getByLabel('Daily note',{exact:true}).inputValue(),'Draft retained by Home, Today and weekly navigation');
  for(const date of ['1901-01-01','2100-12-31']){await find(date);await button('Week').click();assert.equal(await button((date.startsWith('1901')?'Previous':'Next')+' week').isDisabled(),true);await button('Day').click()}
  await page.clock.setFixedTime(new Date('2027-01-01T17:00:00Z'));await button('Today').click();assert.equal(await day(),'2027-01-01');await page.getByRole('link',{name:'Calendar',exact:true}).click();assert.equal(await page.locator('.toolbar h2').textContent(),'January 2027');
  for(const width of [320,390,1280]){await page.setViewportSize({width,height:900});await button('Week').click();assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await button('Today').click()}
  console.log('PASS: Home resets Month, Today opens current Day, weekly arrows/swipe/keyboard/wheel move seven days, selection/drafts persist, boundaries and date rollover.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
