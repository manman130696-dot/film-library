import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import Search from '../reference-search.js';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFile(path.join(root,p),'utf8');
const SITE='https://manman130696-dot.github.io/film-library/';
const absolute=p=>p?new URL(p,SITE).href:null;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const page=await read('dimensions.html');
const script=page.match(/<script>\s*([\s\S]*?)<\/script>/)[1];
const context=vm.createContext({});
vm.runInContext(await read('dimensions-data.js')+'\n'+script.slice(0,script.indexOf('const $='))+'\nglobalThis.model=MODEL;',context);
const model=JSON.parse(JSON.stringify(context.model));
const editorial=JSON.parse(await read('references/search-purpose-editorial.json'));
const records=model.records.filter(r=>!r.childRecordIds);
assert.deepEqual(Object.keys(editorial.records).sort(),records.map(r=>r.id).sort(),'Review purposes for every searchable record');
const entries=records.map(r=>{
  const e=editorial.records[r.id];
  assert(e.purposes.length&&new Set(e.purposes).size===e.purposes.length&&e.purposes.every(id=>Search.purposes.some(p=>p.id===id)),`Invalid purposes: ${r.id}`);
  assert(e.materials&&e.basis,`Missing adaptation conditions or purpose basis: ${r.id}`);
  const memberships=model.groups.flatMap((gs,di)=>gs.filter(g=>g.ids.includes(r.id)).map(g=>({dimension:model.directions[di].name,method:g.name})));
  const playable=!!r.video&&r.previewCoversRange===true;
  return {id:r.id,film_id:r.filmId||null,case_id:r.caseId||null,title:r.title,work:r.work,
    source_range:{label:r.time,note:r.range,start:r.type==='image'?null:r.start??null,end:r.type==='image'?null:r.end??null},
    purpose_ids:e.purposes,purpose_labels:e.purposes.map(id=>Search.purposes.find(p=>p.id===id).label),
    purpose_basis:{kind:'editorial_inference_from_archived_record',text:e.basis},
    observation:r.description,understanding:r.understand,scene:r.scene,fun:r.fun,visual_observations:r.observations,
    dimensions:[...new Set(memberships.map(x=>x.dimension))],methods:memberships.map(x=>x.method),
    suggested_materials:{kind:'new_work_suggestion',text:e.materials},search_aliases:e.aliases||[],
    thumbnail_url:absolute(r.image||(r.type==='image'?'style-references/landmark-postcards/reference-01.jpg':'')),
    detail_url:absolute('dimensions.html#/record/'+r.id),source_url:absolute(r.source),film_viewer_url:absolute(r.playback),
    playback:{available:playable,video_url:playable?absolute(r.video):null,start:playable?(r.playbackStart??r.start):null,end:playable?(r.playbackEnd??r.end):null,preview_covers_range:r.previewCoversRange??null,note:r.type==='image'?'静态样本；不据此推断原片运动。':playable?'视频按文件内时间播放；原片定位时间另列。':'站内视频未确认覆盖完整范围；以截图和归档记录为准。'},
    ...(r.companion?{companion:r.companion}:{}),
    evidence:r.evidence,pending:r.pending,prompt_available:!r.noPrompt&&!!r.prompt};
});
const digest=createHash('sha256');
for(const p of ['dimensions-data.js','references/search-purpose-editorial.json','reference-search.js','scripts/build-reference-search.mjs'])digest.update(p+'\0'+await read(p));
// Travel sample data lives in the existing page; avoid making the rest of its UI a data dependency.
digest.update(JSON.stringify(model.records.find(r=>r.id==='travel-card')));
const data={schema_version:1,title:'片库 · 按表达目的查片段',source_digest:digest.digest('hex'),
  scope:'既有片段、独立配色色组与静态技巧样本；用途是基于归档记录的编辑判断，新作素材条件另行标注。本次未重新审看全部原片。',
  usage:['先按表达目的和关键词选候选，再读 detail_url 或 source_url 核对；不要求题材相同。','purpose_basis 是用途判断，observation 是沿用的归档描述，suggested_materials 是新作建议。','source_range 是原片位置；playback.start/end 是视频文件内位置，不能混用。','单张截图不能证明动态；无匹配就说明，不把一个参考衍生的方向当成多个原片案例。'],
  purpose_definitions:Search.purposes,entry_count:entries.length,entries};
const json=JSON.stringify(data,null,2)+'\n';
const compact={schema_version:1,title:data.title,source_digest:data.source_digest,scope:data.scope,usage:data.usage,purpose_definitions:data.purpose_definitions,entry_count:entries.length,
  entries:entries.map(e=>({id:e.id,title:e.title,work:e.work,case_id:e.case_id,purpose_ids:e.purpose_ids,scene:e.scene,dimensions:e.dimensions,search_aliases:e.search_aliases,
    source_details_json:absolute(e.film_id==='landmark-postcards'?'read/resources/landmark-postcards.json':'read/films/'+e.film_id+'.json'),detail_url:e.detail_url}))};
const html='<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>按表达目的查片段 · 满的片库</title><link rel="stylesheet" href="styles.css"></head><body><header><a href="index.html">片库读取目录</a><a href="../dimensions.html#/search">搜索与筛选</a></header><main><h1>按表达目的查片段</h1><p>'+esc(data.scope)+'</p><p>'+entries.length+' 份独立参考 · <a href="references.json">结构化片段索引 JSON</a></p><p>'+Search.purposes.map(p=>'<a href="../dimensions.html#/search?purpose='+p.id+'">'+esc(p.label)+'</a>').join(' · ')+'</p>'+entries.map(e=>'<article id="'+esc(e.id)+'"><h2><a href="'+esc(e.detail_url)+'">'+esc(e.title)+'</a></h2><p>'+esc(e.work)+' · '+esc(e.source_range.label)+'</p><p>表达目的：'+esc(e.purpose_labels.join(' / '))+'</p><p>用途判断依据：'+esc(e.purpose_basis.text)+'</p><p>原有归档做法：'+esc(e.observation)+'</p><p>适用场景：'+esc(e.scene)+'</p><p>帮助理解：'+esc(e.understanding)+'</p><p>新作素材建议：'+esc(e.suggested_materials.text)+'</p><p>十二维：'+esc(e.dimensions.join(' / '))+'</p><p>'+esc(e.evidence)+'</p><p>'+esc(e.playback.note)+'</p><p><a href="'+esc(e.detail_url)+'">查看片段与提示词</a> · <a href="'+esc(e.source_url)+'">来源分析</a></p></article>').join('')+'</main></body></html>\n';
const files=new Map([['read/reference-index.json',JSON.stringify(compact)+'\n'],['read/references.json',json],['read/references.html',html],['reference-search-data.js','// Generated by scripts/build-reference-search.mjs.\nconst REFERENCE_SEARCH_DATA='+JSON.stringify(data)+';\n']]);
for(const [name,content]of files){if(process.argv.includes('--check'))assert.equal(await read(name),content,'Reference search data is stale: '+name);else await writeFile(path.join(root,name),content)}
console.log(`Reference search: ${entries.length} unique entries, ${Search.purposes.length} purposes; JSON, HTML and website data match.`);
