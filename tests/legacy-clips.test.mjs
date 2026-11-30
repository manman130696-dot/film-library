import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import {loadLibrary,makeReadingFiles,SITE} from '../scripts/build-reading-index.mjs';

const source=await loadLibrary();
const {files,index}=makeReadingFiles(source);

test('every archived case and colour window has a video with a consistent original time mapping',async()=>{
  for(const f of index.films){
    const film=JSON.parse(files.get(`read/films/${f.id}.json`));
    for(const c of film.cases){
      for(const w of [c,...(c.palette?.groups||[])]){
        assert.equal(w.preview_covers_range,true,c.id);
        assert.ok(w.playback_url,c.id);
        assert.ok(Math.abs(w.playback_start+w.playback_source_start-w.start)<.001,c.id);
        assert.ok(Math.abs(w.playback_end+w.playback_source_start-w.end)<.001,c.id);
      }
    }
    for(const c of film.reference_clips){
      const bytes=await readFile(new URL('../'+c.url.slice(SITE.length),import.meta.url));
      assert.equal(createHash('sha256').update(bytes).digest('hex'),c.sha256,c.url);
      assert.ok(Math.abs(c.duration-(c.sourceEnd-c.sourceStart))<.15,c.url);
    }
  }
});

test('missing clip coverage remains unavailable instead of claiming the opening preview covers it',()=>{
  const copy=structuredClone(source);
  copy.data.videos.find(v=>v.id==='songmont').referenceClips=[];
  const result=makeReadingFiles(copy);
  const film=JSON.parse(result.files.get('read/films/songmont.json'));
  assert.equal(film.cases.find(c=>c.id==='SO02').preview_covers_range,false);
});

test('the film viewer translates original time into clip time and returns to the opening preview',async()=>{
  const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
  const jump=html.slice(html.indexOf('  function jump('),html.indexOf('  function times('));
  const elements=new Map();
  const context={URL,document:{baseURI:'https://example.test/'},selected:{id:'old',preview:'opening.mp4',previewDuration:10,fullPreview:false,duration:120,referenceClips:[{url:'clip.mp4',sourceStart:50,sourceEnd:60}]},player:{src:'https://example.test/opening.mp4',dataset:{full:'false'},readyState:1,duration:120,currentTime:0,play:()=>Promise.resolve()},asset:p=>'https://example.test/'+p,clock:String,$:id=>{if(!elements.has(id))elements.set(id,{});return elements.get(id);}};
  vm.createContext(context);vm.runInContext(jump+'\njump(52);',context);
  assert.equal(context.player.currentTime,2);
  assert.equal(context.player.src,'https://example.test/clip.mp4');
  vm.runInContext('jump(3);',context);
  assert.equal(context.player.currentTime,3);
  assert.equal(context.player.src,'https://example.test/opening.mp4');
  context.player.dataset.full='true';context.player.src='blob:local-original';
  vm.runInContext('jump(52);',context);
  assert.equal(context.player.currentTime,52);
  assert.equal(context.player.src,'blob:local-original');
});
