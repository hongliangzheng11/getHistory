import type { EraExpansionDraft } from './eraExpansionTypes';
import type { HistoricalGranularity } from './historicalGranularity';
import type { Person } from './shiji';
import type { HistorySource } from './history';
import three from './allEraMiddleThree.json';
import jin from './allEraMiddleJin.json';
import north from './allEraMiddleNorth.json';
import five from './allEraMiddleFive.json';
import song from './allEraMiddleSong.json';
import liaoXiaJin from './allEraMiddleLiaoXiaJin.json';
type Row=[id:string,date:string,title:string,level:HistoricalGranularity,people:string[],sources:string[],summary:string,sections:string[],chronology:string[],question:string,answer:number,next:[string,string][]];
const targets:Record<string,Record<number,[string,string]>>={
  "me-nine-ranks": {
    "2": [
      "chen-qun",
      "陈群"
    ],
    "3": [
      "caopi",
      "曹丕"
    ]
  },
  "me-dianlun": {
    "3": [
      "caopi",
      "曹丕"
    ]
  },
  "me-shu-governance": {
    "1": [
      "liushan",
      "刘禅"
    ],
    "4": [
      "zhugeliang",
      "诸葛亮"
    ]
  },
  "me-wu-capital": {
    "3": [
      "sunquan",
      "孙权"
    ]
  },
  "me-wu-succession": {
    "3": [
      "sunquan",
      "孙权"
    ],
    "4": [
      "luxun",
      "陆逊"
    ]
  },
  "me-jin-land": {
    "1": [
      "simayan",
      "司马炎"
    ]
  },
  "me-jin-tuduan": {
    "1": [
      "sima-rui",
      "司马睿"
    ],
    "4": [
      "huan-wen",
      "桓温"
    ]
  },
  "me-zu-ti": {
    "1": [
      "zu-ti",
      "祖逖"
    ],
    "3": [
      "sima-rui",
      "司马睿"
    ]
  },
  "me-guoxiang": {
    "2": [
      "me-guoxiang-person",
      "郭象"
    ]
  },
  "me-lanting": {
    "3": [
      "me-wangxizhi",
      "王羲之"
    ]
  },
  "me-north-threeheads": {
    "3": [
      "feng-taihou",
      "冯太后"
    ],
    "5": [
      "tuoba-hong",
      "北魏孝文帝"
    ]
  },
  "me-yungang": {
    "2": [
      "me-tuoba-jun",
      "北魏文成帝"
    ]
  },
  "me-yongming": {
    "3": [
      "me-shenyue",
      "沈约"
    ]
  },
  "me-qimin": {
    "4": [
      "me-jiasixie",
      "贾思勰"
    ]
  },
  "me-zhou-system": {
    "1": [
      "yuwen-tai",
      "宇文泰"
    ],
    "5": [
      "yuwen-yong",
      "宇文邕"
    ]
  },
  "me-wuyue": {
    "0": [
      "me-qian-liu",
      "钱镠"
    ],
    "5": [
      "qian-chu",
      "钱俶"
    ]
  },
  "me-nantang": {
    "2": [
      "me-li-bian",
      "李昪"
    ],
    "5": [
      "li-yu-nantang",
      "李煜"
    ]
  },
  "me-latershu": {
    "3": [
      "me-meng-zhixiang",
      "孟知祥"
    ],
    "4": [
      "me-meng-chang",
      "孟昶"
    ]
  },
  "me-zhou-temples": {
    "2": [
      "chai-rong",
      "柴荣"
    ]
  },
  "me-tenkingdom-trade": {
    "1": [
      "me-qian-liu",
      "钱镠"
    ],
    "5": [
      "qian-chu",
      "钱俶"
    ]
  },
  "me-song-exam": {
    "2": [
      "zhaokuangyin",
      "赵匡胤"
    ],
    "4": [
      "zhao-guangyi",
      "赵光义"
    ]
  },
  "me-song-jiaozi": {
    "2": [
      "me-zhang-yong",
      "张咏"
    ],
    "3": [
      "song-renzong",
      "宋仁宗"
    ]
  },
  "me-song-shibo": {
    "1": [
      "zhaokuangyin",
      "赵匡胤"
    ],
    "3": [
      "zhao-guangyi",
      "赵光义"
    ]
  },
  "me-song-tongjian": {
    "2": [
      "sima-guang",
      "司马光"
    ]
  },
  "me-song-academy": {
    "4": [
      "me-zhuxi",
      "朱熹"
    ]
  },
  "me-liao-administration": {
    "0": [
      "abaogi",
      "耶律阿保机"
    ],
    "2": [
      "yelu-deguang",
      "耶律德光"
    ],
    "4": [
      "liaoshengzong",
      "辽圣宗"
    ]
  },
  "me-xixia-writing": {
    "1": [
      "yuanhao",
      "李元昊"
    ],
    "2": [
      "me-yeli-renrong",
      "野利仁荣"
    ]
  },
  "me-jin-dading": {
    "3": [
      "jin-shizong",
      "金世宗"
    ]
  }
};
function reference(raw:string): HistorySource {
 const hash=Array.from(raw).reduce((h,s)=>Math.imul(h^s.charCodeAt(0),16777619),2166136261)>>>0;
 const isUrl=raw.startsWith('https://');
 const [book,volume]=raw.split('/');
 return {id:'middle-source-'+hash.toString(16),title:isUrl ? (raw.includes('/1039/')?'云冈石窟：世界文化遗产':'泉州：宋元中国的世界海洋商贸中心') : '《'+book+'》'+(volume??''),publisher:isUrl?'UNESCO 世界遗产中心':'维基文库（原典）',url:isUrl?raw:'https://zh.wikisource.org/wiki/'+raw,note:'原典或遗产资料入口；具体史事实证范围以本篇纪年和史料说明为准。'};
}
function paragraphs(line:string):[string,...string[]] {
 const [heading, body]=line.split('|');
 const s=body.match(/[^。！？]+[。！？]?/g)??[body];
 const m=Math.max(1,Math.floor(s.length/2));
 return [heading,s.slice(0,m).join(''),...(s.slice(m).length?[s.slice(m).join('')]:[])];
}
const groups:[string,string,unknown][]=[
 ['three-kingdoms','三国',three],['jin-sixteen','两晋十六国',jin],['north-south','南北朝',north],['five-dynasties','五代十国',five],['song-liao-xia-jin','宋辽夏金',song],['song-liao-xia-jin','宋辽夏金',liaoXiaJin],
];
export const middleDrafts: EraExpansionDraft[]=groups.flatMap(([period,era,data])=>(data as Row[]).map(([id,date,title,level,people,sources,summary,sectionRows,chronRows,question,answer,next])=>{
 return {id,period,era,date,title,level,people,sources:sources.map(reference),summary,sections:sectionRows.map(paragraphs),
 chronology:chronRows.map((line,index):[string,string,string?]=>{const p=line.indexOf(':');const target=targets[id]?.[index];return target?[line.slice(0,p),line.slice(p+1)+(line.includes(target[1])?'':'（相关人物：'+target[1]+'）'),'person-'+target[0]]:[line.slice(0,p),line.slice(p+1)];}),
 question,answer,next,
 confidence:level==='reading'?'思想、文献及社会文化活动存在跨年发展和文本传承，明确时间锚点与约年范围，避免伪造精确日期。':'据文中所列原典的相关篇卷；制度实施、政治变化及后续影响并不等于同年发生，细节见史料边界。'};
}));
const personRows: [string,string,Person['role'],string,string[]][]=[
  [
    "me-guoxiang-person",
    "郭象",
    "思想家",
    "西晋",
    [
      "西晋思想家，有官僚任职经历。",
      "传世《庄子注》对后世庄学具有重要影响。",
      "其与向秀注释的承继关系见于《晋书》，存在文本归属争议。",
      "作品形成具体年份不宜作精确断定。"
    ]
  ],
  [
    "me-wangxizhi",
    "王羲之",
    "艺术家",
    "东晋",
    [
      "东晋书法家与官员，字逸少。",
      "曾任会稽内史，参与江南士人文化交游。",
      "永和九年即353年兰亭雅集及序文传统与其相关。",
      "其书法经后世摹本刻帖传播，兰亭原迹现状不可作无争议断定。"
    ]
  ],
  [
    "me-tuoba-jun",
    "北魏文成帝",
    "君主",
    "北魏",
    [
      "拓跋濬，452年即位。",
      "继位后改变此前限制佛教的政策。",
      "昙曜早期石窟活动与文成帝时期政治文化背景相关。",
      "云冈遗存经历多阶段开凿，不能全归于其统治。"
    ]
  ],
  [
    "me-shenyue",
    "沈约",
    "学者",
    "南朝梁",
    [
      "南朝官员、文学家，历仕宋齐梁。",
      "与南齐永明时期文学声律探索有关。",
      "提出诗歌声音协调等论述，亦参与史书编纂。",
      "永明体与后来唐代近体诗有渊源但不等同。"
    ]
  ],
  [
    "me-jiasixie",
    "贾思勰",
    "学者",
    "北魏末至东魏",
    [
      "《齐民要术》作者，个人生平资料有限。",
      "其著作活动约在6世纪中期，精确成书年仍有讨论。",
      "全书整理农业、畜养等生产和生活经营知识。",
      "保存多种前代资料，是研究古代农业知识史的重要文献。"
    ]
  ],
  [
    "me-qian-liu",
    "钱镠",
    "君主",
    "五代十国",
    [
      "唐末浙江地区的重要地方政治人物。",
      "在唐末形成政治基础，受中原王朝封授。",
      "钱氏政权治理吴越地区并与中原及邻国保持关系。",
      "其地方政治传统在后继者中延续，至钱俶纳土归宋而终。"
    ]
  ],
  [
    "me-li-bian",
    "李昪",
    "君主",
    "南唐",
    [
      "原徐知诰，南唐创立者。",
      "在南吴政权既有政治网络中取得权力。",
      "937年代吴建齐，后复姓李并改国号唐。",
      "南唐利用江淮和江南的地方政治经济资源发展。"
    ]
  ],
  [
    "me-meng-zhixiang",
    "孟知祥",
    "君主",
    "后蜀",
    [
      "原后唐任命的西川地方政治人物。",
      "在后唐时期逐渐取得地方行政政治权力。",
      "934年建立后蜀政权，随后去世。",
      "其子孟昶继位，后蜀与此前王建前蜀为两个政权。"
    ]
  ],
  [
    "me-meng-chang",
    "孟昶",
    "君主",
    "后蜀",
    [
      "孟知祥之子，934年继位。",
      "其统治时期后蜀利用成都平原经济文化资源维持地方政务。",
      "后蜀与宋的关系在960年以后发生变化。",
      "965年后蜀政权结束。"
    ]
  ],
  [
    "me-zhang-yong",
    "张咏",
    "官员",
    "北宋",
    [
      "宋初官员，曾在蜀地任职。",
      "《宋史·食货志》将蜀地早期交子传统与张咏治理联系。",
      "地方铁钱使用不便等因素推动凭证制度发展。",
      "其早期治理安排不宜直接等同1023年后官方交子务的全部制度。"
    ]
  ],
  [
    "me-zhuxi",
    "朱熹",
    "思想家",
    "南宋",
    [
      "南宋思想家，字元晦。",
      "参与儒家经典解释、著述及讲学，理学的重要发展者。",
      "任南康军期间重修白鹿洞书院，并有相关学规文本。",
      "其学术及教育思想在后世长期传承，不能概括南宋所有思想活动。"
    ]
  ],
  [
    "me-yeli-renrong",
    "野利仁荣",
    "学者",
    "西夏",
    [
      "西夏李元昊时期的文字与教育活动参与者。",
      "《宋史·夏国传》记其负责蕃学，参与西夏文字整理。",
      "与西夏文字的传授和行政文化建设有关。",
      "具体生平资料有缺失，不能把西夏文字全部创制工作单独归于其个人。"
    ]
  ]
];
export const middlePeople:Person[]=personRows.map(([slug,name,role,era,biography])=>{
 const relevant=middleDrafts.filter(d=>d.people.includes(slug));
 return {id:'person-'+slug,type:'person',name,role,era,initial:name[0],color:'#60746a',summary:biography[0],readingNote:biography[biography.length-1],
 biography,eventIds:relevant.map(d=>'event-'+d.id),chapterIds:[],sourceIds:Array.from(new Set(relevant.flatMap(d=>d.sources.map(s=>s.id))))};
});
const oldLevels:Record<string,HistoricalGranularity>={
  "three-kingdoms-start": "overview",
  "yiling": "major",
  "baidi-reunion": "event",
  "northern-expeditions": "overview",
  "shu-late-rule": "overview",
  "gaopingling": "major",
  "huainan-rebellions": "overview",
  "cao-mao": "event",
  "shu-fall": "major",
  "jin-founded": "major",
  "xiling": "event",
  "jin-unification": "major",
  "eight-princes": "overview",
  "sixteen-beginnings": "overview",
  "yongjia": "major",
  "eastern-jin": "major",
  "former-qin-unified": "major",
  "fei-river": "major",
  "north-unified": "major",
  "liu-song": "major",
  "southern-succession": "overview",
  "northern-wei-land": "major",
  "luoyang-move": "major",
  "six-towns": "overview",
  "houjing": "major",
  "north-qi-zhou": "overview",
  "later-tang": "overview",
  "later-jin-liao": "overview",
  "later-zhou": "overview",
  "song-founding": "major",
  "song-unification": "overview",
  "tang-end": "major",
  "chanyuan": "major",
  "xixia": "overview",
  "song-movable-type": "reading",
  "qingli": "major",
  "xining": "major",
  "jin-liao": "overview",
  "jingkang": "major",
  "southern-song": "overview",
  "yuefei": "overview",
  "shaoxing": "major",
  "caishi": "overview",
  "mongol-xia-jin": "overview",
  "xiangfan": "overview",
  "yuan-founding": "major",
  "yashan": "major"
};
export const middleLevels:Record<string,HistoricalGranularity>=Object.fromEntries(Object.entries(oldLevels).map(([id,level])=>['event-'+id,level]));
