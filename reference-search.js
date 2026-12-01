(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ReferenceSearch = factory();
})(typeof globalThis === 'object' ? globalThis : this, function () {
  const purposes = [
    {id:'explain',label:'解释概念与关系'}, {id:'compare',label:'比较差异'},
    {id:'process',label:'展示过程与变化'}, {id:'introduce',label:'介绍人物、物品与地点'},
    {id:'emphasize',label:'突出重点与结果'}, {id:'mood',label:'表现情绪与氛围'},
    {id:'fun',label:'制造趣味与反差'}, {id:'reveal',label:'建立悬念与揭晓'}
  ];
  const concepts = [
    ['想法','脑子','脑海','脑中','脑袋','灵感','奇想','想象','具象化'],
    ['拼贴','拼图','拼版','剪贴','抠像'],
    ['对比','比较','差异','区别','对照'],
    ['时间','跨度','时间轴','阶段'],
    ['很多','增多','增加','积累','数量','集合','网格'],
    ['地点','地名','位置','地图','地域'],
    ['人物介绍','人物档案','身份','姓名','名字'],
    ['重点','强调','高亮','关键词'],
    ['揭晓','揭示','悬念','打开','遮挡'],
    ['光线','光影','逆光','阴影','明暗'],
    ['纸张','纸艺','纸片','折纸','撕边'],
    ['低机位','低位','贴地'],
    ['快切','跳切','剪辑节奏','切镜']
  ];
  const normalize = value => String(value ?? '').normalize('NFKC').toLowerCase().trim();
  const flatten = value => Array.isArray(value) ? value.map(flatten).join(' ') : value && typeof value === 'object' ? Object.values(value).map(flatten).join(' ') : String(value ?? '');
  function queryGroups(query) {
    const q = normalize(query);
    if (!q) return [];
    const words = q.split(/[\s+＋,，、;；|/]+/u).filter(Boolean);
    return words.flatMap(word => {
      const matching = concepts.filter(list => list.some(term => word.includes(term)));
      const exact = concepts.find(list => list.includes(word));
      if (!exact && matching.length && (word.length > 10 || matching.length > 1 || /[的里中]/u.test(word))) return matching.map(list => ({word:list[0],terms:list,optional:word.length>10&&list[0]==='很多'}));
      return [{word,terms:exact || [word]}];
    }).filter((g, i, all) => all.findIndex(other => other.word === g.word) === i);
  }
  function search(entries, {query='', purpose=''} = {}) {
    const groups = queryGroups(query);
    return entries.flatMap(entry => {
      if (purpose && !entry.purpose_ids.includes(purpose)) return [];
      const title = normalize(entry.title);
      const intent = normalize(flatten([entry.scene,entry.understanding,entry.search_aliases]));
      const text = normalize(flatten([entry.title,entry.work,entry.observation,entry.scene,entry.understanding,entry.fun,entry.dimensions,entry.methods,entry.visual_observations,entry.search_aliases]));
      let score = 0;
      const matches = [];
      for (const group of groups) {
        // An imagination query must match the individual segment's expression,
        // rather than a whole film name or a broad whimsical-style collection.
        const candidateText = group.terms === concepts[0] ? title+' '+intent : text;
        const hit = group.terms.filter(term => candidateText.includes(term)).sort((a,b) => (title.includes(b)*3+intent.includes(b))-(title.includes(a)*3+intent.includes(a)))[0];
        if (!hit) { if(group.optional) continue; return []; }
        score += (title.includes(hit) ? 12 : intent.includes(hit) ? 8 : 3) * (group.optional ? .25 : 1);
        matches.push({query:group.word,term:hit});
      }
      return [{entry,score,matches}];
    }).sort((a,b) => b.score-a.score);
  }
  return {purposes,queryGroups,search};
});
