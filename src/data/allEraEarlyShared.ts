import type { EraExpansionDraft } from './eraExpansionTypes';
import type { HistorySource } from './history';
import type { HistoricalGranularity } from './historicalGranularity';
export type RawEarly = [string,string,string,string,string,HistoricalGranularity,string,string[],string[],string[],number[],string[]];
const rawRefs: ([string,string,string]|null)[] = [
  null,
  [
    "《史记》卷001·五帝本纪",
    "https://zh.wikisource.org/wiki/史記/卷001",
    "上古传说的传世汉代叙事"
  ],
  [
    "《史记》卷002·夏本纪",
    "https://zh.wikisource.org/wiki/史記/卷002",
    "夏王世次、治水及甘誓叙述；具体王年不强配"
  ],
  [
    "《史记》卷003·殷本纪",
    "https://zh.wikisource.org/wiki/史記/卷003",
    "商王世系、伊尹和武丁传世叙事"
  ],
  [
    "《左传》襄公四年",
    "https://zh.wikisource.org/wiki/春秋左氏傳/襄公",
    "后羿、寒浞等夏代中期传统；春秋鉴戒叙事"
  ],
  [
    "《尚书》",
    "https://zh.wikisource.org/wiki/尚書",
    "《甘誓》《禹贡》及相关篇目；传本年代须细辨"
  ],
  [
    "《左传》哀公元年",
    "https://zh.wikisource.org/wiki/春秋左氏傳/哀公",
    "少康复国传统；春秋政治议论所援引"
  ],
  [
    "中国国家博物馆·祭祀刻辞龟甲",
    "https://www.chnmuseum.cn/zp/zpml/csp/202008/t20200826_247305.shtml",
    "商先公祭祀、王国维对世系的考证"
  ],
  [
    "中国国家博物馆·殷墟文物里的晚商盛世",
    "https://www.chnmuseum.cn/zl/zlhg/201812/t20181220_32319.shtml",
    "妇好、殷墟甲骨文字与物质文化"
  ],
  [
    "《史记》卷006·秦始皇本纪",
    "https://zh.wikisource.org/wiki/史記/卷006",
    "秦统一后郡县、度量衡、书写、禁书及政治记述"
  ],
  [
    "中国国家博物馆·八斤铜权",
    "https://www.chnmuseum.cn/zp/zpml/csp/202008/t20200826_247418.shtml",
    "秦始皇二十六年度量衡诏书的实物"
  ],
  [
    "中国国家博物馆·陶量",
    "https://www.chnmuseum.cn/zp/zpml/csp/202010/t20201028_247941.shtml",
    "度量衡刻文及校核相关法律材料"
  ],
  [
    "湖北省博物馆·睡虎地秦简秦律十八种",
    "https://www.hbww.org.cn/zhujian/p/5370.html",
    "睡虎地出土秦律的种类和基本信息"
  ],
  [
    "湖北省博物馆·云梦睡虎地秦简",
    "https://www.hbww.org.cn/zgzb/p/6912.html",
    "战国晚期至统一前后法律及行政资料"
  ],
  [
    "《史记》卷007·项羽本纪",
    "https://zh.wikisource.org/wiki/史記/卷007",
    "楚汉政治集团、义帝及分封记载"
  ],
  [
    "《史记》卷008·高祖本纪",
    "https://zh.wikisource.org/wiki/史記/卷008",
    "刘邦政治经历、义帝发丧、都城及诸侯调整"
  ],
  [
    "《史记》卷056·陈丞相世家",
    "https://zh.wikisource.org/wiki/史記/卷056",
    "陈平个人经历、归汉及任用"
  ],
  [
    "《史记》卷091·黥布列传",
    "https://zh.wikisource.org/wiki/史記/卷091",
    "英布早年、九江王及归汉经历"
  ],
  [
    "《史记》卷110·匈奴列传",
    "https://zh.wikisource.org/wiki/史記/卷110",
    "汉初匈奴政治及和亲"
  ],
  [
    "《史记》卷010·孝文本纪",
    "https://zh.wikisource.org/wiki/史記/卷010",
    "文帝时期刑罚改革与诏令"
  ],
  [
    "《汉书》卷088·儒林传",
    "https://zh.wikisource.org/wiki/漢書/卷088",
    "博士弟子制度、经典传授及儒学活动"
  ],
  [
    "《汉书》卷063·武五子传",
    "https://zh.wikisource.org/wiki/漢書/卷063",
    "太子刘据事件、继承政治及巫蛊危机"
  ],
  [
    "《汉书》卷008·宣帝纪",
    "https://zh.wikisource.org/wiki/漢書/卷008",
    "宣帝甘露三年石渠阁议经纪事"
  ],
  [
    "《后汉书》卷1下·光武帝纪下",
    "https://zh.wikisource.org/wiki/後漢書/卷1下",
    "建武十五、十六年土地人口核实及后续行政纪事"
  ],
  [
    "《后汉书》卷89·南匈奴列传",
    "https://zh.wikisource.org/wiki/後漢書/卷89",
    "南匈奴政治关系及边地交往"
  ],
  [
    "《后汉书》卷40上·班彪列传附班固",
    "https://zh.wikisource.org/wiki/後漢書/卷40上",
    "班氏家学、史书编纂与史家生平"
  ],
  [
    "《后汉书》卷84·列女传·班昭",
    "https://zh.wikisource.org/wiki/後漢書/卷84",
    "班昭续书与学术活动"
  ],
  [
    "《后汉书》卷59·张衡列传",
    "https://zh.wikisource.org/wiki/後漢書/卷59",
    "张衡术学与阳嘉元年候风地动仪"
  ],
  [
    "《史记》卷092·淮阴侯列传",
    "https://zh.wikisource.org/wiki/史記/卷092",
    "韩信政治任用及汉初身份变化"
  ]
];
export const earlySource=(n:number):HistorySource=>{const ref=rawRefs[n];if(!ref)throw Error('Missing early source '+n);const [title,url,note]=ref;return {id:'all-era-early-'+n,title,url,note,publisher: url.includes('wikisource')?'维基文库古籍文本':title.split('·')[0]};};
export const earlyChapters=(refs:number[])=>{const map:Record<number,string>={1:'shiji-001',2:'shiji-002',3:'shiji-003',9:'shiji-006',14:'chapter-xiangyu',15:'chapter-gaozu',16:'shiji-056',17:'shiji-091',18:'shiji-110',19:'shiji-010',28:'shiji-092'};return refs.flatMap(n=>map[n]?[map[n]]:[]);};
const links: Record<string,[number,string,string]>={
  "ae-huangdi-chiyou": [
    1,
    "五帝本纪开始黄帝记事",
    "huangdi"
  ],
  "ae-shun-offices": [
    1,
    "舜受命后安排诸臣各类事务",
    "shun"
  ],
  "ae-yu-water": [
    2,
    "治水责任转交禹",
    "yu"
  ],
  "ae-xia-ganshi": [
    0,
    "禹的后继者启继位之传说",
    "qi"
  ],
  "ae-xia-taikang": [
    2,
    "传世叙事记后羿取得政治权力",
    "ae-houyi"
  ],
  "ae-xia-shaokang": [
    1,
    "左传记少康的身世与避难传统",
    "ae-shaokang"
  ],
  "ae-shang-taijia": [
    2,
    "伊尹辅政并批评太甲",
    "ae-yiyin"
  ],
  "ae-shang-wuding": [
    1,
    "武丁在位并进入可考甲骨分期的重要阶段",
    "ae-wuding"
  ],
  "ae-shang-fuhao": [
    0,
    "妇好处于晚商王室活动之中",
    "ae-fuhao"
  ],
  "ae-shang-oracle": [
    1,
    "武丁时期王室卜辞为晚商文字研究的重要材料",
    "ae-wuding"
  ],
  "ae-qin-counties": [
    3,
    "秦始皇朝廷讨论新并地区治理",
    "qinshihuang"
  ],
  "ae-qin-standards": [
    1,
    "秦始皇二十六年统一度量衡诏书",
    "qinshihuang"
  ],
  "ae-qin-law": [
    2,
    "秦始皇在位时期相关法律进入文书记录",
    "qinshihuang"
  ],
  "ae-qin-books": [
    2,
    "李斯提出限制部分典籍",
    "lisi"
  ],
  "ae-chu-yidi": [
    2,
    "项羽尊楚怀王为义帝",
    "xiangyu"
  ],
  "ae-chu-chenping": [
    2,
    "陈平改变政治归属",
    "chenping"
  ],
  "ae-chu-yingbu": [
    4,
    "英布转向汉方",
    "yingbu"
  ],
  "ae-han-capital": [
    2,
    "刘邦称帝",
    "liubang"
  ],
  "ae-han-baiden": [
    2,
    "刘邦时期汉匈白登事件",
    "liubang"
  ],
  "ae-han-kings": [
    3,
    "高祖时期韩信等异姓王位发生变动",
    "hanxin"
  ],
  "ae-han-punishment": [
    2,
    "缇萦上书传统",
    "ae-tiying"
  ],
  "ae-han-taixue": [
    2,
    "公孙弘等建议设置博士弟子，后获武帝批准",
    "ae-gongsunhong"
  ],
  "ae-han-wugu": [
    3,
    "太子刘据难以向武帝申辩，长安冲突扩大",
    "liu-ju"
  ],
  "ae-han-shiqu": [
    3,
    "汉宣帝甘露三年石渠阁议经",
    "han-xuandi"
  ],
  "ae-han-dutian": [
    2,
    "建武十五年刘秀下诏度田",
    "guangwudi"
  ],
  "ae-han-xiongnu-split": [
    3,
    "南匈奴与刘秀统治的东汉建立政治联系",
    "guangwudi"
  ],
  "ae-han-history": [
    5,
    "班昭等继续整理未竟工作",
    "ae-banzhao"
  ],
  "ae-han-zhangheng": [
    3,
    "张衡于阳嘉元年造候风地动仪",
    "ae-zhangheng"
  ]
};
export function makeEarly([id,period,era,date,title,level,summary,sections,chronology,people,refs,next]:RawEarly):EraExpansionDraft{
  return {id,period,era,date,title,summary,level,sections:sections.map(s=>s.split('|') as [string,...string[]]),chronology:chronology.map((s,i)=>{const [date,desc]=s.split('|');const link=links[id];return link?.[0]===i?[date,link[1],'person-'+link[2]]:[date,desc];}),question:'为什么需要在时间线上研读'+title+'？',answer:2,next:next.map(s=>['关联研读',s]),people,sources:refs.map(earlySource),chapterIds:earlyChapters(refs),confidence: period==='legend'||period==='xia'?'传世传说未有可核定的准确公历年代，保持相对次序。':period==='shang'?'商代史的相对王年及传世叙述与考古证据须分层辨析。': '采用通行纪年或史料所示历史阶段；具体年代和叙事边界见正文。'};
}
