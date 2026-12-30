import { eventContractById } from './eventContract';
import { articleAuditFor, type AuditSource } from './contentAudit';

type Lesson = {
  prompt: string;
  change: string;
  effect: string;
  boundary: string;
  sources: AuditSource[];
};
type Step = Lesson & {
  slug: string;
  section: number;
  heading: string;
  claimIds: string[];
};
type Supplement = Lesson & {
  before: number;
  date: string;
  title: string;
};
export type EvolutionTrack = {
  title: string;
  question: string;
  overview: string;
  comparison: string;
  steps: Step[];
  supplements?: Supplement[];
};

// A route synthesizes the existing articles into a learning comparison, not a new
// factual event catalog. Section slots and article IDs remain unchanged. Independent
// sources supplement missing periods without inventing a navigable event or progress.
export const evolutionTracks: EvolutionTrack[] = [
  {
    title: "选官制度",
    question: "谁能成为国家官员，怎样取得资格？",
    overview: "从荐举、地方评品到考试取士、新式教育，改变的是人才进入官僚系统的渠道，而非所有官员都由同一种方式产生。",
    comparison: "比较推荐者、评价标准、考试程序与最终任命者；入学、及第与授官是不同环节。",
    steps: [
      {"slug":"ae-han-taixue","section":3,"prompt":"汉代如何将学术与选官联系？","change":"博士弟子学习经术；朝廷在考试、察举等渠道中选拔人才。","effect":"建立部分教育与任官之间的联系。","boundary":"太学并非唯一入口，荐举也不等于公开考试。","claimIds":["qh-3"],"sources":[],"heading":"学术与政治关系"},
      {"slug":"me-nine-ranks","section":1,"prompt":"地方人才怎样得到评价？","change":"魏初陈群建立九品官人之法，后由中正品评。","effect":"在中央任官与地方人才评价之间建立渠道。","boundary":"门第影响的具体过程和地区差异仍需分别考察。","claimIds":["qh-1"],"sources":[],"heading":"陈群与曹丕"},
      {"slug":"me-song-exam","section":2,"prompt":"宋初怎样组织最终考试？","change":"皇帝主持的殿试逐渐成为科举的重要环节。","effect":"使中央进一步掌握取士的程序。","boundary":"殿试不是科举的起源，及第亦不等于立即任官。","claimIds":["ts-1"],"sources":[],"heading":"殿试制度逐渐形成"},
      {"slug":"ae-yuan-exam","section":2,"prompt":"元代为什么又实行科举？","change":"1313年颁诏，后举行乡试、会试与亲策。","effect":"科举成为元代多种任官渠道之一。","boundary":"不同人群考试安排不完全一致，不能等同现代平等考试。","claimIds":["ts-1"],"sources":[],"heading":"皇庆到延祐"},
      {"slug":"qing-new-policy","section":2,"prompt":"1905年为何停办科举？","change":"清廷决定停止乡、会试，逐步转向学堂与新式教育。","effect":"传统科举取士不再持续，新教育参与人才培养。","boundary":"停止科举不是官僚组织瞬间完全现代化。","claimIds":["root-3"],"sources":[],"heading":"1905年为什么停办科举"}
    ],
    supplements: [
      {"before":2,"date":"隋唐时期","title":"科举考试的制度发展","prompt":"为什么由荐举转向考试？","change":"唐代多承隋制，设明经、进士等常科，并有学校与乡贡途径。","effect":"以考试作为多种选官渠道之一。","boundary":"入学与应试资格有条件；及第不等于直接取得官职。","sources":[{"title":"《新唐书·选举志》","locator":"卷44・常科与学校选举","url":"https://zh.wikisource.org/zh-hant/新唐書/卷044"}]}
    ],
  },
  {
    title: "中央官制",
    question: "国家如何分配中央权力并向地方传达政令？",
    overview: "官署名称之外，更重要的是议政、起草、审核、执行和地方治理分别由谁承担。",
    comparison: "对比皇帝、宰辅与各官署的职责，区分中央机构和地方制度；古代分工不等于现代三权分立。",
    steps: [
      {"slug":"ae-qin-counties","section":2,"prompt":"中央如何在地方落实政令？","change":"统一后以郡县作为地方治理的重要层级，配置郡守等官职。","effect":"形成中央任命地方行政人员的制度安排。","boundary":"郡县是地方制度，不能直接当作中央官署设置。","claimIds":["qh-3"],"sources":[],"heading":"郡县制度如何理解"},
      {"slug":"me-zhou-system","section":2,"prompt":"为何以古名重组官署？","change":"西魏北周设置与《周礼》相联系的六官名称，组织行政。","effect":"古典制度语言与当时的政治安排结合。","boundary":"官名来源于古制不等于完全恢复西周实际政治。","claimIds":["qh-2","qh-3"],"sources":[],"heading":"六官的名称与政治象征"},
      {"slug":"zhenguan","section":1,"prompt":"唐代如何分工处理政务？","change":"中书、门下、尚书诸省与尚书六部承担不同政务。","effect":"分别组织诏令、审议、行政，实际参与者随时变化。","boundary":"三省并非现代独立权力，也不能从官名判断每次议政的全过程。","claimIds":[],"sources":[{"title":"《新唐书·百官志》","locator":"卷46、47・尚书省及中书、门下","url":"https://zh.wikisource.org/wiki/新唐書/卷046"}],"heading":"中枢官员怎样参与政务"},
      {"slug":"me-liao-administration","section":1,"prompt":"辽如何治理不同社会制度？","change":"辽设南、北面官，依不同治理传统安排政务。","effect":"使不同区域、人口及行政传统得以纳入治理。","boundary":"不能把南北面简单理解成固定两块地理区域。","claimIds":["ts-1"],"sources":[],"heading":"南面与北面的制度含义"},
      {"slug":"hongwu-government","section":3,"prompt":"1380年为何改变丞相制度？","change":"废去丞相，六部直接对皇帝承担行政职责。","effect":"皇帝直接控制的行政事务增加。","boundary":"没有丞相不表示协调事务的官员或机构消失。","claimIds":["ts-1"],"sources":[],"heading":"1380年为什么发生丞相制度变更"},
      {"slug":"ae-renxuan","section":2,"prompt":"废相后的明代如何协助皇帝？","change":"大学士逐步承担参议等工作，不等同恢复法定丞相。","effect":"皇帝仍借助近臣与官僚体系协调复杂政务。","boundary":"内阁实际影响随时期、个人及皇帝关系而变。","claimIds":[],"sources":[{"title":"《明史·职官志一》","locator":"卷72・内阁大学士","url":"https://zh.wikisource.org/wiki/明史/卷72"}],"heading":"宣宗与重臣"},
      {"slug":"qing-reform","section":3,"prompt":"清代最高政务怎样运转？","change":"雍正时期军机处由处理军务发展为重要的机要辅助机构。","effect":"参与信息传达、诏令拟办及军政事务。","boundary":"设立时间说法有差别；最终决断仍由皇帝掌握。","claimIds":[],"sources":[{"title":"故宫博物院《军机处》","locator":"清代宫廷制度介绍","url":"https://www.dpm.org.cn/court/system/236360.html"}],"heading":"皇帝如何获得地方信息并处理军政"},
      {"slug":"constitutional","section":4,"prompt":"晚清内阁改革改变了什么？","change":"1911年设责任内阁，成员构成引发争论。","effect":"中央官制试图采用新的行政组织形式。","boundary":"政治参与与权力责任关系不因新名称自动改变。","claimIds":["root-5"],"sources":[],"heading":"皇族内阁为何引发新的争议"}
    ],
    supplements: [
      {"before":1,"date":"秦汉时期","title":"丞相与御史大夫等官职","prompt":"谁负责处理政务与监察？","change":"秦汉有丞相、御史大夫等中枢官职，历代又有废置与改名。","effect":"这些职位为皇帝处理行政和监察提供组织。","boundary":"太尉等官职并非各时期都常设，不宜概括成固定三公模式。","sources":[{"title":"《汉书·百官公卿表上》","locator":"卷19上・秦汉官制沿革","url":"https://zh.wikisource.org/wiki/漢書/卷019b"}]}
    ],
  },
  {
    title: "土地制度",
    question: "土地归属、分配和登记规则为什么会变化？",
    overview: "把土地权利、法定授田、实际占有以及征税登记分开观察，才能理解不同朝代的制度。",
    comparison: "区分谁可获得或转移土地、国家如何登记以及据什么征税；规定面积不等于实际拥有的面积。",
    steps: [
      {"slug":"zz-land","section":1,"prompt":"西周人如何处置特定土地？","change":"卫盉记录土地交换的价格、相关仪式和授田。","effect":"青铜器铭文提供土地权利实际活动的证据。","boundary":"一件铭文不能证明整个西周都采用一种土地所有制。","claimIds":["transfer"],"sources":[],"heading":"事件发展"},
      {"slug":"ae-han-dutian","section":1,"prompt":"东汉为何度量和核查田亩？","change":"建武十五年下诏度田，地方执行出现问题。","effect":"土地与人口登记成为国家治理的重要基础。","boundary":"登记不等于所有土地和人口均被准确掌握。","claimIds":["qh-3"],"sources":[],"heading":"建武十五年度田"},
      {"slug":"me-jin-land","section":2,"prompt":"西晋为何区分占田与课田？","change":"规定占田、课田等不同额度，并涉及身份等级。","effect":"占有土地与负担赋役被制度化地联系起来。","boundary":"法令额度不等于所有家庭实际取得土地。","claimIds":["qh-2"],"sources":[],"heading":"占田与课田的差别"},
      {"slug":"northern-wei-land","section":1,"prompt":"均田法试图解决什么？","change":"按人口身份、地类规定授田及部分土地归还。","effect":"将土地规则与户籍和赋役联系起来。","boundary":"并非均分所有土地，执行情况受土地与身份条件限制。","claimIds":["qh-1","qh-2"],"sources":[],"heading":"均田令的核心安排"},
      {"slug":"rebuild","section":1,"prompt":"唐初怎样延续授田规则？","change":"624年田令规定口分、永业等土地类别和授田规则。","effect":"与家庭课役制度相互配合。","boundary":"实际授田受到地方土地条件限制，不能把法令当作普遍事实。","claimIds":["ts-1"],"sources":[],"heading":"624年的田令规定了什么"},
      {"slug":"zhang-reform","section":2,"prompt":"清丈与授地有什么区别？","change":"万历时期下令丈量田地以整理地籍。","effect":"为登记和赋税计算提供依据。","boundary":"统计增加不等于新增耕地，也不能证明全国清丈完全准确。","claimIds":[],"sources":[{"title":"《明史·食货志一》","locator":"卷77・万历清丈条","url":"https://zh.wikisource.org/wiki/明史/卷77"}],"heading":"清丈田亩为何影响国家收入"},
      {"slug":"qing-reform","section":1,"prompt":"摊丁入亩怎样联系土地与税？","change":"部分原按丁口征收的税额逐步摊入田亩。","effect":"调整征税依据，而非重新分配土地所有权。","boundary":"各省做法和家庭实际负担不同。","claimIds":["ts-2"],"sources":[{"title":"《清史稿·食货志》","locator":"卷121・地丁摊派","url":"https://zh.wikisource.org/wiki/清史稿/卷121"}],"heading":"摊丁入亩怎样改变征税对象"}
    ],
  },
  {
    title: "财政制度",
    question: "国家以什么方式筹集收入、负担公共开支？",
    overview: "从土地征收、家庭课役到盐利、货币折纳，财政制度随国家开支和登记能力而调整。",
    comparison: "比较征收对象、计征尺度、征收方式以及财政用途；规定调整不代表税负自动减轻。",
    steps: [
      {"slug":"sp-shui","section":1,"prompt":"鲁国为何改变征收方式？","change":"《春秋》记录宣公十五年初税亩。","effect":"出现以田亩为征收尺度的重要记载。","boundary":"具体税率、范围及是否全面改变旧制仍难据简短经文确定。","claimIds":["claim-1","scope-boundary"],"sources":[],"heading":"先核对经文的季节"},
      {"slug":"han-salt-iron","section":4,"prompt":"官营收益如何与民生发生争议？","change":"盐铁议后罢榷酤，而盐铁未被明确全部废除。","effect":"国家财政政策同时面对边费与地方生活的压力。","boundary":"不能把这场议论当作所有官营政策立即结束。","claimIds":["qh-3"],"sources":[],"heading":"会议真正改变了什么"},
      {"slug":"rebuild","section":2,"prompt":"唐初课役怎样联系家庭？","change":"租庸调分别涉及粮食、劳役及实物缴纳。","effect":"使家庭人口登记成为财政制度基础。","boundary":"免役、折纳与实际承担因身份和地方条件而异。","claimIds":["ts-2"],"sources":[],"heading":"租庸调如何关联家庭"},
      {"slug":"salt","section":2,"prompt":"战后国家为何重视盐利？","change":"刘晏承接并整顿盐利、流通与转运制度。","effect":"财政从专卖商品流通中获得收入。","boundary":"盐价、商人获利与民户负担不能只由制度条文推算。","claimIds":["ts-2"],"sources":[],"heading":"刘晏如何重整盐的流通"},
      {"slug":"two-tax","section":2,"prompt":"为什么调整租庸调？","change":"两税法按照居住、资产等条件组织征纳，分夏秋。","effect":"缓解旧户籍和既有课役规则与现实不合的问题。","boundary":"并非从此只有两次税收或所有杂征都消失。","claimIds":["ts-1"],"sources":[],"heading":"杨炎如何设计新规则"},
      {"slug":"zhang-reform","section":3,"prompt":"一条鞭法如何整理征收？","change":"将多种田赋和差役归并，部分折银征收。","effect":"改变税额计算及缴纳方式。","boundary":"不同地方执行办法有差异，不能据此断定普遍减税。","claimIds":["ts-2"],"sources":[{"title":"《明史·食货志二》","locator":"卷78・一条鞭条","url":"https://zh.wikisource.org/wiki/明史/卷78"}],"heading":"一条鞭法怎样改变民户纳税"},
      {"slug":"qing-reform","section":1,"prompt":"地丁安排改变了什么？","change":"把丁税额度在不同地区逐步摊到田亩上。","effect":"征收依据进一步与土地相连。","boundary":"各地比例、时间和不同家庭负担需分别考察。","claimIds":["ts-2"],"sources":[{"title":"《清史稿·食货志》","locator":"卷121・地丁摊派","url":"https://zh.wikisource.org/wiki/清史稿/卷121"}],"heading":"摊丁入亩怎样改变征税对象"}
    ],
  },
  {
    title: "货币发展",
    question: "交换凭证如何从实物、金属走向纸币和信用制度？",
    overview: "钱币价值由材质、法定标准、兑现条件、发行管理和接受程度共同决定；不同货币常长期并存。",
    comparison: "比较币材、发行者、支付标准和信用来源；纸币出现并不意味着金属货币退出。",
    steps: [
      {"slug":"coin","section":1,"prompt":"唐代钱币怎样确定标准？","change":"621年铸开元通宝，建立新的钱币名称与重量标准。","effect":"货币制度以统一名称和铸造标准支持使用。","boundary":"标准与民间每一枚实物的实际重量不能画等号。","claimIds":["ts-1"],"sources":[],"heading":"621年制定怎样的新钱标准"},
      {"slug":"me-song-jiaozi","section":2,"prompt":"民间凭证怎样走向官营？","change":"益州交子由民间凭证发展为设交子务管理的纸币。","effect":"在地域流通及兑换的基础上增加新的支付工具。","boundary":"官营不代表全国通用，也不意味着铜钱立即消失。","claimIds":["ts-2"],"sources":[],"heading":"官营交子务"},
      {"slug":"zhang-reform","section":3,"prompt":"赋税折银如何联系货币使用？","change":"明代赋役归并，部分用银两折纳。","effect":"银在财政支付中的作用加大。","boundary":"不能解释为铜钱退出流通，地方折纳安排亦不同。","claimIds":["ts-2"],"sources":[{"title":"《明史·食货志二》","locator":"卷78・一条鞭条","url":"https://zh.wikisource.org/wiki/明史/卷78"}],"heading":"一条鞭法怎样改变民户纳税"},
      {"slug":"republic-fabi","section":1,"prompt":"1935年怎样改变法定支付？","change":"中央、中国、交通三行钞票定为法币，银本位币按面额兑换。","effect":"纸币的法定支付和兑换规则发生制度性转折。","boundary":"改革宣布的规则不能单独证明后续价格和稳定效果。","claimIds":["root-2"],"sources":[],"heading":"改革的主要内容"},
      {"slug":"audit-gold-yuan","section":1,"prompt":"更换新币为何不能单独解决信用？","change":"1948年发行金圆券，规定兑换比价及收兑金银、外币等措施。","effect":"政府试图重建货币单位与价格秩序。","boundary":"财政与发行压力持续，强制兑换并不能自动稳定币值。","claimIds":["root-2"],"sources":[],"heading":"1948年改革的办法"}
    ],
    supplements: [
      {"before":0,"date":"商末至西周","title":"货贝","prompt":"贝如何进入经济活动？","change":"甲骨、金文有赐贝等记载，西周铭文亦有以贝计算土地交换价格。","effect":"反映贝在财富与交换活动中的作用。","boundary":"不能据此重建日常交易全貌或认为贝数单位始终一致。","sources":[{"title":"中国国家博物馆《货贝》","locator":"藏品说明・商周赐贝与交换","url":"https://www.chnmuseum.cn/zp/zpml/hb/202202/t20220228_253674.shtml"}]},
      {"before":0,"date":"秦统一后","title":"秦半两","prompt":"统一币制意味着什么？","change":"秦兼并后以黄金为上币，圆形方孔半两钱为下币。","effect":"用相对统一的币制管理政治统一后的市场。","boundary":"考古实物重量仍有差异，规范不能等同完全一致。","sources":[{"title":"中国国家博物馆《“半两”青铜钱及石钱范》","locator":"藏品说明・秦代半两","url":"https://www.chnmuseum.cn/zp/zpml/hb/202010/t20201013_247850.shtml"}]},
      {"before":0,"date":"前113年","title":"汉五铢","prompt":"为什么要加强中央铸钱？","change":"汉武帝时期改铸五铢，此后由上林三官专铸。","effect":"改变铸造权力和货币供应的管理安排。","boundary":"此前有地方铸钱，现存钱范亦提供比较证据。","sources":[{"title":"中国国家博物馆《三官“五铢”青铜钱》","locator":"藏品说明・三官专铸","url":"https://www.chnmuseum.cn/zp/zpml/hb/202010/t20201013_247851.shtml"}]}
    ],
  },
  {
    title: "经济重心",
    question: "人口、生产和国家供应为什么逐步形成不同的地区格局？",
    overview: "经济发展不是简单向南的单线移动：人口登记、农业生产、水运、城市与国家需求彼此联动。",
    comparison: "按人口、农业、市场、运输与政治中心五个角度比较；政治中心转移不等于经济中心同日改变。",
    steps: [
      {"slug":"me-jin-tuduan","section":2,"prompt":"东晋为何重新整理南方户籍？","change":"兴宁二年实行庚戌土断，核查户口。","effect":"人口迁徙后的地方管理与赋役登记进入改革。","boundary":"具体迁徙人数及各地处理差异不能仅凭这一政令推算。","claimIds":["qh-1"],"sources":[],"heading":"庚戌土断为何重要"},
      {"slug":"grand-canal","section":1,"prompt":"南北统一后为什么连接水运？","change":"605年开通济渠，连接黄河、淮河与长江流域的水路。","effect":"为跨区域运送人员与物资提供条件。","boundary":"运输体系形成经历多个阶段，建设有成本。","claimIds":["ts-2"],"sources":[],"heading":"605年连接黄淮江"},
      {"slug":"salt","section":2,"prompt":"唐中期国家供应如何调整？","change":"刘晏整顿盐利、转运制度。","effect":"国家支出与跨区域商品和粮食运输更加紧密。","boundary":"具体航运工程及每年运量尚需其他材料。","claimIds":["ts-2"],"sources":[],"heading":"刘晏如何重整盐的流通"},
      {"slug":"audit-song-south-economy","section":2,"prompt":"北宋为何依赖南方漕运？","change":"政治军事中心与重要生产、供应区域并非同地。","effect":"漕运成为维持中央行政和军需的重要渠道。","boundary":"南方发展有地区差异，不能断定某一年突然完成南移。","claimIds":["ts-1"],"sources":[],"heading":"北宋为什么依赖漕运"},
      {"slug":"southern-song","section":1,"prompt":"南渡怎样改变政治与经济联系？","change":"靖康之后朝廷没有立即恢复开封政治中心，逐步在南方重建。","effect":"政治活动与东南地区的供应网络关系加深。","boundary":"政权南渡本身不能证明经济重心此时才开始南移。","claimIds":["ts-2"],"sources":[],"heading":"为什么朝廷没有立刻回到开封"},
      {"slug":"tonghui","section":3,"prompt":"元大都为何依赖水运工程？","change":"通惠河建闸调节高低水位，连接大都部分运输水路。","effect":"降低京城最后一段水运的障碍。","boundary":"一条河不能解释全部粮运，仍有其他陆路和海运。","claimIds":["ts-1"],"sources":[],"heading":"通惠河怎样让船只通过不同高度"},
      {"slug":"ming-capital","section":2,"prompt":"明迁都为何仍与南北运输有关？","change":"北方都城的供应需要跨区域漕运安排。","effect":"国家持续维护南北物流，政治中心与重要生产区仍可能不同。","boundary":"具体会通河、南旺工程的影响和时间尚需更细史料。","claimIds":["ts-2"],"sources":[],"heading":"漕粮为什么成为迁都的必要条件"}
    ],
  },
  {
    title: "科技发展",
    question: "知识如何记录、传播、形成技术并进入社会？",
    overview: "科学技术有不同的发展领域：文字和印刷、农业和生产、历法和数学、工业和研究机构。",
    comparison: "比较技术解决的问题、材料或方法、组织传播途径与实际应用；发明出现不等于全民普及。",
    steps: [
      {"slug":"ae-shang-oracle","section":3,"prompt":"文字如何留下技术与社会记录？","change":"晚商甲骨卜辞涉及祭祀、征伐、田猎等活动。","effect":"文字成为管理活动和保存经验的材料。","boundary":"卜辞记录问卜，不等于所有占问结果实际发生。","claimIds":["type"],"sources":[],"heading":"文字中的社会信息"},
      {"slug":"paper","section":2,"prompt":"如何改善书写材料？","change":"蔡伦总结和改进用树皮、麻头等材料造纸的方法。","effect":"推动更便利的书写材料传播。","boundary":"不能由此否定蔡伦之前纸类材料的存在。","claimIds":["qh-2"],"sources":[],"heading":"蔡伦做了什么"},
      {"slug":"me-qimin","section":2,"prompt":"农业经验如何系统保存？","change":"《齐民要术》按生产环节整理耕作、园艺、畜养和加工方法。","effect":"让不同生产知识能够通过文本比较与传承。","boundary":"书中方法不等于当时各地普遍采用。","claimIds":["qh-1"],"sources":[],"heading":"农书的内容结构"},
      {"slug":"ae-dayan","section":1,"prompt":"国家为何组织历法研究？","change":"唐玄宗时期一行奉命编制新历。","effect":"历法研究结合观测与计算，服务国家时间制度。","boundary":"观测成果和施行细节仍需逐一查阅来源。","claimIds":["ts-1"],"sources":[],"heading":"奉命编制"},
      {"slug":"song-movable-type","section":1,"prompt":"印刷如何减少反复刻版？","change":"庆历年间毕昇用泥制活字，可排字和重复利用。","effect":"提供不同于整版雕刻的印刷方式。","boundary":"活字不意味着立即取代雕版，生产成本和使用场景有差别。","claimIds":["ts-1"],"sources":[],"heading":"庆历年间的活字试验"},
      {"slug":"ae-shoushi","section":3,"prompt":"观测怎样成为施行的新历？","change":"元代组织历法改革，授时历形成并施行。","effect":"将国家的时间标准与观测计算联系起来。","boundary":"不同地点数据与技术细节仍须区分。","claimIds":["ts-2"],"sources":[],"heading":"技术结果与施行"},
      {"slug":"ae-wangzhen","section":3,"prompt":"农业工具和知识如何图文并用？","change":"《农书》以农桑、百谷与农器图谱整理技术，并附活字法。","effect":"图像、文字和技术经验共同参与传播。","boundary":"图谱说明工具，不等于每地已经使用这些工具。","claimIds":["ts-2"],"sources":[],"heading":"农器与生产环节"},
      {"slug":"ae-geometry","section":2,"prompt":"跨文化数学为何重视证明？","change":"1607年徐光启与利玛窦合作译出《几何原本》前六卷。","effect":"引入以定义、命题和证明组织数学知识的方式。","boundary":"翻译传播不等于旧有中国数学传统消失。","claimIds":["ts-2"],"sources":[],"heading":"1607年的译本"},
      {"slug":"ae-tiangong","section":3,"prompt":"生产技术如何成为系统知识？","change":"《天工开物》把多种原料、工具和工序汇集成书。","effect":"使农业、手工业及加工技术可按生产流程理解。","boundary":"书中技术记录与其实际普及范围不能直接等同。","claimIds":["ts-2"],"sources":[],"heading":"技术如何相连"},
      {"slug":"self-strengthening","section":1,"prompt":"近代工业技术如何进入制造组织？","change":"1865年创设江南制造局，引进设备并建立翻译工作。","effect":"制造、学习和知识翻译形成新的技术组织。","boundary":"工业机构建立本身并不能证明整体生产已经现代化。","claimIds":["root-2"],"sources":[],"heading":"军事工厂如何从购械转向制造"},
      {"slug":"ae-academia","section":3,"prompt":"科研为何需要专门机构？","change":"中央研究院设人文与自然科学方向的研究机构。","effect":"组织长期研究及人员、知识合作。","boundary":"机构成立与每个学科的实际发展效果不同。","claimIds":["root-4"],"sources":[],"heading":"人文与自然科学"}
    ],
  },
  {
    title: "思想发展",
    question: "人们如何讨论社会秩序、知识和教育？",
    overview: "思想史不仅有学派，也包含政策、教育机构、出版和公共讨论的变化；不同观念并非简单替代。",
    comparison: "分开原典所主张的观念、国家实际政策、传播教育机构和后世解释。",
    steps: [
      {"slug":"ws-mozi","section":1,"prompt":"墨家如何讨论人与人的关系？","change":"《墨子》以兼爱等主张讨论人与人、国家间的相待。","effect":"提出不同于既有等级、亲疏关系的论辩视角。","boundary":"文本的成书过程复杂，不能把每篇都定为墨翟一人言论。","claimIds":["claim-2"],"sources":[],"heading":"兼爱针对什么问题"},
      {"slug":"ws-confucian-mencius","section":1,"prompt":"儒家如何讨论统治与民生？","change":"《孟子》记录孟子与诸侯的论辩，强调仁政等关切。","effect":"将民生、伦理与政治治理相联系。","boundary":"思想主张不等于各国实际采用的政策。","claimIds":["claim-2"],"sources":[],"heading":"与梁惠王的论辩"},
      {"slug":"ws-jixia","section":2,"prompt":"学派怎样在同一政治环境交流？","change":"齐国稷下聚集不同思想传统的士人。","effect":"学派在政治支持及论辩中形成交流环境。","boundary":"不能把稷下完全等同现代学校或学术机构。","claimIds":["claim-1","claim-2"],"sources":[],"heading":"多元流派"},
      {"slug":"ae-qin-books","section":2,"prompt":"国家如何约束书籍和言论？","change":"秦代相关命令有规定范围和例外。","effect":"国家通过政策干预某些知识与议论的传播。","boundary":"次年案件范围及解释存在争议，不宜合并成一种确定说法。","claimIds":["qh-2"],"sources":[],"heading":"政策范围与例外"},
      {"slug":"ae-han-shiqu","section":2,"prompt":"官方如何整理不同经学传统？","change":"石渠阁会议讨论不同经学传授传统。","effect":"经学解释与国家学术组织形成联系。","boundary":"会议记载不表示民间思想从此单一。","claimIds":["qh-2"],"sources":[],"heading":"不同经学传授传统"},
      {"slug":"me-guoxiang","section":3,"prompt":"魏晋玄学为何有文本争议？","change":"庄子注与郭象、向秀之间的关系见于不同记载。","effect":"同一思想文本可能经过整理、传承与解释。","boundary":"向郭著作关系有争议，不能强行归给一人。","claimIds":["qh-1","qh-2"],"sources":[],"heading":"向秀关联的争议"},
      {"slug":"me-song-academy","section":1,"prompt":"书院如何组织学术教育？","change":"朱熹在南康军推动恢复白鹿洞书院并制学规。","effect":"以教育机构组织学习与思想传承。","boundary":"书院个案不能代表所有宋代教育形式。","claimIds":["ts-1"],"sources":[],"heading":"白鹿洞书院传统"},
      {"slug":"qing-new-policy","section":1,"prompt":"新式教育如何改变学习渠道？","change":"清末逐步推进新式学堂和课程。","effect":"教育与传统科举资格之间的联系被重新调整。","boundary":"传统知识和各地旧式教育并非同时结束。","claimIds":["root-2"],"sources":[],"heading":"新式教育怎样逐步取代科举取士"},
      {"slug":"new-culture","section":2,"prompt":"近代公共讨论为何关注白话文？","change":"白话文成为新文化运动的重要议题。","effect":"尝试改变书写、表达和知识传播的方式。","boundary":"运动内观点多元，不能等同一种共同且固定的思想。","claimIds":["root-3"],"sources":[],"heading":"白话文为何成为重要议题"}
    ],
  },
  {
    title: "贸易发展",
    question: "商贸往来为何需要路线、凭证、监管和条约？",
    overview: "沿陆路和海路的往来存在多种形态，包括商贸、外交、使行与官方航海；不同活动的目的和管理规则并不相同。",
    comparison: "比较通行凭证、路线、管理机构、贸易主体与条约权利；使节出行不等于贸易已经全面展开。",
    steps: [
      {"slug":"era-ws-gold-pass","section":3,"prompt":"战国通行凭证怎样约束免税？","change":"鄂君启金节规定水陆通行及相关免税条件。","effect":"显示特定贸易通行权利可用文书和凭证确认。","boundary":"特许权利不是所有商人普遍享有的待遇。","claimIds":["claim-2"],"sources":[],"heading":"免税是有边界的政治经济权利"},
      {"slug":"western-envoy","section":3,"prompt":"张骞西行带来什么信息？","change":"出使取得西域诸国和路线见闻，返汉报告。","effect":"为后续外交、交通和人员往来提供知识。","boundary":"首次出使目标不等于开办商业路线，也不代表其前无往来。","claimIds":["qh-4"],"sources":[],"heading":"返程与见闻为什么有价值"},
      {"slug":"ban-chao","section":3,"prompt":"东汉如何维系跨区域联系？","change":"都护与更远使行反映汉朝设官和人员活动。","effect":"为跨区域外交与交通提供制度条件。","boundary":"不能据使行记载计算实际贸易量与商品流向。","claimIds":["qh-2","qh-3"],"sources":[],"heading":"都护与更远的使行"},
      {"slug":"me-song-shibo","section":1,"prompt":"海港为什么设置专门机构？","change":"宋在广州等地设市舶机构处理海上贸易事务。","effect":"形成对商船与货物流通的管理渠道。","boundary":"各港口管理细节和出现时间并不完全一致。","claimIds":["ts-1"],"sources":[],"heading":"广州市舶机构"},
      {"slug":"treasure-voyages","section":1,"prompt":"官方船队如何进入海外交流？","change":"明初组织大规模远洋船队，承担外交及多种交流任务。","effect":"显示国家有组织航海与跨海往来的能力。","boundary":"官方远航与民间海贸并非一回事，远航终止不等于海贸消失。","claimIds":["ts-1"],"sources":[],"heading":"船队怎样准备跨海出航"},
      {"slug":"ae-nerchinsk","section":2,"prompt":"边境商贸为何需要书面规则？","change":"尼布楚交涉留下持文票通行贸易等约定。","effect":"跨境往来由条约与凭证承担部分规范。","boundary":"后续其他条约和地方实际贸易须分开考察。","claimIds":["ts-2"],"sources":[],"heading":"文书为什么重要"},
      {"slug":"ae-canton-trade","section":3,"prompt":"一口通商限制的是谁？","change":"1757年后外洋商船相关通商活动集中于广州安排。","effect":"对特定外商海贸采取更加集中的监管。","boundary":"不能理解为中国所有对外贸易仅剩一个港口。","claimIds":["ts-2"],"sources":[],"heading":"辨析一口通商"},
      {"slug":"opium-war","section":4,"prompt":"条约如何改变贸易管理？","change":"《南京条约》规定开放五口；后续条约补充其他权利。","effect":"改变部分外国商人的通商和在华活动条件。","boundary":"必须区分各条约具体条款，不能合为一次全面开放。","claimIds":["root-5"],"sources":[],"heading":"《南京条约》和后续条约分别改变什么"},
      {"slug":"second-opium","section":2,"prompt":"为什么条约权利进一步扩大？","change":"1858年《天津条约》增加若干通商、外交等权利。","effect":"在战争压力下改变相关对外制度。","boundary":"签订的条文、实际执行和后来条约需要分开阅读。","claimIds":["root-3"],"sources":[],"heading":"《天津条约》扩大哪些权利"}
    ],
  },
  {
    title: "都城变迁",
    question: "国家为什么选择不同的政治中心，旧都又如何继续发挥作用？",
    overview: "都城与王权、交通、地理、边防、资源供应及既有城市有关；选址与真正迁移往往分阶段发生。",
    comparison: "比较迁都决定、工程建设、实际迁入以及新旧都城的分工；政治中心不等于经济中心。",
    steps: [
      {"slug":"pan-geng","section":3,"prompt":"盘庚与殷都的联系能如何考证？","change":"传世文献记盘庚迁殷，殷墟考古提供晚商都邑物证。","effect":"文字与遗址相互补充，为晚商都城格局提供证据。","boundary":"考古并不能单独确定盘庚迁都的精确年份。","claimIds":["site"],"sources":[],"heading":"“殷”与遗址如何对应"},
      {"slug":"zz-luoyi","section":2,"prompt":"周为何在东方布局都邑？","change":"周初营建洛邑的传世与物质材料反映东方治理建设。","effect":"在原有政治基础之外经营东方空间。","boundary":"营建洛邑并非原都城及其全部职能立即消失。","claimIds":["material"],"sources":[],"heading":"关键联系"},
      {"slug":"ws-qin-relocate","section":1,"prompt":"秦为何选择咸阳？","change":"商鞅改革时期秦迁都咸阳，向新的关中政治中心布局。","effect":"都城成为行政重组与国家发展的空间载体。","boundary":"迁都精确时间、过程仍有史料差别。","claimIds":["claim-1","claim-2"],"sources":[],"heading":"咸阳的政治区位"},
      {"slug":"ae-han-capital","section":2,"prompt":"刘邦为什么从洛阳考虑迁入关中？","change":"刘敬、张良等建议入都关中。","effect":"关中成为西汉政治中心建设重点。","boundary":"选定都城和宫城完整形成并非同一时间。","claimIds":["qh-2"],"sources":[],"heading":"刘敬等人的建议"},
      {"slug":"me-wu-capital","section":5,"prompt":"孙吴为何将帝都与其他治所分开？","change":"229年孙权迁都建业，武昌仍留有处理政务的安排。","effect":"政治中心迁移与其他地区的行政职责并存。","boundary":"不能把武昌的作用和东南地区政治经济关系简单化。","claimIds":["qh-2"],"sources":[],"heading":"与三国建立总览的区别"},
      {"slug":"luoyang-move","section":2,"prompt":"北魏迁洛怎样调整政治联系？","change":"孝文帝迁都洛阳，面对北来官员的抵触与安置问题。","effect":"新的政治中心与其他改革相配合。","boundary":"迁都并不意味着社会身份与文化差异可以立即消失。","claimIds":["qh-3"],"sources":[],"heading":"北来的官员为什么不愿意留下"},
      {"slug":"daxing","section":4,"prompt":"隋都如何从建设走向迁入？","change":"582年命新都为大兴，583年迁入。","effect":"建都成为组织新政治中心的工程过程。","boundary":"供水、布局和沿用机制需根据不同证据分别核对。","claimIds":["ts-4"],"sources":[],"heading":"从开工到迁都"},
      {"slug":"east-capital","section":0,"prompt":"为何又在洛阳营建东都？","change":"隋炀帝时期从关中向东方扩大政治中心布局。","effect":"东都与跨区域行政和运输联系密切。","boundary":"两京的具体职责随时期改变，不宜套用固定职责表。","claimIds":["ts-1"],"sources":[],"heading":"为何从关中向东方布局"},
      {"slug":"ming-capital","section":1,"prompt":"明代北京何时从改名走向迁都？","change":"永乐初北平改北京；随后经过城市营建而正式迁都。","effect":"北方政治中心扩大，南京仍承担部分行政职责。","boundary":"改名不等于立即完成迁都。","claimIds":["ts-1"],"sources":[],"heading":"从改名北京到真正迁都经过什么"}
    ],
  }
];

export function trackReadings(track: EvolutionTrack) {
  return track.steps.map(({slug, claimIds, ...step}) => {
    const row = eventContractById.get('event-' + slug);
    if (!row || row.sectionRefs[step.section]?.title !== step.heading) {
      throw new Error('Invalid evolution article section: ' + slug + '/' + step.section);
    }
    const availableClaims = articleAuditFor(row.id)?.claims ?? [];
    const claims = claimIds.map(id => {
      const claim = availableClaims.find(c => c.id === id);
      if (!claim) throw new Error('Invalid evolution claim: ' + row.id + '/' + id);
      return claim;
    });
    return { ...step, row, claims };
  });
}

export function trackTimeline(track: EvolutionTrack) {
  const readings = trackReadings(track);
  return [
    ...readings.flatMap((reading, index) => [
      ...(track.supplements ?? []).filter(s => s.before === index).map(s => ({ ...s, kind: 'supplement' as const })),
      { ...reading, kind: 'article' as const, title: reading.row.event.title, date: reading.row.event.date },
    ]),
    ...(track.supplements ?? []).filter(s => s.before === readings.length).map(s => ({ ...s, kind: 'supplement' as const })),
  ];
}

