import {readFile,access} from 'node:fs/promises';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import Search from '../reference-search.js';
const root=new URL('../',import.meta.url);
const e=JSON.parse(await readFile(new URL('entries/aesthetic-education.json',root),'utf8'));
const refs=JSON.parse(await readFile(new URL('read/references.json',root),'utf8'));
test('new motion and B-roll references retain playable source times and uncertainty',async()=>{
 assert.equal(e.duration,629.5);assert.equal(e.previewDuration,e.duration);assert.equal(e.fullPreview,true);assert.equal(e.cases.length,25);
 for(const c of e.cases){assert(c.start>=0&&c.end>c.start&&c.end<=e.duration);for(const f of c.visualAnnotations.evidenceFrames){assert(f.time>=c.start&&f.time<c.end);await access(new URL(f.image,root));}}
 assert.match(e.preference,/尚未确认/);assert.match(e.audioStatus,/未实际听辨/);
 assert.match(e.cases[6].motion,/未确认形变/);assert.match(e.cases[12].apply,/不生成/);
 await assert.rejects(access(new URL('reports/aesthetic-education/source-original.mp4',root)));
});
test('motion mechanisms retrieve the intended playable comparison instead of only the film',()=>{
 for(const [query,purpose,id] of [['咖啡','compare','aesthetic-education-c07'],['三路','compare','aesthetic-education-c15'],['纹样','process','aesthetic-education-c17'],['色彩角色','compare','aesthetic-education-c19']])assert(Search.search(refs.entries,{query,purpose}).some(x=>x.entry.id===id),query);
 const found=refs.entries.filter(x=>x.id.startsWith('aesthetic-education-'));assert.equal(found.length,25);assert(found.every(x=>x.playback.available));
});
test('prompt timeline follows measured segments and public report has only derivative media',async()=>{
 const d=JSON.parse(await readFile(new URL('reports/aesthetic-education/shots.json',root),'utf8'));
 const t=JSON.parse(await readFile(new URL('reports/aesthetic-education/timed-camera-prompts.json',root),'utf8'));
 assert.equal(d.shots.length,250);assert.equal(t.windows[0].start,0);assert.equal(t.windows.at(-1).end,629.5);
 const byId=new Map(d.shots.map(s=>[s.id,s]));for(const [i,w] of t.windows.entries()){const s=byId.get(w.shotId);assert(w.start>=s.start&&w.end<=s.end);if(i)assert.equal(w.start,t.windows[i-1].end);}
 assert.deepEqual(d.media.map(x=>x.src),['preview-web.mp4']);assert.equal(e.prompts[0].text,t.timelinePrompt);
 const html=await readFile(new URL(e.report,root),'utf8');assert.match(html,/返回满的片库/);assert(!html.includes('/Users/sun/'));
});
