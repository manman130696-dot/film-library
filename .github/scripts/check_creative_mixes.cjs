// Browser integration checks for the creative-transfer and combination views.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const base='https://manman130696-dot.github.io/film-library/';
const assets=['creative-mixes.html','creative-mixes.js','creative-mixes-data.js','creative-mixes.css','creative-transfer-data.js','creative-transfer.html','creative-transfer.js'];
async function verify(browser,width,live){
 const page=await browser.newPage({viewport:{width,height:844}});
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 page.setDefaultTimeout(10000);
 // Keep previews user-initiated and avoid pulling dozens of films during regression tests.
 await page.route('**/*',async route=>{
  const url=new URL(route.request().url());
  if(!url.href.startsWith(base))return route.abort();
  const file=decodeURIComponent(url.pathname.slice('/film-library/'.length));
  if(route.request().resourceType()==='media')return route.abort();
  if(live)return route.continue();
  const absolute=path.resolve(file);
  if(!absolute.startsWith(process.cwd()+path.sep)||!fs.existsSync(absolute))return route.abort();
  return route.fulfill({path:absolute});
 });
 try{
  await page.goto(base+'creative-mixes.html?story=seven',{waitUntil:'domcontentloaded'});
  await page.locator('#shots .card').first().waitFor();
  const cards=page.locator('#shots .card');
  assert.equal(await cards.count(),3);
  const fits=()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
  assert(await fits(),'shelf or shots overflow');
  const first=await page.locator('#outcome').innerText();
  await page.locator('[data-stage="2"][data-part="2"]').click();
  assert.notEqual(await page.locator('#outcome').innerText(),first);
  await page.locator('#compare').click();assert.equal(await page.locator('[data-version]').count(),4);
  await page.locator('[data-version="3"]').click();
  const reference=await page.locator('#shots .source').first().getAttribute('href');
  assert(reference.startsWith('creative-transfer.html?case='));
  await page.locator('#fork').click();assert.equal(await page.locator('#draft .card').count(),3);
  await page.locator('#brief').fill('本地草稿测试');await page.locator('#two').click();
  assert.equal(await page.locator('#draft .card').count(),2);
  await page.locator('#three').click();assert.equal(await page.locator('#draft .card').count(),3);
  assert.equal(await page.locator('#brief').inputValue(),'本地草稿测试');
  assert(!decodeURI(page.url()).includes('本地草稿测试'));assert(await fits(),'draft overflow');
  await page.locator('#check').click();assert(await page.locator('#notice').innerText());
  await page.goto(new URL(reference,base).href,{waitUntil:'domcontentloaded'});
  const a=page.locator('dialog[open] a[href*="mode=edit"]');await a.waitFor();await a.click();
  await page.locator('#draft select').first().waitFor();assert.equal(await page.locator('#draft select').count(),3);
  assert.deepEqual(errors,[]);console.log(live?'Published page passed':'Repository page passed',width,reference)
 }finally{await page.close()}
}
(async()=>{
 const browser=await chromium.launch();
 try{
  for(const width of [390,1366])await verify(browser,width,false);
  // Validate production when its scripts and markup already match this checkout.
  const matching=await Promise.all(assets.map(async name=>{
   try{const r=await fetch(base+name,{signal:AbortSignal.timeout(15000)});return r.ok&&(await r.text()).trim()===fs.readFileSync(name,'utf8').trim()}catch{return false}
  }));
  if(matching.every(Boolean))for(const width of [390,1366])await verify(browser,width,true);
  else console.log('Published version not matched. Checked local pages only.',assets.filter((_,i)=>!matching[i]));
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
