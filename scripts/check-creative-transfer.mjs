// Run from the repository root after updating the reading index.
// node scripts/check-creative-transfer.mjs --pending lists only films needing editorial review.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const read=p=>fs.readFileSync(p,'utf8');
const d=JSON.parse(read('creative-transfer-data.js').trim().replace(/^window\.CREATIVE_TRANSFER\s*=\s*/,'').replace(/;$/,''));
const index=JSON.parse(read('read/index.json'));
const films=new Map(index.films.map(f=>[f.id,f])), previous=new Map(d.coverage.map(f=>[f.id,f]));
const pending=index.films.filter(f=>!previous.has(f.id)||previous.get(f.id).count!==f.cases.length||previous.get(f.id).title!==f.title||!d.cases.some(c=>c.filmId===f.id));
if(process.argv.includes('--pending')){
 console.log(JSON.stringify({pending:pending.map(f=>({id:f.id,title:f.title,cases:f.cases.length})),indexChanged:d.sourceDigest!==index.source_digest},null,2));process.exit(0)
}
const dim=vm.runInNewContext(read('dimensions-data.js')+';LIBRARY_SUMMARY',{}, {timeout:3000});
const records=new Map(dim.records.map(x=>[x.id,x]));
const methods=new Map(d.methods.map(m=>[m.id,m]));
assert.equal(methods.size,d.methods.length);assert.equal(new Set(d.cases.map(x=>x.id)).size,d.cases.length);
assert.equal(previous.size,d.coverage.length);
assert.deepEqual(pending.map(x=>x.id),[],'Unreviewed works. Run with --pending to list.');
for(const f of d.coverage)assert(films.has(f.id),f.id);
for(const m of d.methods)assert(d.cases.some(c=>c.creativeTransfer.method_id===m.id),m.id);
let picks=0,ideas=0;
for(const c of d.cases){
 const t=c.creativeTransfer, f=films.get(c.filmId), rec=records.get(c.recordId);
 assert(f&&c.end>c.start&&c.start>=0&&c.end<=f.duration+.1&&c.to>c.from&&c.from>=0,c.id);
 assert(Math.abs((c.to-c.from)-(c.end-c.start))<.15,c.id);
 if(c.recordId)assert(rec&&rec.filmId===c.filmId,c.id);
 if(c.caseId){
   const a=f.cases.find(a=>a.id===c.caseId);assert(a&&a.start<=c.start+.01&&a.end>=c.end-.01,c.id);
   assert.equal(rec.caseId,c.caseId);assert.equal(rec.video,c.video);assert(Math.abs(rec.playbackStart+c.start-rec.start-c.from)<.06,c.id)
 }
 for(const path of [c.video,c.image,c.source,c.viewer]){
   assert(!/^([.\/]|\w+:)/.test(path)&&!path.includes('..'),path);
   assert(fs.existsSync(path.split(/[?#]/)[0]),path)
 }
 assert(c.observed&&t.title&&t.technique&&t.starting_point&&t.logic&&c.review.samples.length,c.id);
 if(t.method_id){
  assert(methods.has(t.method_id)&&t.criteria.length>=2,c.id);assert([2,3].includes(t.new_examples.length),c.id);
  picks++;ideas+=t.new_examples.length
 }
}
assert(read('index.html').includes('creative-transfer.html'));assert(read('dimensions.html').includes('creative-transfer.html'));
console.log({films:films.size,methods:methods.size,selected:picks,other:d.cases.length-picks,ideas,collections:dim.groups.flat().length})
