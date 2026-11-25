const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  await page.clock.install({time:new Date('2026-11-24T15:00:00-05:00')});
  await page.goto('http://127.0.0.1:4173/calendar182/');
  const button=name=>page.getByRole('button',{name,exact:true});
  assert.equal(await page.locator('.date.selected').count(),0);
  assert.equal(await page.locator('.details').count(),0);
  assert.equal(await page.locator('.date[aria-current="date"]').count(),1);
  const first=page.locator('.date').first();
  await first.click();
  assert.equal(await page.locator('.month-details textarea').count(),0);
  await first.click();
  assert.equal(await button('Day').getAttribute('aria-pressed'),'true');
  await page.locator('.focused-day textarea').fill('Preserve month draft');
  await button('Month').click();
  await page.getByRole('button',{name:'Next month',exact:true}).click();
  await page.locator('.date').first().click();
  await button('Week').click();
  const dates=await page.locator('.week-column').evaluateAll(nodes=>nodes.map(n=>n.dataset.date));
  assert.deepEqual(dates,['2026-11-29','2026-11-30','2026-12-01','2026-12-02','2026-12-03','2026-12-04','2026-12-05']);
  assert.equal(await page.locator('.week-column.chosen').getAttribute('data-date'),'2026-12-01');
  await button('Month').click();
  await button('Today').click();
  assert.equal(await page.locator('.date.selected[aria-current="date"]').count(),1);
  await button('Open Day view').click();
  assert.equal(await button('Day').getAttribute('aria-pressed'),'true');
  console.log('PASS: initial month, two taps, draft preservation, selected-date week at month boundary, Today, Open Day view');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)});
