import {readFile,access} from 'node:fs/promises';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import Search from '../reference-search.js';
const root=new URL('../',import.meta.url);
const e=JSON.parse(await readFile(new URL('entries/two-million.json',root),'utf8'));
const search=JSON.parse(await readFile(new URL('read/references.json',root),'utf8'));
test('two-million references preserve source time and full preview coverage',async()=>{
 assert.equal(e.cases.length,20);assert.equal(e.fullPreview,true);assert(e.duration>615&&e.duration<616);assert.equal(e.previewDuration,e.duration);
 assert.match(e.preference,/整体B镜与包装配合/);assert.match(e.preference,/帮助理解的图解包装/);assert.match(e.preference,/综艺花字与人物反应/);
 for(const c of e.cases){assert(c.start>=0&&c.end>c.start&&c.end<=e.duration);await access(new URL(c.image,root));for(const f of c.visualAnnotations.evidenceFrames){assert(f.time>=c.start&&f.time<c.end);await access(new URL(f.image,root));}}
});
test('purpose search retrieves costs, workflow evidence and reactions',()=>{
 for(const [query,purpose,id] of [['租金','explain','two-million-c06'],['逐帧','process','two-million-c17'],['汗滴','fun','two-million-c18'],['一人四岗','introduce','two-million-c09']])assert(Search.search(search.entries,{query,purpose}).some(x=>x.entry.id===id),query);
});
test('online report uses only the approved derivative and preserves analysis limits',async()=>{
 const d=JSON.parse(await readFile(new URL('reports/two-million/shots.json',root),'utf8'));
 assert.deepEqual(d.media.map(x=>x.src),['preview-web.mp4']);assert.equal(d.shots.length,172);assert.equal(e.prompts.length,13);
 assert.match(e.audioStatus,/未实际听辨/);assert(e.notes.every(x=>x.title&&x.text));
 const html=await readFile(new URL(e.report,root),'utf8');assert(!html.includes('/Users/sun/'));assert.match(html,/返回满的片库/);assert(!/src="source-original\.mp4"/.test(html));
});
