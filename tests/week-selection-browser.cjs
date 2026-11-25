const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  await page.goto('http://127.0.0.1:4173/calendar182/');
  const view=name=>page.getByRole('button',{name,exact:true});
  await view('Week').click();
  const dates=await page.locator('.week-column').evaluateAll(nodes=>nodes.map(node=>node.dataset.date));
  const select=date=>page.getByRole('button',{name:`Select ${date}`,exact:true});
  await select(dates[0]).click();
  assert.equal(await view('Week').getAttribute('aria-pressed'),'true');
  assert.equal(await page.locator('.week-details textarea').count(),0);
  await select(dates[1]).click();
  assert.equal(await view('Week').getAttribute('aria-pressed'),'true');
  assert.equal(await page.locator('.week-column.chosen').getAttribute('data-date'),dates[1]);
  await select(dates[0]).click();
  assert.equal(await page.locator('.week-details .note-full-text').textContent(),'No saved note for this date.');
  await select(dates[0]).click();
  assert.equal(await view('Day').getAttribute('aria-pressed'),'true');
  await page.locator('.focused-day textarea').fill('Keep my unsaved week draft');
  await view('Week').click();
  await select(dates[0]).click();
  await view('Open Day view').click();
  assert.equal(await view('Day').getAttribute('aria-pressed'),'true');
  assert.equal(await page.locator('.focused-day textarea').inputValue(),'Keep my unsaved week draft');
  console.log('PASS: first tap previews, another date updates, second tap opens Day, explicit button opens Day, drafts survive');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)});
