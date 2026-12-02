import {readFile,access} from 'node:fs/promises';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import Search from '../reference-search.js';
const root=new URL('../',import.meta.url);
const e=JSON.parse(await readFile(new URL('entries/common-prosperity.json',root),'utf8'));
const search=JSON.parse(await readFile(new URL('read/references.json',root),'utf8'));
test('common-prosperity cases preserve source times, evidence and preferences',async()=>{
 assert.equal(e.cases.length,18);assert.equal(e.fullPreview,true);assert(e.duration>981&&e.duration<982);assert.equal(e.previewDuration,e.duration);
 assert.match(e.preference,/辅助了理解/);assert.match(e.preference,/不推定用户认可/);
 for(const c of e.cases){assert(c.start>=0&&c.end>c.start&&c.end<=e.duration);await access(new URL(c.image,root));for(const f of c.visualAnnotations.evidenceFrames){assert(f.time>=c.start&&f.time<c.end);await access(new URL(f.image,root));}}
 assert.match(e.cases[13].motion,/未展示从平纸/);assert.match(e.cases[8].motion,/未确认/);assert.match(e.cases[15].apply,/不生成/);
});
test('common-prosperity concepts retrieve playable references',()=>{
 for(const [query,purpose,id] of [['债务','explain','common-prosperity-c14'],['八字','process','common-prosperity-c08'],['硬币','compare','common-prosperity-c06'],['蓝图','process','common-prosperity-c15']])assert(Search.search(search.entries,{query,purpose}).some(x=>x.entry.id===id),query);
 const records=search.entries.filter(x=>x.id.startsWith('common-prosperity-c'));assert.equal(records.length,18);assert(records.every(x=>x.playback.available));
});
test('report includes only derivative media and states review limits',async()=>{
 const d=JSON.parse(await readFile(new URL('reports/common-prosperity/shots.json',root),'utf8'));
 assert.deepEqual(d.media.map(x=>x.src),['preview-web.mp4']);assert.equal(d.shots.length,187);assert.equal(e.prompts.length,9);assert.match(e.audioStatus,/未实际听辨/);assert(e.notes.every(x=>x.title&&x.text));
 const html=await readFile(new URL(e.report,root),'utf8');assert(!html.includes('/Users/sun/'));assert.match(html,/返回满的片库/);assert(!/src="source-original\.mp4"/.test(html));
 await assert.rejects(access(new URL('reports/common-prosperity/source-original.mp4',root)));
});
