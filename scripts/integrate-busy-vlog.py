from pathlib import Path
import json,re,sys
site=Path(sys.argv[1])if len(sys.argv)>1 else Path(__file__).resolve().parents[1]
ID='busy-vlog';patch=json.loads((site/f'references/{ID}-integration.json').read_text())
p=site/'archive-loader.js';s=p.read_text();needle=f"'entries/{ID}.json'"
if needle not in s:
 s,n=re.subn(r'(const entryPaths = \[[^\n]*)(\];)',lambda m:m[1]+', '+needle+m[2],s,count=1);assert n==1
p.write_text(s)
p=site/'index.html';s=p.read_text();s,n=re.subn(r'archive-loader\.js\?v=[^"\s]+','archive-loader.js?v=20261208-busy-vlog',s,count=1);assert n==1;p.write_text(s)
p=site/'references/search-purpose-editorial.json';d=json.loads(p.read_text());d['records'].update(patch['purposeRecords']);p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
p=site/'references/dimension-editorial.tsv';lines=[l for l in p.read_text().splitlines()if not l.startswith(ID+'-c')];p.write_text('\n'.join(lines).rstrip()+'\n'+'\n'.join(patch['editorial'])+'\n')
p=site/'scripts/build-dimension-summary.mjs';s=p.read_text();needle=f"'references/{ID}-groups.json'"
if needle not in s:
 old="'references/sleepless72-groups.json'";assert s.count(old)==2;s=s.replace(old,old+','+needle)
if "if(f.id==='busy-vlog')"not in s:
 marker=' records.push(r);';assert s.count(marker)==1
 s=s.replace(marker," if(f.id==='busy-vlog'){r.evidence="+json.dumps(patch['basis'],ensure_ascii=False)+";r.range='本次原片视觉任务区间；允许跨候选回看单元，非硬切计数';r.pending='正常速连续审看与精确缓动待核；声音不分析';r.editorialStatus='source_frames_reviewed_realtime_pending';}\n"+marker)
p.write_text(s)
p=site/'README.md';s=p.read_text()
if '## 忙里偷点闲'not in s:p.write_text(s.rstrip()+'\n\n## 忙里偷点闲 · Vlog综艺效果\n\n'+patch['summary']+'\n完整241.2秒、640×360轻量预览，24组综艺/B镜参考与适配提示词、136张回看单元代表帧及72张参考截图。已核对全片稀疏源帧与重点顺序帧，正常速连续审看和精确缓动待核；声音不分析。高清原片不公开。同步全部作品、十二维、表达目的搜索和GPT读取索引。\n')
print('Integrated 24 Busy Vlog variety references.')
