(function () {
  const data=REFERENCE_SEARCH_DATA, engine=ReferenceSearch;
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const asset=url=>String(url??'').replace(/^https:\/\/manman130696-dot\.github\.io\/film-library\//,'');
  const byId=new Map(data.entries.map(e=>[e.id,e]));
  let state={query:'',purpose:'',limit:12,active:false};
  function searchHash(){const p=new URLSearchParams();if(state.query)p.set('q',state.query);if(state.purpose)p.set('purpose',state.purpose);return '#/search'+(p.size?'?'+p:'');}
  const detailHref=e=>'#/record/'+e.id+'?search='+encodeURIComponent(searchHash());
  function panel(){return '<section class="reference-finder" aria-labelledby="finderTitle"><div class="finder-heading"><div><h2 id="finderTitle">按表达目的找片段</h2><p>搜索想表现的内容或具体做法，也可以先选一个用途。</p></div><a class="finder-index" href="read/references.html">全部片段资料</a></div><form id="referenceSearchForm" role="search"><label for="referenceQuery">搜索全部参考片段</label><div class="finder-input"><input id="referenceQuery" type="search" maxlength="160" autocomplete="off" placeholder="例如：想法、人物＋拼贴、时间对比"><button class="btn" type="submit">查找</button></div><p class="finder-help">支持关键词组合和常见近义表达；匹配结果需结合具体内容判断。</p></form><div class="purpose-filters" role="group" aria-label="按表达目的筛选"><button type="button" data-purpose="" aria-pressed="true">全部用途</button>'+data.purpose_definitions.map(p=>'<button type="button" data-purpose="'+p.id+'" aria-pressed="false">'+esc(p.label)+'</button>').join('')+'</div><div class="finder-examples"><span>试着找：</span><button type="button" data-example="想法">脑子里有很多奇怪的想法</button><button type="button" data-example="时间对比">比较两个时间跨度</button><button type="button" data-browse>浏览全部 '+data.entry_count+' 份参考</button></div><div id="referenceResults" hidden><div class="finder-results-heading"><p id="referenceResultCount" role="status" aria-live="polite"></p><button class="textbtn" type="button" data-clear-search>清空条件</button></div><div class="finder-cards" id="referenceCards"></div><div class="finder-empty" id="referenceEmpty" hidden><h3>没有匹配的参考片段</h3><p>可以减少一个关键词或取消用途筛选。没有合适案例时保留空结果。</p></div><button class="btn light finder-more" type="button" id="referenceMore" hidden>显示更多片段</button></div></section>';}
  function card({entry:e,matches}){
    const href=detailHref(e);
    const visual=e.playback.available?'<button class="finder-preview" type="button" data-play="'+esc(e.id)+'" aria-label="播放'+esc(e.title)+'"><img loading="lazy" src="'+esc(asset(e.thumbnail_url))+'" alt="'+esc(e.title)+'归档截图"><span>播放片段</span></button>':'<a class="finder-preview" href="'+esc(href)+'"><img loading="lazy" src="'+esc(asset(e.thumbnail_url))+'" alt="'+esc(e.title)+'归档截图"><span>查看静态参考</span></a>';
    const matched=matches.length?'关键词：'+matches.map(m=>m.query===m.term?m.query:m.query+'（'+m.term+'）').join('、'):state.purpose?'用途：'+e.purpose_labels[e.purpose_ids.indexOf(state.purpose)]:'按归档用途浏览';
    return '<article class="finder-card" data-reference="'+esc(e.id)+'"><div class="finder-media">'+visual+'</div><div class="finder-card-body"><h3><a href="'+esc(href)+'">'+esc(e.title)+'</a></h3><p class="finder-source">'+esc(e.work)+'<br>'+esc(e.source_range.label)+'</p><div class="finder-tags">'+e.purpose_labels.map(p=>'<span>'+esc(p)+'</span>').join('')+'</div><p class="finder-match">'+esc(matched)+'</p><dl><div><dt>适合表达</dt><dd>'+esc(e.scene)+'</dd></div><div><dt>原片做法 · 沿用归档</dt><dd>'+esc(e.observation)+'</dd></div><div><dt>新作素材建议</dt><dd>'+esc(e.suggested_materials.text)+'</dd></div></dl><details><summary>核对用途与参考范围</summary><p>用途判断依据：'+esc(e.purpose_basis.text)+'</p><p>'+esc(e.evidence)+'</p><p>'+esc(e.playback.note)+'</p><p>'+esc(e.pending)+'</p><p>关联维度：'+esc(e.dimensions.join('、'))+'</p></details><div class="finder-card-actions"><a href="'+esc(href)+'">查看分析'+(e.prompt_available?'与提示词':'')+'</a><a href="'+esc(asset(e.source_url))+'">来源记录</a></div></div></article>';
  }
  function update(){
    const panel=document.querySelector('.reference-finder');if(!panel)return;
    panel.querySelectorAll('[data-purpose]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.purpose===state.purpose)));
    document.querySelector('#referenceResults').hidden=!state.active;
    if(!state.active)return;
    const results=engine.search(data.entries,state);
    const label=data.purpose_definitions.find(p=>p.id===state.purpose)?.label;
    document.querySelector('#referenceResultCount').textContent='找到 '+results.length+' 份参考'+(state.query?' · 搜索“'+state.query+'”':'')+(label?' · '+label:'');
    document.querySelector('#referenceCards').innerHTML=results.slice(0,state.limit).map(card).join('');
    document.querySelector('#referenceEmpty').hidden=results.length>0;
    document.querySelector('#referenceMore').hidden=results.length<=state.limit;
    history.replaceState(null,'',searchHash());
  }
  function mount(){
    const hash=location.hash,params=new URLSearchParams(hash.split('?')[1]||'');
    const purpose=params.get('purpose')||'';
    state={query:hash.startsWith('#/search')?(params.get('q')||'').slice(0,160):'',purpose:hash.startsWith('#/search')&&data.purpose_definitions.some(p=>p.id===purpose)?purpose:'',limit:12,active:hash.startsWith('#/search')};
    const input=document.querySelector('#referenceQuery'),panel=document.querySelector('.reference-finder');input.value=state.query;
    input.addEventListener('input',()=>{state.query=input.value.trim();state.limit=12;state.active=true;update();});
    document.querySelector('#referenceSearchForm').addEventListener('submit',e=>{e.preventDefault();state.active=true;update();});
    panel.addEventListener('click',event=>{
      const button=event.target.closest('[data-purpose],[data-example],[data-browse],[data-clear-search],#referenceMore,[data-play]');if(!button)return;
      if(button.dataset.play){play(button);return;}
      state.active=true;
      if(button.id==='referenceMore')state.limit+=12;
      else{state.limit=12;if(button.hasAttribute('data-purpose'))state.purpose=button.dataset.purpose;else if(button.hasAttribute('data-example')){state.query=button.dataset.example;state.purpose='';input.value=state.query;}else if(button.hasAttribute('data-clear-search')){state.query='';state.purpose='';input.value='';}}
      update();
    });
    update();
  }
  function play(button){
    const e=byId.get(button.dataset.play);if(!e?.playback.available)return;
    const p=e.playback,media=button.closest('.finder-media');
    media.innerHTML='<video controls playsinline muted preload="metadata" poster="'+esc(asset(e.thumbnail_url))+'" aria-label="'+esc(e.title)+'参考片段"></video>';
    const video=media.querySelector('video');video.muted=true;
    video.src=asset(p.video_url)+'#t='+p.start+','+p.end;
    video.addEventListener('loadedmetadata',()=>{video.currentTime=p.start;});
    video.addEventListener('play',()=>{if(video.currentTime>=p.end-.05||video.currentTime<p.start)video.currentTime=p.start;document.querySelectorAll('.finder-media video').forEach(other=>{if(other!==video)other.pause();});});
    video.addEventListener('timeupdate',()=>{if(video.currentTime>=p.end){video.pause();video.currentTime=p.end;}});
    video.addEventListener('error',()=>{const note=document.createElement('p');note.className='finder-play-error';note.textContent='视频暂时无法加载，可打开片段分析查看截图与来源。';media.append(note);},{once:true});
    video.play().catch(()=>{});
  }
  function detail(id){const e=byId.get(id);return e?'<section class="reference-purpose-detail"><h3>表达目的 · 基于归档的用途判断</h3><div class="finder-tags">'+e.purpose_labels.map(p=>'<a href="#/search?purpose='+e.purpose_ids[e.purpose_labels.indexOf(p)]+'">'+esc(p)+'</a>').join('')+'</div><p>'+esc(e.purpose_basis.text)+'</p><h3>新作素材建议</h3><p>'+esc(e.suggested_materials.text)+'</p></section>':'';}
  window.ReferenceSearchUI={panel,mount,detail};
})();
