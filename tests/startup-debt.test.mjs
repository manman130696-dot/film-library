import {readFile,access} from 'node:fs/promises';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import Search from '../reference-search.js';
const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8');
const film=JSON.parse(await read('entries/startup-debt.json'));
const plain=JSON.parse(await read('read/films/startup-debt.json'));
const refs=JSON.parse(await read('read/references.json'));
test('startup film retains all 24 source ranges and their original preview time mapping',async()=>{
 assert.equal(film.duration,554);assert.equal(film.fullPreview,true);assert.equal(film.cases.length,24);
 assert.deepEqual(film.categories,['Vlog','剧情短片','综艺包装']);
 assert.equal(new Set(film.cases.map(c=>c.id)).size,24);
 for(const c of plain.cases){
  assert(c.start>=0&&c.end>c.start&&c.end<=554);
  assert.equal(c.preview_covers_range,true);assert.equal(c.playback_start,c.start);assert.equal(c.playback_end,c.end);
  assert(c.visual_annotations.dimensions.length>0);
  for(const f of c.visual_annotations.evidenceFrames){assert(f.time>=c.start&&f.time<c.end);await access(new URL('../'+new URL(f.image).pathname.split('/film-library/')[1],import.meta.url));}
 }
 assert.match(film.audioStatus,/未实际听辨/);assert.match(film.preference,/未指定单一最喜欢/);
});
test('purpose search finds budget pressure, repeated delivery and light-effect comparison',()=>{
 for(const [query,purpose,id]of [['预算','fun','startup-debt-c08'],['补发','process','startup-debt-c18'],['光影','compare','startup-debt-c21']]){
  const found=Search.search(refs.entries,{query,purpose});assert(found.some(x=>x.entry.id===id),query);
 }
 assert.equal(refs.entries.filter(e=>e.film_id==='startup-debt').length,24);
});
test('role cards retain differentiated colors and real sequence evidence',()=>{
 const cards=film.cases.slice(10,14);assert.equal(cards.length,4);
 for(const [i,color]of ['绿色','洋红','橙黄','青色'].entries()){
  const dims=cards[i].visualAnnotations.dimensions;assert(dims.some(x=>x.key==='color'&&x.description.includes(color)));
  assert(dims.some(x=>x.key==='animation'));assert.match(cards[i].evidenceBasis,/0.2秒/);
 }
 assert.match(film.cases[19].visualAnnotations.dimensions.find(x=>x.key==='lighting').description,/暖灯/);
});
