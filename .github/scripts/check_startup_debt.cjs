const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const fs=require('node:fs');
const assert=require('node:assert/strict');
(async()=>{
 const server=spawn('python3',['.github/scripts/serve_preview.py'],{stdio:'ignore'});let browser;
 try{
  for(let i=0;i<100;i++){try{if((await fetch('http://127.0.0.1:8765/',{method:'HEAD'})).ok)break}catch{}await new Promise(r=>setTimeout(r,100))}
  browser=await chromium.launch({headless:true});const ctx=await browser.newContext({viewport:{width:1440,height:1000},permissions:['clipboard-read','clipboard-write']});const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:8765/reports/startup-debt/visual-reference-report.html');await page.waitForFunction(()=>document.querySelectorAll('.card').length===24);
  await page.locator('#search').fill('预算');assert(await page.locator('.card').count()>0);await page.locator('#search').fill('不存在的参考xyz');assert(await page.locator('.empty').isVisible());await page.locator('#reset').click();assert.equal(await page.locator('.card').count(),24);
  await page.getByRole('button',{name:'人物识别',exact:true}).click();assert.equal(await page.locator('.card').count(),4);await page.locator('#reset').click();
  await page.screenshot({path:'/tmp/startup-debt-focus.png',fullPage:false});
  const role=page.locator('.card[data-id="V11"]');await role.getByRole('button',{name:'复制提示词',exact:true}).click();const expected=JSON.parse(fs.readFileSync('reports/startup-debt/visual-reference-cases.json'))[10].prompt;assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),expected);
  await role.getByRole('button',{name:'回看片段',exact:true}).click();await page.waitForFunction(()=>{const v=document.querySelector('#video');return v.currentTime>=102.78&&!v.paused});await page.waitForFunction(()=>document.querySelector('#video').paused,{},{timeout:15000});const end=await page.locator('#video').evaluate(v=>v.currentTime);assert(end>107&&end<107.18);
  await page.locator('#video').evaluate(async v=>{v.currentTime=0;v.playbackRate=16;await v.play()});await page.waitForFunction(()=>document.querySelector('#video').ended,{},{timeout:150000});const playback=await page.locator('#video').evaluate(v=>({duration:v.duration,time:v.currentTime,quality:v.getVideoPlaybackQuality().totalVideoFrames,ended:v.ended}));assert(playback.ended&&playback.quality>0);assert(Math.abs(playback.duration-554)<.15);
  await page.goto('http://127.0.0.1:8765/reports/startup-debt/shots-report.html');await page.waitForFunction(()=>document.querySelectorAll('.shot').length===151);await page.locator('#search').fill('纸箱');assert(await page.locator('.shot').count()>0);await page.locator('#clear-filters').click();assert.equal(await page.locator('.shot').count(),151);
  await page.locator('#copy-prompt').click();assert((await page.evaluate(()=>navigator.clipboard.readText())).length>1000);
  const overlaps=await page.locator('.camera-cue').evaluateAll(ns=>ns.filter(n=>{const a=n.querySelector('.cue-time'),b=n.querySelector('h4');return a&&b&&a.getBoundingClientRect().bottom>b.getBoundingClientRect().top+1}).length);assert.equal(overlaps,0);
  await page.screenshot({path:'/tmp/startup-debt-report.png',fullPage:false});await page.setViewportSize({width:390,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await page.goto('http://127.0.0.1:8765/index.html?video=startup-debt&case=startup-debt-c11');await page.evaluate(()=>window.FILM_LIBRARY_READY);assert(await page.locator('#detail-dialog').isVisible());assert.match(await page.locator('#detail-panel').innerText(),/纸感人物卡|人物介绍|绿色人物卡/);
  assert.deepEqual(errors,[]);fs.writeFileSync('/tmp/startup-debt-browser.json',JSON.stringify({status:'passed',playback,checks:['focus search and purpose filter','prompt clipboard exact equality','source-time seek','fragment stop','preview reaches end at accelerated technical playback','151-unit report search','report clipboard','cue layout','390px overflow','film-library deep link'],humanContinuousReview:false,audioListening:false},null,2));console.log('PASS startup browser',JSON.stringify(playback));
 }finally{if(browser)await browser.close();server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
