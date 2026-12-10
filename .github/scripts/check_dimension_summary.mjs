import {readFile,access} from 'node:fs/promises';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const read=p=>readFile(path.join(root,p),'utf8');
const html=await read('dimensions.html');
const script=html.match(/<script>\s*([\s\S]*?)<\/script>/)[1];
const context=vm.createContext({});
vm.runInContext(await read('dimensions-data.js')+'\n'+script.slice(0,script.indexOf('const $='))+'\nglobalThis.result={MODEL,LIBRARY_SUMMARY};',context);
const {MODEL:m,LIBRARY_SUMMARY:s}=context.result;
const records=new Map(m.records.map(r=>[r.id,r]));
assert.equal(records.size,m.records.length,'Duplicate record IDs');
assert.equal(m.groups.length,12);
const sourceIndex=JSON.parse(await read('read/index.json'));
const sourceFilms=await Promise.all(sourceIndex.films.map(f=>read(`read/films/${f.id}.json`).then(JSON.parse)));
const sourceCases=sourceFilms.flatMap(f=>f.cases);
const sourceEditorials=sourceCases.filter(c=>c.kind!=='palette');
const sourcePaletteWindows=sourceCases.filter(c=>c.kind==='palette').reduce((n,c)=>n+c.palette.groups.length,0);
assert.equal(s.coverage.length,sourceIndex.films.length);
const linked=new Set();
for(let di=0;di<12;di++){
  assert(m.groups[di].length>0,`Empty dimension ${di}`);
  for(const g of m.groups[di])for(const id of g.ids){assert(records.has(id),`Missing ${id}`);linked.add(id)}
}
for(const r of records.values()){
  assert(linked.has(r.id)||r.childRecordIds?.every(id=>linked.has(id)),`Orphan ${r.id}`);
  for(const key of ['source','playback','image','video']){
    const value=r[key];if(!value||/^https?:/.test(value))continue;
    await access(path.join(root,value.split(/[?#]/)[0]));
  }
  assert(r.description&&r.scene&&r.understand&&r.fun);
}
for(const film of s.coverage){
  const original=JSON.parse(await read(`read/films/${film.id}.json`));
  assert.equal(film.caseCount,original.cases.length);
  for(const id of film.recordIds)assert(records.has(id));
}
assert.equal(s.coverage.reduce((n,f)=>n+f.caseCount,0),sourceCases.length);
const paletteWindows=s.records.filter(r=>r.parentRecordId);
assert.equal(paletteWindows.length,sourcePaletteWindows);
assert.equal(m.records.length,sourceCases.length+sourcePaletteWindows+2);
const reviewed=s.records.filter(r=>r.caseId&&!r.palette);
assert.equal(reviewed.length,sourceEditorials.length);
const promptEligible=reviewed.filter(r=>!r.noPrompt);
assert.equal(new Set(promptEligible.map(r=>r.prompt)).size,sourceEditorials.filter(c=>!c.noPrompt).length);
for(const r of reviewed)if(r.noPrompt){assert.equal(r.prompt,'');assert(sourceEditorials.some(c=>c.id===r.caseId&&c.noPrompt===true),'No-prompt boundary must come from source: '+r.id);}else assert(r.prompt,'Missing packaging prompt: '+r.id);
for(const r of reviewed){
  assert.notEqual(r.scene,r.understand,`Scene duplicates benefit: ${r.id}`);
  assert.notEqual(r.fun,r.understand,`Amusement duplicates benefit: ${r.id}`);
  assert(!r.prompt.startsWith('为 {新内容与明确关系}'),`Generic prompt ${r.id}`);
  for(const value of Object.values(r.observations))assert(value);
}
const memberships=(id,di)=>m.groups[di].filter(g=>g.ids.includes(id));
assert(memberships('SO03',4).length);
assert.match(records.get('SO03').observations['构图与空间'],/群像|上方/);
assert.match(records.get('SO03').prompt,/群像上方/);
assert(!records.get('SO03').prompt.includes('两侧'));
assert(memberships('SO02',4).length);
assert.match(records.get('SO02').observations['构图与空间'],/竖|名字/);
assert(memberships('AD29',1).length);
assert(!records.get('AD29').observations['人物与物件造型'].includes('折面'));
assert(memberships('cityride-b09',10).every(g=>g.kind==='focus'));
assert(memberships('cityride-b02',10).every(g=>g.kind==='fixed'));
assert(!records.get('cityride-b02').observations['镜头运动'].includes('水纹'));
assert.equal(memberships('AD02',10).length,0);
assert(memberships('AD02',5).length,'Virtual layout motion belongs in animation');
assert(memberships('casetify-c03',6).every(g=>g.kind==='editing'));
assert(memberships('casetify-c08',6).every(g=>g.kind==='editing'));
assert.notEqual(records.get('casetify-c03').observations['运动节奏'],records.get('casetify-c08').observations['运动节奏']);
assert(!records.get('AD27').prompt.includes('霜纹'));
assert.match(records.get('AD27').prompt,/漏光/);
assert(!records.get('cognition-gap-c21').observations['文字与图形设计'].includes('折面人物'));
for(const child of paletteWindows){
  const parent=records.get(child.parentRecordId);
  assert(parent.childRecordIds.includes(child.id));
  assert(child.palette.groups.length===1);
  const g=child.palette.groups[0];
  assert.equal(child.start,g.start);assert.equal(child.end,g.end);
  assert.equal(child.previewCoversRange,g.preview_covers_range);
  assert(child.prompt.includes(g.colors[0].hex));
}
assert.equal(records.get('rhythm-editing').noPrompt,true);
assert(!m.groups.some((gs,di)=>di!==6&&gs.some(g=>g.ids.includes('rhythm-editing'))));
assert.equal(records.get('AF02').previewCoversRange,true);
assert.equal(records.get('AF02').playbackStart,0);
assert.match(records.get('AF02').video,/media\/legacy\/africa\//);
assert.equal(s.coverage.find(f=>f.id==='deepseek').recordIds.length,0);
assert(m.groups[10].some(g=>g.ids.includes('cityride-b08')));

const collectionCount=m.groups.reduce((n,gs)=>n+gs.length,0);
assert.equal(collectionCount,91,'Keep the original 91 method collections; add references to existing methods');
for(const gs of m.groups){
 assert.equal(new Set(gs.map(g=>g.name)).size,gs.length,'Duplicate method names');
 for(const g of gs)assert.equal(new Set(g.ids).size,g.ids.length,'Duplicate record in a method');
}
assert.equal(s.updatedAt,sourceIndex.updated_at,'Displayed update date is stale');
for(const id of ['latepost-c06','latepost-c47']){assert.equal(memberships(id,10).length,0);assert(memberships(id,5).length);}
for(const [a,b,di] of [['latepost-c06','AD02',5],['latepost-c41','AD01',1]]){
 assert(m.groups[di].some(g=>g.ids.includes(a)&&g.ids.includes(b)),'Related cross-film method not consolidated: '+a);
}

console.log(`PASS: ${sourceCases.length} source cases, ${sourceEditorials.length} individual editorials, ${sourcePaletteWindows} palette windows; classifications, timing and source links checked.`);
