const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const assert=require('node:assert/strict');
(async()=>{
const server=spawn('python3',['.github/scripts/serve_preview.py'],{stdio:'ignore'});let browser;
try{
 for(let i=0;i<100;i++){try{if((await fetch('http://127.0.0.1:8765/')).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true});const page=await browser.newPage({viewport:{width:1440,height:1000}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8765/');await page.evaluate(()=>window.FILM_LIBRARY_READY);
 assert.equal(await page.evaluate(()=>window.FILM_LIBRARY.videos.length),18);
 assert.equal(await page.evaluate(()=>window.FILM_LIBRARY.cases.filter(c=>c.videoId==='ai-birds').length),24);
 await page.locator('[data-open="ai-birds"]').click();await page.waitForFunction(()=>document.querySelector('#detail-video').readyState>=2);
 assert(Math.abs(await page.locator('#detail-video').evaluate(v=>v.duration)-452.2)<.1);
 await page.locator('#detail-video').evaluate(v=>{v.muted=true;v.currentTime=80;return v.play()});await page.waitForFunction(()=>document.querySelector('#detail-video').currentTime>80.2);
 await page.screenshot({path:'/tmp/ai-birds-film.png'});
 await page.goto('http://127.0.0.1:8765/dimensions.html#/record/ai-birds-c08');await page.getByRole('heading',{name:/对象排队过关卡/}).waitFor();await page.screenshot({path:'/tmp/ai-birds-reference.png'});
 await page.goto('http://127.0.0.1:8765/reports/ai-birds/shots-report.html');
 await page.waitForFunction(()=>document.querySelector('#film').readyState>=2);
 assert.equal(await page.locator('#prompt-tabs button').count(),15);
 await page.locator('#film').evaluate(v=>{v.muted=true;v.currentTime=0;v.playbackRate=16;return v.play()});
 await page.waitForFunction(()=>document.querySelector('#film').ended,{},{timeout:180000});
 assert.equal(await page.locator('#current-id').innerText(),'S71');
 await page.locator('#search').fill('爪部');assert((await page.locator('#shot-list .shot').count())>0);await page.locator('#clear-filters').click();
 await page.locator('#prompt-tab-1').click();assert((await page.locator('#prompt-text').inputValue()).includes('原创包装设计'));
 await page.locator('#prompt-tab-0').click();
 await page.locator('#film').evaluate(v=>{v.currentTime=20;v.playbackRate=1;v.pause()});
 await page.screenshot({path:'/tmp/ai-birds-report-desktop.png'});
 await page.setViewportSize({width:390,height:844});
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 const overlaps=await page.locator('.camera-cue').evaluateAll(cues=>cues.filter(c=>{const t=c.querySelector('.cue-time'),h=c.querySelector('h4');return t&&h&&t.getBoundingClientRect().bottom>h.getBoundingClientRect().top+1}).length);
 assert.equal(overlaps,0);await page.screenshot({path:'/tmp/ai-birds-report-narrow.png'});
 assert.deepEqual(errors,[]);console.log('PASS: AI birds entry, source range playback, reference detail, complete accelerated decode playback, prompt switching, desktop and narrow layouts. Audio not listened to.');
}finally{if(browser)await browser.close();server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
