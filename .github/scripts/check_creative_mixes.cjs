// Browser integration checks for the creative-transfer and combination views.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const base='https://manman130696-dot.github.io/film-library/';
const assets=['creative-mixes.html','creative-transfer.html','creative-transfer.js','creative-transfer-data.js','creative-transfer-extensions.js'];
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
  await page.goto(base+'creative-mixes.html',{waitUntil:'domcontentloaded'});
  await page.waitForURL('**/creative-transfer.html');
  await page.locator('#cards .card').first().waitFor();
  assert.equal(await page.locator('a[href*="creative-mixes.html"]').count(),0);
  await page.locator('#cards .card').first().click();
  await page.locator('dialog[open] #replay').waitFor();
  assert.equal(await page.locator('dialog a[href*="creative-mixes.html"]').count(),0);
  const combined=page.locator('dialog[open] .combined');
  await combined.waitFor();
  assert.equal(await page.locator('dialog[open] .idea').count(),3);
  const link=await combined.locator('a').getAttribute('href');
  assert(link.includes('?case='));
  const partner=new URL(link,base);
  assert.notEqual(partner.href,page.url());
  await page.goto(partner.href,{waitUntil:'domcontentloaded'});
  await page.locator('dialog[open] .combined').waitFor();
  assert.equal(new URL(page.url()).searchParams.get('case'),partner.searchParams.get('case'));
  await page.locator('#close').click();
  const filters=page.locator('#abilities button');
  assert.equal(await filters.count(),8);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  for(let i=0;i<8;i++){
   const btn=filters.nth(i);
   await btn.click();
   const count=Number(await btn.locator('small').textContent());
   assert(count>0);
   assert.equal(await page.locator('#cards .card[data-idea]').count(),count);
   assert.equal(await btn.getAttribute('aria-pressed'),'true');
  }
  await page.locator('#reset').click();
  await page.locator('#abilities [data-ability="sound"]').click();
  await page.locator('#query').fill('普拉达 空屋的声场');
  const sound=page.locator('#cards .card[data-id="prada-c08"]');
  assert.equal(await sound.count(),1);
  await sound.click();
  const pick=page.locator('dialog[open] .extension.pick');
  assert((await pick.textContent()).includes('空屋的声场'));
  assert.equal(await page.locator('dialog[open] .extension').count(),5);
  assert(await pick.evaluate(el=>el.getBoundingClientRect().top<innerHeight&&el.getBoundingClientRect().bottom>0));
  assert(await page.locator('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  const direct=page.url();
  assert(new URL(direct).searchParams.has('idea'));
  await page.reload({waitUntil:'domcontentloaded'});
  await pick.waitFor();
  await pick.locator('[data-source]').click();
  assert(await page.locator('dialog').evaluate(el=>el.scrollTop<2));
  await page.locator('#close').click();
  assert.equal(await page.locator('#query').inputValue(),'普拉达 空屋的声场');
  assert.equal(new URL(page.url()).searchParams.get('ability'),'sound');
  await page.locator('#query').fill('离开前是否存档');
  assert.equal(await page.locator('#cards .card').count(),0);
  await page.locator('#clear').click();
  assert.equal(await page.locator('#abilities [aria-pressed=true]').count(),0);
  await page.locator('#query').fill('创意延伸');
  assert((await page.locator('#cards .card').count())>=94);
  for(const [query,n] of [['四部补齐',4],['第二轮',14]]){
   await page.locator('#query').fill(query);
   assert.equal(await page.locator('#cards .card').count(),n);
   assert.equal(await page.locator('#cards .card .more-ideas').count(),n);
  }
  await page.locator('#cards .card[data-id="if-discovered-c06"]').click();
  await page.locator('dialog[open] .combined').waitFor();
  assert((await page.locator('dialog[open] .extension').textContent()).includes('第六只饺子包好时'));
  await page.locator('#close').click();
  console.log(live?'Public creative abilities passed':'Repository creative abilities passed',width);
  assert.deepEqual(errors,[]);
  console.log(live?'Public redirect passed':'Repository redirect passed',width);
 }finally{await page.close()}
}
(async()=>{
 const browser=await chromium.launch();
 try{
  for(const width of [390,1366])await verify(browser,width,false);
  // Validate production when its scripts and markup already match this checkout.
  const match=async()=>Promise.all(assets.map(async name=>{
   try{const r=await fetch(base+name,{signal:AbortSignal.timeout(15000)});return r.ok&&(await r.text()).trim()===fs.readFileSync(name,'utf8').trim()}catch{return false}
  }));
  let matching=await match();
  for(let attempt=0;!matching.every(Boolean)&&attempt<8;attempt++){
   await new Promise(resolve=>setTimeout(resolve,10000));matching=await match();
  }
  if(matching.every(Boolean))for(const width of [390,1366])await verify(browser,width,true);
  else console.log('Published version not matched. Checked local pages only.',assets.filter((_,i)=>!matching[i]));
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
