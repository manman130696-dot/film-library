import hashlib,io,json,re,stat,zipfile,sys,subprocess
from pathlib import Path
temp=Path('.cat-king-1217')
def read(p):return Path(p).read_text()
def obj(p):return json.loads(read(p))
def write(p,s):Path(p).write_text(s)
def fmt(o,indent=None):return json.dumps(o,ensure_ascii=False,indent=indent,separators=None if indent else (',',':'))
def dump(p,o):write(p,fmt(o,2)+'\n')
def sha(b):return hashlib.sha256(b).hexdigest()
def verify(b,sig):assert [len(b),sha(b)]==sig
def patch(p,a,b):
 s=read(p)
 assert a in s,(p,a)
 write(p,s.replace(a,b))
m=obj(temp/'manifest.json')
parts=[]
for i,sig in enumerate(m['parts']):
 b=(temp/('part%02d'%i)).read_bytes()
 verify(b,sig)
 parts.append(b)
blob=b''.join(parts)
assert sha(blob)==m['sha']=='2956b8f12cd25813cf380857f2f44d3ba581ffe070c37cff872db6eae423fd76'
with zipfile.ZipFile(io.BytesIO(blob)) as z:
 assert sorted(z.namelist())==sorted(m['files'])
 for f in z.infolist():
  name=f.filename
  assert re.fullmatch(r'entries/cat-king\.json|reports/cat-king/(?:(?:frames|evidence|portraits)/[\w-]+\.jpg|[\w-]+\.(?:json|md|html|txt)|preview-web\.mp4)',name)
  assert not stat.S_ISLNK(f.external_attr>>16)
  p=Path(name)
  assert not p.exists() and p.resolve().is_relative_to(Path.cwd())
  b=z.read(f)
  verify(b,m['files'][name])
  p.parent.mkdir(exist_ok=True,parents=True)
  p.write_bytes(b)
for f in ['shots-report.html','shots.json']:
 patch('reports/cat-king/'+f,'960×540 · H.264 / AAC','640×360 · H.264 静音')
d=obj(temp/'data.json')
entry='entries/cat-king.json'
a=obj(entry)
assert len(a['cases'])==19 and len(a['shots'])==71 and a['duration']==163.7
for c in a['cases']:
 assert Path(c['image']).is_file() and 0<=c['start']<c['end']<=a['duration']
 for ev in c['visualAnnotations']['evidenceFrames']:
  assert c['start']<=ev['time']<=c['end'] and Path(ev['image']).exists()
  assert len(c['visualAnnotations']['dimensions'])>0
 for dim in c['visualAnnotations']['dimensions']:
  if c['id'][-2:] in ['08','15','16','19'] and dim['key']=='animation':dim['description']=c['motion']
dump(entry,a)
assert entry not in read('archive-loader.js')
patch('archive-loader.js',"'entries/ace-beijing.json'","'entries/ace-beijing.json', 'entries/cat-king.json'")
patch('archive-loader.js',"data.updatedAt = '2026-12-16'","data.updatedAt = '2026-12-17'")
for p in ['index.html','dimensions.html']:patch(p,'20261216-market-show','20261217-cat-king')
patch('creative-transfer.html','20261217e','20261217-cat-king')
p='references/dimension-editorial.tsv'
write(p,read(p).rstrip('\n')+'\n'+'\n'.join(d['lines'])+'\n')
p='references/search-purpose-editorial.json'
o=obj(p)
o['records'].update(d['search'])
dump(p,o)
for di,gr in d['groups'].items():
 p='references/collections/dimension-'+di+'.json'
 o=obj(p)
 for ix,ns in gr.items():
  g=o['groups'][int(ix)]
  g['ids'].extend('cat-king-c%02d'%n for n in ns)
 o['updatedAt']='2026-12-17'
 dump(p,o)
p='scripts/build-dimension-summary.mjs'
patch(p,"if(f.id==='ace-beijing')","if(['ace-beijing','cat-king'].includes(f.id))")
def run(*args):subprocess.run(['node',*args],check=True)
for script in ['reading-index','dimension-summary','reference-search']:run('scripts/build-'+script+'.mjs')
run('scripts/check-creative-transfer.mjs','--pending')
index=obj('read/index.json')
film=next(x for x in index['films'] if x['id']=='cat-king')
assert len(film['cases'])==19 and film['visual_annotation_count']==19
p='creative-transfer-data.js'
t=json.loads(read(p).strip().split('=',1)[1].rstrip(';'))
t.update(date='2026-12-17',source=sys.argv[1],sourceDigest=index['source_digest'])
t['coverage'].insert(0,dict(id=film['id'],title=film['title'],count=19))
q='creative-transfer-extensions.js'
prefix,old=read(q).split('window.CREATIVE_EXTENSIONS = ',1)
ex=json.loads(old.strip().rstrip(';'))
for r in d['records']:
 c=a['cases'][r.pop('n')-1]
 k=c['id']
 assert k not in ex['entries']
 ex['entries'][k]={key:r.pop(key) for key in ['extensions','tags']}
 samples=r.pop('samples')
 assert c['start']<=min(samples)<max(samples)<=c['end']
 t['cases'].append(dict(id=k,filmId='cat-king',caseId=k,recordId=k,archiveTitle=c['title'],source='read/films/cat-king.html#'+k,viewer='index.html?video=cat-king&case='+k,image=c['image'],video=a['preview'],start=c['start'],end=c['end'],to=c['end'],review=dict(batch=4,round=1,samples=samples,notes='同源全片抽样，另以 0.2 秒间隔核对本段关键动作与图层。公开预览静音。',group='综艺包装与B镜'),observed=r.pop('observed'),creativeTransfer=dict(decision='保留',cross_topic='可跨题材',criteria=['巧妙表达','画面叙事'],**r),**{'from':c['start']}))
write(p,'window.CREATIVE_TRANSFER='+fmt(t)+';\n')
write(q,prefix+'window.CREATIVE_EXTENSIONS = '+fmt(ex,2)+';\n')
for script in ['reading-index','dimension-summary','reference-search']:run('scripts/build-'+script+'.mjs','--check')
run('--test','tests/reading-index.test.mjs','tests/reference-search.test.mjs')
run('scripts/check-creative-transfer.mjs')
run('scripts/check-creative-mixes.mjs')
for p in ['read/references.json','read/reference-index.json','dimensions-data.js','reference-search-data.js']:
 s=read(p)
 assert all(c['id'] in s for c in a['cases']),p
