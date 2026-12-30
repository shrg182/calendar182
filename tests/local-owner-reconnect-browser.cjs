const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});try{
 const context=await browser.newContext({viewport:{width:1680,height:1000}}),page=await context.newPage();let external=false;page.on('request',r=>{if(r.url().includes('github.com/login'))external=true});
 await page.goto('http://127.0.0.1:8782/local-test-owner');await page.waitForURL('**/?entryTrial=1');await page.getByRole('button',{name:'Profile',exact:true}).waitFor();
 await page.evaluate(()=>sessionStorage.setItem('calendar182.cloud-session.v1:http://127.0.0.1:8782','0'.repeat(64)));await page.reload();
 const reconnect=page.getByRole('button',{name:'Reconnect local owner',exact:true});await reconnect.waitFor();assert.equal(await page.getByRole('button',{name:'Sign in again with GitHub',exact:true}).count(),0);
 await page.getByLabel('Find date',{exact:true}).fill('2030-01-02');await page.getByRole('button',{name:'Show date',exact:true}).click();const side=page.getByRole('complementary',{name:'Selected day',exact:true});await side.getByRole('button',{name:'Daily notes',exact:true}).click();await side.getByLabel('Entry text',{exact:true}).fill('Synthetic draft retained through reconnect');
 await reconnect.click();await reconnect.waitFor({state:'detached'});assert.equal(await side.getByLabel('Entry text',{exact:true}).inputValue(),'Synthetic draft retained through reconnect');assert.equal(external,false);assert.match(await page.locator('.computer-sync strong').textContent(),/^(?:SQLite Cloud preview|Calendar182 Trial) · local-owner$/);
 const csrf=await context.request.post('http://127.0.0.1:8782/local-owner-session',{headers:{Origin:'https://example.invalid'}});assert.equal(csrf.status(),403);
 await context.close();console.log('PASS: expired local owner reconnects without GitHub/navigation, retains draft and rejects cross-origin renewal.');
}finally{await browser.close()}})().catch(error=>{console.error(error);process.exit(1)});
