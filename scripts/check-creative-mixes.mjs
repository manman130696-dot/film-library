// Run from repository root with node scripts/check-creative-mixes.mjs
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const read=f=>readFileSync(f,'utf8'),window={};
for(const name of ['creative-transfer-data.js','creative-mixes-data.js','creative-transfer-extensions.js'])vm.runInNewContext(read(name),{window},{timeout:3000});
const data=window.CREATIVE_TRANSFER,stories=window.CREATIVE_MIXES;
const refs=new Map(data.cases.filter(x=>x.creativeTransfer.method_id).map(x=>[x.id,x]));
const methods=new Set(data.methods.map(m=>m.id)),all=new Set(),films=new Set(),used=new Set(),routes=new Set();
assert.equal(new Set(stories.map(g=>g.id)).size,stories.length);
const combinations=new Set();
for(const [id,r] of refs){
 const t=r.creativeTransfer,m=t.combination;if(!m)continue;
 const partner=refs.get(m.partnerId);assert(partner,m.partnerId);assert.notEqual(partner.filmId,r.filmId,id);
 assert.notEqual(partner.creativeTransfer.method_id,t.method_id,id);
 assert(Number.isInteger(m.exampleIndex)&&t.new_examples[m.exampleIndex]&&m.bridge,id);
 assert.equal(new Set(t.new_examples).size,t.new_examples.length,id);
 assert(!combinations.has(t.new_examples[m.exampleIndex]),id);
 combinations.add(t.new_examples[m.exampleIndex]);
}
assert(combinations.size>=63);
console.log(combinations.size,'distinct cross-film ideas with verified partner scenes');
for(const story of stories){
 assert(/^[a-z][a-z0-9-]*$/.test(story.id));assert.equal(story.beats.length,5);assert.equal(story.outcomes.length,4);
 assert.equal(new Set(story.outcomes).size,4);assert(story.question&&story.genre&&story.shoot&&story.motif&&story.title);
 for(const beat of story.beats){
  const r=refs.get(beat.source);assert(r,beat.source);
  assert(beat.name&&beat.shot&&beat.reason&&beat.without&&beat.sec>0,beat.source);
  assert(r.video&&r.image&&r.source&&r.end>r.start&&r.to>r.from&&r.review.samples.length);
  const m=r.creativeTransfer.method_id;assert(methods.has(m));all.add(beat.source);films.add(r.filmId);used.add(m)
 }
 for(const mid of [1,2])for(const last of [3,4]){
  const plan=[0,mid,last].map(k=>refs.get(story.beats[k].source));
  assert.equal(new Set(plan.map(r=>r.filmId)).size,3,story.id);
  assert.equal(new Set(plan.map(r=>r.creativeTransfer.method_id)).size,3,story.id);
  const key=plan.map(r=>r.id).join('/');
  assert(!routes.has(key));routes.add(key);assert(story.outcomes[(mid-1)*2+last-3])
 }
}
// The combination archive feeds planning in chat. Only the transfer view has a public entry.
new vm.Script(read('creative-transfer.js'));
for(const name of ['index.html','creative-transfer.html','creative-transfer.js','dimensions.html']){
  assert(!read(name).includes('creative-mixes.html'),name)
}
assert(read('index.html').includes('creative-transfer.html'));
assert(read('creative-mixes.html').includes('0;url=creative-transfer.html'));
console.log({themes:stories.length,routes:routes.size,clips:all.size,films:films.size,methods:used.size,available:refs.size});

const {abilities,entries}=window.CREATIVE_EXTENSIONS;
const ids=new Set(abilities.map(a=>a.id)),titles=new Set(),counts=new Map(abilities.map(a=>[a.id,0]));
assert.equal(ids.size,8);
assert.equal(abilities.length,ids.size);
let tagged=0;
for(const a of abilities)assert(a.name&&a.hint&&/^[a-z]+$/.test(a.id),a.id);
for(const [id,en] of Object.entries(entries)){
  assert(refs.has(id),'Unknown source '+id);
  assert.equal(en.tags.length,refs.get(id).creativeTransfer.new_examples.length,id);
  const keys=new Set(en.tags.map((tag,i)=>{
    assert(tag===null||ids.has(tag),id);
    if(tag)tagged++;
    return 'e'+(i+1);
  }));
  for(const item of en.extensions){
    assert(ids.has(item.ability),id);
    assert(/^x[1-9][0-9]*$/.test(item.id)&&!keys.has(item.id),id);
    assert(item.title&&item.idea&&item.note&&!titles.has(item.title),id);
    titles.add(item.title); keys.add(item.id);
    counts.set(item.ability,counts.get(item.ability)+1);
  }
  for(const t of en.trials||[])assert(keys.has(t.ideaId)&&t.work&&t.result&&t.lesson,id);
}
for(const [k,n] of counts)assert(n>0,k);
// One qualifying scene must carry the method, a cross-film example and an extension together.
const covered=new Set();
for(const [id,r] of refs){
  const t=r.creativeTransfer;
  assert(methods.has(t.method_id)&&new Set(t.criteria).size>=2,id);
  assert(r.observed&&r.review.samples.length&&t.starting_point&&t.logic&&t.technique,id);
  assert([2,3].includes(t.new_examples.length)&&t.new_examples.every(v=>v.trim()),id);
  assert(t.combination&&entries[id]?.extensions.length,'Missing creative content for '+id);
  covered.add(r.filmId);
}
const missing=data.coverage.filter(f=>!covered.has(f.id)).map(f=>f.title);
assert.equal(missing.length,0,'Missing creative coverage for '+missing.join(', '));
assert.equal(covered.size,data.coverage.length);
console.log('Films with both transfer ideas and extensions',covered.size);
assert(Object.values(entries).length>=81&&titles.size>=94,'Missing original extension records');
console.log('Creative abilities checked',{sources:Object.keys(entries).length,tagged,extensions:titles.size,abilities:counts.size});
