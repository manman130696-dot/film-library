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
assert.equal(s.coverage.length,17);
const linked=new Set();
for(let di=0;di<12;di++){
  assert(m.groups[di].length>0,`Empty dimension ${di}`);
  for(const g of m.groups[di])for(const id of g.ids){assert(records.has(id),`Missing ${id}`);linked.add(id)}
}
for(const r of records.values()){
  assert(linked.has(r.id),`Orphan ${r.id}`);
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
assert.equal(s.coverage.reduce((n,f)=>n+f.caseCount,0),152);
assert.equal(m.records.length,154);
assert.equal(records.get('rhythm-editing').noPrompt,true);
assert(!m.groups.some((gs,di)=>di!==6&&gs.some(g=>g.ids.includes('rhythm-editing'))));
assert.equal(records.get('AF02').previewCoversRange,false);
assert.equal(s.coverage.find(f=>f.id==='deepseek').recordIds.length,0);
assert(m.groups[10].some(g=>g.ids.includes('cityride-b08')));
console.log(`PASS: all 152 cases, ${records.size} records, 12 populated dimensions, source links and scope limits.`);
