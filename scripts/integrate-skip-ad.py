from pathlib import Path
import json,re,sys
site=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[1]
ID='skip-ad';patch=json.loads((site/f'references/{ID}-integration.json').read_text())
p=site/'archive-loader.js';s=p.read_text();needle=f"'entries/{ID}.json'"
if needle not in s:
 s,n=re.subn(r'(const entryPaths = \[[^\n]*)(\];)',lambda m:m[1]+', '+needle+m[2],s,count=1);assert n==1
p.write_text(s)
p=site/'index.html';s=p.read_text();s,n=re.subn(r'archive-loader\.js\?v=[^"\s]+','archive-loader.js?v=20261208-skip-ad',s,count=1);assert n==1;p.write_text(s)
p=site/'references/search-purpose-editorial.json';d=json.loads(p.read_text());d['records'].update(patch['purposeRecords']);p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
p=site/'references/dimension-editorial.tsv';lines=[l for l in p.read_text().splitlines()if not l.startswith(ID+'-c')];p.write_text('\n'.join(lines).rstrip()+'\n'+'\n'.join(patch['editorial'])+'\n')
p=site/'scripts/build-dimension-summary.mjs';s=p.read_text();needle=f"'references/{ID}-groups.json'"
if needle not in s:
 old="'references/tuscany-groups.json'";assert s.count(old)==2;s=s.replace(old,old+','+needle)
if "if(f.id==='skip-ad')"not in s:
 marker=' records.push(r);';assert s.count(marker)==1
 s=s.replace(marker," if(f.id==='skip-ad'){r.evidence="+json.dumps(patch['basis'],ensure_ascii=False)+";r.range='已保存分析的视觉任务区间，允许局部重叠；非摄影硬切统计';r.pending='正常速连续审看与精确缓动待核；声音不分析';r.editorialStatus='archived_analysis_with_publication_source_frames';}\n"+marker)
p.write_text(s)
p=site/'README.md';s=p.read_text()
if '## 帮忙跳过广告'not in s:p.write_text(s.rstrip()+'\n\n## 帮忙跳过广告\n\n'+patch['summary']+'\n完整342.166667秒、478×640轻量预览，35组包装/B镜参考与对应提示词、105张真实源帧。同步全部作品、十二维、表达目的搜索和GPT读取索引。与992.7秒的《跳跳广告》是不同作品，使用独立skip-ad编号。沿用已保存分析；正常速连续审看和精确缓动待核，不分析声音。高清原片不公开。\n')
print('Integrated 35 Skip Ad references.')

