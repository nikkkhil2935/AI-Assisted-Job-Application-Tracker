const assert = require('node:assert/strict');
const { chromium } = require(process.env.SMOKE_PLAYWRIGHT);
(async () => {
  const browser=await chromium.launch({headless:true});
  try {
    const page=await browser.newPage({viewport:{width:390,height:844}});
    const base='http://127.0.0.1:4173';
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    // All external services are isolated; use only fixture routes.
    await page.route('**/*',route=>new URL(route.request().url()).origin===base?route.continue():route.abort());
    for(const path of ['/board','/applications/111111111111111111111111']) {
      await page.goto(base+path);
      await page.getByRole('heading',{name:'Welcome back'}).waitFor();
      assert.equal(new URL(page.url()).pathname,'/login');
    }
    await page.locator('input[type=email]').waitFor();
    await page.locator('input[type=password]').waitFor();
    assert.deepEqual(errors,[]);
    console.log('Browser route smoke passed');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
