import { textualEvidence as t, type EvidenceRecord } from './evidence';
import type { Tie } from './units';

// Claims reviewed 2026-12-28 against precise historical texts.
type CheckedTie = [...Tie, string, string];
const checked: [string,string,string,string,string,string,string,string,string][] = [
  [
    "li-zhi",
    "wang-empress",
    "原配王皇后；655年废为庶人",
    "夫唐高宗；永徽初立为后",
    "婚姻·宫廷",
    "《旧唐书》卷51 后妃上",
    "高宗 · 废后王氏",
    "王氏自晋王妃、皇太子妃至永徽初皇后，永徽六年与萧氏俱被废；武昭仪随后立后。",
    "https://zh.wikisource.org/wiki/舊唐書/卷51"
  ],
  [
    "li-zhi",
    "xiao-consort",
    "萧氏淑妃；655年被废",
    "唐高宗；曾任东宫良娣，后为淑妃",
    "婚姻·宫廷",
    "《旧唐书》卷51 后妃上",
    "高宗 · 废后王氏、良娣萧氏",
    "卷51载王皇后与萧良娣在永徽六年俱废；文中高宗称其淑妃。关于后二人的死亡经过叙述前后有异，不据此断定细节。",
    "https://zh.wikisource.org/wiki/舊唐書/卷51"
  ],
  [
    "li-zhi",
    "li-hong",
    "第五子、皇太子李弘",
    "父亲唐高宗，立李弘为太子",
    "血缘",
    "《旧唐书》卷86 高宗诸子",
    "孝敬皇帝弘传",
    "本传明确称李弘为高宗第五子，显庆元年立为皇太子；上元二年去世后获追谥。",
    "https://zh.wikisource.org/wiki/舊唐書/卷86"
  ],
  [
    "li-zhi",
    "li-xian",
    "第六子、章怀太子李贤",
    "父亲唐高宗",
    "血缘",
    "《旧唐书》卷86 高宗诸子",
    "章怀太子贤传；本卷诸子开篇",
    "本卷记李贤为高宗之子，又载其继李弘为太子。此处只确认父子和储位，不据宫廷传闻确定其生母争议。",
    "https://zh.wikisource.org/wiki/舊唐書/卷86"
  ],
  [
    "ae-bangu",
    "ae-banzhao",
    "妹妹班昭；接续《汉书》编纂",
    "兄长班固；其未竟著作由班昭接续",
    "血缘",
    "《后汉书》卷84 列女传",
    "班昭传首段",
    "记班固八表及天文志未竟而卒，汉和帝命班昭接续，马续后来也参与完成；不把全书归一人独成。",
    "https://zh.wikisource.org/wiki/後漢書/卷84"
  ],
  [
    "wu-zetian",
    "li-hong",
    "儿子李弘，曾为皇太子",
    "母亲武则天",
    "血缘",
    "《旧唐书》卷86 高宗诸子",
    "卷首高宗八男及孝敬皇帝弘传",
    "卷首载李弘为则天皇后所生。其死亡原因诸说有异，本条仅确认史书记载的母子关系。",
    "https://zh.wikisource.org/wiki/舊唐書/卷86"
  ]
];
export const auditRelationEvidence: Record<string,EvidenceRecord> = Object.fromEntries(checked.map(([a,b,_f,_r,_c,title,locator,claim])=>[[a,b].sort().join('/'),{...t(title,locator,claim),reviewedAt:'2026-12-28'}]));
export const auditReviewedTies: CheckedTie[] = checked.map(([a,b,f,r,c,title])=>[a,b,f,r,c,title]);
export const auditRelationSourceUrls: Record<string,string> = Object.fromEntries(checked.map(([a,b,_f,_r,_c,_title,_locator,_claim,url])=>[[a,b].sort().join('/'),url]));

const additional: [string,string,string,string,string,string,string,string,string,'institution'|'classic'][] = [
  [
    "qianlong",
    "audit-jiaqing",
    "儿子嘉庆帝，1796年接受传位",
    "父亲乾隆帝，禅位后为太上皇",
    "血缘",
    "故宫博物院·嘉庆皇帝",
    "嘉庆元年授受大典；嘉庆四年",
    "1796年乾隆传位颙琰，随后以太上皇身份训政；1799年乾隆死后嘉庆亲政。",
    "https://www.dpm.org.cn/court/lineage/226238.html",
    "institution"
  ],
  [
    "audit-jiaqing",
    "daoguang",
    "皇二子绵宁，1820年继位",
    "父亲嘉庆帝，立绵宁为皇太子",
    "血缘",
    "故宫博物院·嘉庆皇帝",
    "嘉庆二十五年继承安排",
    "故宫帝王年表记嘉庆去世后宣示秘旨立皇二子绵宁；其后旻宁即皇帝位。",
    "https://www.dpm.org.cn/court/lineage/226238.html",
    "institution"
  ],
  [
    "audit-zhu-de",
    "mao-zedong",
    "1928年井冈山会师的共同领导者",
    "1928年井冈山会师的共同领导者",
    "政治联盟",
    "中国共产党一百年大事记",
    "1928年4月下旬条",
    "朱德陈毅所领力量与毛泽东所领部队会师，组建工农革命军第四军；朱德任军长，毛泽东任党代表。",
    "https://www.ccdi.gov.cn/special/jdybzn/yaowen_jdybn/202106/t20210628_244895.html",
    "institution"
  ],
  [
    "audit-zhu-de",
    "chen-yi",
    "共同组织起义后保留下来的力量",
    "共同组织起义后保留下来的力量",
    "同僚",
    "中国共产党一百年大事记",
    "1928年4月下旬井冈山会师条",
    "朱德、陈毅共同带领南昌起义保留下来的部队和湘南起义农军，与毛泽东领导的部队会合。",
    "https://www.ccdi.gov.cn/special/jdybzn/yaowen_jdybn/202106/t20210628_244895.html",
    "institution"
  ],
  [
    "audit-he-long",
    "zhou-enlai",
    "南昌起义前敌委员会书记周恩来",
    "南昌起义总指挥贺龙",
    "同僚",
    "中国共产党一百年大事记及贺龙生平",
    "1927年8月1日起义条",
    "周恩来担任中共前敌委员会书记，贺龙担任起义军总指挥；二人为起义组织中的共同领导者。",
    "https://www.bjwmb.gov.cn/kz2025/yxsj/10100297.html",
    "institution"
  ],
  [
    "audit-zhu-de",
    "audit-he-long",
    "共同参与领导南昌起义",
    "共同参与领导南昌起义",
    "同僚",
    "中国共产党一百年大事记",
    "1927年8月1日条",
    "大事记明确列周恩来、贺龙、叶挺、朱德、刘伯承等为起义领导者，属于明确的共同组织活动。",
    "https://www.ccdi.gov.cn/special/jdybzn/yaowen_jdybn/202106/t20210628_244895.html",
    "institution"
  ],
  [
    "audit-zhang-wentian",
    "mao-zedong",
    "在遵义会议后参与中央集体领导的毛泽东",
    "遵义会议后任中央总负责人的张闻天",
    "同僚",
    "中国共产党一百年大事记（1921—1977）",
    "1935年遵义会议及随后的组织分工",
    "遵义会议增选毛泽东为常委，随后的常委会决定张闻天负总责；毛泽东协助周恩来军事指挥。",
    "https://www.ndrc.gov.cn/fggz/fgjh/djzc/202107/t20210702_1285248.html",
    "institution"
  ],
  [
    "ae-bangu",
    "banchao",
    "弟弟班超，后来从事西域事务",
    "兄长班固，编纂《汉书》",
    "血缘",
    "《后汉书》卷47 班超传",
    "班超传首段，永平五年",
    "明确记班超为班彪少子；兄班固受召校书时，班超与母亲一同前往洛阳。",
    "https://zh.wikisource.org/wiki/後漢書/卷47",
    "classic"
  ],
  [
    "ae-banzhao",
    "han-he",
    "诏命班昭续修《汉书》的汉和帝",
    "奉诏参与续修《汉书》的班昭",
    "君臣·上下级",
    "《后汉书》卷84 列女传",
    "班昭传首段",
    "记汉和帝命班昭入东观藏书阁完成班固未竟工作，又召入宫教授皇后等宫廷成员。",
    "https://zh.wikisource.org/wiki/後漢書/卷84",
    "classic"
  ]
];
for(const [a,b,f,r,category,title,locator,claim,url,kind] of additional){
  const key=[a,b].sort().join('/');
  auditRelationEvidence[key]={...t(title,locator,claim), ...(kind==='institution'?{edition:'权威机构公开资料',evidenceType:'文物与权威机构资料' as const}:{}),reviewedAt:'2026-12-28'};
  auditReviewedTies.push([a,b,f,r,category,title]); auditRelationSourceUrls[key]=url;
}
