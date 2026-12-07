from pathlib import Path
import json,re,sys
site=Path(sys.argv[1])if len(sys.argv)>1 else Path(__file__).parent/'site';ID='india-gold';patch=json.loads((site/f'references/{ID}-integration.json').read_text())
p=site/'archive-loader.js';s=p.read_text();needle=f"'entries/{ID}.json'"
if needle not in s:
 s,n=re.subn(r'(const entryPaths = \[[^\n]*)(\];)',lambda m:m[1]+', '+needle+m[2],s,count=1);assert n==1;p.write_text(s)
p=site/'index.html';s=p.read_text();s,n=re.subn(r'archive-loader\.js\?v=[^"\s]+','archive-loader.js?v=20261207-india-gold',s,count=1);assert n==1;p.write_text(s)
p=site/'references/search-purpose-editorial.json';d=json.loads(p.read_text());d['records'].update(patch['purposeRecords']);p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
p=site/'references/dimension-editorial.tsv';lines=[l for l in p.read_text().splitlines()if not l.startswith(ID+'-c')];p.write_text('\n'.join(lines).rstrip()+'\n'+'\n'.join(patch['editorial'])+'\n')
p=site/'scripts/build-dimension-summary.mjs';s=p.read_text();needle=f"'references/{ID}-groups.json'"
if needle not in s:
 old="'references/tim-editing-groups.json'";assert s.count(old)==2;s=s.replace(old,old+','+needle)
 marker=' records.push(r);';assert s.count(marker)==1;s=s.replace(marker," if(f.id==='india-gold'){r.evidence="+json.dumps(patch['basis'],ensure_ascii=False)+";r.range='原片同轴参考区间；500回看单元非摄影硬切穷尽数';r.pending='正常速全片连续审看、精确缓动与资料事实待核；声音不分析';r.editorialStatus='source_frames_and_sequences_reviewed_realtime_pending';}\n"+marker);p.write_text(s)
p=site/'README.md';s=p.read_text()
if '## 从消费看印度：黄金枷锁'not in s:p.write_text(s.rstrip()+'\n\n## 从消费看印度：黄金枷锁\n\n'+patch['summary']+'\n同步作品档案、十二维、表达目的搜索和GPT读取索引。原片仅本地保留，网站提供640×360完整原速轻量预览、真实截图和分析。正常速连续审看、精确缓动及片内事实待核；声音不分析。\n')
print('Integrated india-gold without replacing existing entries.')
