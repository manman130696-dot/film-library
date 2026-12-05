from pathlib import Path
import json,re,sys
root=Path(sys.argv[1])if len(sys.argv)>1 else Path(__file__).resolve().parent/'site'
p=root/'archive-loader.js';s=p.read_text()
if "archive-bootstrap.json"not in s:
    start=s.index("  const response = await fetch(new URL('film-library-public/index.html'")
    end=s.index('  for (const video of data.videos)',start)
    s=s[:start]+"""  const response = await fetch(new URL('archive-bootstrap.json', document.baseURI));
  if (!response.ok) throw new Error('Archive bootstrap HTTP ' + response.status);
  const bootstrap = await response.json();
  const data = bootstrap.data;
  const prompts = bootstrap.prompts;
  const assets = bootstrap.assets;
"""+s[end:]
    p.write_text(s)
p=root/'index.html';s=p.read_text();s,n=re.subn(r'archive-loader\.js\?v=[^"\s]+','archive-loader.js?v=20261205-child-funding-fast',s,count=1);assert n==1;p.write_text(s)
print('Homepage bootstrap excludes obsolete inline video payloads; archived observations and image bytes remain unchanged.')
