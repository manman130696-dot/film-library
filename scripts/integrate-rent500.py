from pathlib import Path
import json,re,sys
SITE=Path(sys.argv[1]).resolve()if len(sys.argv)>1 else Path.cwd()/'rent500-publication/site'
def read(p):return json.loads(p.read_text())
def save(p,v):p.write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
patch=read(SITE/'references/rent500-integration.json')
p=SITE/'archive-loader.js';s=p.read_text();needle="'entries/rent500.json'"
if needle not in s:
 s,n=re.subn(r'(const entryPaths = \[[^\n]*)(\];)',lambda m:m[1]+', '+needle+m[2],s,count=1);assert n==1;p.write_text(s)
p=SITE/'index.html';s=p.read_text();s,n=re.subn(r'archive-loader\.js\?v=[^"\s]+','archive-loader.js?v=20261206-rent500',s,count=1);assert n==1;p.write_text(s)
p=SITE/'references/search-purpose-editorial.json';d=read(p);d['records'].update(patch['purposeRecords']);save(p,d)
p=SITE/'references/dimension-editorial.tsv';lines=[l for l in p.read_text().splitlines()if not l.startswith('rent500-c')];p.write_text('\n'.join(lines).rstrip()+'\n'+'\n'.join(patch['editorial'])+'\n')
p=SITE/'scripts/build-dimension-summary.mjs';s=p.read_text();needle="'references/rent500-groups.json'"
if needle not in s:
 old="'references/wedding-groups.json'";assert s.count(old)==2;s=s.replace(old,old+','+needle)
 marker=' records.push(r);';assert s.count(marker)==1;s=s.replace(marker," if(f.id==='rent500'){r.evidence="+json.dumps(patch['basis'],ensure_ascii=False)+";r.range='源时间同轴参考区间；部分参考包含多镜或多资料';r.pending='全片持续动态审看、精确缓动待核；本次不分析声音';r.editorialStatus='source_sequence_reviewed';r.noPrompt=!!c.noPrompt;r.prompt=c.noPrompt?'':edit.plan+footer;r.suggestion=c.adaptation_suggestion||'';}\n"+marker);p.write_text(s)
p=SITE/'README.md';s=p.read_text()
if '## 月租500｜B镜审美与配色'not in s:p.write_text(s.rstrip()+'\n\n## 月租500｜B镜审美与配色\n1208.2秒完整640×360轻量预览，305个复合回看段；37组B镜与包装参考、6组独立配色，共43条可检索记录；19份包装适配提示词。全部作品、表达目的搜索、十二维和读取索引同步。普通实拍不生成复刻提示词。全范围PTS取样及重点序列已观察，完整动态审看与精确缓动待核；本次不分析声音。3840×2160源片不发布。\n')
p=SITE/'.github/scripts/check_dimension_summary.mjs';s=p.read_text();old="assert.equal(new Set(reviewed.map(r=>r.prompt)).size,sourceEditorials.length);"
if old in s:
 s=s.replace(old,"const promptEligible=reviewed.filter(r=>!r.noPrompt);\nassert.equal(new Set(promptEligible.map(r=>r.prompt)).size,sourceEditorials.filter(c=>!c.noPrompt).length);\nfor(const r of reviewed)if(r.noPrompt){assert.equal(r.prompt,'');assert(sourceEditorials.some(c=>c.id===r.caseId&&c.noPrompt===true),'No-prompt boundary must come from source: '+r.id);}else assert(r.prompt,'Missing packaging prompt: '+r.id);");p.write_text(s)
print('Integrated rent500 catalogue, purpose search, dimensions and reading inputs.')
