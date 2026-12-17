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
const shortcuts=[['想表现压力','M03'],['想做反转','M04'],['概念太抽象','M06'],['过程太长','M07'],['场景接不上','M10'],['口播缺画面','M11'],['日常缺趣味','M14']];
let active=params.get('method')||'',modal=$('detail');
if(!options.some(([k])=>k===active))active='';
$('stats').innerHTML=[[films.size,'部作品'],[data.methods.length,'种方法'],[selected.length,'个重点片段'],[countIdeas,'个迁移构思']].map(([n,v])=>'<span><b>'+n+'</b>'+v+'</span>').join('');
$('film').innerHTML='<option value="">全部作品</option>'+Array.from(films,([id,t])=>'<option value="'+esc(id)+'">'+esc(t)+'</option>').join('');
if(films.has(params.get('film')))$('film').value=params.get('film');
$('query').value=params.get('q')||'';
$('mobileMethods').innerHTML=options.map(([k,t])=>'<option value="'+k+'">'+esc(t)+'</option>').join('');
$('foot').textContent=data.date+' · '+data.coverage.reduce((n,f)=>n+f.count,0).toLocaleString('en-US')+' 条原片段记录经过索引筛选。入选片段与普通参考按预览或本地素材抽帧核对，仅看画面。普通参考的试用建议不计入重点构思。';
const byId=new Map(records.map(r=>[r.id,r]));
const searchText=x=>[x.creativeTransfer.combination?("跨片组合 "+x.creativeTransfer.combination.bridge+" "+films.get(byId.get(x.creativeTransfer.combination.partnerId)?.filmId)):"",films.get(x.filmId),x.caseId,x.archiveTitle,x.observed,method(x)?.name,method(x)?.use_when,method(x)?.keywords,...Object.values(x.creativeTransfer)].flat().filter(v=>typeof v==="string").join(' ').toLowerCase();
function render(sync=true){
 const f=$('film').value,q=$('query').value.trim(),terms=q.toLowerCase().split(/\s+/);
 const base=records.filter(x=>(!f||x.filmId===f)&&terms.every(t=>searchText(x).includes(t)));
 const results=base.filter(x=>!active||group(x)===active);
 const mark=k=>active===k?' class="on" aria-pressed="true"':' aria-pressed="false"';
 $('methods').innerHTML=options.map(([k,t])=>'<button data-m="'+k+'"'+mark(k)+'>'+esc(t)+'<small>'+base.filter(x=>!k||group(x)===k).length+'</small></button>').join('');
 $('shortcuts').innerHTML=shortcuts.map(([t,k])=>'<button data-m="'+k+'"'+mark(k)+'>'+t+'</button>').join('');
 $('mobileMethods').value=active;
 $('heading').textContent=f?films.get(f):active?options.find(([k])=>k===active)[1]:'全部片段';
 $('intro').textContent=methods.get(active)?.principle||(active==='other'?'保留有用的构图、配色或单个巧思，单独查看筛选依据。':'');
 $('intro').hidden=!$('intro').textContent;
 $('count').textContent=results.filter(method).length+' 段入选 · '+results.filter(x=>!method(x)).length+' 段普通参考';
 $('cards').innerHTML=results.map(x=>'<button class="card" data-id="'+esc(x.id)+'"><span class="still"><img loading="lazy" alt="" src="'+esc(x.image)+'"><span class="clock">'+fmt(x.start)+'</span><span class="mark">'+(method(x)?'▶ 看片段':'普通参考')+'</span></span><span class="copy"><span class="by">'+esc(films.get(x.filmId))+'</span><b>'+esc(x.creativeTransfer.title)+'</b><span class="q">'+esc(x.creativeTransfer.starting_point)+'</span><span class="bottom"><span>'+esc(method(x)?.name||'筛选依据')+'</span><em>↗</em></span></span></button>').join('')||'<div class="empty"><p>当前筛选下没有片段。可以清空条件，或试试更短的关键词。</p><button class="primary" id="clear">查看全部</button></div>';
 if(sync)url();
}
function url(id){
 const u=new URL(location.href);u.search='';u.hash='';
 for(const [k,v] of [['film',$('film').value],['method',active],['q',$('query').value.trim()],['case',id]])if(v)u.searchParams.set(k,v);
 history.replaceState(null,'',u);
}
function clear(){active='';$('film').value='';$('query').value='';render()}
function show(id){
 const x=records.find(v=>v.id===id);if(!x)return;
 const t=x.creativeTransfer,m=method(x),r=x.review,eg=t.new_examples;
 const mix=t.combination, partner=mix&&byId.get(mix.partnerId);
 const refURL=partner?('creative-transfer.html?case='+encodeURIComponent(partner.id)):'';
 const label=partner?'《'+films.get(partner.filmId)+'》 '+span(partner)+' · '+partner.creativeTransfer.title:'';
 const credit=partner?'<div class="crossRef">'+esc(mix.bridge)+'<a href="'+refURL+'" target="_blank" rel="noopener">搭配参考 · '+esc(label)+' ↗</a></div>':'';
 $('origin').textContent=films.get(x.filmId)+'　·　'+span(x);
 const para=(k,v)=>'<h3>'+k+'</h3><p>'+esc(v)+'</p>';
 $('body').innerHTML='<div class="focus"><div><video controls muted playsinline preload="none" poster="'+esc(x.image)+'" id="filmPlayer" aria-label="片段预览"></video><div class="src"><button id="replay">▶ 播放选段</button><a href="'+esc(x.viewer)+'" target="_blank" rel="noopener">作品页 ↗</a><a href="'+esc(x.source)+'" target="_blank" rel="noopener">原档 ↗</a>'+(x.recordId?'<a href="dimensions.html#/record/'+encodeURIComponent(x.recordId)+'" target="_blank" rel="noopener">十二维 ↗</a>':'')+'</div><div id="playStatus" class="muted"></div>'+para('原片画面 · 抽帧与归档',x.observed)+'</div><div><span class="muted">'+esc(m?.name||'普通参考')+'</span><h2>'+esc(t.title)+'</h2>'+para('创意出发点 · 分析判断',t.starting_point)+para(m?'创意逻辑':'筛选依据',t.logic)+para(m?'可借的手法':'可借之处',t.technique)+'</div></div>'+
 (eg.length?'<h3>'+(m?'创意迁移 · 新作构思':'新片试用建议')+'</h3>'+eg.map((e,i)=>{let [kind,...rest]=e.split('｜');const isMix=partner&&mix.exampleIndex===i;return '<div class="idea'+(isMix?' combined':'')+'"><strong>'+(isMix?'跨片组合　':'')+esc(kind)+'</strong>'+esc(rest.join('｜'))+(isMix?credit:'')+'</div>'}).join(''):'')+
 '<div class="actions">'+(m?'<button id="same">同一手法的片段</button>':'')+'<button id="copy">复制手法与构思</button><button id="related">本片全部参考</button></div><div id="message" role="status"></div>'+
 '<details><summary>核对依据与范围</summary>归档题名　'+esc(x.archiveTitle)+'<br>定位　'+esc(x.caseId||x.filmId)+'　·　第 '+r.batch+' 批　·　'+esc(t.criteria.join(' / '))+'<br>原片轴近似取帧点（含必要前镜）　'+r.samples.map(fmt).join(' / ')+'<br>预览文件内　'+fmt(x.from)+' – '+fmt(x.to)+'<br>'+esc(r.notes)+' 画面抽样不能确认精确运动曲线与声音。</details>';
 const v=$('filmPlayer');
 function play(){
   if(!v.getAttribute('src'))v.src=x.video+'#t='+x.from+','+x.to;
   if(v.readyState)v.currentTime=x.from;
   v.muted=true;v.play().catch(e=>{if(e.name!=='AbortError')$('playStatus').textContent='预览暂不可用，可进入作品页查看。'});
 }
 v.addEventListener('timeupdate',()=>{if(v.currentTime>=x.to&&!v.paused)v.pause()});
 v.addEventListener('play',()=>{if(v.currentTime>=x.to-.01||v.currentTime<x.from-.05)v.currentTime=x.from});
 v.addEventListener('loadedmetadata',()=>{if(x.from&&v.currentTime<x.from-.05)v.currentTime=x.from},{once:true});
 v.src=x.video+'#t='+x.from+','+x.to;
 $('replay').onclick=play;
 if(m)$('same').onclick=()=>{modal.close();$('film').value='';$('query').value='';active=m.id;render();scrollTo(0,0)};
 $('related').onclick=()=>{modal.close();active='';$('query').value='';$('film').value=x.filmId;render();scrollTo(0,0)};
 $('copy').onclick=async()=>{
   const txt=[t.title,films.get(x.filmId)+' '+span(x),t.starting_point,t.technique,...eg.map(e=>'新构思 · '+e),...(partner?['跨片组合 · '+mix.bridge,'搭配参考 · '+label,new URL(refURL,location.href).href]:[]),location.href].join('\n');
   try{await navigator.clipboard.writeText(txt);$('message').textContent='已复制'}catch{const a=document.createElement('textarea');a.value=txt;$('message').replaceChildren(a);a.select()}
 };
 modal.showModal();modal.scrollTop=0;url(id);
}
for(const k of ['shortcuts','methods'])$(k).onclick=e=>{const b=e.target.closest('button');if(!b)return;active=active===b.dataset.m?'':b.dataset.m;render();scrollTo(0,0)};
$('cards').onclick=e=>{const b=e.target.closest('button');if(b?.dataset.id)show(b.dataset.id);else if(b?.id==='clear')clear()};
$('query').oninput=()=>render();$('film').onchange=()=>{active='';$('query').value='';render()};
$('mobileMethods').onchange=e=>{active=e.target.value;render()};
$('reset').onclick=clear;$('close').onclick=()=>modal.close();
modal.onclose=()=>{const v=$('filmPlayer');if(v){v.pause();v.removeAttribute('src');v.load()}url()};
modal.onclick=e=>{if(e.target===modal){const b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close()}};
render(false);if(params.get('case'))show(params.get('case'));
})();