from pathlib import Path
import json,re,sys
site=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path('.')
patch=json.loads((site/'references/creative-three-integration.json').read_text())
p=site/'archive-loader.js';s=p.read_text();needle="'entries/creative-three.json'"
if needle not in s:
 s,n=re.subn(r'(const entryPaths = \[[^\n]*)(\];)',lambda m:m[1]+', '+needle+m[2],s,count=1);assert n==1;p.write_text(s)
p=site/'index.html';s=p.read_text();s,n=re.subn(r'archive-loader\.js\?v=[^"\s]+','archive-loader.js?v=20261206-creative-three',s,count=1);assert n==1;p.write_text(s)
p=site/'references/search-purpose-editorial.json';j=json.loads(p.read_text());j['records'].update(patch['purposeRecords']);p.write_text(json.dumps(j,ensure_ascii=False,indent=2)+'\n')
p=site/'references/dimension-editorial.tsv';lines=[l for l in p.read_text().splitlines() if not l.startswith('creative-three-c')];p.write_text('\n'.join(lines).rstrip()+'\n'+'\n'.join(patch['editorial'])+'\n')
p=site/'scripts/build-dimension-summary.mjs';s=p.read_text();needle="'references/creative-three-groups.json'"
if needle not in s:
 old="'references/dark-deco-groups.json'";assert s.count(old)==2;s=s.replace(old,old+','+needle)
 marker=' records.push(r);';assert s.count(marker)==1;s=s.replace(marker," if(f.id==='creative-three'){r.evidence="+json.dumps(patch['basis'],ensure_ascii=False)+";r.range='原片同轴参考区间；86回看单元非摄影硬切穷尽数';r.pending='实时连续动态、精确缓动与引用来源待核；不分析声音';r.editorialStatus='source_pts_sequence_reviewed_realtime_pending';}\n"+marker);p.write_text(s)
p=site/'README.md';s=p.read_text()
if '## 视频质感｜包装、节奏与B镜' not in s:p.write_text(s.rstrip()+'\n\n## 视频质感｜包装、节奏与B镜\n《3个提升视频质感必备创意短片》186.64秒完整640×480轻量预览、22组视觉参考、86个测量回看单元、11项分析与7份提示词。重点为情境B镜、章节大字、统一引用框、网格解释、低密度停留与黑白过程蒙太奇。同步全部作品、表达目的、十二维和GPT读取索引。原片不公开，不分析声音；实时连续动态与精确缓动待核。\n')
print('Integrated creative-three catalogue and reference entry points.')
