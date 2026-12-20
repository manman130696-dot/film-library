'use strict';
(()=>{
const data=window.CREATIVE_TRANSFER;
const $=id=>document.getElementById(id),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const films=new Map(data.coverage.map(f=>[f.id,f.title]));
const methods=new Map(data.methods.map(x=>[x.id,x]));
const method=x=>methods.get(x.creativeTransfer.method_id);
const group=x=>x.creativeTransfer.method_id||'other';
const options=[['','全部片段'],...data.methods.map(m=>[m.id,m.name]),['other','普通参考']];
const fmt=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+(Math.floor(s*1000+0.00001)%60000/1000).toFixed(3).padStart(6,'0');
const span=x=>fmt(x.start)+' – '+fmt(x.end);
const selected=data.cases.filter(method),countIdeas=selected.reduce((n,x)=>n+x.creativeTransfer.new_examples.length,0);
const lead=['busy-vlog-c14','ace-beijing-c11','market-show-c03','prada-c08','ai-share-c09','feishu25-c26','boss-out-c07','company-illness-c03','AF03-map','HA12'];
const priority=x=>lead.includes(x.id)?lead.indexOf(x.id):method(x)?20:30;
const records=data.cases.slice().sort((a,b)=>priority(a)-priority(b));
const params=new URLSearchParams(location.search);
const library=window.CREATIVE_EXTENSIONS||{abilities:[],entries:{}};
const abilities=new Map(library.abilities.map(a=>[a.id,a]));
const entry=x=>library.entries[x.id]||{tags:[],extensions:[]};
const coveredFilms=new Set(selected.filter(x=>entry(x).extensions.length).map(x=>x.filmId));
const extensionCount=selected.reduce((n,x)=>n+entry(x).extensions.length,0);
let ability=abilities.has(params.get('ability'))?params.get('ability'):'';
const abilityLabel=k=>abilities.has(k)?'<span class="ability-label">'+esc(abilities.get(k).name)+'</span>':'';
const shortcuts=[['想表现压力','M03'],['想做反转','M04'],['概念太抽象','M06'],['过程太长','M07'],['场景接不上','M10'],['口播缺画面','M11'],['日常缺趣味','M14']];
let active=params.get('method')||'',modal=$('detail');
if(!options.some(([k])=>k===active))active='';
$('stats').innerHTML=[[films.size,'部作品'],[data.methods.length,'种方法'],[selected.length,'个重点片段'],[countIdeas+extensionCount,'条新作构思']].map(([n,v])=>'<span><b>'+n+'</b>'+v+'</span>').join('');
$('film').innerHTML='<option value="">全部作品</option>'+Array.from(films,([id,t])=>'<option value="'+esc(id)+'">'+esc(t)+'</option>').join('');
if(films.has(params.get('film')))$('film').value=params.get('film');
$('query').value=params.get('q')||'';
$('mobileMethods').innerHTML=options.map(([k,t])=>'<option value="'+k+'">'+esc(t)+'</option>').join('');
$('foot').textContent=data.date+' · '+data.coverage.reduce((n,f)=>n+f.count,0).toLocaleString('en-US')+' 条原片段记录经过索引筛选。'+coveredFilms.size+' / '+films.size+' 部作品同时有创意迁移和创意延伸。'+countIdeas+' 条创意迁移与 '+extensionCount+' 条创意延伸均为新作建议。没有明确归类的构思可在原片详情和搜索中查看。入选片段与普通参考按预览或本地素材抽帧核对，仅看画面。普通参考的试用建议不计入重点构思。';
const byId=new Map(records.map(r=>[r.id,r]));

// Search each proposed idea independently so terms cannot come from two unrelated ideas.
const searchable=records.map(x=>{
 const t=x.creativeTransfer,m=t.combination,en=entry(x);
 const source=[films.get(x.filmId),x.caseId,x.review.group,x.archiveTitle,x.observed,method(x)?.name,method(x)?.use_when,method(x)?.keywords,t.title,t.starting_point,t.logic,t.technique,t.criteria].flat().join(' ').toLowerCase();
 const examples=t.new_examples.map((raw,i)=>{
   const [name,...body]=raw.split('｜'),mix=m?.exampleIndex===i;
   const extra=mix?['跨片组合',m.bridge,films.get(byId.get(m.partnerId)?.filmId)]:[];
   return {id:'e'+(i+1),title:name,idea:body.join('｜'),ability:en.tags[i],kind:mix?'跨片组合':method(x)?'创意迁移':'试用建议',extra}
 });
 const ideas=[...en.extensions.map(item=>({...item,kind:'创意延伸',extension:true})),...examples];
 for(const item of ideas)item.words=[item.kind,item.title,item.idea,item.note,abilities.get(item.ability)?.name,...(item.extra||[])].join(' ').toLowerCase();
 return {x,source,ideas};
});
function card({x,item}){
 const t=x.creativeTransfer,en=entry(x),extra=en.extensions.length;
 const teaser=!item&&extra?'<span class="more-ideas">'+(extra>1?'<i>+'+(extra-1)+'</i>':'')+'创意延伸 · '+esc(en.extensions[0].title)+'</span>':'';
 const tag=item?'<span class="kind">'+esc(item.kind)+(item.ability?'　/　'+esc(abilities.get(item.ability)?.name):'')+'</span>':'';
 return '<button class="card" data-id="'+esc(x.id)+'"'+(item?' data-idea="'+esc(item.id)+'"':'')+'>'+
 '<span class="still"><img loading="lazy" alt="" src="'+esc(x.image)+'"><span class="clock">'+fmt(x.start)+'</span><span class="mark">'+(item?'原片参考':method(x)?'▶ 看片段':'普通参考')+'</span></span>'+
 '<span class="copy"><span class="by">'+esc(films.get(x.filmId))+'</span>'+tag+'<b>'+esc(item?item.title:t.title)+'</b><span class="q'+(item?' previewText':'')+'">'+esc(item?item.idea:t.starting_point)+'</span>'+
 '<span class="bottom"><span>'+esc(method(x)?.name||'筛选依据')+'</span><em>↗</em></span>'+teaser+'</span></button>';
}
function render(sync=true){
 const f=$('film').value,q=$('query').value.trim(),terms=q.toLowerCase().split(/\s+/).filter(Boolean);
 const onMethod=x=>!active||group(x)===active;
 const base=[],totals=new Map([...abilities.keys()].map(k=>[k,0]));
 for(const {x,source,ideas} of searchable){
   if(f&&x.filmId!==f)continue;
   const need=terms.filter(t=>!source.includes(t));
   const matches=ideas.filter(item=>need.every(t=>item.words.includes(t)));
   if(onMethod(x))for(const item of matches)if(totals.has(item.ability))totals.set(item.ability,totals.get(item.ability)+1);
   const hits=ability?matches.filter(item=>item.ability===ability):matches;
   if((need.length||ability)&&!hits.length)continue;
   base.push({x,hits,focus:need.length?hits[0]?.id:''});
 }
 const results=base.filter(({x})=>onMethod(x));
 const listIdeas=ability||Boolean(q&&results.length&&results.every(r=>r.focus));
 const visible=listIdeas?results.flatMap(({x,hits})=>hits.map(item=>({x,item}))).sort((a,b)=>Number(!!b.item.extension)-Number(!!a.item.extension)):results;
 const mark=k=>active===k?' class="on" aria-pressed="true"':' aria-pressed="false"';
 $('methods').innerHTML=options.map(([k,t])=>'<button data-m="'+k+'"'+mark(k)+'>'+esc(t)+'<small>'+base.filter(({x})=>!k||group(x)===k).length+'</small></button>').join('');
 $('shortcuts').innerHTML=shortcuts.map(([t,k])=>'<button data-m="'+k+'"'+mark(k)+'>'+t+'</button>').join('');
 $('mobileMethods').value=active;
 for(const b of $('abilities').children){
   const k=b.dataset.ability;
   b.classList.toggle('chosen',ability===k);
   b.setAttribute('aria-pressed',String(ability===k));
   b.lastElementChild.textContent=totals.get(k);
 }
 const heading=[abilities.get(ability)?.name,f?films.get(f):'',active?options.find(([k])=>k===active)[1]:''].filter(Boolean);
 $('heading').textContent=heading.join(' · ')||'全部片段';
 $('intro').textContent=[abilities.get(ability)?.hint,methods.get(active)?.principle,active==='other'?'保留有用的构图、配色或单个巧思，单独查看筛选依据。':''].filter(Boolean).join(' ');
 $('introBlock').hidden=!$('intro').textContent;
 $('undoAbility').hidden=!ability;
 $('count').textContent=listIdeas?visible.length+' 条构思 · '+results.length+' 个参考片段':results.filter(({x})=>method(x)).length+' 段入选 · '+results.filter(({x})=>!method(x)).length+' 段普通参考';
 $('cards').innerHTML=visible.map(r=>card(listIdeas||!r.focus?r:{x:r.x,item:r.hits[0]})).join('')||'<div class="empty"><p>当前筛选下没有匹配项。试试缩短关键词或减少筛选条件。</p><button class="primary" id="clear">查看全部</button></div>';
 if(sync)url();
}
$('abilities').innerHTML=library.abilities.map(a=>'<button type="button" data-ability="'+esc(a.id)+'" title="'+esc(a.hint)+'">'+esc(a.name)+'<small></small></button>').join('');
$('abilities').onclick=e=>{const b=e.target.closest('button[data-ability]');if(!b)return;ability=b.dataset.ability===ability?'':b.dataset.ability;render()};
$('undoAbility').onclick=()=>{ability='';render()};
function url(id,ideaId){
 const u=new URL(location.href);u.search='';u.hash='';
 for(const [k,v] of [['film',$('film').value],['method',active],['ability',ability],['q',$('query').value.trim()],['case',id],['idea',ideaId]])if(v)u.searchParams.set(k,v);
 history.replaceState(null,'',u);
}
function clear(){ability='';active='';$('film').value='';$('query').value='';render()}
function trials(en,key){
 return (en.trials||[]).filter(v=>v.ideaId===key).map(v=>'<div class="trial"><strong>实拍复盘 · '+esc(v.work)+'</strong><p>'+esc(v.result)+'</p><p>下次拍摄　'+esc(v.lesson)+'</p></div>').join('');
}
function extensions(en,focus){
 if(!en.extensions.length)return '';
 return '<h3 class="extend-title">创意延伸</h3><div class="ext-sub">以下为新作建议。画面、声音与拍法均为重新构思。</div>'+
 en.extensions.map(e=>'<article class="extension'+(e.id===focus?' pick':'')+'" data-key="'+esc(e.id)+'">'+
 '<div class="ext-header">'+abilityLabel(e.ability)+'<strong>'+esc(e.title)+'</strong></div><p>'+esc(e.idea)+'</p>'+
 '<p class="note"><b>拍法　</b>'+esc(e.note)+'</p>'+trials(en,e.id)+
 '<div class="ext-tools"><button data-copy="'+esc(e.id)+'">复制这条构思</button><button data-explore="'+esc(e.ability)+'">看更多'+esc(abilities.get(e.ability)?.name)+'</button><button data-source>看原片参考 ↑</button><small role="status"></small></div></article>').join('');
}
async function copyText(txt,feedback){
 try{await navigator.clipboard.writeText(txt);feedback.textContent='已复制'}
 catch{const a=document.createElement('textarea');a.value=txt;a.setAttribute('aria-label','复制以下内容');feedback.replaceChildren(a);a.select()}
}
function show(id,ideaId){
 const x=records.find(v=>v.id===id);if(!x)return;
 const t=x.creativeTransfer,m=method(x),r=x.review,eg=t.new_examples;
 const en=entry(x),items=searchable.find(s=>s.x===x).ideas;
 const focus=items.find(i=>i.id===ideaId)?.id||(ability?items.find(i=>i.ability===ability)?.id:'');
 const mix=t.combination, partner=mix&&byId.get(mix.partnerId);
 const refURL=partner?('creative-transfer.html?case='+encodeURIComponent(partner.id)):'';
 const label=partner?'《'+films.get(partner.filmId)+'》 '+span(partner)+' · '+partner.creativeTransfer.title:'';
 const credit=partner?'<div class="crossRef">'+esc(mix.bridge)+'<a href="'+refURL+'" target="_blank" rel="noopener">搭配参考 · '+esc(label)+' ↗</a></div>':'';
 $('origin').textContent=films.get(x.filmId)+'　·　'+span(x);
 const para=(k,v)=>'<h3>'+k+'</h3><p>'+esc(v)+'</p>';
 $('body').innerHTML='<div class="focus"><div><video controls muted playsinline preload="none" poster="'+esc(x.image)+'" id="filmPlayer" aria-label="片段预览"></video><div class="src"><button id="replay">▶ 播放选段</button>'+(x.companion?'<button id="replayCompanion">▶ 合影与配乐</button><a href="'+esc(x.companion.report)+'" target="_blank" rel="noopener">并排拆解 ↗</a>':'')+'<a href="'+esc(x.viewer)+'" target="_blank" rel="noopener">作品页 ↗</a><a href="'+esc(x.source)+'" target="_blank" rel="noopener">原档 ↗</a>'+(x.recordId?'<a href="dimensions.html#/record/'+encodeURIComponent(x.recordId)+'" target="_blank" rel="noopener">十二维 ↗</a>':'')+'</div><div id="playStatus" class="muted"></div>'+para('原片画面 · 抽帧与归档',x.observed)+'</div><div><span class="muted">'+esc(m?.name||'普通参考')+'</span><h2>'+esc(t.title)+'</h2>'+para('创意出发点 · 分析判断',t.starting_point)+para(m?'创意逻辑':'筛选依据',t.logic)+para(m?'可借的手法':'可借之处',t.technique)+'</div></div>'+
 (eg.length?'<h3>'+(m?'创意迁移 · 新作构思':'新片试用建议')+'</h3>'+eg.map((e,i)=>{let [kind,...rest]=e.split('｜');const isMix=partner&&mix.exampleIndex===i;const key='e'+(i+1);return '<div class="idea'+(isMix?' combined':'')+(focus===key?' pick':'')+'" data-key="'+key+'"><strong>'+(isMix?'跨片组合　':'')+esc(kind)+abilityLabel(en.tags[i])+'</strong>'+esc(rest.join('｜'))+(isMix?credit:'')+trials(en,key)+'</div>'}).join(''):'')+
 extensions(en,focus)+
 '<div class="actions">'+(m?'<button id="same">同一手法的片段</button>':'')+'<button id="copy">复制手法与构思</button><button id="related">本片全部参考</button></div><div id="message" role="status"></div>'+
 '<details><summary>核对依据与范围</summary>归档题名　'+esc(x.archiveTitle)+'<br>定位　'+esc(x.caseId||x.filmId)+'　·　第 '+r.batch+' 批　·　'+esc(t.criteria.join(' / '))+'<br>原片轴近似取帧点（含必要前镜）　'+r.samples.map(fmt).join(' / ')+'<br>预览文件内　'+fmt(x.from)+' – '+fmt(x.to)+'<br>'+esc(r.notes)+' 画面抽样不能确认精确运动曲线与声音。</details>';
 const v=$('filmPlayer');
 let clip=x;
 function play(){
   if(!v.getAttribute('src'))v.src=clip.video+'#t='+clip.from+','+clip.to;
   if(v.readyState)v.currentTime=clip.from;
   v.muted=clip===x;v.play().catch(e=>{if(e.name!=='AbortError')$('playStatus').textContent='预览暂不可用，可进入作品页查看。'});
 }
 v.addEventListener('timeupdate',()=>{if(v.currentTime>=clip.to&&!v.paused)v.pause()});
 v.addEventListener('play',()=>{if(v.currentTime>=clip.to-.01||v.currentTime<clip.from-.05)v.currentTime=clip.from});
 v.addEventListener('loadedmetadata',()=>{if(clip.from&&v.currentTime<clip.from-.05)v.currentTime=clip.from},{once:true});
 v.src=clip.video+'#t='+clip.from+','+clip.to;
 function choose(next){if(clip!==next){v.pause();clip=next;v.poster=clip.image;v.src=clip.video+'#t='+clip.from+','+clip.to;}play()}
 $('replay').onclick=()=>choose(x);
 if(x.companion)$('replayCompanion').onclick=()=>choose(x.companion);
 if(m)$('same').onclick=()=>{modal.close();ability='';$('film').value='';$('query').value='';active=m.id;render();scrollTo(0,0)};
 $('related').onclick=()=>{modal.close();ability='';active='';$('query').value='';$('film').value=x.filmId;render();scrollTo(0,0)};

 const formatIdea=e=>'创意延伸 · '+abilities.get(e.ability).name+' · '+e.title+'\n'+e.idea+'\n拍法　'+e.note;
 const originLine=films.get(x.filmId)+' '+span(x);
 $('body').onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   const {copy,explore,source}=b.dataset;
   if(copy){
     const item=en.extensions.find(v=>v.id===copy);if(!item)return;
     const u=new URL(location.href);u.search='';u.searchParams.set('case',id);u.searchParams.set('idea',item.id);
     copyText([formatIdea(item),'原片参考 · '+originLine+' · '+t.title,u.href].join('\n'),b.parentNode.querySelector('small'));
   }else if(explore){
     modal.close();active='';ability=explore;$('film').value='';$('query').value='';render();scrollTo(0,0);
   }else if(source!==undefined){modal.scrollTop=0}
 };
 $('copy').onclick=()=>{
   const txt=[t.title,originLine,t.starting_point,t.technique,...eg.map(e=>'新构思 · '+e),...(partner?['跨片组合 · '+mix.bridge,'搭配参考 · '+label,new URL(refURL,location.href).href]:[]),...en.extensions.map(formatIdea),location.href].join('\n');
   copyText(txt,$('message'));
 };
 modal.showModal();modal.scrollTop=0;url(id,focus);
 if(focus){
   const target=modal.querySelector('.pick');
   if(target)modal.scrollTop=Math.max(0,target.getBoundingClientRect().top-modal.getBoundingClientRect().top-modal.querySelector('.bar').offsetHeight-14);
 }
}
for(const k of ['shortcuts','methods'])$(k).onclick=e=>{const b=e.target.closest('button');if(!b)return;active=active===b.dataset.m?'':b.dataset.m;render();scrollTo(0,0)};
$('cards').onclick=e=>{const b=e.target.closest('button');if(b?.dataset.id)show(b.dataset.id,b.dataset.idea);else if(b?.id==='clear')clear()};
$('query').oninput=()=>render();$('film').onchange=()=>{active='';$('query').value='';render()};
$('mobileMethods').onchange=e=>{active=e.target.value;render()};
$('reset').onclick=clear;$('close').onclick=()=>modal.close();
modal.onclose=()=>{const v=$('filmPlayer');if(v){v.pause();v.removeAttribute('src');v.load()}url()};
modal.onclick=e=>{if(e.target===modal){const b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close()}};
render(false);if(params.get('case'))show(params.get('case'),params.get('idea'));
})();