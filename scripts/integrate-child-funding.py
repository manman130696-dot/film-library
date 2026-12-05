from pathlib import Path
import json,sys
SITE=Path(sys.argv[1]).resolve()if len(sys.argv)>1 else Path(__file__).resolve().parent/'site'
def read(p):return json.loads(p.read_text())
def save(p,v):p.write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
patch=read(SITE/'references/child-funding-integration.json')
p=SITE/'archive-loader.js';s=p.read_text();needle="'entries/child-funding.json'"
if needle not in s:
    import re
    s,n=re.subn(r'(const entryPaths = \[[^\n]*)(\];)',lambda m:m[1]+', '+needle+m[2],s,count=1);assert n==1;p.write_text(s)
p=SITE/'entries/cognition-gap.json';d=read(p)
relation=dict(id='child-funding',relationship='风格相近；用户推测可能同作者，身份待核实',url='index.html?video=child-funding')
d['relatedWorks']=[x for x in d.get('relatedWorks',[])if x['id']!='child-funding']+[relation]
d['notes']=[x for x in d.get('notes',[])if x['title']!='与《8岁融资200万？》的风格对照']+[dict(title='与《8岁融资200万？》的风格对照',text='共同使用灰阶折面人物、短标签逐项加入和关系图解。本片深蓝与红色重点、阶段轴更突出；新片黑灰舞台、荧光绿、电脑窗口与手机遮挡更突出。作者关系为用户推测，待核实。')]
d['tags']=list(dict.fromkeys(d['tags']+['风格对照：8岁融资200万']))
save(p,d)
p=SITE/'references/search-purpose-editorial.json';d=read(p);d['records'].update(patch['purposeRecords']);save(p,d)
p=SITE/'references/dimension-editorial.tsv';lines=[line for line in p.read_text().splitlines()if not line.startswith('child-funding-c')];p.write_text('\n'.join(lines).rstrip()+'\n'+'\n'.join(patch['editorial'])+'\n')
p=SITE/'scripts/build-dimension-summary.mjs';s=p.read_text();needle="'references/child-funding-groups.json'"
if needle not in s:
    old="'references/death-pepper-groups.json'";assert s.count(old)==2;s=s.replace(old,old+','+needle)
    marker=' records.push(r);';assert s.count(marker)==1
    s=s.replace(marker," if(f.id==='child-funding'){r.evidence="+json.dumps(patch['basis'],ensure_ascii=False)+";r.range='原片同轴参考区间；复合段不等于摄影硬切';r.pending='连续实时播放、精确缓动与作者关系待核；声音不分析';r.editorialStatus='source_frames_reviewed';}\n"+marker)
    p.write_text(s)
p=SITE/'README.md';s=p.read_text()
if '## 8岁融资200万：包装动效与B镜'not in s:p.write_text(s.rstrip()+'\n\n## 8岁融资200万：包装动效与B镜\n新增241.633秒完整360×640轻量预览，17组参考、48个复合回看段、12项拆解与20份提示词。全部作品、表达目的搜索、十二维与读取索引同步；与《认知差》双向关联风格，作者关系待核实。原片不公开；画面采样已复核，连续实时播放与精确缓动待核。\n')
# 清单增加后，从源索引核对数量；保留既有逐条分类、链接和唯一性断言。
p=SITE/'.github/scripts/check_dimension_summary.mjs';s=p.read_text()
if 'const sourceFilms='not in s:
    import re
    marker='const linked=new Set();'
    setup="const sourceIndex=JSON.parse(await read('read/index.json'));\nconst sourceFilms=await Promise.all(sourceIndex.films.map(f=>read(`read/films/${f.id}.json`).then(JSON.parse)));\nconst sourceCases=sourceFilms.flatMap(f=>f.cases);\nconst sourceEditorials=sourceCases.filter(c=>c.kind!=='palette');\nconst sourcePaletteWindows=sourceCases.filter(c=>c.kind==='palette').reduce((n,c)=>n+c.palette.groups.length,0);\n"
    s=re.sub(r'assert.equal\(s.coverage.length,\d+\);',"assert.equal(s.coverage.length,sourceIndex.films.length);",s)
    # 先声明源清单，再使用。
    line='assert.equal(s.coverage.length,sourceIndex.films.length);'
    s=s.replace(line,setup+line)
    s=re.sub(r'assert.equal\(s.coverage.reduce\(\(n,f\)=>n\+f.caseCount,0\),\d+\);','assert.equal(s.coverage.reduce((n,f)=>n+f.caseCount,0),sourceCases.length);',s)
    s=re.sub(r'assert.equal\(paletteWindows.length,\d+\);','assert.equal(paletteWindows.length,sourcePaletteWindows);',s)
    s=re.sub(r'assert.equal\(m.records.length,\d+\);','assert.equal(m.records.length,sourceCases.length+sourcePaletteWindows+2);',s)
    s=re.sub(r'assert.equal\(reviewed.length,\d+\);','assert.equal(reviewed.length,sourceEditorials.length);',s)
    s=re.sub(r'assert.equal\(new Set\(reviewed.map\(r=>r.prompt\)\).size,\d+\);','assert.equal(new Set(reviewed.map(r=>r.prompt)).size,sourceEditorials.length);',s)
    s=re.sub(r'console.log\(`PASS:.*?`\);',"console.log(`PASS: ${sourceCases.length} source cases, ${sourceEditorials.length} individual editorials, ${sourcePaletteWindows} palette windows; classifications, timing and source links checked.`);",s)
    p.write_text(s)
print('Integrated child-funding into catalogue, style relation, purpose search and dimensions.')
