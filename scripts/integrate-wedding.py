from pathlib import Path
import json,re,sys
SITE=Path(sys.argv[1]).resolve()if len(sys.argv)>1 else Path(__file__).resolve().parent/'site'
def read(p):return json.loads(p.read_text())
def save(p,v):p.write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
patch=read(SITE/'references/wedding-integration.json')
p=SITE/'archive-loader.js';s=p.read_text();needle="'entries/wedding.json'"
if needle not in s:
 s,n=re.subn(r'(const entryPaths = \[[^\n]*)(\];)',lambda m:m[1]+', '+needle+m[2],s,count=1);assert n==1;p.write_text(s)
p=SITE/'index.html';s=p.read_text();s,n=re.subn(r'archive-loader\.js\?v=[^"\s]+','archive-loader.js?v=20261205-wedding',s,count=1);assert n==1;p.write_text(s)
p=SITE/'references/search-purpose-editorial.json';d=read(p);d['records'].update(patch['purposeRecords']);save(p,d)
p=SITE/'references/dimension-editorial.tsv';lines=[l for l in p.read_text().splitlines()if not l.startswith('wedding-c')];p.write_text('\n'.join(lines).rstrip()+'\n'+'\n'.join(patch['editorial'])+'\n')
p=SITE/'scripts/build-dimension-summary.mjs';s=p.read_text();needle="'references/wedding-groups.json'"
if needle not in s:
 old="'references/child-funding-groups.json'";assert s.count(old)==2;s=s.replace(old,old+','+needle)
 marker=' records.push(r);';assert s.count(marker)==1;s=s.replace(marker," if(f.id==='wedding'){r.evidence="+json.dumps(patch['basis'],ensure_ascii=False)+";r.range='源时间同轴参考区间；回看段含部分次级换画';r.pending='连续实时播放、精确缓动及网页交互待核；本次不分析声音';r.editorialStatus='source_sequence_reviewed_realtime_pending';}\n"+marker);p.write_text(s)
p=SITE/'README.md';s=p.read_text()
if '## 婚礼｜审美与综艺包装'not in s:p.write_text(s.rstrip()+'\n\n## 婚礼｜审美与综艺包装\n235.533秒完整轻量预览、227回看段（非摄影硬切穷尽数）、28组可检索参考、28份提示词。同步全部作品、表达目的搜索、十二维及读取索引。全片0.5秒PTS采样与重点序列已观察；连续实时播放和网页交互待验收，声音不分析。原片1440×1080不发布。\n')
print('Integrated wedding into catalogue, purpose search and dimensions.')
