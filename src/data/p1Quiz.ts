import type { QuizQuestion, QuizKind } from './quiz';
import { findLibraryItem, type Event } from './shiji';
import { UNITS } from './units';
import { eventArticles } from './eventArticles';
import { reviewedQuizDrafts } from './p3QuizReview';

// These original questions are explicitly keyed to their offline article. They
// exercise the major nodes that previously had no questions and all 0.14 additions.
// For debated chronology, the question tests the source boundary, not a fabricated year.
type FactDraft = [slug: string, kind: QuizKind, prompt: string, correct: string, wrong1: string, wrong2: string];
const facts: FactDraft[] = [
  ["audit-qing-jiaqing","cause","嘉庆初年白莲教起事为什么进一步加重清廷财政压力？","长期战事增加支出且军需监管存在问题","朝廷取消全部赋税且全国停止征收","所有地区都不需征集物资"],
  ["audit-daoguang-silver","cause","银贵钱贱给以铜钱取得收入、以银两缴税的家庭带来什么影响？","同样银两税额需要更多铜钱兑换","税额会自动变成零","银两购买力在所有地区完全相同"],
  ["audit-song-south-economy","cause","北宋经济重心南移为什么使漕运更加重要？","南方经济资源与北方政治中心之间需要运输","漕运只用于皇帝私人旅游","北方从未形成市场"],
  ["audit-tusi","fact","改土归流主要改变地方官员产生方式的哪一方面？","由部分世袭土官管理转为中央任命的流官治理","所有地方官员永久改为世袭","取消中央对地方行政的参与"],
  ["audit-gold-yuan","cause","金圆券改革为什么未能稳定货币购买力？","财政与供应压力持续且信用受损","兑换比例本身就能阻止任何通货膨胀","货币发行和物价从来没有关联"],
  ["audit-liangzhu","evidence","良渚古城的大型坝体与城址说明什么？","存在组织大型公共工程的社会能力","证明了尧的准确生卒年","表明整个中国已有统一书写制度"],
  ["audit-taosi-shimao","evidence","陶寺和石峁年代有重叠，比较两处城址最能说明什么？","早期区域文明可以同时发展且有不同特点","两城必然是同一国都","石峁一定早于所有新石器时代聚落"],
  ["audit-erlitou","evidence","二里头遗址的道路、宫殿和作坊属于哪类证据？","早期都邑与专业生产的考古实物","夏王每年起居记录","对所有传说人物身份的直接证明"],
  ["audit-sanxingdui","evidence","三星堆祭祀坑的埋藏年代如何理解？","器物制造时间可能早于埋藏","与遗址最早形成的时间完全相同","每件铜像均可对应某位有姓名的蜀王"],
  ["audit-nanchang-august","cause","南昌起义与八七会议分别体现什么变化？","武装行动与组织政治方针调整","两者都是在同一地点签署国共合作协定","先建立井冈山根据地再举行两次会议"],
  ["audit-jinggangshan","cause","井冈山根据地为何不仅是驻军地点？","基层组织、土地政策与经济供给也属根据地建设","所有地方政权都没有变化","因它在南京国民政府成立前已完成所有统一工作"],
  ["audit-long-march","cause","遵义会议在长征中解决的核心问题是什么？","军事领导和组织决策问题","划分1937年抗战战区","制定1935年法币兑换制度"],
  ["xia-end","cause","传世史书把夏商更替主要叙述为哪一种变化？","夏末失政与商汤兴起","周厉王出奔与共和行政","西周诸侯转为七国称王"],
  ["zhou-start","cause","为什么不能把武王克商仅仅理解为一次战争？","新王朝还要处理旧商人群、封地及东方秩序","新王朝无需安排地方治理","此后一直沿用商朝都城与王统"],
  ["zz-republic","fact","传统所称共和行政发生在周厉王出奔之后，它是什么性质？","王室危机中的过渡政治安排","现代意义上的共和政体","周王正式废除诸侯国"],
  ["zz-xuan-restore","person","前827年前后复政即位的是谁？","周宣王","周幽王","周桓王"],
  ["western-end","cause","西周覆亡之后与之相连但不同的下一事件是什么？","平王东迁","商汤代夏","秦并六国"],
  ["sp-fengqin","fact","秦襄公护送平王东迁前后，秦的政治地位发生了怎样的变化？","由西陲大夫列为诸侯","由诸侯直接称皇帝","从此不再与周王室有关系"],
  ["sp-xuge","cause","繻葛之战反映周王与哪一诸侯之间的权力矛盾？","郑庄公","齐桓公","晋文公"],
  ["sp-quwudai","cause","曲沃代翼体现晋国政治中的哪种现象？","旁支取代大宗","王室恢复直接统治","齐国废除国君"],
  ["sp-shaoling","person","召陵之盟主要涉及哪两大国的交涉？","齐国与楚国","秦国与吴国","越国与郑国"],
  ["sp-liji","person","骊姬想为哪位公子争取晋国继承地位？","奚齐","重耳","申生"],
  ["sp-qiluan","cause","齐桓公去世后，齐国内部出现的突出政治问题是什么？","诸子争夺君位","齐国建立郡县帝国","齐国与吴国合并"],
  ["sp-hong","person","泓水之战中的宋国君主是谁？","宋襄公","齐桓公","楚庄王"],
  ["sp-return","person","晋惠公去世后，秦穆公转而支持谁回到晋国？","重耳","太子申生","齐桓公"],
  ["sp-xiao","fact","崤之战涉及哪两个国家的冲突？","秦国与晋国","齐国与越国","鲁国与吴国"],
  ["sp-xirong","person","由余的政治经历与哪个国家经营西部关系密切？","秦国","鲁国","宋国"],
  ["sp-ming","evidence","怎样看待楚庄王“三年不鸣”的故事更符合史料阅读原则？","这是传世史书的初政叙事","有完整的逐日宫廷录音证明","可据此推算未经记载的准确日程"],
  ["sp-bi","fact","邲之战过程中的郑国向哪一国家请降？","楚国","吴国","鲁国"],
  ["sp-shui","fact","鲁国“初税亩”主要涉及哪个治理领域？","土地与赋税","历法与天文","外国使节接待"],
  ["sp-wujin","person","晋国派巫臣与哪个国家建立联系？","吴国","宋国","燕国"],
  ["sp-daogong","person","晋厉公死后入立的是谁？","晋悼公","晋文公","晋献公"],
  ["sp-sanhuan","fact","鲁国“三桓”是指什么政治力量？","季孙、叔孙、孟孙三支","秦、齐、楚三国","孔氏、墨氏、孟氏三学派"],
  ["sp-mibing","cause","向戌再倡弭兵反映当时哪一需求？","缓解列国长期争战的负担","确立秦朝全国皇帝制度","结束东周全部王位继承"],
  ["sp-xingShu","fact","子产铸刑书涉及治理中的哪一变化？","把刑罚规则以公开文字呈现","发明纸制货币","改革朝廷历法"],
  ["sp-boju","fact","柏举之战后吴国进入哪国的都城郢？","楚国","齐国","晋国"],
  ["sp-six","cause","赵氏内部冲突扩大为何能够牵动晋国政局？","卿族力量强大，内部关系影响国家权力","晋国当时已建立统一帝国","赵氏与晋国政治完全无关"],
  ["sp-yang","person","参与改立齐君的是哪位齐国政治人物？","田乞","子产","伍子胥"],
  ["sp-jinyang","cause","晋阳之围的结果与后来什么历史变化关系密切？","韩赵魏分晋的格局形成","商汤建立商朝","秦朝推行郡县制完成"],
  ["wei-reforms","person","魏文侯的改革与下列哪组人物有关？","李悝、西门豹、吴起","王安石、范仲淹、富弼","张居正、戚继光、徐光启"],
  ["ws-wuqi-chu","cause","吴起在楚国的变法为何在楚悼王去世后遭遇反弹？","改革依赖君主支持并受到贵族阻力","楚国改行民间交子","变法与国内政治毫无关系"],
  ["ws-qin-relocate","fact","秦孝公时期迁都到何处？","咸阳","洛阳","邯郸"],
  ["ws-maling","fact","马陵之战和魏国威势受挫涉及的主要交战国家是？","齐与魏","楚与越","秦与燕"],
  ["ws-xuzhou-kings","cause","齐魏徐州相王反映王号的合法性发生什么变化？","诸侯开始彼此承认王号","所有诸侯都恢复向周王直接请封","秦已统一六国并废除战国王号"],
  ["ws-qin-title","person","前325年称王的秦国君主是？","秦惠文君","秦孝公","秦昭襄王"],
  ["qin-bashu","fact","前316年秦国扩张到哪一地区？","巴蜀","岭南","河套"],
  ["ws-yan-dynastic","cause","燕王哙让政给子之主要引发何种问题？","继承与统治秩序危机","普遍建立统一度量衡","西汉宫廷的外戚问题"],
  ["ws-zhao-hufu","person","胡服改革主要与哪位赵国君主相关？","赵武灵王","赵惠文王","赵襄子"],
  ["ws-song-falls","cause","齐灭宋之后为何影响列国关系？","齐国扩张促使其他国家重新考虑制衡","宋代科举制度因此停止","诸侯对齐国力量判断没有变化"],
  ["ws-yan-qi-invasion","fact","前284年诸侯联合行动严重冲击了哪个国家？","齐国","郑国","鲁国"],
  ["ws-tian-dan-restores","person","恢复齐国地方控制并迎立齐襄王主要与谁有关？","田单","张骞","李斯"],
  ["ws-ying-falls","fact","秦占领郢后，楚国政治中心发生怎样的变化？","向陈等地转移","立即结束全部楚国政权","迁往燕国蓟都"],
  ["changping","fact","长平之战处在哪两个国家竞争的背景中？","秦与赵","楚与越","齐与燕"],
  ["ws-zhou-ends","cause","如何理解周王室终结与秦统一六国的关系？","周王室的终结早于秦统一六国","秦统一六国早于周王室终结","两者是同一天发生的单一事件"],
  ["ws-zhengguo","cause","郑国渠建设对秦国长期发展的主要意义是什么？","改善关中灌溉和农业条件","建立海上丝绸之路市舶制度","直接结束西周王室"],
  ["ae-qin-counties","fact","秦统一六国后的地方治理采用了何种重要制度？","郡县治理","西周宗法封国制度原样不变","元代行省制度"],
  ["ae-qin-standards","cause","秦统一度量衡的制度性意义是什么？","统一物资计量和行政记录标准","取消各地的一切贸易","确立汉武帝太学制度"],
  ["ae-qin-books","evidence","如何处理秦代两次不同的知识政治记载？","区别典籍政策与后来发生的政治案件","把它们视为同一天的单一事件","据此断定所有历史典籍均已消失"],
  ["chu-partition","cause","项羽分封十八王为何未能稳定诸侯政治？","各地对分封结果的利益与合法性存在冲突","各诸侯均无条件认可分封","已经取消所有诸侯王国"],
  ["sanqin","cause","刘邦重新取得关中，对楚汉相争有什么长期影响？","使关中成为汉方重要的后方与治理基础","意味着楚汉相争当天完全结束","使汉方此后失去关中政治资源"],
  ["han-founded","fact","汉初建立帝国后，地方治理有何制度特点？","郡县与诸侯王国并存","全部实行行省制度","全国不设行政区域"],
  ["ae-han-capital","fact","刘邦在洛阳议都后最终定都的主要区域是？","关中","江南","岭南"],
  ["ae-han-kings","cause","为什么汉初异姓诸侯王的安排是治理的重要议题？","关系中央与地方之间的政治权力","仅是不同节日的安排","仅涉及字体书写"],
  ["ae-han-baiden","fact","汉初白登事件之后实行的北方外交安排包括什么？","和亲","市舶管理","科举取士"],
  ["ae-han-punishment","person","传世《孝文本纪》将汉文帝刑罚改革联系到谁的上书？","缇萦","班昭","王昭君"],
  ["han-fief","cause","推恩令通过怎样的方法逐步调整诸侯王国权力？","分封子弟使原王国逐步分割","使各王国均合并为一国","给予诸侯王对中央的统治权"],
  ["ae-han-taixue","fact","汉武帝时期博士弟子制度关系到哪个领域？","经学教育与官员培养","海上贸易关税","北魏石窟开凿"],
  ["ae-han-wugu","person","巫蛊之祸发生于汉武帝时期，其事件中心的太子是谁？","刘据","刘秀","刘禅"],
  ["han-huo-regency","person","昭帝、宣帝皇位更替过程中的重要辅政大臣是谁？","霍光","张骞","诸葛亮"],
  ["han-protectorate","fact","设置西域都护主要关系到哪个方面？","汉代与西域的治理联系","南唐文学","秦朝统一书写"],
  ["ae-han-dutian","fact","光武帝时期度田政策主要整顿什么？","田地和户籍","帝王称号和谥号","朝廷乐器"],
  ["ae-han-xiongnu-split","fact","南北匈奴分立主要属于哪个时期的边地关系变化？","东汉","唐代","宋代"],
  ["ae-han-zhangheng","person","候风地动仪的研制与哪位东汉人物联系密切？","张衡","郭守敬","祖冲之"],
  ["partisan-ban","cause","党锢之祸主要反映东汉哪种政治冲突？","士人清议与政治权力之间的冲突","北宋纸币面额争议","唐代重新确定国号"],
  ["yellow-turban","fact","黄巾起义发生在哪个王朝晚期？","东汉","西周","北宋"],
  ["dongzhuo-crisis","cause","董卓入京后的局势体现了哪种政治变化？","东汉朝廷危机与地方群雄兴起","西汉皇位的平稳继承","宋辽和平协议建立"],
  ["xu-tuntian","cause","许下屯田制度与下列哪一需求密切相关？","军民生计和粮食供应","朝廷文献纂修","都城宫殿艺术"],
  ["yizhou","person","取得益州的政治人物是谁？","刘备","刘秀","司马懿"],
  ["hanzhong","person","取得汉中后称汉中王的是谁？","刘备","曹丕","孙权"],
  ["me-nine-ranks","fact","九品官人法的主要制度领域是什么？","官员选拔","灌溉农业","货币发行"],
  ["yiling","fact","夷陵之战涉及哪两方的重大冲突？","蜀汉与孙吴","西晋与前秦","北齐与北周"],
  ["me-shu-governance","person","蜀汉前期执政及治理的重要人物是谁？","诸葛亮","王猛","张居正"],
  ["me-wu-capital","fact","孙吴称帝后确立的重要都城在哪里？","建业","成都","洛阳"],
  ["gaopingling","cause","高平陵之变的历史意义主要涉及什么？","曹魏政治权力的转移","东汉造纸技术的出现","北宋科举改革"],
  ["jin-founded","person","代魏建晋的统治者是谁？","司马炎","司马睿","宋武帝刘裕"],
  ["me-jin-land","fact","西晋占田课田制度主要涉及什么？","土地占有、赋役与户调","官修书籍辑佚","科举取士"],
  ["former-qin-unified","person","前秦统一北方过程中的重要人物组合是哪一组？","苻坚与王猛","刘邦与萧何","李世民与魏征"],
  ["northern-wei-land","fact","北魏均田令主要涉及哪个领域？","土地分配和赋役","纸币兑换","唐朝科举"],
  ["me-north-threeheads","cause","北魏推行三长制希望改善什么？","基层户籍和赋役管理","海上航线绘制","典籍收藏分类"],
  ["houjing","cause","侯景之乱直接冲击的是哪个南朝政权？","梁朝","陈朝","齐朝"],
  ["me-wuyue","person","吴越完成纳土归宋的统治者是谁？","钱俶","孟知祥","李煜"],
  ["me-latershu","fact","后蜀建立和经营的主要地区是？","成都及蜀地","江淮与金陵","江浙与杭州"],
  ["me-nantang","fact","南唐政治经济基础主要位于什么区域？","江淮及江南地区","关中及巴蜀地区","辽东及草原地区"],
  ["song-founding","person","陈桥兵变后建立宋朝的是谁？","赵匡胤","赵光义","柴荣"],
  ["qingli","cause","庆历新政所要改善的问题包括什么？","官员考核、选举与地方治理","元朝行省与通惠河","汉初诸侯王分割"],
  ["zz-fengjian","fact","西周初年封授齐、鲁等诸侯主要属于什么政治安排？","王室与地方封国关系","秦代郡县行政","宋代市舶管理"],
  ["zz-rebellion","cause","三监与武庚反周何以成为周初政治危机？","旧商力量与王室内部矛盾相交织","周初已实行现代共和制","诸侯国之间仅有商品贸易分歧"],
  ["zz-luoyi","evidence","为研究成王时期洛邑建设提供独立实物证据的是哪件器物？","何尊","曾侯乙编钟","鄂君启金节"],
  ["me-jin-dading","person","大定时期国家治理主要与金朝哪位皇帝相关？","金世宗","金太祖","辽圣宗"],
  ["jingnan","cause","建文削藩与靖难之役主要体现哪种政治矛盾？","皇权与藩王政治力量之间的矛盾","宗教与海上贸易之间的矛盾","明代官修书籍分类方法的差异"],
  ["ws-dujiangyan","person","战国时期组织蜀地重要水利工程的人物是谁？","李冰","郑国","郭守敬"],
  ["ae-renxuan","fact","洪熙、宣德时期的行政政策承续发生于哪一王朝？","明朝","元朝","清朝"],
  ["ae-shang-wuding","evidence","研究商王武丁与傅说故事应如何对待传世史籍与甲骨文？","区分传世叙事与同时代实物记录","把二者当成完全相同的证据","仅凭故事推算每一事件的准确日期"],
  ["ae-shang-oracle","evidence","殷墟甲骨卜辞的历史价值主要是什么？","提供晚商王室的同时代文字记录","记录宋代纸币发行","完整记载现代考古发现经过"],
  ["zhang-reform","person","考成法与一条鞭法的整顿推广主要与哪位明代执政者相关？","张居正","朱元璋","严嵩"],
  ["ae-qin-law","evidence","睡虎地秦简能够帮助研究哪些具体治理事项？","法律、官吏职责及基层行政","晚清铁路国有政策","宋朝书院学规"],
  ["later-jin","person","1616年建立后金的重要政治人物是谁？","努尔哈赤","皇太极","康熙帝"],
  ["qing-enters-beijing","fact","1644年，谁先在西安建立大顺政权，随后进入北京？","李自成","朱棣","洪秀全"],
  ["southern-ming","fact","北京明廷覆亡后南方出现的弘光、隆武、永历政权属于什么历史现象？","明宗室在南方延续政治组织","西周王室迁至洛邑","宋朝开始纸币发行"],
  ["three-feudatories","cause","三藩之乱的直接政治背景包括什么？","清廷撤藩与地方藩王权力冲突","科举殿试制度建立","汉代太学设置"],
  ["ae-canton-trade","fact","怎样理解1757年广州一口通商政策的适用范围？","限制西洋商人的通商地点","关闭所有港口的一切海外贸易","禁止任何中国商人参与国内贸易"],
  ["ae-han-history","person","《汉书》的编纂主要与哪一组人物有关？","班固和班昭","司马光和范仲淹","刘向和刘歆编订《永乐大典》"],
  ["shimonoseki","fact","甲午战争后清朝与日本签订的条约是？","《马关条约》","《南京条约》","《辛丑条约》"],
  ["me-zhou-system","fact","西魏北周的官制整合为后来哪个政权的统一提供重要制度背景？","隋朝","西晋","南宋"],
  ["me-song-exam","cause","北宋科举和殿试制度的发展主要加强了什么？","中央对取士过程的控制","军事贵族世袭制原样不变","地方封建王国彼此称王"],
  ["me-song-jiaozi","fact","四川交子由民间经营到设立交子务的变化主要涉及什么？","货币信用与官方发行管理","科举试题评价","官修典籍辑佚"],
  ["me-song-shibo","fact","市舶机构主要负责何种事务？","港口海上贸易及相关财政管理","皇位继承","宗庙祭祀"],
  ["constitutional","fact","清末预备立宪期间各省咨议局主要关联哪个政治领域？","政治咨询议事与制度探索","秦代度量衡统一","南朝诗文创作"],
  ["me-liao-administration","fact","辽南北面官制体现怎样的地方治理思路？","根据不同部族及州县事务采用不同治理结构","全国一律采用同一现代行政政府","取消所有地方治理"],
  ["railway-protection","cause","四川保路运动与什么政策直接相关？","铁路国有及借款安排","太学课程调整","西汉诸侯分割"],
  ["ccp-founded","fact","中国共产党第一次全国代表大会发生在哪一年？","1921年","1912年","1949年"],
  ["ae-renxu-school","fact","壬戌学制主要改革的对象是什么？","学校阶段、年限与教育路径","田亩赋役","港口关税"],
  ["first-cooperation","fact","黄埔军校创办属于哪个政治背景？","第一次国共合作时期","清末洋务运动时期","东汉党锢时期"],
  ["republic-fabi","fact","1935年法币改革主要改变什么？","原以白银为主要货币基础的制度","所有学校的学制","近代书籍出版格式"],
  ["xian-incident","cause","西安事变和平解决与什么政治变化关系密切？","第二次国共合作形成","第一次鸦片战争结束","民初国号确定"],
  ["chongqing-talks","fact","1945年重庆谈判形成的主要文件是什么？","《双十协定》","《马关条约》","《钦定宪法大纲》"],
  ["ae-un-charter","fact","中国代表参加旧金山会议并签署联合国宪章的历史意义是什么？","中国成为联合国创始会员国之一","世界贸易组织同时成立","中国加入国际联盟的首次会议"],
  ["prc-founding","fact","1949年第一届中国人民政治协商会议的主要政治事项是什么？","协商通过重要建国文件并选举中央人民政府委员会","修订壬戌学制","制定1935年法币兑换规则"],
  ["era-ws-zeng-bells","evidence","曾侯乙墓中的成组编钟和编磬主要有助于研究什么？","战国礼乐、音乐知识与金属工艺","宋代官营纸币制度","清代近代铁路管理"],
  ["era-ws-gold-pass","evidence","鄂君启金节主要体现战国何种制度？","运输授权与免税规则","科举考试分科","西汉新历颁行"],
  ["ae-huangdi-chiyou","evidence","怎样理解黄帝、炎帝与蚩尤的传说？","属于传世历史记忆，个人和具体年代仍不可据考古直接证实","三人活动的日期均有同期档案逐日证明","它是唐代地方官员名录"],
  ["ae-shun-offices","evidence","舜命诸臣的传世叙事主要体现什么观念？","农事、水土、教育和刑狱等治理职责分工","可精确还原舜每天办公日程","元代各省完整行政建制"],
  ["ae-yu-water","evidence","研究禹治水传说时应采用什么态度？","阅读传世叙事，并区分历史记忆与可逐年证实的同期材料","把传说全部视为现成的考古实证","以近代水利图直接推断古代人物生平"],
  ["ae-xia-ganshi","evidence","《甘誓》中的启与有扈氏故事可以怎样理解？","传世史籍对世袭王权取得支持的叙述，纪年不宜当作完全实证","由夏代完整官方年报精确证明","唐代考试制度的记录"],
  ["ae-xia-taikang","evidence","如何理解太康失国在夏代历史中的位置？","传世叙事中的王权失落阶段，不宜强换为精确公历年份","有连续同期档案可精确到每天","是南北朝造像事件"],
  ["ae-xia-shaokang","fact","少康复国传说着重表达什么历史主题？","失去王位依托之后重建夏后氏秩序","宋代市舶机构逐步建立","秦代统一度量衡"],
  ["ae-shang-taijia","person","传世《殷本纪》中与太甲复位叙事密切相关的大臣是谁？","伊尹","周公","商鞅"],
  ["ae-shang-fuhao","evidence","晚商妇好的身份及历史活动可以通过什么相互验证？","殷墟妇好墓铭文及甲骨卜辞","《资治通鉴》的宋代版本单独证明","明清官修履历表"],
  ["ae-chu-yidi","cause","义帝失势为什么影响楚汉诸侯联盟？","使政治合法性成为诸侯之间争论的问题","统一了全部诸侯的利益","直接设置了四库馆"],
  ["ae-chu-chenping","person","由项羽集团进入刘邦集团并经历任用争议的是谁？","陈平","班固","杜佑"],
  ["ae-chu-yingbu","fact","英布在楚汉相争中的政治经历说明什么？","诸侯联盟并非固定不变","双方成员始终没有变动","楚汉之后从未再设诸侯王"],
  ["ae-han-shiqu","fact","石渠阁议经主要讨论的是何种知识？","经典解释与经义","西夏文字","近代铁路制度"],
  ["me-dianlun","person","《典论·论文》主要与哪位建安时期文学人物相关？","曹丕","司马迁","李白"],
  ["me-wu-succession","person","孙吴二宫之争涉及哪两位王室成员？","孙和与孙霸","刘邦与项羽","曹丕与曹操"],
  ["me-jin-tuduan","cause","东晋土断政策的重要目的是什么？","整顿侨户户籍、地方行政和赋役关系","制定新的历法","统一各国货币"],
  ["me-zu-ti","evidence","研究祖逖的历史作用时，应该怎样看待击楫等后世故事？","与当时地方组织、人口流动等材料区分考察","故事可以代替全部制度史","传说足以重建完整行政文书"],
  ["me-guoxiang","evidence","研究郭象《庄子注》时，特别需要保留哪方面的史传争议？","该注与向秀注的关系","该书是否属于宋代纸币","作者是否参加清末科举"],
  ["me-lanting","evidence","今天所见《兰亭集序》相关墨迹和刻本适宜怎样理解？","主要是后世摹刻传承，不是无争议的王羲之原迹","全部是有明确签署日期的原件","可以证明唐代县制的建立"],
  ["me-yungang","person","云冈石窟早期代表性造像与哪位佛教人物联系密切？","昙曜","孙思邈","郭守敬"],
  ["me-yongming","fact","南朝永明诗歌的探索重点之一是什么？","汉语声调与诗歌节奏","精确测绘近代铁路","创建宋代市舶管理体系"],
  ["me-qimin","person","《齐民要术》的编纂主要与谁相关？","贾思勰","宋应星","李时珍"],
  ["me-zhou-temples","fact","后周显德时期寺院整顿与哪项政策同时体现国家治理？","铸钱政策","民国学制改革","西汉博士弟子制度"],
  ["me-tenkingdom-trade","evidence","研究五代十国南方海贸应避免哪种推断？","以宋代贸易统计直接填补早期史料空白","区分不同时代资料","结合沿海地方政治与经济网络"],
  ["me-song-tongjian","person","主持编纂《资治通鉴》的是谁？","司马光","司马迁","班固"],
  ["me-song-academy","person","南宋白鹿洞书院的重修及相关学规主要与谁有关？","朱熹","王安石","毕昇"],
  ["me-xixia-writing","fact","李元昊时期西夏文字的使用涉及哪些国家事务？","行政、文献译写及教育制度","秦代车辆尺寸","西周宗法封地"],
  ["ae-zhaozhou","evidence","为什么赵州桥建造年份不应随意确定为单一确切年份？","现有资料存在不同纪年范围，工程实物与纪年应结合考察","宋代交子管理已记载其每日施工","所有古桥均由一人同日完成"],
  ["ae-qianjin","person","《备急千金要方》的编纂主要与谁有关？","孙思邈","李时珍","宋应星"],
  ["ae-dayan","fact","《大衍历》的建立涉及的主要知识方法是什么？","天文观测、数学处理及朝廷审定","雕版书籍印刷和售卖","海关税收"],
  ["ae-tongdian","fact","《通典》主要通过什么方式贯通古今？","食货、选举、职官等制度门类","人物仙侠故事","现代化学实验"],
  ["ae-shoushi","fact","《授时历》编制为什么需要不同地点的实际观测？","为历法计算和统一应用提供观测基础","确定全国科举考题","核定书院藏书数量"],
  ["ae-yuan-exam","fact","元朝正式开科后，官员进入途径有什么特点？","科举与学校、荐举、荫叙等并存","所有其他任官方式立即消失","不再选拔任何官员"],
  ["ae-wangzhen","fact","王祯《农书》有助于研究农业生产的哪类资料？","农器图及农业技术经验","民国外交档案","西周礼乐铭文"],
  ["ae-yongle-book","cause","《永乐大典》为何具有文献史价值？","汇聚旧籍并保存一些后来散佚的内容","它直接创建了近代大学","它第一次规定了秦代货币制度"],
  ["ae-bencao","evidence","研究《本草纲目》的成书时间应怎样处理？","区分成稿、刊印与不同版本","把全部版本视为同时刊印","按作者出生年认定刊印日"],
  ["ae-geometry","fact","徐光启和利玛窦最早刊行的《几何原本》汉译涉及什么范围？","前六卷","整部后世各版本同时完成","只翻译题名"],
  ["ae-tiangong","fact","《天工开物》主要保存什么历史知识？","农业和手工业生产知识及技术环节","秦国朝廷的每日政令","宋代科举榜单"],
  ["ae-nerchinsk","fact","尼布楚和恰克图条约主要涉及何种关系？","中俄边界、通行及贸易规则","南北匈奴分立","北魏三长制"],
  ["ae-siku","cause","《四库全书》编纂除了保存文献还涉及什么？","征集、分类、审订和文献取舍","取消所有分类","统一全国纸币面额"],
  ["ae-tongwen","fact","京师同文馆的课程拓展主要体现哪种变化？","外语培训逐渐结合自然科学及外交教育","西周礼乐分封制度扩大","宋代乡里户籍三长制"],
  ["ae-study-us","fact","清廷官派留美幼童计划的核心目标涉及什么？","系统派遣青少年赴美学习","推行唐代历法","建设古代长城"],
  ["ae-commercial-books","fact","商务印书馆的成立主要体现哪个行业的发展？","现代印刷、编译和出版发行","秦朝农业灌溉","战国封君交通税"],
  ["ae-jingzhang","person","主持京张铁路建设的重要中国工程人员是谁？","詹天佑","张謇","黄炎培"],
  ["ae-nantong-museum","person","创设南通博物苑的人物是谁？","张謇","蔡元培","张衡"],
  ["ae-vocational","person","中华职业教育社创办与哪位近代教育人物密切相关？","黄炎培","朱熹","贾思勰"],
  ["ae-academia","person","中央研究院的组织创建主要与谁的推动相关？","蔡元培","赵匡胤","范仲淹"],
  ["ae-architecture","fact","中国营造学社研究古建筑的主要方法包括什么？","实地调查、测绘及古籍考证","仅依据传说判断年代","采用古代科举考试题推算建筑规模"],
];

// Every sequence is editorially selected, not derived from display-string sorting.
// Early legendary or disputed chronologies are not forced into precise-year ordering.
const sequences: [period: string, first: string, second: string, third: string][] = [
  ["shang","shang-start:商汤立商","pan-geng:盘庚迁殷","shang-end:商亡周兴"],
  ["western-zhou","zhou-start:武王克商","zz-republic:共和行政","western-end:西周覆亡"],
  ["spring-autumn","eastward-move:平王东迁","sp-kui:葵丘之会","sp-xingShu:子产铸刑书"],
  ["warring-states","three-jins:三家受封","ws-qin-title:秦惠文君称王","ws-tian-dan-restores:田单复齐"],
  ["qin","qin-unification:秦统一六国","ae-qin-books:秦代禁书政策","chen-she:陈胜吴广起事"],
  ["chu-han","pengcheng:彭城之战","honggou:鸿沟议和","gaixia:垓下之围"],
  ["western-han","han-founded:汉朝建立","seven-states:七国之乱","taichu-calendar-event:太初改历"],
  ["han-after-shiji","han-protectorate:设置西域都护","paper:蔡伦改进造纸","ae-han-zhangheng:张衡造地动仪"],
  ["three-kingdoms","me-nine-ranks:九品官人法","me-wu-capital:孙吴称帝","gaopingling:高平陵之变"],
  ["jin-sixteen","jin-founded:司马炎建晋","eastern-jin:司马睿重建晋廷","fei-river:淝水之战"],
  ["north-south","northern-wei-land:北魏均田令","me-north-threeheads:三长制","luoyang-move:北魏迁都洛阳"],
  ["sui-tang","sui-start:隋朝建立","tang-founding:唐朝建立","wu-zhou:武周建立"],
  ["five-dynasties","tang-end:唐朝结束","me-latershu:后蜀建立","song-founding:宋朝建立"],
  ["song-liao-xia-jin","chanyuan:澶渊之盟","qingli:庆历新政","jingkang:靖康之变"],
  ["yuan-ming-qing","yuan-founding:大元建号","ming-founding:明朝建立","ae-canton-trade:广州一口通商"],
  ["late-qing","opium-war:第一次鸦片战争","ae-commercial-books:商务印书馆创办","wuchang-xinhai:武昌起义"],
  ["republic","may-fourth:五四运动","ae-renxu-school:壬戌学制","republic-fabi:法币改革"],
];

function requireEvent(slug: string): Event {
  const event = findLibraryItem('event-' + slug);
  if (!event || event.type !== 'event') throw new Error('Unknown practice event: ' + slug);
  return event;
}
function topicFor(event: Event, period?: string) {
  const candidates = UNITS.filter(u => u.eventIds.includes(event.id));
  const unit = candidates.find(u => u.eras.includes(period ?? event.laterEraId ?? '')) ?? candidates[0];
  if (!unit) throw new Error('Practice event lacks a topic: ' + event.id);
  return unit.id;
}
function stableIndex(id: string): 0 | 1 | 2 {
  return (Array.from(id).reduce((sum, char) => sum + char.charCodeAt(0), 0) % 3) as 0 | 1 | 2;
}
function optionsFor(id: string, correct: string, wrong1: string, wrong2: string) {
  const answer = stableIndex(id);
  const options: QuizQuestion['options'] = answer === 0 ? [correct, wrong1, wrong2] : answer === 1 ? [wrong1, correct, wrong2] : [wrong1, wrong2, correct];
  return { options, answer };
}
function anchorFor(event: Event, correct: string): string {
  const article = eventArticles[event.id.slice(6)];
  if (!article) return '';
  // Preserve the established reading destination for the inheritance-crisis question after the article was enriched.
  if(event.id==='event-ae-han-wugu') return '太子刘据的处境';
  // Only deep-link to a matching section title or a paragraph containing the
  // answer. Otherwise return to the complete article, never a fabricated anchor.
  return article.sections.find(section => section.title.includes(correct) ||
    section.paragraphs.some(paragraph => paragraph.includes(correct)))?.title ?? '';
}

const reviewedBySlug = new Map(reviewedQuizDrafts.map(draft => [draft[0], draft]));
export const P1_FACT_QUESTIONS: QuizQuestion[] = facts.map(([slug, kind, question, correct, wrong1, wrong2]) => {
  const event = requireEvent(slug);
  const id = 'p1-fact-' + slug;
  const reviewed = reviewedBySlug.get(slug);
  if (reviewed) {
    const [,anchor,sourcePhrase,prompt,correct,distractor1,distractor2,explanation] = reviewed;
    const section = eventArticles[slug]?.sections.find(section => section.title === anchor);
    if (!section?.paragraphs.some(paragraph => paragraph.includes(sourcePhrase))) throw new Error('Reviewed quiz evidence missing: ' + id);
    return { id,kind,unit:topicFor(event),relatedId:event.id,anchor,topics:[event.id,...event.personIds],question:prompt,...optionsFor(id,correct,distractor1,distractor2),explanation: '正确要点：' + correct + '。\n辨析：' + explanation };
  }
  return {
    id, kind, unit: topicFor(event), relatedId: event.id,
    anchor: anchorFor(event, correct),
    topics: [event.id, ...event.personIds],
    question, ...optionsFor(id, correct, wrong1, wrong2),
    explanation: '正确要点：' + correct + '。\n正文线索：' + event.summary,
  };
});

export const P1_ORDER_QUESTIONS: QuizQuestion[] = sequences.map(([period, ...parts]) => {
  const nodes = parts.map(part => {
    const split = part.indexOf(':');
    return { event: requireEvent(part.slice(0, split)), label: part.slice(split + 1) };
  });
  const [a,b,c] = nodes.map(node => node.label);
  const id = 'p1-order-' + period;
  const order = (labels: string[]) => labels.join(' → ');
  return {
    id, kind: 'order', unit: topicFor(nodes[0].event, period),
    relatedId: nodes[0].event.id,
    anchor: '',
    topics: nodes.map(node => node.event.id),
    sourceEventIds: nodes.map(node => node.event.id),
    question: '下列历史节点，按发生的先后（以各节点的起始或建立时点为准）排序，哪一个正确？',
    ...optionsFor(id, order([a,b,c]), order([b,c,a]), order([c,a,b])),
    explanation: '从早到晚：' + nodes.map(node => node.label + '（' + node.event.date + '）').join(' → ') + '。跨年事件及约数保留原有纪年。',
  };
});

export const P1_QUESTIONS = [...P1_FACT_QUESTIONS, ...P1_ORDER_QUESTIONS];

