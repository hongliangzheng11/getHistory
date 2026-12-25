import { shijiEvidence as s, textualEvidence as t, institutionEvidence as i, documentEvidence as d, SECOND_EVIDENCE_REVIEW_DATE, type EvidenceRecord } from './evidence';

type CheckedEntry = { match: string; evidence: EvidenceRecord };
const reviewed=(evidence:EvidenceRecord):EvidenceRecord=>({...evidence,reviewedAt:SECOND_EVIDENCE_REVIEW_DATE});
const original = (volume:number,title:string,locator:string,claim:string,anchor:string,disputed=false):CheckedEntry => ({
  match: 'https://zh.wikisource.org/wiki/史記/卷'+String(volume).padStart(3,'0'),
  evidence: reviewed(s(volume,title,locator,claim,anchor,disputed)),
});
const online = (path:string,evidence:EvidenceRecord):CheckedEntry=>({match:'https://zh.wikisource.org/wiki/'+path,evidence:reviewed(evidence)});
const authority = (match:string,evidence:EvidenceRecord):CheckedEntry=>({match,evidence:reviewed(evidence)});

// Second-round claim review: every existing URL is retained, precise anchors identify the
// checked primary passage; modern institutions corroborate selected objects/documents.
// The date or interpretation of other passages is not certified by these entries.
export const secondReviewedArticleEvidence: Record<string, CheckedEntry[]> = {
  'xia-end': [original(2,'夏本纪','桀、汤更替段','《夏本纪》记诸侯从汤、汤取代夏；属于后世传述，不能单凭此篇确定夏商交替的绝对年份。','湯乃踐天子位',true)],
  'pan-geng': [original(3,'殷本纪','盘庚段','史记记盘庚迁都、民众不愿迁徙、盘庚劝告诸侯大臣；传世叙述不能单独定位考古城址。','殷民咨胥皆怨',true)],
  'ae-shang-wuding': [
    original(3,'殷本纪','武丁、傅说段','《殷本纪》把傅说受任与殷政复兴关联；梦中求贤等过程不能视为同时代实录。','號曰傅說',true),
    authority('https://www.chnmuseum.cn/zl/zlhg/201812/t20181220_32319.shtml',i('商邑翼翼 四方之极——殷墟文物里的晚商盛世','中国国家博物馆、中国社会科学院考古研究所联合展览（2013—2014）','展览概述、安阳殷墟遗迹分布','妇好墓及殷墟遗址资料支持武丁时期的晚商社会、王室及物质文化研究；不证实傅说梦兆。')),
  ],
  'zhou-start': [original(4,'周本纪','武王十一年二月段','《周本纪》把武王至牧野与讨商相联；该段为传世叙述，不独立确定公历年份。','武王朝至于商郊牧野',true)],
  'zz-luoyi': [
    original(4,'周本纪','成王段','成王命召公营建洛邑，周公参与营筑；和周平王后来的东迁并非同一史事。','使召公復營洛邑'),
    authority('https://wwj.baoji.gov.cn/zzzb/wbwy/202505/t20250512_1147496.html',i('首批禁止出国（境）展览文物——何尊','宝鸡市文物局 · 宝鸡青铜器博物院藏何尊（2025-05-12资料）','何尊铭文与成王营洛邑段','文物资料记何尊铭文中的“宅兹中国”与成王营建洛邑相联；可和传世文献互参，词义不宜直接等同现代国家概念。')),
  ],
  'western-end': [original(4,'周本纪','幽王、平王交替段','史记记废申后及太子、申侯等攻周、幽王死于骊山、诸侯拥立宜臼；烽火故事保留为传统叙述，不作独立证实。','遂殺幽王驪山下',true)],
  'sp-huangchi': [original(31,'吴太伯世家','夫差十四年段','该传先记吴王北会诸侯于黄池，再记越攻吴并俘太子友；吴晋争长的叙述须与其他传世文献比较。','吳王北會諸侯於黃池',true)],
  'shang-yang': [original(68,'商君列传','初次变法段','史记记什伍连坐、军功授爵、奖励耕织等改革内容；制度文本不等于所有地区实际执行完全一致。','令民為什伍')],
  'ws-zhao-hufu': [original(43,'赵世家','赵武灵王胡服讨论段','赵武灵王提出胡服骑射，并与肥义商议面对习俗阻力；不能简化成仅一次服饰改变。','今吾將胡服騎射')],
  'ws-dujiangyan': [
    original(29,'河渠书','蜀守冰段','史记记蜀守冰开凿河渠、防治水害及灌溉效用；原典并未详列今日所见各部分的建成时间。','蜀守冰鑿離碓'),
    authority('https://whc.unesco.org/en/list/1001/',i('Mount Qingcheng and the Dujiangyan Irrigation System','联合国教科文组织世界遗产中心 · 编号1001','Outstanding Universal Value · Brief synthesis','世界遗产资料将初建约定在前256年，说明后世历代改建扩充，不能把现状全部视为战国原构。')),
  ],
  'ws-zhengguo': [original(29,'河渠书','郑国渠段','史记载韩国遣郑国建议开渠，事情败露后秦仍令其完工；这一故事说明当时政治与水利收益的双重关系。','乃使水工鄭國閒說秦')],
  'ae-qin-counties': [original(6,'秦始皇本纪','秦王政二十六年统一后段','史记载划分天下为三十六郡，置守、尉、监；这是该传对统一初期的记述，不代表秦末郡数始终不变。','分天下以為三十六郡')],
  'ae-qin-standards': [original(6,'秦始皇本纪','秦王政二十六年统一措施段','史记记法度、衡石丈尺、车轨与文字统一；不能据一条诏令认定所有地方立刻完全一致。','一法度衡石丈尺')],
  'ae-qin-books': [original(6,'秦始皇本纪','始皇三十四年李斯建议段','李斯建议禁毁部分典籍并保留医药、卜筮、种树等书；不能将有限的规定概括成所有书籍一概焚毁。','所不去者，醫藥卜筮種樹之書')],
  'chen-she': [original(48,'陈涉世家','陈胜称王段','史记载陈胜进至陈县后称王，建立张楚；这是传世叙述的关键政治转折。','號為張楚')],
  'entry': [original(8,'高祖本纪','汉元年十月段','史记记刘邦先至霸上、秦王子婴出降；保留汉元年十月原纪年，不凭该段硬定公历日期。','秦王子嬰素車白馬')],
  'gaixia': [original(7,'项羽本纪','垓下段','本纪记项羽被围、夜闻楚歌并担忧楚地尽失；这是项羽在传世叙述中的判断，不能据此证明全部楚地已失。','夜聞漢軍四面皆楚歌')],
  'han-founded': [original(8,'高祖本纪','汉五年即帝位段','诸侯群臣劝进后汉王于氾水之阳即帝位；不能因此前已称汉王就将汉帝国即位时点提前。','即皇帝位氾水之陽')],
  'han-fief': [original(112,'平津侯主父列传','主父偃推恩建议段','主父偃建议允许诸侯分封子弟以逐步削弱王国，武帝采纳；不能等同于一次性取消全部封国。','願陛下令諸侯得推恩分子弟')],
  'taichu-calendar-event': [original(26,'历书','改太初元年段','历书记改七年为太初元年及冬至等历法记述；历日与公历换算仍需专门校核。','其更以七年為太初元年')],
  'red-cliffs': [online('三國志/卷01',t('《三国志》卷1 武帝纪','建安十三年十二月段及裴注孙盛异同评','魏方本纪称曹军赤壁失利并发生疫病而撤退；裴注明确记魏、吴史料事件顺序不同，不将演义细节当作原典史实。',true))],
  'me-shu-governance': [online('三國志/卷35',t('《三国志》卷35 诸葛亮传','建兴元年段','诸葛亮开府、兼领益州牧，承担主要政务，并遣使和吴；传文能支持执政权力及外交方向，不概括全部治理成效。'))],
  'northern-wei-land': [online('魏書/卷110',t('《魏书》卷110 食货志','太和九年均田诏段','诏令规定露田、桑田及还受原则，并区别身份等条件；它是制度规定而非全国土地状况实测。'))],
  'me-north-threeheads': [online('魏書/卷110',t('《魏书》卷110 食货志','太和十年李冲上言及诏令段','李冲提出邻、里、党三级编组，朝廷采纳；史料将其和隐附户口、赋役治理关联。'))],
  'wu-zhou': [online('舊唐書/卷6',t('《旧唐书》卷6 则天皇后本纪','天授元年九月段','史料记改国号为周、改元天授、皇帝降为皇嗣；据此区分武氏先前临朝与正式称帝。'))],
  'shenlong': [online('舊唐書/卷6',t('《旧唐书》卷6 则天皇后本纪','神龙元年正月段','史料记太子一方进入禁中处置张氏兄弟，继之监国和受禅；不能将年初改元与实际传位混为一日。'))],
  'song-founding': [online('宋史/卷001',t('《宋史》卷1 太祖本纪一','显德七年春陈桥段','本纪记陈桥军队拥立赵匡胤、回京受禅而即位。叙述中的天象与本人动机属于史书叙事，不能单独证实其真实心理。',true))],
  'opium-war': [online('南京條約',d('《南京条约》中文文本（1842）','五口通商、香港及赔款条款','条约规定英人在广州等五港通商，香港岛交予英国及分期赔款；条约本身只能证明约定条款，不完整解释战争起因。'))],
  'republic-start': [online('清帝退位詔書',d('清帝逊位诏书（逊位诏书原文）','谕旨之一，宣统三年十二月二十五日','诏书宣布将统治权公诸全国，定共和立宪国体，并指定袁世凯与南方协商组织临时共和政府。此为诏书意旨，不等同于后来制度实际运行。'))],
  'victory': [authority('https://www.archives.gov/milestone-documents/surrender-of-japan',i('Surrender of Japan (1945)','美国国家档案馆 · Record Group 218，Instrument of Surrender（1945-09-02）','Citation、档案说明及签署日期','档案馆藏投降文书表明日方代表于9月2日在东京湾签署投降书；应与8月宣布投降以及中国战区后续受降区别。'))],
  'ae-un-charter': [authority('https://research.un.org/en/docs/uncharter',i('Charter of the United Nations (1945) Research Guide','联合国达格·哈马舍尔德图书馆 · 联合国宪章研究指南','San Francisco Conference, 1945 段','指南据1946—1947年联合国年鉴说明中国于1945年6月26日首先签署，宪章于同年10月24日生效。'))],
};
