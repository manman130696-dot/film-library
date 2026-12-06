from pathlib import Path
import json,re,sys
SITE=Path(sys.argv[1]).resolve()if len(sys.argv)>1 else Path(__file__).resolve().parent/'site'
patch=json.loads((SITE/'references/decameron-integration.json').read_text())
p=SITE/'archive-loader.js';s=p.read_text();needle="'entries/decameron.json'"
if needle not in s:
 s,n=re.subn(r'(const entryPaths = \[[^\n]*)(\];)',lambda m:m[1]+', '+needle+m[2],s,count=1);assert n==1;p.write_text(s)
p=SITE/'index.html';s=p.read_text();s,n=re.subn(r'archive-loader\.js\?v=[^"\s]+','archive-loader.js?v=20261206-decameron',s,count=1);assert n==1;p.write_text(s)
p=SITE/'references/search-purpose-editorial.json';d=json.loads(p.read_text());d['records'].update(patch['purposeRecords']);p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
p=SITE/'references/dimension-editorial.tsv';lines=[l for l in p.read_text().splitlines()if not l.startswith('decameron-c')];p.write_text('\n'.join(lines).rstrip()+'\n'+'\n'.join(patch['editorial'])+'\n')
p=SITE/'scripts/build-dimension-summary.mjs';s=p.read_text();needle="'references/decameron-groups.json'"
if needle not in s:
 old="'references/wedding-groups.json'";assert s.count(old)==2;s=s.replace(old,old+','+needle)
 marker=' records.push(r);';assert s.count(marker)==1;s=s.replace(marker," if(f.id==='decameron'){r.evidence="+json.dumps(patch['basis'],ensure_ascii=False)+";r.range='已保存分析的原片同轴参考区间；非摄影硬切边界';r.pending='连续实时动态审看与精确缓动待核；不分析声音；画内事实未经外部核验';r.editorialStatus='archived_analysis_and_publication_frames_reviewed';}\n"+marker);p.write_text(s)
p=SITE/'README.md';s=p.read_text()
if '## 十日谈｜访谈B镜、包装与配色'not in s:p.write_text(s.rstrip()+'\n\n## 十日谈｜访谈B镜、包装与配色\n826.260秒完整640×360轻量预览，24组已保存分析的参考卡与适配建议、48张源PTS代表帧。同步全部作品、用途搜索、十二维及直接读取索引。本机3840×2160原片不上传。连续动态审看和精确缓动仍待核验，不分析声音。\n')
print('Integrated decameron into catalogue, purpose search and dimensions.')
