import { shijiEvidence as s, textualEvidence as t, institutionEvidence as i, documentEvidence as d, type EvidenceRecord } from './evidence';

// Claim-level original-text, archive, and museum checks made during December 28 historical audit.
// A checked citation supports its stated claim only, not an endorsement of every sentence in the article.
export const ROOT_AUDIT_DATE = '2026-12-28';
type ReviewedEntry = { match: string; evidence: EvidenceRecord; additional?: boolean };
export const rootReviewedArticleEvidence: Record<string, ReviewedEntry[]> = {
  "qihuan": [
    { match: "https://zh.wikisource.org/wiki/史記/卷032", evidence: {...s(32, "齐太公世家", "桓公五年至七年", "柯地会盟后桓公归还鲁国失地，诸侯信齐；七年甄会，篇中称桓公始霸。", "諸侯會桓公於甄", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "sp-shaoling": [
    { match: "https://zh.wikisource.org/wiki/史記/卷032", evidence: {...s(32, "齐太公世家", "桓公三十年", "齐率诸侯伐蔡后与楚交涉贡献及昭王南征问题，退次召陵与屈完结盟。", "乃與屈完盟而去", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "sp-kui": [
    { match: "https://zh.wikisource.org/wiki/史記/卷032", evidence: {...s(32, "齐太公世家", "桓公三十五年", "宰孔代表周王赐齐桓公胙、车弓等，管仲劝桓公下拜受赐。", "乃下拜受賜", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "sp-qiluan": [
    { match: "https://zh.wikisource.org/wiki/史記/卷032", evidence: {...s(32, "齐太公世家", "桓公四十三年及孝公元年", "桓公曾与管仲将太子昭托付宋襄公；桓公死后诸公子争立，宋援太子昭继位。", "桓公與管仲屬孝公於宋襄公", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "sp-hong": [
    { match: "https://zh.wikisource.org/wiki/史記/卷038", evidence: {...s(38, "宋微子世家", "襄公十三、十四年", "宋伐郑，楚救郑，泓水交战宋军败、襄公受伤，次年伤重去世。", "宋師大敗，襄公傷股", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "jinwen": [
    { match: "https://zh.wikisource.org/wiki/史記/卷039", evidence: {...s(39, "晋世家", "文公五年", "楚、晋围绕曹卫宋发生争执，城濮之役楚军败，晋取得政治主动。", "楚兵敗，得臣收餘兵去", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "sp-xiao": [
    { match: "https://zh.wikisource.org/wiki/史記/卷005", evidence: {...s(5, "秦本纪", "穆公三十三年", "秦晋在崤交战，三秦将被俘，晋君接受文公夫人的请求后放回三人。", "虜秦三將以歸", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "sp-xirong": [
    { match: "https://zh.wikisource.org/wiki/史記/卷005", evidence: {...s(5, "秦本纪", "穆公三十七年", "篇中记秦任用由余，向西推进、扩大势力；具体国数和里数为史书记述。", "秦用由余謀伐戎王", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "sp-ming": [
    { match: "https://zh.wikisource.org/wiki/史記/卷040", evidence: {...s(40, "楚世家", "庄王初政", "篇中叙伍举、苏从谏楚庄王、庄王亲政与灭庸；三年不鸣是史传叙事。", "三年不鳴，鳴將驚人", true), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "sp-wujin": [
    { match: "https://zh.wikisource.org/wiki/史記/卷031", evidence: {...s(31, "吴太伯世家", "寿梦二年", "楚亡大夫申公巫臣自晋使吴，吴与中原诸国交往得到加强。", "自晉使吳", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "sp-sanhuan": [
    { match: "https://zh.wikisource.org/wiki/史記/卷033", evidence: {...s(33, "鲁周公世家", "襄公十一年", "《史记》记录三桓分别掌握三军，至于具体赋役规则需并参《左传》。", "三桓氏分爲三軍", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "sp-six": [
    { match: "https://zh.wikisource.org/wiki/史記/卷043", evidence: {...s(43, "赵世家", "晋定公十五年前后", "赵简子与邯郸赵午因迁人户争执，赵午被拘杀，范氏、中行氏进攻赵鞅。", "趙鞅捕午，囚之晉陽", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "sp-kuaiji": [
    { match: "https://zh.wikisource.org/wiki/史記/卷041", evidence: {...s(41, "越王句践世家", "句践三年", "勾践欲先伐吴，范蠡劝阻，越在夫椒败于吴、退守会稽。", "敗之夫椒", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "sp-yang": [
    { match: "https://zh.wikisource.org/wiki/史記/卷046", evidence: {...s(46, "田敬仲完世家", "齐景公卒后", "田乞与高国两氏冲突，迎阳生归齐并拥立为齐悼公。", "遂立陽生於田乞之家", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "sp-jianqi": [
    { match: "https://zh.wikisource.org/wiki/史記/卷046", evidence: {...s(46, "田敬仲完世家", "齐简公四年前后", "田常与监止竞争，田氏杀简公而立平公，田常继续掌权。", "遂殺簡公", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "wu-yue": [
    { match: "https://zh.wikisource.org/wiki/史記/卷041", evidence: {...s(41, "越王句践世家", "越灭吴段", "吴王求和未获接受，吴国政权瓦解，夫差身亡。", "呉王謝曰：「吾老矣，不能事君王！」", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "sp-xuge": [
    { match: "https://zh.wikisource.org/wiki/史記/卷042", evidence: {...s(42, "郑世家", "庄公三十七年", "郑庄公不朝，周桓王率诸侯伐郑，王师败，郑军将领射中王臂。人名有祝聸、祝聃写法差异。", "祝聸射中王臂", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "sp-bi": [
    { match: "https://zh.wikisource.org/wiki/史記/卷040", evidence: {...s(40, "楚世家", "庄王十七年", "楚军围郑，郑伯请盟；晋军救郑，与楚交战失利。", "晉救鄭，與楚戰，大敗晉師河上", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "sp-boju": [
    { match: "https://zh.wikisource.org/wiki/史記/卷031", evidence: {...s(31, "吴太伯世家", "阖闾九年", "吴与唐、蔡联兵伐楚，楚昭王出奔，吴军进入郢都。", "而吳兵遂入郢", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "three-jins": [
    { match: "https://zh.wikisource.org/wiki/史記/卷004", evidence: {...s(4, "周本纪", "威烈王二十三年", "周威烈王正式授予韩、魏、赵诸侯名分。", "命韓、魏、趙為諸侯", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "sp-tian": [
    { match: "https://zh.wikisource.org/wiki/史記/卷046", evidence: {...s(46, "田敬仲完世家", "康公十九年", "田和通过魏文侯等请求周王承认，列为齐侯并纪元。", "田和立爲齊侯，列於周室", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "ws-wuqi-chu": [
    { match: "https://zh.wikisource.org/wiki/史記/卷065", evidence: {...s(65, "孙子吴起列传", "吴起相楚段", "楚悼王任用吴起，明法整官，悼王死后宗室大臣攻吴起。", "明法審令，捐不急之官", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "sp-jinf": [
    { match: "https://zh.wikisource.org/wiki/史記/卷039", evidence: {...s(39, "晋世家", "静公二年", "魏武侯、韩哀侯、赵敬侯分晋残余领地，静公失位；此处按通行公元纪年展示。", "滅晉後而三分其地", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "ws-xuzhou-kings": [
    { match: "https://zh.wikisource.org/wiki/史記/卷044", evidence: {...s(44, "魏世家", "襄王元年所记徐州会盟", "记载诸侯会徐州相王；《魏世家》君年和通行编年存在差异，本条不以该篇单独证明前334年。", "與諸侯會徐州，相王也", true), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "qin-bashu": [
    { match: "https://zh.wikisource.org/wiki/史記/卷005", evidence: {...s(5, "秦本纪", "惠文王更元九年及十一年", "记司马错伐蜀灭其国，并记此后公子通封于蜀；巴的兼并另需他篇对读。", "司馬錯伐蜀，滅之", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "ws-song-falls": [
    { match: "https://zh.wikisource.org/wiki/史記/卷046", evidence: {...s(46, "田敬仲完世家", "湣王伐宋段", "齐伐宋，宋王出亡死于温；齐扩张引起周边诸侯恐惧。", "宋王出亡，死於温", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "ws-yan-qi-invasion": [
    { match: "https://zh.wikisource.org/wiki/史記/卷080", evidence: {...s(80, "乐毅列传", "乐毅率诸侯攻齐段", "燕昭王联合诸侯，乐毅率联军在济西取胜，燕军后来进入临菑；参与国名单需与其他纪传比较。", "破之濟西", true), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "ws-tian-dan-restores": [
    { match: "https://zh.wikisource.org/wiki/史記/卷082", evidence: {...s(82, "田单列传", "田单复齐段", "田单在即墨击败燕军，齐地城邑陆续恢复，迎立襄王入临菑。", "乃迎襄王於莒", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "changping": [
    { match: "https://zh.wikisource.org/wiki/史記/卷073", evidence: {...s(73, "白起王翦列传", "秦昭王四十五、四十七年", "秦取野王后上党与韩本土交通受阻、冯亭归赵，秦赵在长平争夺；古代记载的军队数字不作精密统计。", "趙受之，因封馮亭為華陽君", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "ws-zhou-ends": [
    { match: "https://zh.wikisource.org/wiki/史記/卷004", evidence: {...s(4, "周本纪", "篇末周赧王与东周君", "西周、周赧王相继亡，秦迁西周公，七年后秦又结束东周政权。", "周君、王赧卒", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "chu-partition": [
    { match: "https://zh.wikisource.org/wiki/史記/卷007", evidence: {...s(7, "项羽本纪", "秦亡后分封诸王段", "项羽尊怀王为义帝，立刘邦为汉王，三分关中封秦降将，自己称西楚霸王。", "故立沛公為漢王", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "sanqin": [
    { match: "https://zh.wikisource.org/wiki/史記/卷008", evidence: {...s(8, "高祖本纪", "汉元年八月至二年六月", "汉军从故道攻章邯、陈仓战胜后围废丘；二年废丘降，章邯身亡。", "從故道還，襲雍王章邯", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "ae-han-kings": [
    { match: "https://zh.wikisource.org/wiki/史記/卷008", evidence: {...s(8, "高祖本纪", "高祖五年至十二年", "汉初多位异姓诸侯王受封，韩信后来降为淮阴侯、原领地分封刘氏。", "分其地為二國", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "ae-han-baiden": [
    { match: "https://zh.wikisource.org/wiki/史記/卷110", evidence: {...s(110, "匈奴列传", "高帝白登及和亲段", "高帝在白登遭围、解围撤兵后遣刘敬结和亲约，后有其他政治安排。", "使劉敬結和親之約", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "sp-daogong": [
    { match: "https://zh.wikisource.org/wiki/史記/卷039", evidence: {...s(39, "晋世家", "厉公八年、悼公元年", "晋厉公诛杀三郤后，与栾书、中行偃冲突加剧，二人囚杀厉公，迎公子周为晋悼公。", "欒書、中行偃弒厲公", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "sp-shui": [
    { match: "https://ctext.org/text.pl?if=gb&node=18834&remap=gb&show=parallel", additional: true, evidence: {...t("《左传》宣公十五年", "宣公十五年秋初税亩", "鲁国开始按田亩征税，传文批评有违旧礼；不能由这句直接推断全部地区的实际税率。", true), reviewedAt: ROOT_AUDIT_DATE, edition: "中国哲学书电子化计划 · 经传文本；未对印本逐字校勘"} },
  ],
  "sp-mibing": [
    { match: "https://ctext.org/chun-qiu-zuo-zhuan/xiang-gong-er-shi-qi-nian/zh", additional: true, evidence: {...t("《左传》襄公二十七年", "襄公二十七年宋会盟段", "宋向戌联络晋赵武与楚子木以弭兵，诸侯在宋会盟；齐秦在交相朝见安排中例外。", false), reviewedAt: ROOT_AUDIT_DATE, edition: "中国哲学书电子化计划 · 经传文本；未对印本逐字校勘"} },
  ],
  "sp-xingShu": [
    { match: "https://ctext.org/text.pl?if=gb&node=19945&remap=gb&show=parallel", additional: true, evidence: {...t("《左传》昭公六年", "昭公六年三月", "郑国铸刑书，叔向致书反对公开法条，子产回书说明当时治理困境；与后来晋铸刑鼎是不同事件。", false), reviewedAt: ROOT_AUDIT_DATE, edition: "中国哲学书电子化计划 · 经传文本；未对印本逐字校勘"} },
  ],
  "ws-qin-title": [
    { match: "https://zh.wikisource.org/wiki/史記/卷015", evidence: {...t("《史记》卷15·六国年表", "秦惠文君十三、十四年列", "年表记秦惠文君十三年四月称王，次年更元；对应通行纪年为前325、前324年。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "han-huo-regency": [
    { match: "https://zh.wikisource.org/wiki/漢書/卷068", evidence: {...t("《汉书》卷68·霍光金日磾传", "元平元年昭帝崩后迎立、废立段", "昭帝无嗣，霍光奉太后诏迎昌邑王刘贺，后联合群臣奏请太后废黜。废黜理由是时人奏章，不宜视作所有指控均已独立证实。", true), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "han-protectorate": [
    { match: "https://zh.wikisource.org/wiki/漢書/卷070", evidence: {...t("《汉书》卷70·傅常郑甘陈段传", "郑吉传神爵中", "郑吉先护西域南道，迎匈奴日逐王降汉，随后受命都护西域并以乌垒为治所。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "xin-dynasty": [
    { match: "https://zh.wikisource.org/wiki/漢書/卷099中", evidence: {...t("《汉书》卷99中·王莽传中", "王田诏及新钱段", "王莽宣布田为王田、奴婢为私属并禁买卖，钱制屡变，引起交易困难；法令不等于实际田地配置。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "eastern-han": [
    { match: "https://zh.wikisource.org/wiki/後漢書/卷1上", evidence: {...t("《后汉书》卷1上·光武帝纪", "建武元年六月己未", "刘秀登皇帝位，建元建武；此时另有更始及赤眉政权，统一尚未完成。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "ae-han-dutian": [
    { match: "https://zh.wikisource.org/wiki/後漢書/卷1下", evidence: {...t("《后汉书》卷1下·光武帝纪", "建武十六年秋九月", "河南尹张伋等因度田不实获罪，注引《东观记》又记基层执行中的虚报和扰民问题。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "ae-han-xiongnu-split": [
    { match: "https://zh.wikisource.org/wiki/後漢書/卷89", evidence: {...t("《后汉书》卷89·南匈奴列传", "建武二十五、二十六年", "南单于请汉派使监护，汉遣段郴等，南单于内居云中，后迁西河。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "ae-han-history": [
    { match: "https://zh.wikisource.org/wiki/後漢書/卷84", evidence: {...t("《后汉书》卷84·列女传", "班昭传", "班固未完成八表与天文志便去世，班昭奉和帝命续编，后来马续接续，马融也曾从班昭受读。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "paper": [
    { match: "https://zh.wikisource.org/wiki/後漢書/卷78", evidence: {...t("《后汉书》卷78·宦者列传", "蔡伦传元兴元年", "蔡伦以树皮、麻头、旧布和鱼网造纸并于元兴元年奏报；原文不能单独证明此前从未有纸。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "ae-han-zhangheng": [
    { match: "https://zh.wikisource.org/wiki/後漢書/卷59", evidence: {...t("《后汉书》卷59·张衡列传", "阳嘉元年", "传文记张衡之候风地动仪以及辨别震动方位的功能，具体结构复原尚需另外的技术和考古研究。", true), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "partisan-ban": [
    { match: "https://zh.wikisource.org/wiki/後漢書/卷67", evidence: {...t("《后汉书》卷67·党锢列传", "中平元年", "黄巾起事后中常侍吕强劝皇帝解除党锢以免党人与张角联合，朝廷最终赦免党人。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "dongzhuo-crisis": [
    { match: "https://zh.wikisource.org/wiki/後漢書/卷9", evidence: {...t("《后汉书》卷9·孝献帝纪", "初平元年春正月至三月", "山东州郡起兵讨董卓，随后朝廷迁长安，董卓驱徙洛阳百姓入关。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "emperor-xu": [
    { match: "https://zh.wikisource.org/wiki/三國志/卷01", evidence: {...t("《三国志》卷1·武帝纪", "建安元年七月至九月", "献帝回洛阳后，董昭等以旧都残破劝曹操都许，九月车驾东行，曹操掌握朝政资源。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "xu-tuntian": [
    { match: "https://zh.wikisource.org/wiki/三國志/卷01", evidence: {...t("《三国志》卷1·武帝纪", "建安元年", "正文记曹操采纳枣祗、韩浩建议兴屯田；裴注引《魏书》记募民屯田许下、州郡设置田官。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "yizhou": [
    { match: "https://zh.wikisource.org/wiki/三國志/卷32", evidence: {...t("《三国志》卷32·先主传", "建安十六年至十九年", "刘璋遣法正迎刘备以御张鲁，刘备驻葭萌，双方后来决裂，雒城失守后刘璋出降。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "hanzhong": [
    { match: "https://zh.wikisource.org/wiki/三國志/卷32", evidence: {...t("《三国志》卷32·先主传", "建安二十四年春夏", "黄忠击败夏侯渊，曹操前往汉中后撤军，刘备取得汉中。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "jingzhou": [
    { match: "https://zh.wikisource.org/wiki/三國志/卷36", evidence: {...t("《三国志》卷36·关羽传", "建安二十四年", "关羽攻樊、于禁降，徐晃救援曹仁，麋芳士仁迎孙权，江陵丢失后关羽军众散去。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "me-nine-ranks": [
    { match: "https://zh.wikisource.org/wiki/三國志/卷22", evidence: {...t("《三国志》卷22·陈群传", "曹丕即魏王位段", "曹丕即王位后以陈群为尚书，陈群参与建立九品官人法；后世制度的具体变化另论。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "yiling": [
    { match: "https://zh.wikisource.org/wiki/三國志/卷58", evidence: {...t("《三国志》卷58·陆逊传", "黄武元年", "刘备自巫峡、建平至夷陵，孙权任陆逊为大都督抵御，陆逊的上疏记录了对双方军势的判断。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "me-wu-capital": [
    { match: "https://zh.wikisource.org/wiki/三國志/卷47", evidence: {...t("《三国志》卷47·吴主传", "黄龙元年秋九月", "孙权迁都建业，同时征陆逊辅太子孙登掌武昌留守事务。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "gaopingling": [
    { match: "https://zh.wikisource.org/wiki/三國志/卷04", evidence: {...t("《三国志》卷4·三少帝纪", "嘉平元年正月", "魏帝谒高平陵，司马懿奏免曹爽兄弟官职，后来有司奏报曹爽一派谋不轨并处置；奏报性质与客观事实须区分。", true), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "shu-fall": [
    { match: "https://zh.wikisource.org/wiki/三國志/卷28", evidence: {...t("《三国志》卷28·邓艾传", "景元四年冬", "邓艾进入蜀地、刘禅遣使请降，邓艾至成都正式受降。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "jin-founded": [
    { match: "https://zh.wikisource.org/wiki/晉書/卷003", evidence: {...t("《晋书》卷3·武帝纪", "泰始元年冬十二月", "司马炎接受魏帝禅让，举行告天仪式并改元；农历十二月对应公历跨年。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "yongjia": [
    { match: "https://zh.wikisource.org/wiki/晉書/卷005", evidence: {...t("《晋书》卷5·怀帝纪", "永嘉五年六月", "刘曜、王弥攻入洛阳，晋怀帝出奔时被追及，随后被带至平阳。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "eastern-jin": [
    { match: "https://zh.wikisource.org/wiki/晉書/卷006", evidence: {...t("《晋书》卷6·元帝纪", "建武元年三月", "司马睿称晋王，在建康设置百官、宗庙社稷，并任王导等参与治理。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "fei-river": [
    { match: "https://zh.wikisource.org/wiki/資治通鑑/卷105", evidence: {...t("《资治通鉴》卷105·晋纪", "太元八年肥水段", "史籍记前秦军在肥水交战中溃败，东晋军重新取得寿阳；战场数字宜审慎处理。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "liu-song": [
    { match: "https://zh.wikisource.org/wiki/宋書/卷3", evidence: {...t("《宋书》卷3·武帝纪下", "永初元年夏六月丁卯", "刘裕设坛告天即皇帝位，建立宋朝。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "luoyang-move": [
    { match: "https://zh.wikisource.org/wiki/魏書/卷7下", evidence: {...t("《魏书》卷7下·高祖纪下", "太和十七、十八年", "孝文帝十七年九月确定迁都方案、命穆亮等营建洛京，十八年到洛阳。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "me-zhou-system": [
    { match: "https://zh.wikisource.org/wiki/周書/卷02", additional: true, evidence: {...t("《周书》卷2·文帝纪下", "西魏大统中至恭帝三年", "宇文泰命苏绰、卢辩依周制改官，大统年间筹备，恭帝三年正式实行六官。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "sui-start": [
    { match: "https://zh.wikisource.org/wiki/隋書/卷01", additional: true, evidence: {...t("《隋书》卷1·高祖纪上", "开皇元年二月甲子", "杨坚即帝位、改元开皇，调整官仪并改封原北周皇帝为介国公。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "sui-unification": [
    { match: "https://zh.wikisource.org/wiki/隋書/卷02", additional: true, evidence: {...t("《隋书》卷2·高祖纪下", "开皇八年冬至九年春正月", "隋任杨广、杨俊、杨素为行军元帅攻陈，次年隋军进入建邺，俘陈叔宝，南陈政权结束。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "yang-succession": [
    { match: "https://zh.wikisource.org/wiki/隋書/卷03", evidence: {...t("《隋书》卷3·炀帝纪上", "仁寿四年七月", "隋文帝崩，杨广在仁寿宫即位；汉王杨谅在并州起兵，杨素奉诏平定。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "grand-canal": [
    { match: "https://zh.wikisource.org/wiki/隋書/卷03", evidence: {...t("《隋书》卷3·炀帝纪上", "大业元年三月", "朝廷开始营建东京、征发河南诸郡民众开通济渠，沟通谷洛、黄河与淮河。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "jinyang": [
    { match: "https://zh.wikisource.org/wiki/舊唐書/卷1", evidence: {...t("《旧唐书》卷1·高祖本纪", "隋大业十三年五月至十一月", "李渊发动起兵，李建成、李世民分领军队，裴寂、刘文静任府职；十一月攻下大兴城，拥立杨侑。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "jiangdu": [
    { match: "https://zh.wikisource.org/wiki/隋書/卷04", evidence: {...t("《隋书》卷4·炀帝纪下", "大业十四年/义宁二年三月", "宇文化及等禁军军官在江都发动兵变，隋炀帝死于宫中。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "xuanwu": [
    { match: "https://zh.wikisource.org/wiki/舊唐書/卷2", evidence: {...t("《旧唐书》卷2·太宗本纪上", "武德九年六月四日、甲子及八月癸亥", "六月初四玄武门之变，建成元吉被杀，李世民随后立为太子、八月即位；史书对谋害责任的叙述有政治立场。", true), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "zhenguan": [
    { match: "https://zh.wikisource.org/wiki/舊唐書/卷2", evidence: {...t("《旧唐书》卷2·太宗本纪上", "贞观元年正月", "李世民即位次年正月改元贞观，纪年随后记录政令调整；不以某一条记载证明整个贞观时期的治理效果。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "turk": [
    { match: "https://zh.wikisource.org/wiki/舊唐書/卷3", evidence: {...t("《旧唐书》卷3·太宗本纪下", "贞观四年正月至三月", "李靖击败东突厥，张宝相于三月生擒颉利可汗并送往京师。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "gaozong": [
    { match: "https://zh.wikisource.org/wiki/舊唐書/卷4", evidence: {...t("《旧唐书》卷4·高宗本纪上", "贞观二十三年五月、六月", "太宗五月去世，李治六月即位，长孙无忌任太尉兼检校中书令并参与政务。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "tang-law": [
    { match: "https://zh.wikisource.org/wiki/舊唐書/卷50", evidence: {...t("《旧唐书》卷50·刑法志", "永徽三、四年", "永徽三年诏召解律者撰定义疏，长孙无忌等参撰三十卷，四年十月奏颁，断狱者据以解释律文。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "yellow-turban": [
    { match: "https://zh.wikisource.org/wiki/後漢書/卷71", evidence: {...t("《后汉书》卷71·皇甫嵩朱儁列传", "皇甫嵩传中平元年", "张角组织跨州郡的信众，起事扩展，朝廷解除部分政治禁令并派皇甫嵩、朱儁等镇压。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "jin-unification": [
    { match: "https://zh.wikisource.org/wiki/三國志/卷48", evidence: {...t("《三国志》卷48·三嗣主传", "孙皓传太康元年归降段", "王濬接受孙皓归降；孙皓举家迁至晋京邑，获归命侯封号。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "former-qin-unified": [
    { match: "https://zh.wikisource.org/wiki/晉書/卷113", evidence: {...t("《晋书》卷113·苻坚载记上", "苻坚平凉州后攻代段", "前秦先取凉州，后攻代王涉翼犍，重组当地部落治理；细节应与北朝史书记载对照。", true), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "north-unified": [
    { match: "https://zh.wikisource.org/wiki/資治通鑑/卷123", evidence: {...t("《资治通鉴》卷123·宋纪", "元嘉十六年九月", "北魏攻破姑臧，北凉河西王沮渠牧犍请降，魏军接管河西诸郡。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "houjing": [
    { match: "https://zh.wikisource.org/wiki/梁書/卷56", evidence: {...t("《梁书》卷56·侯景列传", "高澄继位后侯景转投梁段", "侯景此前为北朝将领，高欢去世后，梁武帝授其河南王、大将军等职，侯景与东魏冲突并寻求援军。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "tang-founding": [
    { match: "https://zh.wikisource.org/wiki/舊唐書/卷1", evidence: {...t("《旧唐书》卷1·高祖本纪", "义宁二年五月甲子", "杨侑逊位，李渊在太极殿即位，改义宁二年为武德元年；杨侗在东都仍称帝。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "gao-chang": [
    { match: "https://zh.wikisource.org/wiki/舊唐書/卷198", evidence: {...t("《旧唐书》卷198·西戎传", "高昌传智盛出降、置州段", "侯君集攻高昌、麹智盛出降，唐太宗不从魏徵保留其国的建议，设置西州、安西都护府。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "empress": [
    { match: "https://zh.wikisource.org/wiki/舊唐書/卷6", evidence: {...t("《旧唐书》卷6·则天皇后本纪", "永徽六年", "高宗废王皇后而立武氏为皇后，宫中竞争及后来的参政情况见本纪，争位叙述仍须辨析。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "tanglong": [
    { match: "https://zh.wikisource.org/wiki/舊唐書/卷8", evidence: {...t("《旧唐书》卷8·玄宗本纪", "景龙四年六月唐隆政变段", "中宗突然去世，韦后临朝；李隆基与太平公主、刘幽求等联合，韦氏集团在政变中失败。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "xiantian": [
    { match: "https://zh.wikisource.org/wiki/舊唐書/卷8", evidence: {...t("《旧唐书》卷8·玄宗本纪", "先天元年七月受禅诏、先天二年七月", "睿宗命李隆基即帝位，起初仍分有政权；先天二年玄宗清除太平公主一系，次日睿宗下诏军国政刑悉由皇帝处置。官方对政变责任的说明需与其他史籍对读。", true), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "kaiyuan": [
    { match: "https://zh.wikisource.org/wiki/舊唐書/卷96", evidence: {...t("《旧唐书》卷96·姚崇宋璟列传", "姚崇传先天二年", "玄宗召姚崇代郭元振任兵部尚书并参与中枢政务；其治理政策应具体结合纪传各条。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "lingwu": [
    { match: "https://zh.wikisource.org/wiki/舊唐書/卷10", evidence: {...t("《旧唐书》卷10·肃宗本纪", "至德元载七、八月", "灵武政权任用朔方、河西等官员，召郭子仪、李光弼集中兵力；玄宗在成都遣使奉册书赴灵武。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "end-rebellion": [
    { match: "https://zh.wikisource.org/wiki/舊唐書/卷11", evidence: {...t("《旧唐书》卷11·代宗本纪", "宝应元年冬十月段", "唐与回纥合力讨史朝义，重新控制东京洛阳等地；张忠志率部归顺后受任成德节度使。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "hebei": [
    { match: "https://zh.wikisource.org/wiki/舊唐書/卷11", evidence: {...t("《旧唐书》卷11·代宗本纪", "宝应元年冬十月张忠志归顺段", "张忠志以赵、定、深、恒、易五州归顺，唐任其为成德军节度使、赐名李宝臣，显示战后安置降将的方式。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "salt": [
    { match: "https://zh.wikisource.org/wiki/舊唐書/卷123", evidence: {...t("《旧唐书》卷123·刘晏列传", "刘晏陈漕运利病书", "刘晏论恢复江淮运输可供给关中、支撑地方经济和降低转输压力，反映其整顿漕运的政策思路。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "two-tax": [
    { match: "https://zh.wikisource.org/wiki/舊唐書/卷118", evidence: {...t("《旧唐书》卷118·杨炎列传", "杨炎奏建两税法段", "杨炎主张按现居地登记、按贫富定税负、夏秋两征，田亩税另有核定标准，德宗采纳其方案。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "nanzhao": [
    { match: "https://zh.wikisource.org/wiki/舊唐書/卷197", evidence: {...t("《旧唐书》卷197·南诏蛮传", "贞元九、十年点苍山盟段", "异牟寻遣使与唐西川韦皋联系，后派子阁劝等同唐使崔佐时在点苍山神祠盟誓。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "yongzhen": [
    { match: "https://zh.wikisource.org/wiki/舊唐書/卷14", evidence: {...t("《旧唐书》卷14·顺宗宪宗本纪", "永贞元年五月至七月", "王叔文参与盐铁、户部政务，朝廷免除部分积欠赋税；顺宗病重，诏令太子处理军国政事。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "yuanhe": [
    { match: "https://zh.wikisource.org/wiki/舊唐書/卷14", evidence: {...t("《旧唐书》卷14·宪宗本纪", "永贞元年八月", "西川节度使韦皋去世，刘辟控制蜀地要求获授节钺，朝廷派袁滋任安抚使；是元和西川冲突背景。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "three-return": [
    { match: "https://zh.wikisource.org/wiki/舊唐書/卷16", evidence: {...t("《旧唐书》卷16·穆宗本纪", "元和十五年十月至十一月", "成德王承宗卒，其弟请中央任帅，朝廷以田弘正自魏博调镇成德、王承元调义成等；是河朔人事重新调整的起点。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "huichang": [
    { match: "https://zh.wikisource.org/wiki/舊唐書/卷18上", evidence: {...t("《旧唐书》卷18上·武宗本纪", "会昌五年七月诏书", "朝廷规定合并裁撤佛寺、回收部分寺产和金属物资，并要求有关宗教人员还俗纳入纳税户；政策价值判断应与史实区分。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "huang-capital": [
    { match: "https://zh.wikisource.org/wiki/舊唐書/卷200下", evidence: {...t("《旧唐书》卷200下·黄巢传", "广明元年秋冬", "黄巢军北返，攻取洛阳并进入长安，唐僖宗离京。农历广明元年十二月对应公历881年初。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "rivals": [
    { match: "https://zh.wikisource.org/wiki/資治通鑑/卷255", evidence: {...t("《资治通鉴》卷255·唐纪", "中和四年上源驿事件", "李克用经过汴州，受到朱全忠招待后发生袭击事件，李克用脱身；此事加深双方敌对。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "me-wuyue": [
    { match: "https://zh.wikisource.org/wiki/宋史/卷480", evidence: {...t("《宋史》卷480·世家·吴越钱氏", "钱俶太平兴国三年五月上表", "钱俶入朝后上表献所辖州郡、请归版籍于宋，反映吴越纳土归宋的过程。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "me-latershu": [
    { match: "https://zh.wikisource.org/wiki/宋史/卷479", evidence: {...t("《宋史》卷479·世家·西蜀孟氏", "李昊传，孟知祥称帝段", "孟知祥先任西川节度使，延揽李昊等属官，后称帝并设置官署；孟昶继位后继续组织地方行政。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "me-song-shibo": [
    { match: "https://zh.wikisource.org/wiki/宋史/卷186", evidence: {...t("《宋史》卷186·食货志", "市舶条，雍熙中、熙宁五至九年", "宋廷要求海外商人向市舶机构领取官券，并讨论泉州设置市舶司；广州、明州、杭州等市舶机构承担贸易管理。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "me-song-exam": [
    { match: "https://zh.wikisource.org/wiki/宋史/卷155", evidence: {...t("《宋史》卷155·选举志", "开宝六年、太平兴国二年", "宋太祖对礼部选举结果不满，在殿上另行考试，从此殿试成为常制；宋太宗扩大覆试和取士。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "qingli": [
    { match: "https://zh.wikisource.org/wiki/宋史/卷314", evidence: {...t("《宋史》卷314·范仲淹列传", "上十事奏议段", "范仲淹提出官员升降考核、限制恩荫、改良贡举、择地方官、兴农桑、减徭役等十项改革；府兵方案未被实行。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "xining": [
    { match: "https://zh.wikisource.org/wiki/宋史/卷327", evidence: {...t("《宋史》卷327·王安石列传", "熙宁二年置条列司及诸法段", "王安石参与设置制置三司条例司，新法包括青苗、均输、免役、市易、农田水利等，篇中也记其实施中存在争议。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "jingkang": [
    { match: "https://zh.wikisource.org/wiki/宋史/卷023", evidence: {...t("《宋史》卷23·钦宗本纪", "靖康二年正月至二月", "金军要求割地索财，钦宗亲赴金营，徽宗及皇室成员被迫到青城，北宋中央政权失去自主权。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "shaoxing": [
    { match: "https://zh.wikisource.org/wiki/宋史/卷030", evidence: {...t("《宋史》卷30·高宗本纪", "绍兴十二年八、九月", "宋金在陕西划定界线、以大散关为界，金使入见，宋廷收存金国誓书；属于和议履行阶段。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "yuan-founding": [
    { match: "https://zh.wikisource.org/wiki/元史/卷007", evidence: {...t("《元史》卷7·世祖本纪", "至元八年十一月乙亥", "忽必烈正式宣布国号大元并颁诏，至元八年为1271年。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "ming-founding": [
    { match: "https://zh.wikisource.org/wiki/明史/卷1", evidence: {...t("《明史》卷1·太祖本纪", "至正二十三年秋七至八月", "朱元璋与陈友谅在鄱阳湖交战，陈友谅兵败身亡；这为此后明政权统一奠定重要条件。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "jingnan": [
    { match: "https://zh.wikisource.org/wiki/明史/卷4", evidence: {...t("《明史》卷4·恭闵帝本纪", "建文四年六月", "燕兵进入金川门，南京城陷，宫中火起，建文帝下落不明；本纪还记出亡传闻，不能确定唯一结局。", true), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "ming-capital": [
    { match: "https://zh.wikisource.org/wiki/明史/卷6", evidence: {...t("《明史》卷6·成祖本纪", "永乐元年正、二月", "北平更名北京，设置北京留守等机构并改北平为顺天府，体现营建新政治中心的初期措施。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "ae-renxuan": [
    { match: "https://zh.wikisource.org/wiki/明史/卷8", additional: true, evidence: {...t("《明史》卷8·仁宗本纪", "永乐二十二年八、九月", "明仁宗即位后停止若干远航、买马及采办事项，恢复夏原吉任职并任用杨士奇、杨荣等内阁大臣。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "me-liao-administration": [
    { match: "https://zh.wikisource.org/wiki/遼史/卷45", evidence: {...t("《辽史》卷45·百官志一", "篇首官制总论", "辽官分南北面，北面处理宫帐、部族、属国，南面处理州县、租赋、军马；同名南北院不一定等于南北面官。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "me-nantang": [
    { match: "https://zh.wikisource.org/wiki/新五代史/卷62", additional: true, evidence: {...t("《新五代史》卷62·南唐世家", "李昪传前段", "李昪早年为徐温所养，改名徐知诰，先治理昇州、润州，后掌握吴国政务；南唐政权建立有长期政治积累。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "later-jin": [
    { match: "https://zh.wikisource.org/wiki/清史稿/卷1", evidence: {...t("《清史稿》卷1·太祖本纪", "天命四年春", "明经略杨镐组织数路军队征讨后金，萨尔浒等地交战后明军失败，后金在辽东取得军事主动。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "qing-enters-beijing": [
    { match: "https://zh.wikisource.org/wiki/明史/卷309", evidence: {...t("《明史》卷309·李自成传", "崇祯十七年正月至二月", "李自成先在西安称王、建国号大顺和永昌年号，然后北上渡河进攻山西等地，并非入北京后才建立大顺。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "shimonoseki": [
    { match: "https://zh.wikisource.org/zh-hant/中日马关条约", evidence: {...d("《马关条约》原文", "第二款", "第二款规定割让辽东半岛指定地区、台湾及附属岛屿、澎湖列岛；后续交还辽东是另外的交涉。"), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "reform-1898": [
    { match: "https://zh.wikisource.org/wiki/清史稿/卷24", evidence: {...t("《清史稿》卷24·德宗本纪", "光绪二十四年四至五月", "清廷制定国是、召见康有为，颁布改科举策论、立京师大学堂、改书院为学堂等改革政令。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "constitutional": [
    { match: "https://zh.wikisource.org/wiki/欽定憲法大綱", evidence: {...d("《钦定宪法大纲》原文", "君上大权条", "大纲保留皇帝对官员任免、军事、外交等事项的权力，议院不得干预有关事务，说明其为君权占主导的预备立宪。"), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "railway-protection": [
    { match: "https://zh.wikisource.org/wiki/清史稿/卷25", evidence: {...t("《清史稿》卷25·宣统皇帝本纪", "宣统三年八月癸丑", "端方、瑞澂奏湖北境内粤汉、川汉铁路归国有，取消商办公司，议定路股接收；这是铁路国有化的制度背景。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "wuchang-xinhai": [
    { match: "https://zh.wikisource.org/wiki/清史稿/卷25", additional: true, evidence: {...t("《清史稿》卷25·宣统皇帝本纪", "宣统三年八月甲寅、乙卯", "武昌革命组织起事前暴露，随后新军起义、清督逃走，军政府拥黎元洪为都督，其他省区相继宣布独立。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "chanyuan": [
    { match: "https://zh.wikisource.org/wiki/遼史/卷14", evidence: {...t("《辽史》卷14·圣宗本纪", "统和二十二年十一月至十二月", "宋辽互遣曹利用、韩杞等议和；宋岁输银十万两、绢二十万匹，辽许和并撤军。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "me-jin-dading": [
    { match: "https://zh.wikisource.org/wiki/金史/卷6", additional: true, evidence: {...t("《金史》卷6·世宗本纪上", "大定二年正月", "金世宗诏御史台纠察六部行政文书迟误，命臣下进贤、反映民间利害，并赈赐山东百姓，体现即位初的治理措施。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "yashan": [
    { match: "https://zh.wikisource.org/wiki/宋史/卷047", evidence: {...t("《宋史》卷47·二王本纪", "祥兴二年正、二月", "张弘范、李恒进攻崖山，张世杰部分船队突围，陆秀夫与赵昺身亡，宋政权至此终结。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "tang-end": [
    { match: "https://zh.wikisource.org/wiki/新五代史/卷02", evidence: {...t("《新五代史》卷2·梁太祖本纪", "开平元年夏四月", "朱温更名晃，称帝，改国号梁，将原唐帝封为济阴王，升汴州为开封府。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "move-luoyang": [
    { match: "https://zh.wikisource.org/wiki/資治通鑑/卷264", evidence: {...t("《资治通鉴》卷264·唐纪", "天祐元年正月至二月", "朱全忠迫朝廷贬杀崔胤等，并要求昭宗移都洛阳，百官与大量长安士民被迁离，长安宫室被毁。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "zhang-reform": [
    { match: "https://zh.wikisource.org/wiki/明史/卷78", evidence: {...t("《明史》卷78·食货志", "一条鞭法条", "一条鞭法将一州县的赋役汇总、按田地和人丁核定，多项税费折银征办；嘉靖时已有试行，万历九年广泛推行。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "qing-name": [
    { match: "https://zh.wikisource.org/wiki/清史稿/卷3", evidence: {...t("《清史稿》卷3·太宗本纪", "崇德元年夏四月乙酉", "皇太极接受皇帝尊号，定国号大清，改元崇德。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "southern-ming": [
    { match: "https://zh.wikisource.org/wiki/明史/卷120", evidence: {...t("《明史》卷120·诸王传", "桂王传，顺治三年八至十一月", "隆武唐王被俘后，丁魁楚、瞿式耜等推朱由榔监国并即位于肇庆；广州绍武政权同时存在并与永历政权发生冲突。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "three-feudatories": [
    { match: "https://zh.wikisource.org/wiki/清史稿/卷474", evidence: {...t("《清史稿》卷474·吴三桂传", "康熙二十年二月至十月", "清军围攻云南会城，吴世璠失去外援，部属归降，清军进城，三藩之乱终结。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "taiwan-prefecture": [
    { match: "https://zh.wikisource.org/zh/清史稿/卷138", additional: true, evidence: {...t("《清史稿》卷138·兵志", "水师条，台湾段", "康熙二十二年清军由施琅率领取得台湾，此后设置台湾府及厅县官，建立当地行政与驻防体系；具体置府时间须与实录对照。", false), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "ae-shang-oracle": [
    { match: "https://www.chnmuseum.cn/zp/zpml/csp/202008/t20200826_247305.shtml", evidence: {...i("祭祀刻辞龟甲", "中国国家博物馆 · 馆藏精品", "藏品介绍及甲骨文研究段", "王国维用殷墟卜辞核对商先公先王世系，使《史记·殷本纪》部分王统得到实物互证，同时订正若干传世记载。"), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "ae-qin-law": [
    { match: "https://www.hbww.org.cn/zhujian/p/5370.html", evidence: {...i("睡虎地秦简《秦律十八种》", "湖北省博物馆 · 典藏", "出土及藏品说明", "1975年云梦睡虎地11号墓出土秦简，记录田律、仓律、金布律、司空律、置吏律等十八种秦律，是了解秦基层治理的实物证据。"), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "ae-canton-trade": [
    { match: "https://www.chinatax.gov.cn/chinatax/c103142/c5251268/content.html", evidence: {...i("清·粤海关铸造收税壹佰两铜砝码", "国家税务总局 · 税收文物介绍", "乾隆二十二年及海关计量段", "1757年清廷实行一口通商政策，粤海关铸标准砝码，后来各口岸度量衡参照粤海关样式，反映通商与征税制度。"), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "embassy": [
    { match: "https://www.dpm.org.cn/lemmas/245204.html", evidence: {...i("马戛尔尼", "故宫博物院 · 文博知识词条", "使团1792—1794年行程段", "1792年英国使团启程，1793年乾隆帝在避暑山庄接见，回京后提出进一步要求，主要使命未达成，1794年经广州回国。"), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "may-fourth": [
    { match: "https://www.chnmuseum.cn/zp/zpml/gmww/202112/t20211208_252800.shtml", additional: true, evidence: {...i("五四运动中北京大学学生街头讲演用的布旗", "中国国家博物馆 · 革命文物", "藏品背景说明", "巴黎和会的外交问题引发1919年5月4日北京学生抗议，6月上海等地工人罢工声援，运动参与阶层扩大。"), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "ccp-founded": [
    { match: "https://m.ccdi.gov.cn/content/d2/14/10650.html", evidence: {...i("革命红船 嘉兴起航", "中央纪委国家监委网站 · 党史资料", "一大上海开幕、南湖续会段", "1921年7月中国共产党第一次全国代表大会在上海召开，中途转至嘉兴南湖继续举行。"), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "ae-renxu-school": [
    { match: "https://pedia.cloud.edu.tw/Entry/Detail?title=〔壬戌學制〕", evidence: {...i("《教育大辞书》壬戌学制词条", "国家教育研究院 · 教育百科，黄春木，2000年12月", "原作者辞书正文，学制制定和实施段", "1922年新学制采用六三三基本框架，地方有变通空间，普通、职业、师范教育的实际实施因地区而异。"), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "first-cooperation": [
    { match: "https://www.mod.gov.cn/gfbw/qwfb/4888306.html?big=fan", additional: true, evidence: {...i("中国共产党一百年大事记", "国防部网站 · 党史大事记", "1924年1月、5月条", "1924年孙中山主持国民党一大，共产党员参与其执行机构；5月国共合作创办的黄埔军校开学，孙中山任总理、蒋介石任校长、廖仲恺任党代表。"), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "xian-incident": [
    { match: "https://www.chnmuseum.cn/zp/zpml/gmww/202112/t20211207_252694.shtml", evidence: {...i("张学良手令", "中国国家博物馆 · 革命文物", "原件藏品及背景说明", "1936年12月12日张学良、杨虎城扣留蒋介石，交涉后张学良护送蒋介石回南京；临行手令记录其对东北军后续指挥的安排。"), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "chongqing-talks": [
    { match: "https://www.cqzx.gov.cn/web/article/1437105720511012864/web/content_1437105720511012864.html", evidence: {...i("重庆谈判和争取和平民主的斗争", "重庆市政协 · 重庆政协报", "重庆谈判章节开头", "1945年8月蒋介石数次电邀毛泽东赴重庆谈判，8月28日毛泽东一行由延安抵达重庆。"), reviewedAt: ROOT_AUDIT_DATE} },
  ],
  "prc-founding": [
    { match: "https://www.chnmuseum.cn/zp/zpml/gmww/202104/t20210406_249569.shtml", additional: true, evidence: {...i("《中国人民政治协商会议共同纲领》", "中国国家博物馆 · 革命文物", "原纲领藏品说明，1949年9月29日", "1949年9月29日政协第一届全体会议通过共同纲领，文件分七章规定国家性质、政权机构及各主要政策，成为临时宪法性文件。"), reviewedAt: ROOT_AUDIT_DATE} },
  ],
};

