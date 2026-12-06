from pathlib import Path
import json,re,sys
SITE=Path(sys.argv[1]).resolve()if len(sys.argv)>1 else Path(__file__).resolve().parent/'site'
patch=json.loads((SITE/'references/if-discovered-integration.json').read_text())
p=SITE/'archive-loader.js';s=p.read_text();needle="'entries/if-discovered.json'"
if needle not in s:
 s,n=re.subn(r'(const entryPaths = \[[^\n]*)(\];)',lambda m:m[1]+', '+needle+m[2],s,count=1);assert n==1;p.write_text(s)
p=SITE/'index.html';s=p.read_text();s,n=re.subn(r'archive-loader\.js\?v=[^"\s]+','archive-loader.js?v=20261206-if-discovered',s,count=1);assert n==1;p.write_text(s)
p=SITE/'references/search-purpose-editorial.json';d=json.loads(p.read_text());d['records'].update(patch['purposeRecords']);p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
p=SITE/'references/dimension-editorial.tsv';lines=[l for l in p.read_text().splitlines()if not l.startswith('if-discovered-c')];p.write_text('\n'.join(lines).rstrip()+'\n'+'\n'.join(patch['editorial'])+'\n')
p=SITE/'scripts/build-dimension-summary.mjs';s=p.read_text();needle="'references/if-discovered-groups.json'"
if needle not in s:
 old="'references/dark-deco-groups.json'";assert s.count(old)==2;s=s.replace(old,old+','+needle)
 marker=' records.push(r);';assert s.count(marker)==1;s=s.replace(marker," if(f.id==='if-discovered'){r.evidence="+json.dumps(patch['basis'],ensure_ascii=False)+";r.range='原片同轴参考区间；回看单元不等于摄影硬切';r.pending='连续实时播放和精确缓动待核；不分析声音';r.editorialStatus='source_sequence_reviewed_realtime_pending';}\n"+marker);p.write_text(s)
p=SITE/'README.md';s=p.read_text()
if '## 如果被发现｜整片创意' not in s:p.write_text(s.rstrip()+'\n\n## 如果被发现｜整片创意\n7分36秒完整轻量预览、19组创意参考、146个回看单元、13项分析与9份提示词。按整片创意、桌面叙事、产品拟人、职场反差、群体共创与首尾回扣整理，接入全部作品、表达目的、十二维和读取索引。原片不公开，声音不分析；连续实时播放与精确缓动待核。\n')
print('Integrated if-discovered catalogue entry points.')

