from pathlib import Path
import json,re,sys
site=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path('.')
patch=json.loads((site/'references/tim-editing-integration.json').read_text())
p=site/'archive-loader.js';s=p.read_text();needle="'entries/tim-editing.json'"
if needle not in s:
 s,n=re.subn(r'(const entryPaths = \[[^\n]*)(\];)',lambda m:m[1]+', '+needle+m[2],s,count=1);assert n==1;p.write_text(s)
p=site/'index.html';s=p.read_text();s,n=re.subn(r'archive-loader\.js\?v=[^"\s]+','archive-loader.js?v=20261206-tim-editing',s,count=1);assert n==1;p.write_text(s)
p=site/'references/search-purpose-editorial.json';j=json.loads(p.read_text());j['records'].update(patch['purposeRecords']);p.write_text(json.dumps(j,ensure_ascii=False,indent=2)+'\n')
p=site/'references/dimension-editorial.tsv';lines=[l for l in p.read_text().splitlines()if not l.startswith('tim-editing-c')];p.write_text('\n'.join(lines).rstrip()+'\n'+'\n'.join(patch['editorial'])+'\n')
p=site/'scripts/build-dimension-summary.mjs';s=p.read_text();needle="'references/tim-editing-groups.json'"
if needle not in s:
 old="'references/creative-three-groups.json'";assert s.count(old)==2;s=s.replace(old,old+','+needle)
 marker=' records.push(r);';assert s.count(marker)==1;s=s.replace(marker," if(f.id==='tim-editing'){r.evidence="+json.dumps(patch['basis'],ensure_ascii=False)+";r.range='源时间同轴参考区间；149为测量回看单元，非摄影硬切穷尽统计';r.pending='精确缓动与全部摄影切点未核；声音不分析';r.editorialStatus='source_pts_sequence_reviewed';}\n"+marker);p.write_text(s)
p=site/'README.md';s=p.read_text()
if '## Tim剪辑方法论'not in s:p.write_text(s.rstrip()+'\n\n## Tim剪辑方法论\n完整284.166667秒640×360同轴轻量预览、24组B镜/节奏/包装参考、149个测量回看单元、11项分析与9套报告提示词。全片源PTS帧及重点序列已核，Chrome正常速静音预览已到片尾；精确缓动与穷尽摄影切点未核，不分析声音。同步全部作品、表达目的、十二维和直接读取索引；原片不公开。\n')
print('Integrated Tim editing references.')
