import {readFile} from 'node:fs/promises';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import Search from '../reference-search.js';
const data=JSON.parse(await readFile(new URL('../read/references.json',import.meta.url),'utf8'));

test('a thought-expression query leads to the actual head-and-imagination reference',()=>{
  for(const query of ['想法','灵感','这个人脑子里总有很多奇怪的想法','人物＋拼贴＋想法']){
    assert.equal(Search.search(data.entries,{query})[0].entry.id,'casetify-c01',query);
  }
});
test('combined time-comparison terms and purpose filters work together',()=>{
  for(const query of ['时间对比','时间+比较']){
    const results=Search.search(data.entries,{query,purpose:'compare'});
    assert.equal(results[0].entry.id,'cognition-gap-c09');
    assert(results.every(x=>x.entry.purpose_ids.includes('compare')));
  }
});
test('incompatible conditions return no matches, and clearing shows all unique entries',()=>{
  assert.equal(Search.search(data.entries,{query:'不存在的参考xyz'}).length,0);
  assert.equal(Search.search(data.entries,{query:'想法+低机位'}).length,0);
  assert.equal(Search.search(data.entries,{query:'人物+拼贴+想法',purpose:'compare'}).length,0);
  assert.equal(Search.search(data.entries,{query:'这个人脑子里总有很多奇怪的想法+无人机',purpose:'compare'}).length,0);
  assert.equal(Search.search(data.entries,{query:'想法'}).some(x=>x.entry.id==='AU03'),false);
  const all=Search.search(data.entries);
  assert.equal(all.length,data.entries.length);
  assert.equal(new Set(all.map(x=>x.entry.id)).size,data.entries.length);
});
test('strangeness alone is not automatically classified as comedy',()=>{
  assert.equal(Search.search(data.entries,{query:'奇怪'}).some(x=>x.entry.id==='AU04'),false);
});
test('source ranges remain separate from supplemental video file positions',()=>{
  const e=data.entries.find(x=>x.id==='AF02');
  assert(e.source_range.start>10);
  assert.equal(e.playback.start,0);
  assert.equal(e.playback.available,true);
  assert(e.playback.end>0);
  const travel=data.entries.find(x=>x.id==='travel-card');
  assert.equal(travel.playback.available,false);
  assert.equal(travel.source_range.start,null);
  assert.equal(travel.suggested_materials.kind,'new_work_suggestion');
  assert.equal(travel.purpose_basis.kind,'editorial_inference_from_archived_record');
});
test('website and plain reading entries use identical generated information',async()=>{
  const context=vm.createContext({});
  vm.runInContext(await readFile(new URL('../reference-search-data.js',import.meta.url),'utf8')+'\nglobalThis.data=REFERENCE_SEARCH_DATA;',context);
  assert.deepEqual(JSON.parse(JSON.stringify(context.data)),data);
  const index=JSON.parse(await readFile(new URL('../read/index.json',import.meta.url),'utf8'));
  assert(index.reference_index.details_json.endsWith('/read/references.json'));
  const compact=JSON.parse(await readFile(new URL('../read/reference-index.json',import.meta.url),'utf8'));
  assert.equal(compact.entry_count,data.entry_count);
  assert.equal(compact.source_digest,data.source_digest);
  assert.deepEqual(compact.entries.map(x=>x.id),data.entries.map(x=>x.id));
  assert((await readFile(new URL('../read/reference-index.json',import.meta.url))).length<data.entry_count*700);
  for(const e of compact.entries)assert((await readFile(new URL('../'+new URL(e.source_details_json).pathname.split('/film-library/')[1],import.meta.url))).length>0);
});
