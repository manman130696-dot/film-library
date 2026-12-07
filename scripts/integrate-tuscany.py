from pathlib import Path
import json,re,sys
site=Path(sys.argv[1])if len(sys.argv)>1 else Path(__file__).resolve().parents[1]
ID='tuscany';patch=json.loads((site/f'references/{ID}-integration.json').read_text())
p=site/'archive-loader.js';s=p.read_text();needle=f"'entries/{ID}.json'"
if needle not in s:
    s,n=re.subn(r'(const entryPaths = \[[^\n]*)(\];)',lambda m:m[1]+', '+needle+m[2],s,count=1);assert n==1
if 'const homeStyleSibling ='not in s:
    marker='  const songmont = data.videos.find'
    assert marker in s
    s=s.replace(marker,"  const homeStyleSibling = data.videos.find(v => v.id === 'home');\n  if (homeStyleSibling) {\n    homeStyleSibling.tags = [...new Set([...homeStyleSibling.tags, '同作者：托斯卡纳'])];\n    homeStyleSibling.preference += '；用户确认《托斯卡纳》与本片同一作者、风格一致；两片的空间组装、标题与标签按各自源画面记录。';\n    homeStyleSibling.relatedVideos = [{id:'tuscany', relationship:'用户确认同作者与相同风格'}];\n  }\n"+marker,1)
p.write_text(s)
p=site/'index.html';s=p.read_text();s,n=re.subn(r'archive-loader\.js\?v=[^"\s]+','archive-loader.js?v=20261207-tuscany',s,count=1);assert n==1;p.write_text(s)
p=site/'references/search-purpose-editorial.json';d=json.loads(p.read_text());d['records'].update(patch['purposeRecords']);p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
p=site/'references/dimension-editorial.tsv';lines=[l for l in p.read_text().splitlines()if not l.startswith(ID+'-c')];p.write_text('\n'.join(lines).rstrip()+'\n'+'\n'.join(patch['editorial'])+'\n')
p=site/'scripts/build-dimension-summary.mjs';s=p.read_text();needle=f"'references/{ID}-groups.json'"
if needle not in s:
    old="'references/india-gold-groups.json'";assert s.count(old)==2;s=s.replace(old,old+','+needle)
if "if(f.id==='tuscany')"not in s:
    marker=' records.push(r);';assert s.count(marker)==1
    s=s.replace(marker," if(f.id==='tuscany'){r.evidence="+json.dumps(patch['basis'],ensure_ascii=False)+";r.range='原片同轴视觉任务区间；非摄影硬切';r.pending='正常速连续动态与精确缓动待核；声音不分析';r.editorialStatus='source_pts_sequence_reviewed_realtime_pending';}\n"+marker)
p.write_text(s)
p=site/'README.md';s=p.read_text()
if '## 托斯卡纳'in s:raise SystemExit('Tuscany already integrated')
p.write_text(s.rstrip()+'\n\n## 托斯卡纳\n\n'+patch['summary']+'\n用户确认与《纯过日子时代》同作者、风格一致；双向关联已补。同步作品入口、33组参考、十二维、表达目的搜索和GPT读取索引。只发布640×360完整轻量预览、真实截图、分析与提示词，源片不公开上传。连续动态和精确缓动仍待核；本次不分析声音。\n')
print('Integrated Tuscany and linked Pure Living Era.')
