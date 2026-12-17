'use strict';
(()=>{
const D=window.CREATIVE_TRANSFER,stories=window.CREATIVE_MIXES;
const $=k=>document.getElementById(k),e=x=>String(x??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const refs=D.cases.filter(x=>x.creativeTransfer.method_id),ref=k=>refs.find(x=>x.id===k),mid=x=>x.creativeTransfer.method_id;
const method=x=>D.methods.find(m=>m.id===mid(x)),work=x=>D.coverage.find(f=>f.id===x.filmId).title;
const fmt=t=>{const n=Math.round(t*1000);return String(Math.floor(n/60000)).padStart(2,'0')+':'+((n%60000)/1000).toFixed(3).padStart(6,'0')};
const range=x=>fmt(x.start)+' – '+fmt(x.end),link=x=>'creative-transfer.html?case='+encodeURIComponent(x.id);
const selected=v=>' aria-pressed="'+Boolean(v)+'"';
function cite(x){return '<a class="source" target="_blank" rel="noopener" href="'+link(x)+'"><img alt="" src="'+e(x.image)+'"><span><b>'+e(method(x).name)+'</b><small>'+e(work(x))+'</small><small class="time">▶ '+range(x)+' ↗</small></span></a>'}
const sourceText=x=>['参考《'+work(x)+'》 '+range(x)+' · '+x.id,method(x).name+' · '+x.creativeTransfer.title,new URL(link(x),location.href).href].join('\n');
const args=new URL(location.href).searchParams;
let story=stories.find(g=>g.id===args.get('story'))||stories[0],b=args.get('b')==='2'?2:1,c=args.get('c')==='2'?2:1;
const labels=['开场','推进','收尾'],prompt=['观众先相信什么？','哪一个动作改变了局面？','最后一眼让观众明白什么？'];
const beats=()=>[story.beats[0],story.beats[b],story.beats[c+2]],outcome=()=>story.outcomes[(b-1)*2+c-1];
let own=false,channels=3,slots=beats().map(x=>({id:x.source,text:''})),saved=null;
const button=(text,attr,on)=>'<button type="button" '+attr+selected(on)+'>'+e(text)+'</button>';
function message(t=''){$('notice').textContent=t}
function changeURL(){
 const url=new URL(location.href);url.search='';url.hash='';
 for(const [k,v] of Object.entries(own?{mode:'edit',seed:slots[0].id}:{story:story.id,b,c}))url.searchParams.set(k,v);
 history.replaceState(null,'',url)
}
function draw(){
 const current=beats();
 $('shelf').innerHTML=stories.map((g,i)=>'<button data-story="'+g.id+'"'+selected(story===g)+'><small>'+String(i+1).padStart(2,'0')+'　'+e(g.genre)+'</small>'+e(g.title)+'</button>').join('');
 $('summary').innerHTML='<div class="question"><h2>'+e(story.question)+'</h2><span>新作构思　/　'+(b===1?'A':'B')+c+'</span></div><p>'+e(story.motif)+'</p>';
 $('choices').innerHTML='<div class="choice locked">开场固定 · '+e(current[0].name)+'</div>'+[1,2].map(j=>'<div class="choice" role="group" aria-label="换'+labels[j]+'">'+[1,2].map(k=>button((j===1?['A','B'][k-1]:k)+'　'+story.beats[(j-1)*2+k].name,'data-stage="'+j+'" data-part="'+k+'"',k===(j===1?b:c))).join('')+'</div>').join('');
 $('shots').innerHTML=current.map((a,i)=>'<article class="card"><div class="top"><h3>0'+(i+1)+'　'+labels[i]+' · '+e(a.name)+'<span>约 '+a.sec+' 秒</span></h3><p class="shot">'+e(a.shot)+'</p></div><p class="reason">'+e(a.reason)+'</p><details class="cut"><summary>去掉这一步会怎样？</summary><p>'+e(a.without)+'</p></details>'+cite(ref(a.source))+'</article>').join('');
 $('duration').textContent='建议约 '+current.reduce((n,s)=>n+s.sec,0)+' 秒';$('outcome').textContent=outcome();
 $('shoot').innerHTML='<b>怎么试拍</b>'+e(story.shoot);
 $('compareBox').innerHTML=story.outcomes.map((t,i)=>{const x=1+Math.floor(i/2),y=1+i%2;return '<button data-version="'+i+'"'+selected(x===b&&y===c)+'><b>'+['A','B'][x-1]+y+'　'+e(story.beats[x].name)+' × '+e(story.beats[y+2].name)+'</b>'+e(t)+'</button>'}).join('');
 $('compare').textContent=$('compareBox').hidden?'对照四种剪法':'收起对照';
 message();changeURL()
}
function plan(){
 return [story.title+' · '+(b===1?'A':'B')+c+'（新作构思）',story.question,story.motif,...beats().map((s,i)=>labels[i]+' · 建议 '+s.sec+' 秒\n'+s.shot+'\n'+s.reason+'\n'+sourceText(ref(s.source))),'落点　'+outcome(),'试拍　'+story.shoot,location.href].join('\n\n')
}
async function copy(s){
 try{await navigator.clipboard.writeText(s);message('已复制方案和参考链接。')}
 catch{message('浏览器未能自动复制，请直接复制下方文本。');const t=document.createElement('textarea');t.rows=6;t.value=s;$('notice').append(t);t.select()}
}
$('shelf').onclick=ev=>{const x=ev.target.closest('button');if(!x)return;story=stories.find(g=>g.id===x.dataset.story);b=c=1;draw()};
$('choices').onclick=ev=>{const x=ev.target.closest('button');if(!x)return;if(x.dataset.stage==='1')b=+x.dataset.part;else c=+x.dataset.part;draw();$('choices').querySelector('[data-stage="'+x.dataset.stage+'"][aria-pressed="true"]').focus({preventScroll:true})};
$('compare').onclick=()=>{$('compareBox').hidden=!$('compareBox').hidden;draw()};
$('compareBox').onclick=ev=>{const x=ev.target.closest('button');if(!x)return;const i=+x.dataset.version;b=1+Math.floor(i/2);c=1+i%2;draw();$('summary').scrollIntoView({block:'start'})};
$('copy').onclick=()=>copy(plan());
function available(i,x){return slots.slice(0,channels).every((s,j)=>i===j||!s.id||(ref(s.id).filmId!==x.filmId&&mid(ref(s.id))!==mid(x)))}
function choose(refId){
 const recipe=stories.find(g=>g.beats.some(a=>a.source===refId));
 if(recipe){
  const pos=recipe.beats.findIndex(s=>s.source===refId);story=recipe;b=[1,2].includes(pos)?pos:1;c=pos>2?pos-2:1;
  slots=beats().map(x=>({id:x.source,text:''}))
 }else{
  slots=[{id:refId,text:''},{id:'',text:''},{id:'',text:''}];
  for(let i=1;i<3;i++)slots[i].id=refs.find(x=>available(i,x)&& (i===1?['M03','M10','M11','M12'].includes(mid(x)):['M04','M07','M09'].includes(mid(x)))).id
 }
}
function activeDraft(){return channels===2?[0,2]:[0,1,2]}
function edit(){
 const roles=activeDraft();$('draft').classList.toggle('pair',channels===2);
 $('two').setAttribute('aria-pressed',channels===2);$('three').setAttribute('aria-pressed',channels===3);
 $('draft').innerHTML=roles.map((j,i)=>{
  const x=ref(slots[i].id);
  const list=D.methods.map(m=>{const a=refs.filter(z=>mid(z)===m.id&&available(i,z));return a.length?'<optgroup label="'+e(m.name)+'">'+a.map(z=>'<option value="'+e(z.id)+'"'+(z.id===x.id?' selected':'')+'>'+e(z.creativeTransfer.title+' · '+work(z))+'</option>').join('')+'</optgroup>':''}).join('');
  return '<article class="card"><div class="top"><div class="drafttitle"><b>0'+(i+1)+'　'+labels[j]+'</b><span>'+e(method(x).name)+'</span></div><select aria-label="'+labels[j]+'参考" data-i="'+i+'">'+list+'</select><p class="hint">'+e(x.creativeTransfer.technique)+'</p><label class="field">'+prompt[j]+'<textarea data-i="'+i+'" rows="4" placeholder="写你自己的主体、动作和切点">'+e(slots[i].text)+'</textarea></label></div>'+cite(x)+'</article>'
 }).join('');
 $('guide').textContent=channels===2?'让同一件东西在第二镜改变含义。如果两镜已经讲得清楚，就留两镜。':'上一段的最后一个动作，能否正好成为下一段的开头？试着去掉中段，看观众会少明白什么。';
 message();changeURL()
}
function mode(v){
 own=v;$('examples').setAttribute('aria-pressed',!v);$('custom').setAttribute('aria-pressed',v);
 $('library').hidden=v;$('editor').hidden=!v;
 if(own)edit();else draw()
}
$('examples').onclick=()=>mode(false);$('custom').onclick=()=>mode(true);
$('fork').onclick=()=>{
 const material=[$('brief').value,$('anchor').value,...slots.map(s=>s.text)].some(t=>t.trim());
 if(material){saved={brief:$('brief').value,anchor:$('anchor').value,slots,channels};$('undo').hidden=false}
 slots=beats().map(s=>({id:s.source,text:s.shot}));channels=3;$('brief').value=story.question;$('anchor').value=story.motif;mode(true);scrollTo(0,0)
};
$('undo').onclick=()=>{if(!saved)return;slots=saved.slots;channels=saved.channels;$('brief').value=saved.brief;$('anchor').value=saved.anchor;saved=null;$('undo').hidden=true;edit()};
$('draft').oninput=ev=>{if(ev.target.tagName==='TEXTAREA')slots[+ev.target.dataset.i].text=ev.target.value;message()};
$('draft').onchange=ev=>{if(ev.target.tagName!=='SELECT')return;const i=+ev.target.dataset.i;slots[i].id=ev.target.value;edit();$('draft').querySelector('select[data-i="'+i+'"]').focus({preventScroll:true})};
$('two').onclick=()=>{if(channels===3){[slots[1],slots[2]]=[slots[2],slots[1]];channels=2;edit()}};
$('three').onclick=()=>{if(channels===2){[slots[1],slots[2]]=[slots[2],slots[1]];channels=3;if(!available(1,ref(slots[1].id))){slots[1].id=refs.find(x=>available(1,x)).id;edit();message('原推进参考与新选择重复，已替换参考。请核对保留的原文。')}else edit()}};
function draftText(){return ['组合创意 · 新作草稿',$('brief').value||'表达待补',$('anchor').value||'连接点待补',...activeDraft().map((j,i)=>{
 const x=ref(slots[i].id);return labels[j]+'　'+(slots[i].text||'动作待补')+'\n借法　'+x.creativeTransfer.technique+'\n'+sourceText(x)
 })].join('\n\n')}
$('check').onclick=()=>{
 const todo=[];if(!$('brief').value.trim())todo.push('先补一句想表达的话。');if(!$('anchor').value.trim())todo.push('选一件贯穿画面的物件或动作。');
 activeDraft().forEach((j,i)=>{if(!slots[i].text.trim())todo.push(labels[j]+'还缺动作。')});
 const a=ref(slots[0].id),z=ref(slots[channels-1].id);
 message(todo.length?todo.join(' '):'结构已填齐。回看第一镜的“'+method(a).name+'”和收尾的“'+method(z).name+'”，遮住解释文字后，观众能从“'+$('anchor').value.slice(0,44)+'”看出前后变化吗？这里只检查填写与重复，效果由你判断。')
};
$('copyDraft').onclick=()=>copy(draftText());
$('download').onclick=()=>{const a=document.createElement('a'),file=URL.createObjectURL(new Blob([draftText()],{type:'text/plain;charset=utf-8'}));a.href=file;a.download='组合创意-草稿.txt';a.click();setTimeout(()=>URL.revokeObjectURL(file),2000)};
$('stats').textContent=stories.length+' 个故事 · '+stories.reduce((n,g)=>n+g.outcomes.length,0)+' 种组合路径。缩略图来自参考片，点图可回看片段。新作时长与画面均为建议。';
if(ref(args.get('seed')))choose(args.get('seed'));mode(args.get('mode')==='edit');
})();