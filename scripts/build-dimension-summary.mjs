import {readFile, writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const text=p=>readFile(path.join(root,p),'utf8');
const read=async p=>JSON.parse(await text(p));
const index=await read('read/index.json');
const films=await Promise.all(index.films.map(f=>read(`read/films/${f.id}.json`)));
const byCase=new Map(films.flatMap(f=>f.cases.map(c=>[c.id,{film:f,case:c}])));
const editorialText=await text('references/dimension-editorial.tsv');
const editorial=new Map();
for(const line of editorialText.split(/\r?\n/).filter(l=>l&&!l.startsWith('#'))){
  const [id,scene,understand,fun,plan,...extra]=line.split('|');
  assert(!extra.length&&id&&scene&&understand&&fun&&plan,'Invalid editorial row: '+id);
  assert(!editorial.has(id),'Duplicate editorial row: '+id);
  editorial.set(id,{scene,understand,fun,plan:plan.replaceAll('\\n','\n')});
}
const aliases={'amazonia-broll-01':'amazon-outline','amazonia-broll-02':'amazon-grid','amazonia-broll-03':'amazon-split','amazonia-broll-04':'amazon-variable','amazonia-broll-07':'amazon-place','amazonia-broll-08':'amazon-products','amazonia-broll-10':'amazon-outro'};
const mapped=id=>aliases[id]||id;
const groups=Array.from({length:12},()=>[]);
const names=['视觉风格','人物与物件造型','材质与纹理','配色','构图与空间','动效方式','运动节奏','整体审美气质','文字与图形设计','光影处理','镜头运动','转场与画面衔接'];
const idsFor=film=>films.find(f=>f.id===film).cases.filter(c=>c.kind!=='palette').map(c=>c.id);
const cg=n=>`cognition-gap-c${String(n).padStart(2,'0')}`;
// Each collection has one specific mechanism. Its description is never copied
// into individual observations, benefits, amusement or generation prompts.
function add(di,name,description,ids,{kind='visual',note=''}={}){
  ids=(typeof ids==='string'?ids.split(' '):ids).map(mapped);
  assert(ids.length&&new Set(ids).size===ids.length,'Invalid members: '+name);
  groups[di].push({name,description,ids,note,kind});
}
add(0,'地标贴纸与实景','简化地标图标与同地点照片形成上下对应的旅行卡。','travel-card');
add(0,'有机轮廓与资料图文','自然轮廓提炼的线形与卫星图卡、实景共存。','amazonia-broll-01 amazonia-broll-03 amazonia-broll-07');
add(0,'纸片拼贴片头','撕边、网点、抠像与主题物件构成手工感片头。','AU01');
add(0,'纸花与白边生活拼贴','纸花、人物切片与照片构成轻巧的手作商业视觉。','casetify-c01 casetify-c03 casetify-c04');
add(0,'深蓝灰阶编辑拼贴','深蓝底上用灰阶人物、环境拼贴与少量红色强调解释关系。',[1,4,11,17].map(cg));
add(0,'灰白人物与实证分栏','低彩模型索引人物，实拍窗口保留案例证据。','AD01');
add(0,'纸艺角色舞台','纸艺角色、纸条或图表保留共同的折面外观。',idsFor('whale'));
add(0,'摄影册页与白边','照片、有限边框与人像形成摄影册页的视觉语言。','SO02 SO04 SO11 SO12 SO13 SO14 cityride-motion02');
add(0,'黑白片名极简页','暗底撤去实拍，只留线形主题物与片名字组。','SP02');
add(1,'地标轮廓简化','保留识别地标所需的轮廓，简化环境杂项。','travel-card');
add(1,'有机轮廓字形','自然转折被提炼为字形或局部可变轮廓。','amazonia-broll-01 amazonia-broll-03 amazonia-broll-04');
add(1,'灰阶人物与主题物件','用灰阶角色、服装和物件组合区分身份；折面外观需按具体原帧判断。',[1,11,13,17].map(cg));
add(1,'灰白立体外观人物','低彩立体外观人物用作案例索引；制作工艺未确认。','AD01');
add(1,'提线木偶与牵引端','中心人物通过细线与外围牵引端构成控制关系。','AD29');
add(1,'实物拟人五官','在实物上添加五官，配合真实差异和人物反应。','AU03');
add(1,'头部与想象物拼贴','头部轮廓保持，头顶出现与想法对应的花朵和小人物。','casetify-c01');
add(1,'纸艺角色轮廓','纸艺角色承担拟人动作、测量或符号化表达。','WH01 WH02 WH04 WH05');
add(1,'照片人物越框抠像','全身抠像越出照片边界，与近肖像保持同一身份。','SO02');
add(2,'贴纸厚度与投影外观','白描边和轻微投影建立贴纸与底色的分离。','travel-card');
add(2,'撕边纸片与报纸网点','纸张撕边、白边抠像和网点形成拼贴触感。','AU01');
add(2,'软木底与照片白边','软木颗粒是固定底板，白边区分照片层。','casetify-c03 casetify-c04 casetify-c05');
add(2,'资料墙的纸页与图钉','报纸、图钉和软木板组织有前后层次的资料场景。','AD02 AD13');
add(2,'木纹底与白边相册','木纹承托错位叠放的人像照片，照片仍是主体。','cityride-motion02');
add(2,'布纹、褶皱与标签贴合','观察布面或产品材料的真实表面与连接关系。','cityride-b07 amazonia-broll-08');
add(2,'纸艺折痕与碎片边缘','分块图表、纸条或碎纸保留可见纸艺边缘。','WH01 WH03 WH05');
add(2,'冰霜与火焰的两端比喻','冷暖纹理分别对应关系轴的两端，属于视觉隐喻。','AD07');
add(2,'胶片式漏光与划痕','红橙模糊、亮边与细划痕形成全屏转场材质。','AD27');
// Colour collections for individual palette windows are appended below.
add(3,'灰阶底与红色重点','灰阶或低彩背景衬托红色分类、限制或当前重点。',[cg(1),cg(6),cg(9),cg(12),'AD01','AD21']);
add(3,'局部保色的反应强调','背景去色，人物与关键物局部保色。','AU04');
add(4,'人物居中，短词分列两侧','脸位于中轴，两侧负空间承托对举短词。','GO01 AD05');
add(4,'群像上方的横向标题','群像承担动作，位于上方的大标题统一主题。','SO03');
add(4,'左下字块与右上人脸','字块与人脸分区，粗字同时充当构图色块。','SO01');
add(4,'两层人物间的竖排名字','名字位于近肖像与全身人物之间，连接脸和穿搭。','SO02');
add(4,'白边中的竖向边栏','左侧窄栏承担标题或资料，主画面保留人物。','SO04 SA08');
add(4,'主画面与反应小窗','大画面连续呈现事件，小窗补充同场反应。','AU03 HA09 HA11');
add(4,'实景与地图叠合','实景交代质感，低强度地图补方位或尺度。','HA01 SA01');
add(4,'实景与历史图像叠合','当代图像与旧资料建立对应，来源身份需核实。','HA04 HA12');
add(4,'引用窗口与外部说明','固定窗口区分引用材料和当前讲述层。','HA05 AD28');
add(4,'照片、抠像与资料分栏','照片、轮廓、资料说明各有独立阅读区。','AF02 AD01');
add(4,'静态照片与中性留白','照片缩进中性底，白边承担轻量说明。','AF01');
add(4,'空槽与收集进度框','同一外框根据已完成对象更新填入状态。','AF03');
add(4,'中央大图与周边网格','中央重点图与周边重复小图形成大小层级。','cityride-motion01 cityride-motion02');
add(4,'等宽三联与多图比较','等宽图像各自保留内容，外层对齐便于比较。','SO12 SO14 amazonia-broll-06');
add(4,'近肖像、整身与细节小图','不同尺度照片分别看脸、穿搭与细节。','SO11');
add(4,'窄图与宽字交叉','横标题跨过窄竖图，图文方向形成对照。','SO09');
add(4,'照片墙与不等大拼贴','照片按网格或矩形分隔收纳，保留重点与边界。','casetify-c04 amazonia-broll-02 amazonia-broll-09');
add(4,'左说明、右样张','功能说明保持，另一侧展示与其对应的样张。','cityride-motion04');
add(4,'产品陈列与文字空位','多件产品保持固定关系，标题只占预留空处。','casetify-c09');
add(4,'真人使用与佩戴展示','真人、产品及连接结构共同说明真实使用关系。','casetify-c10');
add(8,'现场空位中的轻量旁注','小型文字放在现场留白，说明可见的停顿或阶段。','HA07');
add(4,'中心对象与周围信息','一个中心物件或人物被外围指标、因素或牵引关系解释。','CA02 AD12 AD29');
add(4,'大框包含小框','边界表达整体和条件的包含层级。','CA03');
add(4,'固定时间轴与跨度条','节点或时间条保持可比位置，当前重点另作强调。',[cg(9),cg(12),cg(15)]);
add(4,'同底并列角色或物件','不同类别共处一个展示场域，标签解释归属。',[cg(1),cg(11),cg(13),cg(14),cg(17),cg(20),'WH01']);
add(4,'对照分屏','相同观看条件下并置原型与结果或多个例子。','amazonia-broll-03 AD06 SO07');
add(4,'前景框住远处行动','固定暗通道或拱门为远处人物提供框景。','cityride-b02 cityride-b03');
add(4,'近物与远处人物的层次','前景小物与后景活动分配不同清晰度和位置。','cityride-b04 cityride-b10');
add(4,'俯视路线与小尺度人物','路线保留连续几何，人物以小尺度提供位置线索。','cityride-b12 cityride-b13 cityride-b15');
add(4,'头部上方的想象留白','头部在下，想象元素使用上部空位。','casetify-c01');
add(4,'两侧大字与中轴海报','左右大字留出中间竖槽，海报与章序分级。','SA04');
add(4,'低干扰底上的引文区','暗底留白承托引号和逐行引文。',[cg(21)]);
add(4,'名单高亮与代表作品','固定名单中只强调一行，作品与被强调者对应。','amazonia-broll-05');
add(5,'轮廓描线与退去底图','路径先对应真实来源，最终撤去底图保留图形。','amazonia-broll-01');
add(5,'局部字形变化','外框不动，字形只改变指定轮廓。','amazonia-broll-04');
add(5,'产品锁中与背景环向扫动','产品近似保持中轴，背景旋转或径向扫动，具体制作方法未确认。','cityride-motion03');
add(5,'图卡错峰加入','新增卡片单独运动，旧项保留，最后整组停读。',[cg(2),cg(8),'SO11','cityride-motion01','cityride-motion02']);
add(5,'界面操作与阻碍反馈','目标、操作和阻碍按因果顺序出现，设备提供稳定容器。','AD04 AD09 AD14 AD18 AD23');
add(5,'物品拟人与跟随五官','物品先成立，五官后出现并跟随实物。','AU03');
add(5,'头顶想象物错峰出现','头部保持锚点，想象物分批占用上部空间。','casetify-c01');
add(5,'触控触发纸花反馈','真实触碰先发生，花朵随后展开、保持和退去。','casetify-c06');
add(5,'符号密度增加','角色与场景保持，符号数量和覆盖范围递增。','WH04');
add(5,'碎片向外爆发','主体动作触发碎片快速扩散，中心仍可读。','WH05');
add(5,'薄片字面展开','字面由薄变为完整，不等同于单纯横移或已核实三维旋转。','SO01 SO02 SO05 SO06 SO08 SO09');
add(5,'两行文字反向进入','主行先稳住，次行从相反方向加入。','SO10');
add(5,'照片墙分批建立','分批增加照片，再重排或停留形成完整集合。','casetify-c04');
add(5,'设备扫过，照片逐排退去','设备经过对应位置时，该行照片退出。','casetify-c05');
add(5,'阶段高亮迁移','节点与文字位置不变，只改变当前重点。',[cg(12),cg(15)]);
add(5,'元素清单逐项累积','图文按叙述顺序补齐，旧项保留以形成总览。',['AD12','AD15','AD19','AD20','AD24',...([5,7,10,13,14,16].map(cg))]);
add(5,'空间组装与标题接力','固定空间基准，构件逐组补齐，主题字随后让位。','HO01');
add(5,'设备阶段横排展开','同模板设备表示不同步骤，整体让位继续补新阶段。','AD26');
add(5,'线延伸为指向箭头','先定位点，再延长线与箭头，最后显示准确标注。','SA07');
add(5,'全局网格展开','资料图由少到多，整组统一控制尺度和位置。','amazonia-broll-02');
add(6,'错峰动作与整组停读','镜内元素先后动作，完成后保留整个可读状态。',[cg(2),cg(8),cg(21),'SO10','SO11','casetify-c01','AD01','AD20']);
add(6,'镜内重复与逐次累积','重复动作或新增元素逐次增加，记录的是镜内时间关系。','AD09 AD14 AD24 AD26 WH04 casetify-c04');
add(6,'分阶段描线与收束','先完成一项信息任务，再进入下一状态。','amazonia-broll-01 amazonia-broll-10');
add(6,'剪辑参考：静态照片快切','同一背景中以切镜更换照片；照片内部主要静止。','casetify-c03',{kind:'editing',note:'剪辑镜长与照片内部运动分开，不补音乐卡点。'});
add(6,'剪辑参考：完成状态跳切','用切镜逐步补齐字母珠，未展示连续穿珠。','casetify-c08',{kind:'editing',note:'只描述状态切换，不推定停格拍摄或连续穿珠工艺。'});
add(6,'剪辑参考：玩法、压缩与揭晓','先理解玩法，熟悉后压缩重复，关键结果留等待与反应。','rhythm-editing',{kind:'editing',note:'仅剪辑结构参考，不做包装分析和包装提示词。'});
add(7,'暖阳城市生活感','透光叶片、长阴影与开阔生活环境支持温暖轻松的气质归纳。','cityride-b05 cityride-b06 cityride-b15',{note:'气质是基于可见特征的审美归纳，不扩写用户偏好。'});
add(7,'克制摄影册页感','白边、有限版式与材料细节支持安静的翻阅观感。','SO04 SO05 SO11 SO13');
add(7,'俏皮拟人与奇想','实物五官或头顶纸花形成轻巧的超现实趣味。','AU03 casetify-c01 casetify-c06');
add(7,'有秩序的资料解释感','稳定图文关系和分阶段强调形成有条理的观感。',[cg(9),cg(15),'AD01','AD11','CA03','amazonia-broll-03']);
add(7,'黑场减层的克制收尾','实拍退出后的线形物件和大片留白集中最后识别。','SP02');
add(8,'人物两侧对举短词','短词分列人物两侧，中文与辅助说明建立层级。','GO01 AD05');
add(8,'群像上方主题字','标题横放群像上方，字重稳定多人轮廓。','SO03');
add(8,'侧栏与照片缝隙竖字','竖字分别放在白边或图像接缝，具体位置随片段记录。','SO02 SO04 SO07');
add(8,'统一字形的章节体系','章序、章名与辅助字分级，多个章节沿用同套字形。','GO02 HA03 HA08 HA10 SO05');
add(8,'逐行引文与首尾引号','准确引文逐行建立，引号或署名界定引用边界。',['SA05',cg(21)]);
add(8,'角标、姓名与时间牌','小面积固定组件说明谁、何时或属于哪一章。','AU02 AD03 SA06');
add(8,'局部放大与指向标注','圆图、圈线或箭头指向明确对象，保持现场关系。','SO06 HA06 SA07');
add(8,'数量与单位同级标题','数字与汉字一起表达准确数量，不擅加计数动画。','SO08 SO09 SO10');
add(8,'关键词与两行判断','少量标题在实拍或低干扰底上突出当前判断。',['CA01',cg(3),cg(6),cg(7),cg(19),'HO01']);
add(8,'数据、时间与条件图形','条、轴、框或饼图表达数据与关系，内容需核实。',['CA02','CA03','WH02','WH03','AD07','AD08','AD23',cg(9),cg(12),cg(15),cg(18)]);
add(8,'身份与对象标签','人物、物品或结果的短标签与其对象邻近。',['AD01','AD15','AF02','AF03','HO03','SA08','cityride-motion04',...([1,4,5,10,11,13,14,16,17,20,22].map(cg))]);
add(8,'资料来源与高亮摘要','资料页、日期和对应摘要说明证据来自哪里。','HA02 HA04 HA05 HA12 AD11 AD21 AD22');
add(8,'图标与符号的非文字说明','符号分别承担干扰、观点或牵引关系的含义。','WH04 AD29');
add(8,'图文片名与产品字序','线形物件、系列词或陈列花字承担最终命名。','SP01 SP02 SA02 SA04 AD16 AD17 AD24 AD25 casetify-c08 casetify-c09');
add(8,'有机线形与地域地名','原创字形与准确地名分别承担系统识别和地点说明。','amazonia-broll-01 amazonia-broll-04 amazonia-broll-07');
add(8,'名单高亮与作者作品','高亮行、人名与作品保持一一对应。','amazonia-broll-05');
add(9,'贴纸投影外观','轻微厚度和投影将图标从底色中分离。','travel-card');
add(9,'真实材料上的自然明暗','保留表面褶皱、接触阴影与自然高光，不反推灯位。','amazonia-broll-08');
add(9,'树叶透光','叶片间天空与透光变化建立抬头观察的光线层次。','cityride-b05');
add(9,'逆光街角与长阴影','远处人物与路面长阴影在稳定街景中共同成立。','cityride-b06');
add(9,'晚霞与水面倒影','天空暖色与水面反射建立开阔环境的明暗层次。','cityride-b15');
add(9,'暗舱窄窗亮线','大面积暗部中保留窄窗环境光，不强行提亮全场。','SA06');
add(9,'后期压暗托出标题','实拍压暗或加遮罩，避免与高对比文字竞争。',[cg(1),cg(3),cg(6),cg(7)]);
add(9,'示意物件的长投影','长投影与灰阶柱体表示体积和层级。','AD20');
add(10,'真实取景：低位跟随','低机位随车轮移动，主体相对稳定，地面纹理流过。','cityride-b01',{kind:'camera'});
add(10,'真实取景：同镜平移换主体','同一镜头由人物平移到泡泡，注意力连续交接。','cityride-b08',{kind:'camera'});
add(10,'真实取景：抬头轻移','取景向树冠与天空改变，不据画面变化认定剧烈抖动。','cityride-b05',{kind:'camera'});
add(10,'真实取景：高位环境缓移','高位视角缓慢变化，路线与微小人物说明环境尺度。','cityride-b12 cityride-b15',{kind:'camera'});
add(10,'对照参考：固定机位等主体经过','通道、拱门或地面前景保持，运动来自人物经过。','cityride-b02 cityride-b03 cityride-b14',{kind:'fixed',note:'这些是固定机位的对照案例，不属于相机运动。'});
add(10,'对照参考：机位保持，改变焦点','水纹变散景或散景回清晰，改变的是焦点。','cityride-b09 cityride-b11',{kind:'focus',note:'对焦变化单列，不写成推镜；两段的虚实方向相反。'});
add(10,'虚拟展示：资料空间推进','资料全景到局部卡片的取景与透视变化，制作分工未确认。','AD02 AD13',{kind:'virtual',note:'与实拍摄影机运动分区，不反推二维或三维制作工艺。'});
add(10,'虚拟展示：图卡版面缩放','图卡整体尺度变化，摄影机是否移动不据此推定。','amazonia-broll-01 amazonia-broll-02 amazonia-broll-10',{kind:'layout'});
add(11,'主题物件遮挡揭晓','主题物件的边缘或孔洞接交画面，素材按顺序接力。','AU01');
add(11,'花形遮罩展开实拍','拼贴收成点，再从花形边界打开真实工作桌。','casetify-c02');
add(11,'页角覆盖换照片','新页卷入覆盖旧图，稳定外框中更换内容。','SO13');
add(11,'白线与光带接交','白线成框或光带退出后，由下一章节画面接管。','SO05 SO12');
add(11,'固定窗口内换素材','外框不动，只切换内部视频或照片。','cityride-motion05 AD28');
add(11,'标题跨实拍切镜保持','文字位置与内容保持，底层实拍换镜。',['GO02','SO01','SO04','SA05',cg(16)]);
add(11,'设备不动，替换界面状态','机身为锚点，屏幕页或重点图标接续替换。','AD10 AD17 AD18 AD23 AD25');
add(11,'资料页进入正文示例','资料中的局部区域经推进或显露成为正文主体。','AD02 AD13');
add(11,'图解表示方式接力','公式、图表、资料和摘要依信息任务接替，旧层让位。',['AD08','AD11','AD21','AD22',cg(18)]);
add(11,'动作翻面揭示背面','同一只手的连续翻面动作连接屏幕与背壳。','casetify-c07');
add(11,'状态跳切补齐对象','以切镜显示字母珠从空到完整，动作过程未展示。','casetify-c08');
add(11,'全屏漏光段落标点','黑到红橙、亮白再回黑，切入另一叙述层。','AD27');
add(11,'撤去实拍，只留片名','逐步减层为黑底线形物件和片名字组。','SP02');
add(11,'中心标志位置匹配快切','标志保持近似位置，材料和产品底图硬切替换。','amazonia-broll-08');
add(11,'图卡退去，环境接管','人物图组收小退去，由环境再交给标志收束。','amazonia-broll-10');
add(11,'退去底图保留图形','真实来源图撤去，提炼图形成为纯底上的主信息。','amazonia-broll-01');

for(const file of ['references/prada-aesthetic-groups.json','references/ai-birds-groups.json','references/startup-debt-groups.json','references/two-million-groups.json','references/common-prosperity-groups.json','references/aesthetic-education-groups.json','references/commodity-economy-groups.json','references/business-packaging-groups.json','references/her-story-groups.json','references/ai-design-groups.json','references/xueliu-groups.json','references/spirit-motion-groups.json','references/france-exam-groups.json','references/death-pepper-groups.json','references/child-funding-groups.json','references/wedding-groups.json','references/rent500-groups.json','references/decameron-groups.json','references/dark-deco-groups.json','references/creative-three-groups.json','references/tim-editing-groups.json','references/india-gold-groups.json','references/tuscany-groups.json','references/sleepless72-groups.json','references/busy-vlog-groups.json','references/latepost-groups.json','references/skip-ad-groups.json','references/gravity-groups.json','references/listening-generation-groups.json','references/if-discovered-groups.json','references/say-you-love-me-groups.json','references/ralph-trademark-groups.json','references/company-illness-groups.json']) for(const g of await read(file)) add(g.dimension,g.name,g.description,g.ids,{kind:g.kind,note:g.note});

const clock=t=>`${String(Math.floor(t/60)).padStart(2,'0')}:${(t%60).toFixed(3).padStart(6,'0')}`;
const relative=u=>u?.replace('https://manman130696-dot.github.io/film-library/','')||'';
const footer='\n新作执行信息：画幅 {比例}；时长 {按阅读与动作需要确定}；输入素材 {清单}。以上为借鉴方法后的新作设计，不是原片工程参数。默认不生成声音，不处理本段与上下文的连接。';
const records=[];
const typographyCounts=new Map();
for(const {case:c} of byCase.values()){
 const t=c.existing_record.typography;
 if(t)typographyCounts.set(t,(typographyCounts.get(t)||0)+1);
}
// Original source excerpts remain attached to each applicable dimension.
// A collection's general description must not become a supposed observation.
const dimensionEvidence=(c,di)=>{
 const annotated=c.visual_annotations?.dimensions?.find(d=>d.key===['style','subjects','texture','color','composition','animation','rhythm','aesthetic','typography','lighting','camera','transition'][di]);
 if(annotated)return annotated.description;
 const e=c.existing_record;
 const specificTypography=typographyCounts.get(e.typography)===1?e.typography:'';
 if(di===7)return editorial.get(c.id).fun+'（审美与设计归纳）';
 if([5,6,10,11].includes(di))return e.motion||'原记录未提供足够的动态描述，保留待核对。';
 if(di===8)return specificTypography||e.structure;
 if([1,2,3,9].includes(di))return [e.structure,specificTypography].filter(Boolean).join('\n');
 return e.structure;
};
for(const [id,{film:f,case:c}] of byCase){
 const recordId=mapped(id), e=c.existing_record, palette=c.kind==='palette';
 const edit=editorial.get(id);
 assert(palette||edit,'Missing per-record editorial: '+id);
 const membership=groups.flatMap((gs,di)=>gs.filter(g=>g.ids.includes(recordId)).map(g=>({di,g})));
 const observations=Object.fromEntries([...new Set(membership.map(x=>x.di))].map(di=>[names[di],dimensionEvidence(c,di)]));
 const r={id:recordId,filmId:f.id,caseId:id,work:f.title,title:c.title,time:`${clock(c.start)}–${clock(c.end)}`,range:palette?'配色来源总览；请进入具体色组查看各自时间范围':'归档案例定位范围，可能包含多镜头或多次出现；未在本轮重测边界',type:'report',source:relative(c.details_url),evidence:'已核对归档记录与本次归纳；未在本轮重新回看全部原片',description:e.structure||f.summary,scene:palette?'同一影片中多个独立色组的来源目录。':edit.scene,understand:palette?'先选具体色组，再查看该组的颜色角色、原帧和时间，避免混用不同段落。':edit.understand,fun:palette?'各色组的视觉趣味分别记录；不把整部影片当作一套配色。':edit.fun,observations,originalRecord:e,sourceBasis:c.evidenceBasis||'已有归档分析与配色记录',preference:f.preference,uses:c.tags?.filter(t=>['B镜','镜头包装','配色参考'].includes(t))||[],pending:'来源记录中的“本次”指此前归档过程。本轮核对分类与文字，不宣称重看全部原片。未核实的字体、数据、速度曲线和制作参数继续待定。',prompt:palette?'':edit.plan+footer,suggestion:'逐条借鉴建议见本页提示词；原片已有的建议保留在下方原分析摘录中。',originalSuggestion:c.adaptation_suggestion||'',playback:relative(c.viewer_url),image:relative(c.image_url||f.poster_url),video:relative(c.playback_url||f.preview_url),playbackStart:c.playback_start??c.start,playbackEnd:c.playback_end??c.end,start:c.start,end:c.end,previewCoversRange:c.preview_covers_range,previewDuration:f.preview_duration,editorialStatus:'checked_against_archived_record',palette:c.palette||null};
 if(palette){
  r.noPrompt=true;r.childRecordIds=[];r.uses=['配色来源目录'];
  for(const [i,g] of c.palette.groups.entries()){
   const childId=`${id}--${i+1}`;
   r.childRecordIds.push(childId);
   const colourRoles=g.colors.map(x=>`${x.role} ${x.hex}（${x.use}）`).join('；');
   add(3,g.name,g.observation,[childId],{note:'色值是归档近似参考；面积比例为新作建议。请以本条时间与截图对应的色组为准。'});
   records.push({...r,id:childId,parentRecordId:recordId,childRecordIds:undefined,noPrompt:false,title:`配色方案｜${g.name}`,time:`${clock(g.start)}–${clock(g.end)}`,range:'本色组的归档定位范围；非整部影片的统一配色',description:g.observation,scene:g.broll,understand:'颜色角色：'+colourRoles,fun:editorial.get(g.sourceCaseId)?.fun||g.observation+'（色彩关系归纳）',observations:{配色:colourRoles},prompt:g.prompt+'\n近似参考色：'+colourRoles+'\n新作建议比例：'+g.proportions+footer,suggestion:'色值和建议比例与原片测量结果分开；新内容重新检查文字对比度。',palette:{note:c.palette.note,groups:[g]},image:relative(g.image),video:relative(g.playback_url||f.preview_url),playbackStart:g.playback_start??g.start,playbackEnd:g.playback_end??g.end,start:g.start,end:g.end,previewCoversRange:g.preview_covers_range,uses:['配色参考']});
  }
 }
 if(['ai-birds','startup-debt','two-million','common-prosperity','aesthetic-education','commodity-economy','her-story','ai-design'].includes(f.id)){r.evidence='本次原帧与重点连续采样核对，完整连续播放待验收';r.range='本次原片定位范围；时间轴与完整预览一致';r.pending='声音未听辨；精确缓动与连续播放观感待核对；片内事实未外部核查';r.editorialStatus='source_frames_reviewed';}
 if(f.id==='france-exam'){r.evidence="已查看全片0–336.583秒1秒源PTS取样、全部候选镜段前后帧；84–93、98–102、146–155、209–215、294–301秒另看0.25秒取样。未完成播放器全程连续回看；声音按用户习惯不分析。";r.range='本次原片参考区间；完整同轴轻量预览';r.pending='全片实时连续观看与精确曲线待核对；声音不分析；知识事实未外部核查';r.editorialStatus='source_frames_reviewed';}
 if(f.id==='xueliu'){r.evidence="已查看0–31.133秒全范围0.5秒源PTS采样、10.8–20.8秒0.1秒衔接采样及逐段前后代表画面。连续实时播放、精确缓动与全部源帧边界仍待核验；不分析声音。";r.range='本次提供素材的源时间；完整31.133秒同轴轻量预览';r.pending='精确缓动与实时连续播放待核验；声音按用户要求不分析；素材末句未完';r.editorialStatus='source_frames_reviewed';}
 if(f.id==='xueliu'){r.evidence="已查看0–31.133秒全范围0.5秒源PTS采样、10.8–20.8秒0.1秒衔接采样及逐段前后代表画面。连续实时播放、精确缓动与全部源帧边界仍待核验；不分析声音。";r.range='本次提供素材的源时间；完整31.133秒同轴轻量预览';r.pending='精确缓动与实时连续播放待核验；声音按用户要求不分析；素材末句未完';r.editorialStatus='source_frames_reviewed';}
 if(f.id==='ralph-trademark'){r.evidence="全片540.033333秒；已核对每2秒源PTS采样、全部初始前后代表画面及7组0.4秒重点序列。状态与顺序已采样复核，连续动态审看、精确缓动及全部摄影切点仍待核；声音按用户习惯不分析。";r.range='本片原时间轴，完整同轴轻量预览；参考区间可能包含多素材';r.pending='连续动态审看、精确缓动及摄影切点仍待核；声音不分析；片内事实未外核';r.editorialStatus='source_frames_reviewed';}
 if(f.id==='company-illness'){r.evidence="全片135.2秒；已查看全片0.5秒PTS采样、全部镜段代表帧、重点0.2/0.1秒序列及42、55秒局部源帧。68个分析镜段与75个时间窗；连续动态审看、精确缓动仍待核对；声音按用户要求不分析。";r.range='原片同轴时间，完整720×540轻量预览';r.pending='连续动态审看、精确缓动待核；声音不分析';r.editorialStatus='source_frames_reviewed';}
 if(f.id==='child-funding'){r.evidence="全片241.633333秒；已查看每1秒全范围源PTS采样、初始6组前后代表画面，另查看12组重点0.5秒序列（取自0.25秒PTS采样）。48个复合回看段由引擎保留测量与人工分段记录，不是摄影硬切穷尽计数。连续实时播放、精确缓动与全部切点尚待核验；声音按既定偏好不分析。";r.range='原片同轴参考区间；复合段不等于摄影硬切';r.pending='连续实时播放、精确缓动与作者关系待核；声音不分析';r.editorialStatus='source_frames_reviewed';}
 if(f.id==='say-you-love-me'){r.evidence="全片0–20秒以0.5秒采样概览，0–17.4秒以0.12秒源PTS序列复核；八处切换区间每源帧复核。已查看全部联系表、a/b代表帧和局部源帧。浏览器本地文件播放被限制，本地服务端口不可用，未完成连续实时播放与交互验收；精确缓动、运动模糊观感与声音卡点未确认。声音按用户既有要求不分析。";r.range='原片同轴参考区间；复合段不等于摄影硬切';r.pending='连续实时播放、精确缓动待核；声音不分析';r.editorialStatus='source_sequence_reviewed_realtime_pending';}
 if(f.id==='wedding'){r.evidence="全片0–235.533秒按0.5秒源PTS采样并查看472帧，另看全部279组a/b代表帧；8处重点局部以0.12–0.2秒或每源帧复核。合并52个闪色、连续运动或重复版面候选。227段服务回看，部分包含次级换画，不视为摄影硬切总数。浏览器本地文件被策略阻止，本地服务端口受限；连续实时播放、交互与精确缓动未验收。声音按用户既有偏好不分析。";r.range='源时间同轴参考区间；回看段含部分次级换画';r.pending='连续实时播放、精确缓动及网页交互待核；本次不分析声音';r.editorialStatus='source_sequence_reviewed_realtime_pending';}
 if(f.id==='decameron'){r.evidence="沿用已保存的《十日谈｜访谈B镜、包装与配色分析》。此前报告记录：源片826.259593秒、3840×2160、29.97fps；已查看全片每2秒源PTS取样413帧、全部231组a/b代表帧，并查看12组重点区间的0.5秒同轴兼容预览PTS序列。231段为测量候选形成的回看段，含次级切镜与镜内包装变化，不是摄影硬切穷尽数。未完成浏览器实时连续播放和交互验收；精确缓动未核。按用户既定偏好不分析声音。 本次发布另从同一原片抽取48张源PTS代表帧并核对，与既有分析对应；参考区间与完整预览保持同一原片时间轴。";r.range='已保存分析的原片同轴参考区间；非摄影硬切边界';r.pending='连续实时动态审看与精确缓动待核；不分析声音；画内事实未经外部核验';r.editorialStatus='archived_analysis_and_publication_frames_reviewed';}
 if(f.id==='rent500'){r.evidence="原片3840×2160、25fps、1208.2秒。已查看0–1208.2秒每2秒的605张源PTS帧、315组前后代表帧与22组重点约0.52秒采样共840帧。用引擎合并10个亮色交接候选，留下305个回看段；部分段包含多次资料换画或复合场景，不是精确摄影硬切统计。已实际验证Chrome本地视频静音播放；全片持续动态审看与精确缓动尚未完成。声音按既定偏好不分析。";r.range='源时间同轴参考区间；部分参考包含多镜或多资料';r.pending='全片持续动态审看、精确缓动待核；本次不分析声音';r.editorialStatus='source_sequence_reviewed';r.noPrompt=!!c.noPrompt;r.prompt=c.noPrompt?'':edit.plan+footer;r.suggestion=c.adaptation_suggestion||'';}
 if(f.id==='prada-aesthetic'){r.noPrompt=!!c.noPrompt;r.prompt=c.noPrompt?'':edit.plan+footer;r.evidence="已查看0–61.9秒每0.5秒源PTS取样共124帧、全部镜段前后帧；1.666667和7.333333秒切点另看源帧邻帧。全片连续实时播放和网页交互未验收：本地服务端口与浏览器本地文件受限。未核实精确灯位、焦段、品牌官方色值；按用户既有偏好不分析声音。";r.range='原片同轴参考范围；不是逐帧摄影切点穷尽声明';r.pending='实时连续播放与网页交互未验收；声音不分析';r.editorialStatus='source_frames_reviewed';}
 if(f.id==='dark-deco'){r.evidence="沿用已保存的Dark Deco视觉风格专题分析：此前已查看0–150秒每2秒76帧、53组候选区间前后联系表及95.5–104秒0.5秒采样。本次发布核对同源SHA-256，并按报告代表源PTS重新提取12张画面。参考时间窗用于查找，不是确认的摄影切点；静态构图与颜色判断不扩写为动态事实。";r.range='已保存专题分析的参考窗口；非逐帧确认切点';r.pending='完整连续动态审看与精确切点待核；不分析声音；不同资料画面分组使用';r.editorialStatus='archived_style_analysis_and_source_frame_check';}
 if(f.id==='if-discovered'){r.evidence="已查看0–456秒每1秒源PTS采样、全部146组前后代表帧，以及58–64、94–106、441–455秒0.2秒源PTS序列。146段是测量候选形成的回看索引，包含窗口内部次级换画和短暂黑帧，不能作为摄影硬切穷尽数。本地服务器端口受限，浏览器file协议被策略阻止；连续实时播放、网页交互与精确缓动未验收。声音按既定偏好不分析。";r.range='原片同轴参考区间；回看单元不等于摄影硬切';r.pending='连续实时播放和精确缓动待核；不分析声音';r.editorialStatus='source_sequence_reviewed_realtime_pending';}
 if(f.id==='creative-three'){r.evidence="源片实测186.640秒，2880×2160，25fps，SHA-256为7b7ca270af5736a259097238b500fd1efbde49757252532cc7c093c1a10e1152。全片每1秒187帧、目标0.5秒、实取每0.52秒359帧源PTS序列与全部86组a/b代表帧做视觉核对；测量边界为回看单元，保留检测原始证据，不宣称86个真实硬切。普通实拍不生成提示词。浏览器本地播放受限，未完成实时连续审看和前端交互验收；不分析声音。";r.range='原片同轴参考区间；86回看单元非摄影硬切穷尽数';r.pending='实时连续动态、精确缓动与引用来源待核；不分析声音';r.editorialStatus='source_pts_sequence_reviewed_realtime_pending';}
 if(f.id==='gravity'){r.evidence="沿用已保存的《音乐中的引力弹弓｜审美配色与图解包装分析》。此前已看全片0.5秒源PTS采样218帧，重点135帧加密。本次核对同源SHA-256，并按各参考区间重新抽取24张原片画面。12组是版面参考区间，不是12个摄影硬切。动态顺序沿用归档连续帧观察；实时连续审看与精确缓动待核。不分析声音或核验乐理结论。";r.range='原片同轴参考区间；非摄影硬切统计';r.pending='精确缓动与实时连续审看待核；按既定偏好不分析声音';r.editorialStatus='archived_analysis_and_publication_frames_reviewed';}
 if(f.id==='listening-generation'){r.evidence="已查看0–1186.854秒每约2秒的593张源PTS取样、全部366组前后代表帧；120–156、298–324、1094–1128秒每约0.50秒序列，222–242、470–482秒每约0.267秒序列共312帧已查看。366个单元由测量候选形成，包含图层变换误触发与内部次级换画，不能当作已确认的摄影硬切总数。参考区间按表达任务定位，不是严格切点。浏览器本地file协议被策略阻止，本地服务端口受限，连续实时播放、精确缓动和完整交互尚未验收。声音不分析。";r.range='原片同轴参考区间；回看候选不是摄影硬切穷尽数';r.pending='实时连续动态与精确缓动待核；不分析声音；AI段含概念演示';r.editorialStatus='source_pts_sequence_reviewed_realtime_pending';}
 if(f.id==='tim-editing'){r.evidence="源视频流实测284.166667秒、3840×2160、24fps；容器含音频尾部共284.235011秒。全片285张每1秒源PTS帧、初始112组代表帧、149组修正代表帧，以及长复合段64张局部场景候选和重点连续序列用于视觉复核。Chrome本地H.264预览已静音正常速播放到4:44；动态观察以逐段源帧为主，未声称全片逐帧人工穷尽所有硬切。声音按用户既有偏好不分析。";r.range='源时间同轴参考区间；149为测量回看单元，非摄影硬切穷尽统计';r.pending='精确缓动与全部摄影切点未核；声音不分析';r.editorialStatus='source_pts_sequence_reviewed';}
 if(f.id==='india-gold'){r.evidence="原视频流1287.666667秒，2560×1440、30fps；容器1287.683991秒含音频尾部。已查看全片每4秒概览322帧、532组源PTS前后代表帧，以及36组重点的1秒顺序联系表；重点0.5秒解码帧共930张留作证据，其中选用帧与时间单列。32处同一图形或连续取景导致的候选边界经引擎合并，保留500个回看单元；复合单元仍含次级换画，不是摄影硬切穷尽数。未完成全片正常速连续审看，精确缓动、运动模糊观感和逐帧穷尽切点待核。按用户既定偏好不分析声音。";r.range='原片同轴参考区间；500回看单元非摄影硬切穷尽数';r.pending='正常速全片连续审看、精确缓动与资料事实待核；声音不分析';r.editorialStatus='source_frames_and_sequences_reviewed_realtime_pending';}
 if(f.id==='tuscany'){r.evidence="原片视频流576.700秒（9分36.7秒），1280×720、30fps；容器含音频尾部576.783673秒，SHA-256：085e818a9fc1dfc873fa180df5b59319db3111ce16f048bbe69e8b9d4ff1f5a2。全片每2秒289张源PTS概览、全部22组前后代表帧已查看；34组重点区间各选10张0.5秒采样来源的顺序帧核对，片头0–2.9秒另以0.1秒30张源PTS帧核对。全片0.5秒1154帧保留为证据，未将全部生成帧都算作人工查看。22个测量候选段仅作回看索引，长段含多次内部变化，不是摄影硬切数。未完成正常速全片连续审看与精确缓动核验；本地服务绑定被环境拒绝、浏览器本地文件被策略阻止。声音按既定偏好不分析。";r.range='原片同轴视觉任务区间；非摄影硬切';r.pending='正常速连续动态与精确缓动待核；声音不分析';r.editorialStatus='source_pts_sequence_reviewed_realtime_pending';}
 if(f.id==='skip-ad'){r.evidence="沿用已保存的《帮忙跳过广告》分析：此前查看0–342秒每2秒172张源PTS概览、0.5秒685张全片顺序帧，以及7组测量回看单元代表帧。7个回看单元不是摄影硬切数；本次35组为视觉任务参考区间，允许局部重叠。全片正常速连续审看、精确缓动和运动模糊仍待核。发布时核对同源规格1080×1444、30fps、342.166667秒，并重新提取105张原片代表帧；不把新增静态截图视为动态复核。声音不分析。源文件SHA-256：ca5b93eb768b9814e53ccc317076b4b24c551ee5d6cd61b75e36d02c300ef8c5";r.range='已保存分析的视觉任务区间，允许局部重叠；非摄影硬切统计';r.pending='正常速连续审看与精确缓动待核；声音不分析';r.editorialStatus='archived_analysis_with_publication_source_frames';}
 if(f.id==='sleepless72'){r.evidence="视频流实测516.733333秒（8分36.733秒），1920×1080、30fps，源SHA-256：b9b1490a59ef4b9ebe88ca6a6ad7732cdbe394dd9572b9769993e7297f72ce3e。已查看全片每2秒概览259帧、195组前后代表帧，以及20组重点区间共327张0.5秒采样来源的顺序帧。全片0.5秒帧共1034张保留用于定位，不将全部生成帧算作已逐张查看。195是自动测量候选回看单元，含闪光、图层变化误触发和镜内次级换画，不能当作已确认摄影硬切数。31组按表达任务归档，可跨候选单元。本地HTTP端口绑定被环境拒绝，file协议被浏览器策略阻止；全片正常速连续审看、精确缓动和完整页面交互尚未核验。声音按既定偏好不分析。\n\n- 全片正常速连续审看、精确缓动曲线、运动模糊观感与逐帧穷尽切点未核验；动作先后依据列出的顺序源帧。\n- 195个测量候选仅作回看索引，不是195个已确认摄影硬切；极短亮变和复合长段均保留原测量。\n- 不分析对白、配乐、音效或声画同步；保留原混音，文字仅据可读烧录字幕与设计字。\n- 片中模型名称、版本、日期、性能评价和商业主张均为历史展示内容，未作当前事实核查；仅借鉴表达方式。\n- 未取得原工程，无法确认原字体名、软件、插件、关键帧曲线、拍摄灯位；虚拟版面运动与真实摄影运动分开。\n- 引用作品人物仅用集合索引，不推断真人身份或把不同作品的人物关联为同一个角色。 发布时重新核对源文件SHA-256与规格；93张新增截图仅为静态证据，不代表动态复核已完成。";r.range='已保存分析的视觉任务区间，允许局部重叠；非摄影硬切统计';r.pending='正常速连续审看与精确缓动待核；声音不分析';r.editorialStatus='archived_analysis_with_publication_source_frames';}
 if(f.id==='busy-vlog'){r.evidence="查看原片解码源PTS画面：全部68组前后代表帧、121张2秒概览，以及6段重点381张顺序帧；保留逐帧映射。不包含正常速全片连续审看。声音不分析。\n全片241.2秒视频流、容器241.255329秒；68个自动测量候选回看单元，不作为68个已确认摄影硬切。\n已查看全部136张a/b代表帧、全片2秒间隔121张源PTS概览、6段重点共381张顺序帧；目标间隔0.25秒，30fps实际选帧步进约0.266667秒，以frame-map.json为准。\n本地HTTP监听被环境拒绝，浏览器file协议被安全策略阻止；未完成正常速全片连续审看和页面交互；不以顺序帧代替精确缓动、运动模糊与完整播放验证。\n声音按用户既定偏好不分析、不转写；原混音保留，预览默认静音。字幕仅据可读烧录画面，不推断实际对白与同步点。\n色彩为视觉近似；未取得工程，不确认字体、软件、插件、关键帧曲线和灯位。时间百分比是画面叙事包装，不是任务量测量。\n普通实拍只做行为、构图、节奏观察；提示词仅为包装设计、静态审美或已有素材编排，不反推普通实拍拍摄生成。";r.range='本次原片视觉任务区间；允许跨候选回看单元，非硬切计数';r.pending='正常速连续审看与精确缓动待核；声音不分析';r.editorialStatus='source_frames_reviewed_realtime_pending';}
 if(f.id==='latepost'){r.evidence="输入文件《晚点类型.mp4》，源视频流720×1280、30fps、1260.133333秒；容器音频尾部比视频约长0.06秒。源SHA-256：313e3cc709fd4eae5045e75939597a6b270ce19c5a891240ff8a9bd7bb3a48c4。已查看全片每2秒631张源PTS帧、197个检测单元共394张前后代表帧，并查看18处重点区间每0.5秒680张源PTS顺序帧。取样覆盖片尾1260.0秒；顺序帧与正常速度连续审看分开记录。55组为视觉任务参考，不等同55个镜头。";r.range='源PTS核对的视觉任务区间；197个检测回看单元不等同摄影镜头总数';r.pending='正常速全片连续审看、精确缓动与全部硬切待核；声音不分析';r.editorialStatus='source_pts_reviewed_realtime_pending';}
 if(f.id==='mantan'){r.evidence=c.evidenceBasis;r.range='按横窗内容与包装任务定位';r.pending='字体与缓动参数未核实，声音不分析。';r.editorialStatus='source_frames_reviewed';}
 if(f.id==='wanwu'){r.evidence=c.evidenceBasis;r.range='按源片时间戳与包装动作定位';r.pending='字体与缓动参数未核实，声音不分析。';r.editorialStatus='source_frames_reviewed';}
 if(f.id==='feishu25'){r.evidence=c.evidenceBasis;r.range='按源片时间戳与包装动作定位';r.pending='字体与缓动参数未核实，声音不分析。';r.editorialStatus='source_frames_reviewed';}
 if(f.id==='ai-share'){r.evidence=c.evidenceBasis;r.range='按源片时间戳与包装动作定位';r.pending='字体与缓动参数未核实，声音不分析。';r.editorialStatus='source_frames_reviewed';}
 if(f.id==='jinxing'){r.evidence=c.evidenceBasis;r.range='按源片时间戳与原混音测量定位';r.pending='混音测量未区分配乐、人声与音效，未直接听辨。';r.editorialStatus='source_frames_reviewed';}
 if(f.id==='byte-days'){r.evidence=c.evidenceBasis;r.range='按源片时间戳与包装动作定位';r.pending='字体与缓动参数未核实，声音不分析。';r.editorialStatus='source_frames_reviewed';}
 if(f.id==='splash-lab'){r.evidence=c.evidenceBasis;r.range='按源片时间戳与包装动作定位';r.pending='字体与缓动参数未核实，声音不分析。';r.editorialStatus='source_frames_reviewed';}
 if(f.id==='boss-out'){r.evidence=c.evidenceBasis;r.range='按源片时间戳与包装动作定位';r.pending='字体与缓动参数未核实，声音不分析。';r.editorialStatus='source_frames_reviewed';}
 if(['ace-beijing','cat-king'].includes(f.id)){r.evidence=c.evidenceBasis;r.range='按源片时间戳与包装动作定位';r.pending='字体与缓动参数未核实，声音不分析。';r.editorialStatus='source_frames_reviewed';}
 if(f.id==='market-show'){r.evidence=c.evidenceBasis;r.range='按 24 帧源片定位，截图取自静音预览';r.pending='字体、缓动曲线未核实。仅分析视觉。';r.editorialStatus='source_frames_reviewed';if(c.noPrompt){r.noPrompt=true;r.prompt='';r.suggestion=c.adaptation_suggestion;}}
 if(f.id==='alice-cg'){r.evidence=c.evidenceBasis||c.visual_annotations.evidenceBasis;r.range='全片同轴，保留原混音';r.pending='混音起音周期已测，配器和音效未听辨。';r.editorialStatus='source_frames_reviewed';if(c.adaptation_suggestion.startsWith('实拍')){r.noPrompt=true;r.prompt='';r.suggestion=c.adaptation_suggestion;}}
 if(f.id==='card-price'){r.evidence=c.evidenceBasis||c.visual_annotations.evidenceBasis;r.range='全片同轴，保留原混音';r.pending='全片原混音分段听辨；曲名、分轨和精确缓动未确认。';r.editorialStatus='source_frames_reviewed';if(c.adaptation_suggestion.startsWith('实拍')){r.noPrompt=true;r.prompt='';r.suggestion=c.adaptation_suggestion;}}
 if(f.id==='nanba-cards'){r.evidence=c.evidenceBasis||c.visual_annotations.evidenceBasis;r.range='全片同轴，保留原混音';r.pending='分析画面，保留原声供回看。帧数只定位原片，新片节奏按表演和信息量调整。';r.editorialStatus='source_frames_reviewed';if(c.adaptation_suggestion.startsWith('实拍')){r.noPrompt=true;r.prompt='';r.suggestion=c.adaptation_suggestion;}}
 if(c.supplement_label){r.range=c.supplement_label;r.previewDuration=c.supplement_duration;}
 if(c.companion){const x=c.companion;r.companion={video:x.url,title:x.title,report:x.report,duration:x.sourceEnd};r.range+=' · 对照《包装4》另计时';r.pending='合影段已试听混音，具体乐器与音源待确认。';r.prompt+='\n'+x.prompt+'\n'+x.music;}
 if(f.id==='aki-title'){r.evidence=c.evidenceBasis||c.visual_annotations.evidenceBasis;r.range='全片同轴，保留原混音';r.pending='画面与原混音已核对。时间按 30 fps 取样，尾段淡出为估计。';r.editorialStatus='source_frames_reviewed';if(c.adaptation_suggestion.startsWith('实拍')){r.noPrompt=true;r.prompt='';r.suggestion=c.adaptation_suggestion;}}
 if(f.id==='date-rewind'){r.evidence=c.evidenceBasis||c.visual_annotations.evidenceBasis;r.range='全段带声，预览与原片同轴';r.pending='画面与原混音已核对。响声时间近似，不能确认每个镜头都经过反放。';r.editorialStatus='source_frames_reviewed';}
 records.push(r);
}
const rhythm=films.find(f=>f.id==='five-digit-rhythm');
records.push({id:'rhythm-editing',filmId:rhythm.id,work:rhythm.title,title:'建立玩法、压缩重复、等待结果与反应',time:`00:00.000–${clock(rhythm.duration)}`,range:'全片剪辑结构参考；逐段位置见原拉片报告',type:'report',source:relative(rhythm.report_url),evidence:'沿用归档的43个观察段落；本轮核对分析范围',description:rhythm.summary,scene:'多人挑战、重复尝试与结果悬念的剪辑。',understand:'先看懂玩法，再压缩重复流程；关键回合重新保留准备、等待、结果与反应。',fun:'熟悉流程后的加快与关键结果前的等待形成期待。',observations:{运动节奏:'剪辑对照参考：切镜与镜长的组织，不属于镜内元素运动。前段建立玩法，重复尝试压缩，关键回合保留结果揭晓。'},pending:'仅剪辑节奏参考，不扩写镜内运动、包装分析和声音卡点。',prompt:'',suggestion:'保留此前不做包装分析、不提供包装提示词的范围。',playback:relative(rhythm.viewer_url),image:relative(rhythm.poster_url),video:relative(rhythm.preview_url),start:0,end:rhythm.duration,previewCoversRange:true,uses:['剪辑节奏'],noPrompt:true,editorialStatus:'scope_checked'});
// Reviewed method collections are the publication source of truth. Per-film groups
// above supply original dimension evidence; never append them as new collections.
const collectionFiles=Array.from({length:12},(_,di)=>`references/collections/dimension-${di}.json`);
const collectionSources=await Promise.all(collectionFiles.map(read));
for(const [di,source] of collectionSources.entries()){
 assert.equal(source.dimension,di,'Collection dimension mismatch');
 assert(source.groups.length>0&&source.groups.length<=20,'Review method taxonomy rather than generating one collection per case');
 groups[di]=source.groups;
}
for(const r of records){
 const linkedDimensions=groups.flatMap((gs,di)=>gs.some(g=>g.ids.includes(r.id))?[di]:[]);
 if(r.childRecordIds)continue;
 const observations={};
 for(const di of linkedDimensions){
  let value=r.observations[names[di]];
  if(di===5&&!value&&r.observations[names[10]])value='画布或模型展示视点变化；不作为已确认真实摄影机运动：'+r.observations[names[10]];
  if(!value){const original=byCase.get(r.caseId);if(original)value=dimensionEvidence(original.case,di);}
  assert(value,'Missing original dimension evidence: '+r.id+' / '+names[di]);
  observations[names[di]]=value;
 }
 r.observations=observations;
}

const known=new Set(['travel-card',...records.map(r=>r.id)]);
const linked=new Set();
for(const gs of groups)for(const g of gs)for(const id of g.ids){assert(known.has(id),'Unknown collection member '+id);linked.add(id)}
const unclassified=records.filter(r=>!linked.has(r.id)&&!r.childRecordIds?.every(id=>linked.has(id))).map(r=>r.id);
assert(!unclassified.length,'New references require explicit assignment to reviewed method collections (references/collections/): '+unclassified.join(', '));
assert(editorial.size===[...byCase.values()].filter(x=>x.case.kind!=='palette').length,'Review every non-palette source case');
const coverage=films.map(f=>({id:f.id,title:f.title,summary:f.summary,caseCount:f.cases.length,recordIds:f.cases.map(c=>mapped(c.id)).concat(f.id===rhythm.id?['rhythm-editing']:[]),url:relative(f.details_html),status:f.id==='deepseek'?'待补分析':f.id===rhythm.id?'仅剪辑节奏':`已核对 ${f.cases.length} 条归档案例`}));
const sourceFiles=['read/index.json','references/dimension-editorial.tsv','references/prada-aesthetic-groups.json','references/ai-birds-groups.json','references/startup-debt-groups.json','references/two-million-groups.json','references/common-prosperity-groups.json','references/aesthetic-education-groups.json','references/commodity-economy-groups.json','references/business-packaging-groups.json','references/her-story-groups.json','references/ai-design-groups.json','references/xueliu-groups.json','references/spirit-motion-groups.json','references/france-exam-groups.json','references/death-pepper-groups.json','references/child-funding-groups.json','references/wedding-groups.json','references/rent500-groups.json','references/decameron-groups.json','references/dark-deco-groups.json','references/creative-three-groups.json','references/tim-editing-groups.json','references/india-gold-groups.json','references/tuscany-groups.json','references/sleepless72-groups.json','references/busy-vlog-groups.json','references/latepost-groups.json','references/skip-ad-groups.json','references/gravity-groups.json','references/listening-generation-groups.json','references/if-discovered-groups.json','references/say-you-love-me-groups.json','references/ralph-trademark-groups.json','references/company-illness-groups.json','scripts/build-dimension-summary.mjs',...films.map(f=>`read/films/${f.id}.json`)];
sourceFiles.push(...collectionFiles);
const digest=createHash('sha256');for(const name of sourceFiles)digest.update(name+'\0'+await text(name));
const output='// Generated by scripts/build-dimension-summary.mjs; edit the reviewed editorial and grouping rules.\nconst LIBRARY_SUMMARY='+JSON.stringify({updatedAt:[index.updated_at,...collectionSources.map(s=>s.updatedAt)].filter(Boolean).sort().at(-1),reviewScope:'分类和逐条提炼已对照归档记录核对；未重新回看全部原片。',sourceDigest:digest.digest('hex'),records,groups,coverage})+';\n';
const target=path.join(root,'dimensions-data.js');
if(typeof process!=='undefined'&&process.argv.includes('--check'))assert.equal(await readFile(target,'utf8'),output,'Dimension summary is stale');else await writeFile(target,output);
console.log(`Reviewed ${byCase.size} cases; ${editorial.size} individual editorials; ${records.length+1} reference records including travel; ${groups.reduce((n,g)=>n+g.length,0)} specific collections.`);
