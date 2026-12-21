/* Read the original bundled archive without executing its scripts. */
window.FILM_LIBRARY_READY = (async () => {
  const config = {"categories":[{"name":"Vlog","description":"生活、旅行与日常记录","color":"#8baf88"},{"name":"视觉动效","description":"动态图形、动画、创意转场与合成","color":"#aa9ec4"},{"name":"纪录片","description":"人物、社会、自然与真实生活","color":"#8ba3b5"},{"name":"剧情短片","description":"故事、微电影与实验叙事","color":"#c79584"},{"name":"审美短片","description":"光影、氛围、摄影与情绪表达","color":"#c4a272"},{"name":"综艺包装","description":"花字、贴纸、节目片头与人物反应","color":"#c69bb1"},{"name":"商业与音乐影像","description":"产品、时尚、品牌广告、MV、舞蹈与节奏剪辑","color":"#98a77a"},{"name":"知识解说","description":"知识、评论、科技与操作演示","color":"#d8bb7a"}],"assignments":{"autumn":["Vlog","综艺包装","视觉动效","商业与音乐影像"],"appads":["知识解说","视觉动效"],"songmont":["商业与音乐影像","审美短片"],"whale":["知识解说","视觉动效"],"sapeur":["纪录片"],"home":["知识解说","视觉动效"],"capital":["知识解说"],"sail":["Vlog"],"harbin":["Vlog","纪录片"],"gold":["纪录片"],"africa":["Vlog","纪录片"],"deepseek":["知识解说"]}};
  const response = await fetch(new URL('archive-bootstrap.json', document.baseURI));
  if (!response.ok) throw new Error('Archive bootstrap HTTP ' + response.status);
  const bootstrap = await response.json();
  const data = bootstrap.data;
  const prompts = bootstrap.prompts;
  const assets = bootstrap.assets;
  for (const video of data.videos) {
    video.subjects = [...video.categories];
    if (config.assignments[video.id]) video.categories = config.assignments[video.id];
  }
  const entryPaths = ['entries/prada-aesthetic.json', 'entries/death-pepper.json', 'entries/cityride.json', 'entries/cognition-gap.json', 'entries/casetify.json', 'entries/five-digit-rhythm.json', 'entries/amazonia.json', 'entries/ai-birds.json', 'entries/startup-debt.json', 'entries/two-million.json', 'entries/common-prosperity.json', 'entries/aesthetic-education.json', 'entries/commodity-economy.json', 'entries/business-packaging.json', 'entries/her-story.json', 'entries/ai-design.json', 'entries/xueliu.json', 'entries/spirit-motion.json', 'entries/france-exam.json', 'entries/ralph-trademark.json', 'entries/company-illness.json', 'entries/child-funding.json', 'entries/say-you-love-me.json', 'entries/wedding.json', 'entries/decameron.json', 'entries/rent500.json', 'entries/dark-deco.json', 'entries/if-discovered.json', 'entries/creative-three.json', 'entries/gravity.json', 'entries/listening-generation.json', 'entries/tim-editing.json', 'entries/india-gold.json', 'entries/tuscany.json', 'entries/skip-ad.json', 'entries/sleepless72.json', 'entries/busy-vlog.json', 'entries/latepost.json', 'entries/mantan.json', 'entries/wanwu.json', 'entries/feishu25.json', 'entries/ai-share.json', 'entries/jinxing.json', 'entries/byte-days.json', 'entries/splash-lab.json', 'entries/boss-out.json', 'entries/market-show.json', 'entries/ace-beijing.json', 'entries/cat-king.json', 'entries/alice-cg.json', 'entries/card-price.json', 'entries/nanba-cards.json', 'entries/aki-title.json', 'entries/date-rewind.json'];
  const additions = await Promise.all(entryPaths.map(async path => {
    const addition = await fetch(new URL(path, document.baseURI),path==='entries/nanba-cards.json'?{cache:'no-cache'}:undefined);
    if (!addition.ok) throw new Error('Film entry HTTP ' + addition.status + ': ' + path);
    return addition.json();
  }));
  for (const {cases: entryCases = [], prompts: entryPrompts = [], ...video} of additions) {
    const existing = data.videos.findIndex(item => item.id === video.id);
    if (existing >= 0) data.videos.splice(existing, 1);
    data.videos.unshift(video);
    data.cases = [...entryCases, ...data.cases.filter(item => item.videoId !== video.id)];
    prompts[video.id] = entryPrompts;
  }
  const latepostLinks = await (await fetch(new URL('references/latepost-related.json', document.baseURI))).json();
  for (const patch of latepostLinks.films) {
    const video = data.videos.find(v => v.id === patch.id);
    if (!video) throw new Error('Missing cross-film reference: ' + patch.id);
    video.tags = [...new Set([...(video.tags || []), '跨片对照：晚点类型'])];
    video.relatedWorks = [...(video.relatedWorks || []).filter(r => r.id !== 'latepost'), patch.related];
    video.notes = [...(video.notes || []).filter(n => n.title !== '晚点类型｜跨片包装对照'), {title:'晚点类型｜跨片包装对照',text:patch.related.relationship + '。index.html?video=latepost'}];
  }
  const homeStyleSibling = data.videos.find(v => v.id === 'home');
  if (homeStyleSibling) {
    homeStyleSibling.tags = [...new Set([...homeStyleSibling.tags, '同作者：托斯卡纳'])];
    homeStyleSibling.preference += '；用户确认《托斯卡纳》与本片同一作者、风格一致；两片的空间组装、标题与标签按各自源画面记录。';
    homeStyleSibling.relatedVideos = [{id:'tuscany', relationship:'用户确认同作者与相同风格'}];
  }
  const songmont = data.videos.find(v => v.id === 'songmont');
  if (songmont) {
    songmont.tags = [...new Set([...songmont.tags, '同作者：商务精英必备'])];
    songmont.preference += '；用户确认《商务精英必备》与本片同一作者、同组参考，重点借鉴动态包装与配色。';
  }
  // Add one palette reference per film without replacing its original cases or prompts.
  const paletteResponse = await fetch(new URL('entries/palette-references.json', document.baseURI));
  if (!paletteResponse.ok) throw new Error('Palette references HTTP ' + paletteResponse.status);
  const paletteData = await paletteResponse.json();
  for (const reference of paletteData.references) {
    const video = data.videos.find(item => item.id === reference.videoId);
    if (!video) throw new Error('Missing palette film: ' + reference.videoId);
    const groups = reference.groups.map(group => {
      const original = data.cases.find(item => item.videoId === video.id && item.title === group.sourceTitle);
      if (!original) throw new Error('Missing palette source: ' + video.id + ': ' + group.sourceTitle);
      return {...group, sourceCaseId: original.id, image: original.image || video.poster, start: original.start, end: original.end};
    });
    const first = groups[0];
    const apply = groups.map(group => `${group.name}\n对标：${group.sourceTitle}（${group.start}–${group.end}秒）\n近似参考色：${group.colors.map(color => `${color.role} ${color.hex}（${color.use}）`).join('；')}\n${group.proportions}\nB镜用法：${group.broll}\n制作提示词：${group.prompt}`).join('\n\n');
    const palette = {
      id: video.id + '-palette', videoId: video.id, kind: 'palette', title: reference.title,
      tags: ['配色参考', '包装配色', 'B镜'], start: first.start, end: first.end, image: first.image,
      structure: reference.summary, typography: groups.map(group => group.colors.map(color => color.role + ' ' + color.hex).join('；')).join(' / '),
      motion: '本条整理配色；动作方法参照各组对应的原包装案例。', why: reference.summary,
      apply: paletteData.note + '\n\n' + apply, palette: {note: paletteData.note, groups}
    };
    data.cases = [palette, ...data.cases.filter(item => item.id !== palette.id)];
  }
  const clipsResponse = await fetch(new URL('entries/legacy-clips.json', document.baseURI));
  if (!clipsResponse.ok) throw new Error('Reference clips HTTP ' + clipsResponse.status);
  const legacyClips = await clipsResponse.json();
  for (const video of data.videos) {
    const media = legacyClips.films[video.id];
    if (!media) continue;
    video.preview = media.preview;
    video.previewDuration = media.previewDuration;
    video.referenceClips = media.clips;
  }
  data.categories = config.categories;
  data.updatedAt = '2026-12-21';
  window.FILM_LIBRARY = data;
  window.FILM_PROMPTS = prompts;
  window.FILM_ASSETS = assets;
  window.FILM_LOCAL = {};
})();
