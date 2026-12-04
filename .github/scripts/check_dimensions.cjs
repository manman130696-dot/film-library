const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const assert=require('node:assert/strict');
const referenceCount=JSON.parse(require('node:fs').readFileSync('read/references.json','utf8')).entries.length;
(async()=>{
  const server=spawn('python3',['.github/scripts/serve_preview.py'],{stdio:'ignore'});
  let browser;
  try {
    for(let i=0;i<100;i++){
      try{if((await fetch('http://127.0.0.1:8765/dimensions.html',{method:'HEAD'})).ok)break;}catch{}
      await new Promise(r=>setTimeout(r,100));
    }
    browser=await chromium.launch({headless:true});
    const page=await browser.newPage({viewport:{width:1440,height:1000}}), errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const origin='http://127.0.0.1:8765/';
    for(const name of ['index.html','tools.html']){
      await page.goto(origin+name);
      assert.equal(await page.locator('a[href="packaging.html"],a[href="style-references.html"]').count(),0);
      assert.equal(await page.locator('a[href="dimensions.html"]').count(),2);
    }
    await page.goto(origin+'dimensions.html');
    assert.equal(await page.locator('.dimcard').count(),12);
    await page.locator('#referenceQuery').fill('这个人脑子里总有很多奇怪的想法');
    assert.equal(await page.locator('.finder-card').first().getAttribute('data-reference'),'casetify-c01');
    assert.match(await page.locator('.finder-card').first().innerText(),/新作素材建议/);
    await page.screenshot({path:'/tmp/reference-search-desktop.png',fullPage:false});
    await page.locator('[data-play="casetify-c01"]').click();
    await page.waitForFunction(()=>document.querySelector('.finder-media video')?.readyState>=2);
    const searchVideoStart=await page.locator('.finder-media video').evaluate(v=>v.currentTime);
    await page.waitForFunction(t=>document.querySelector('.finder-media video').currentTime>t+.1,searchVideoStart);
    await page.locator('[data-purpose="compare"]').click();
    await page.locator('#referenceQuery').fill('这个人脑子里总有很多奇怪的想法+无人机');
    assert.equal(await page.locator('#referenceEmpty').isVisible(),true);
    await page.locator('#referenceQuery').fill('时间对比');
    assert.equal(await page.locator('.finder-card').first().getAttribute('data-reference'),'cognition-gap-c09');
    await page.locator('.finder-card h3 a').first().click();
    assert.match(await page.locator('.recordheader h1').innerText(),/时间跨度/);
    await page.getByRole('link',{name:'返回查找结果',exact:true}).click();
    assert.equal(await page.locator('#referenceQuery').inputValue(),'时间对比');
    assert.equal(await page.locator('[data-purpose="compare"]').getAttribute('aria-pressed'),'true');
    await page.locator('[data-clear-search]').click();
    assert.equal(await page.locator('.finder-card').count(),12);
    await page.locator('#referenceMore').click();
    assert.equal(await page.locator('.finder-card').count(),24);
    await page.locator('#referenceQuery').fill('no-such-reference-xyz');
    assert.equal(await page.locator('#referenceEmpty').isVisible(),true);
    await page.goto(origin+'read/references.html');
    assert.equal(await page.locator('article').count(),referenceCount);
    await page.goto(origin+'dimensions.html');
    await page.locator('.dimcard a').first().click();
    await page.locator('.groupcard').first().waitFor();
    assert.ok(await page.locator('.groupcard').count()>1);
    await page.locator('.groupcard a').first().click();
    await page.locator('.recordcard').first().waitFor();
    await page.locator('#collectionSearch').fill('no-such-reference-xyz');
    assert.equal(await page.locator('#searchEmpty').isVisible(),true);
    await page.locator('#collectionSearch').fill('');
    await page.locator('.recordcard .textbtn').first().click();
    await page.locator('#thumbs button').first().waitFor();
    assert.equal(await page.locator('#thumbs button').count(),10);
    for(let i=0;i<10;i++){
      await page.locator('#thumbs button').nth(i).click();
      await page.waitForFunction(()=>document.querySelector('#largeImage').complete&&document.querySelector('#largeImage').naturalWidth>0);
    }
    await page.locator('#enlarge').click();
    assert.equal(await page.locator('#lightbox').isVisible(),true);
    await page.locator('#closeLightbox').click();
    await page.goto(origin+'dimensions.html#/record/amazon-outline');
    await page.waitForFunction(()=>document.querySelector('video').readyState>=1);
    assert.ok((await page.locator('a[href*="case=amazonia-broll-01"]').count())>0);
    await page.goto(origin+'dimensions.html#/dimension/10');
    assert.ok(await page.locator('.groupcard').count()>=4);
    assert.match(await page.locator('#app').innerText(),/真实取景的相机运动/);
    assert.match(await page.locator('#app').innerText(),/固定机位 · 对照参考/);
    assert.match(await page.locator('#app').innerText(),/焦点变化 · 对照参考/);
    await page.goto(origin+'dimensions.html#/dimension/6');
    assert.equal(await page.locator('.referenceSection').count(),2);
    await page.goto(origin+'dimensions.html#/record/SO03');
    assert.match(await page.locator('.prompt pre').innerText(),/群像上方/);
    await page.goto(origin+'dimensions.html#/record/AD29');
    assert.match(await page.locator('.prompt pre').innerText(),/浅绿色提线人物/);
    await page.goto(origin+'dimensions.html#/record/amazonia-palette');
    assert.equal(await page.locator('.paletteChoice').count(),5);
    assert.equal(await page.locator('[data-copy-record]').count(),0);
    await page.locator('.paletteChoice').nth(3).click();
    await page.locator('.recordheader h1').filter({hasText:'黄橙'}).waitFor();
    assert.match(await page.locator('.recordheader h1').innerText(),/黄橙/);
    assert.ok(await page.locator('.colourChip').count()>0);
    await page.goto(origin+'dimensions.html#/record/AF02');
    assert.equal(await page.locator('video').count(),1);
    await page.waitForFunction(()=>document.querySelector('video').readyState>=1);
    assert.ok((await page.locator('video').getAttribute('src')).includes('media/legacy/africa/'));
    for (const id of ['SO02','AD29','whale-palette--1','AU02']) {
      await page.goto(origin+'dimensions.html#/record/'+id);
      await page.locator('video').waitFor();
      await page.waitForFunction(()=>document.querySelector('video').readyState>=2);
      const start=await page.locator('video').evaluate(v=>v.currentTime);
      await page.locator('video').evaluate(v=>{v.muted=true;return v.play();});
      await page.waitForFunction(t=>document.querySelector('video').currentTime>t+.1,start);
    }
    await page.goto(origin+'index.html?video=songmont&case=SO02');
    await page.waitForFunction(()=>document.querySelector('#detail-video').readyState>=2);
    assert.ok((await page.locator('#detail-video').getAttribute('src')).includes('media/legacy/songmont/'));
    assert.match(await page.locator('#playback-label').innerText(),/参考片段/);
    assert.ok((await page.locator('#detail-video').evaluate(v=>v.currentTime))<5);
    await page.goto(origin+'dimensions.html#/record/rhythm-editing');
    assert.equal(await page.locator('[data-copy-record]').count(),0);
    assert.ok((await page.locator('.detailtext').innerText()).includes('仅剪辑节奏参考'));
    await page.goto(origin+'dimensions.html#/notes');
    assert.equal(await page.locator('[data-copy-template]').count(),1);
    await page.screenshot({path:'/tmp/dimensions-desktop.png',fullPage:true});
    await page.goto(origin+'packaging.html');
    await page.waitForURL('**/dimensions.html');
    await page.goto(origin+'style-references.html');
    await page.waitForURL('**/dimensions.html#/record/travel-card');
    assert.deepEqual(errors,[]);
    console.log('PASS: unified navigation, 12 dimensions, collections, search, 10 images, original playback and retired URLs');
  } finally {if(browser)await browser.close();server.kill();}
})().catch(e=>{console.error(e);process.exitCode=1;});
