from pathlib import Path
import json,re,sys
site=Path(sys.argv[1])if len(sys.argv)>1 else Path(__file__).resolve().parents[1]
ID='latepost';patch=json.loads((site/'references/latepost-integration.json').read_text())
p=site/'archive-loader.js';s=p.read_text();needle="'entries/latepost.json'"
if needle not in s:
 s,n=re.subn(r'(const entryPaths = \[[^\n]*)(\];)',lambda m:m[1]+', '+needle+m[2],s,count=1);assert n==1
if 'const latepostLinks ='not in s:
 marker="  const homeStyleSibling =";assert s.count(marker)==1
 block="""  const latepostLinks = await (await fetch(new URL('references/latepost-related.json', document.baseURI))).json();
  for (const patch of latepostLinks.films) {
    const video = data.videos.find(v => v.id === patch.id);
    if (!video) throw new Error('Missing cross-film reference: ' + patch.id);
    video.tags = [...new Set([...(video.tags || []), '跨片对照：晚点类型'])];
    video.relatedWorks = [...(video.relatedWorks || []).filter(r => r.id !== 'latepost'), patch.related];
    video.notes = [...(video.notes || []).filter(n => n.title !== '晚点类型｜跨片包装对照'), {title:'晚点类型｜跨片包装对照',text:patch.related.relationship + '。index.html?video=latepost'}];
  }
"""
 s=s.replace(marker,block+marker)
s=re.sub(r"data.updatedAt = '[^']+';","data.updatedAt = '2026-12-10';",s);p.write_text(s)
p=site/'index.html';s=p.read_text();s,n=re.subn(r'archive-loader\.js\?v=[^"\s]+','archive-loader.js?v=20261210-latepost',s,count=1);assert n==1;p.write_text(s)
p=site/'references/search-purpose-editorial.json';d=json.loads(p.read_text());d['records'].update(patch['purposeRecords']);p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
p=site/'references/dimension-editorial.tsv';lines=[l for l in p.read_text().splitlines()if not l.startswith(ID+'-c')];p.write_text('\n'.join(lines).rstrip()+'\n'+'\n'.join(patch['editorial'])+'\n')
p=site/'scripts/build-dimension-summary.mjs';s=p.read_text();needle="'references/latepost-groups.json'"
if needle not in s:
 old="'references/busy-vlog-groups.json'";assert s.count(old)==2;s=s.replace(old,old+','+needle)
if "if(f.id==='latepost')"not in s:
 marker=' records.push(r);';assert s.count(marker)==1
 s=s.replace(marker," if(f.id==='latepost'){r.evidence="+json.dumps(patch['basis'],ensure_ascii=False)+";r.range='源PTS核对的视觉任务区间；197个检测回看单元不等同摄影镜头总数';r.pending='正常速全片连续审看、精确缓动与全部硬切待核；声音不分析';r.editorialStatus='source_pts_reviewed_realtime_pending';}\n"+marker)
p.write_text(s)
p=site/'scripts/build-reading-index.mjs';s=p.read_text()
if 'related_works: (v.relatedWorks'not in s:
 old='      categories: v.categories || [], tags: v.tags || [], preference: v.preference || \'\',';assert s.count(old)==1
 s=s.replace(old,old+"\n      related_works: (v.relatedWorks || []).map(r => ({...r, url:absolute(r.url || ('index.html?video=' + r.id))})),")
 marker='${v.cases.map(c => `<article';assert s.count(marker)==1
 related="${v.related_works?.length ? `<section><h2>相近包装与跨片对照</h2><ul>${v.related_works.map(r=>`<li><a href=\"${esc(r.url)}\">${esc(r.id)}</a>：${esc(r.relationship)}</li>`).join('')}</ul></section>` : ''}"
 s=s.replace(marker,related+marker)
p.write_text(s)
p=site/'README.md';s=p.read_text()
if '## 晚点类型｜两套解释型包装'not in s:
 p.write_text(s.rstrip()+'\n\n## 晚点类型｜两套解释型包装\n\n'+patch['summary']+'\n完整360×640原速同轴轻量预览、55组参考与提示词、197个检测回看单元、232个时间窗。源帧与重点顺序帧已核；正常速连续审看、精确缓动待核，声音不分析。按黑红漫画、黑红机制拼贴与灰白模型分段，跨片合并方法合集并双向关联《认知差》《跳跳广告》《8岁融资200万》《共同富裕》。全部作品、十二维、表达目的搜索和GPT读取索引同步，不公开本机源片。\n')
print('Integrated 55 references, four cross-film method collections and reciprocal links.')
