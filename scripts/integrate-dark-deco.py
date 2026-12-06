from pathlib import Path
import json,re,sys
SITE=Path(sys.argv[1]).resolve()if len(sys.argv)>1 else Path(__file__).resolve().parent/'site'
patch=json.loads((SITE/'references/dark-deco-integration.json').read_text())
p=SITE/'archive-loader.js';s=p.read_text();needle="'entries/dark-deco.json'"
if needle not in s:
 s,n=re.subn(r'(const entryPaths = \[[^\n]*)(\];)',lambda m:m[1]+', '+needle+m[2],s,count=1);assert n==1;p.write_text(s)
p=SITE/'index.html';s=p.read_text();s,n=re.subn(r'archive-loader\.js\?v=[^"\s]+','archive-loader.js?v=20261206-dark-deco',s,count=1);assert n==1;p.write_text(s)
p=SITE/'references/search-purpose-editorial.json';d=json.loads(p.read_text());d['records'].update(patch['purposeRecords']);p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
p=SITE/'references/dimension-editorial.tsv';lines=[l for l in p.read_text().splitlines()if not l.startswith('dark-deco-c')];p.write_text('\n'.join(lines).rstrip()+'\n'+'\n'.join(patch['editorial'])+'\n')
p=SITE/'scripts/build-dimension-summary.mjs';s=p.read_text();needle="'references/dark-deco-groups.json'"
if needle not in s:
 old="'references/decameron-groups.json'";assert s.count(old)==2;s=s.replace(old,old+','+needle)
 marker=' records.push(r);';assert s.count(marker)==1;s=s.replace(marker," if(f.id==='dark-deco'){r.evidence="+json.dumps(patch['basis'],ensure_ascii=False)+";r.range='已保存专题分析的参考窗口；非逐帧确认切点';r.pending='完整连续动态审看与精确切点待核；不分析声音；不同资料画面分组使用';r.editorialStatus='archived_style_analysis_and_source_frame_check';}\n"+marker);p.write_text(s)
p=SITE/'README.md';s=p.read_text()
if '## Dark Deco｜视觉风格参考'not in s:p.write_text(s.rstrip()+'\n\n## Dark Deco｜视觉风格参考\n150.733秒完整360×780轻量预览、12组视觉风格参考与12张源PTS代表帧；六份母风格提示词及逐组适配建议。用户重点为视觉风格，黑红紫城市、冷暖室内、黑白与浅蓝对照资料分组使用；同步全部作品、十二维、表达目的搜索与直接读取入口。不上传1080×2338源视频，动态和切点核验边界保留，不分析声音。\n')
print('Integrated Dark Deco into all catalogue entry points.')
