from pathlib import Path
import json,re,sys
site=Path(sys.argv[1]).resolve()if len(sys.argv)>1 else Path('.')
patch=json.loads((site/'references/listening-generation-integration.json').read_text())
p=site/'archive-loader.js';s=p.read_text();needle="'entries/listening-generation.json'"
if needle not in s:
 s,n=re.subn(r'(const entryPaths = \[[^\n]*)(\];)',lambda m:m[1]+', '+needle+m[2],s,count=1);assert n==1;p.write_text(s)
p=site/'index.html';s=p.read_text();s,n=re.subn(r'archive-loader\.js\?v=[^"\s]+','archive-loader.js?v=20261206-listening-generation',s,count=1);assert n==1;p.write_text(s)
p=site/'references/search-purpose-editorial.json';j=json.loads(p.read_text());j['records'].update(patch['purposeRecords']);p.write_text(json.dumps(j,ensure_ascii=False,indent=2)+'\n')
p=site/'references/dimension-editorial.tsv';lines=[l for l in p.read_text().splitlines()if not l.startswith('listening-generation-c')];p.write_text('\n'.join(lines).rstrip()+'\n'+'\n'.join(patch['editorial'])+'\n')
p=site/'scripts/build-dimension-summary.mjs';s=p.read_text();needle="'references/listening-generation-groups.json'"
if needle not in s:
 old="'references/gravity-groups.json'";assert s.count(old)==2;s=s.replace(old,old+','+needle)
 marker=' records.push(r);';assert s.count(marker)==1;s=s.replace(marker," if(f.id==='listening-generation'){r.evidence="+json.dumps(patch['basis'],ensure_ascii=False)+";r.range='原片同轴参考区间；回看候选不是摄影硬切穷尽数';r.pending='实时连续动态与精确缓动待核；不分析声音；AI段含概念演示';r.editorialStatus='source_pts_sequence_reviewed_realtime_pending';}\n"+marker);p.write_text(s)
p=site/'README.md';s=p.read_text();heading='## 最听劝的一代：动效设计与B镜'
if heading not in s:p.write_text(s.rstrip()+'\n\n'+heading+'\n\n'+patch['summary']+'\n已接入作品、十二维、表达目的搜索与GPT读取入口。原片不公开，完整轻量预览保留原混音。连续实时观感与精确缓动待核，AI设想单独标为概念演示。\n')
print('Integrated listening-generation without replacing existing entries.')
