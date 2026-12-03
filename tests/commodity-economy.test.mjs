import {readFile} from 'node:fs/promises';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import Search from '../reference-search.js';
const read=async p=>JSON.parse(await readFile(new URL('../'+p,import.meta.url),'utf8'));
const film=await read('entries/commodity-economy.json');
test('commodity references preserve full source time coverage and actual preference',()=>{
  assert.equal(film.cases.length,28);assert.equal(film.duration,398.96);
  assert.match(film.preference,/b镜以及包装，还有节奏不错/);
  assert.equal(film.fullPreview,true);
  for(const c of film.cases){assert(c.start>=0&&c.end<=film.duration&&c.end>c.start);for(const f of c.visualAnnotations.evidenceFrames)assert(f.time>=c.start&&f.time<c.end);}
  assert.match(film.audioStatus,/未实际听辨/);
});
test('mechanisms retrieve playable cases for prices, cumulative lists and renaming',async()=>{
  const data=await read('read/references.json');
  for(const [query,purpose,id] of [['价签','compare','commodity-economy-c08'],['列表导航','explain','commodity-economy-c17'],['知识变资本','explain','commodity-economy-c21']]){
    const e=Search.search(data.entries,{query,purpose}).find(x=>x.entry.id===id)?.entry;assert(e,id);assert(e.playback.available);assert(e.playback.end>e.playback.start);
  }
});
test('public report keeps source timing while publishing only the derivative',async()=>{
  const d=await read('reports/commodity-economy/shots.json');const camera=await read('reports/commodity-economy/timed-camera-prompts.json');const p=await read('reports/commodity-economy/reverse-prompts.json');
  assert.equal(d.shots.length,122);assert.equal(camera.windows[0].start,0);assert.equal(camera.windows.at(-1).end,398.96);
  for(let i=1;i<camera.windows.length;i++)assert.equal(camera.windows[i].start,camera.windows[i-1].end);
  assert.equal(p[0].text,camera.timelinePrompt);assert.equal(p.length,31);
  assert(d.media.every(m=>m.src==='preview-web.mp4'));assert.match(d.report.intro,/未完成全片连续动态审看/);
});
