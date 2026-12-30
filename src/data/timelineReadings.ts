type ReadingSource = readonly [volume: number, anchor: string];
export type TimelineReading = {
  id: string;
  eventId: string;
  years: readonly number[];
  title: string;
  date: string;
  text?: string;
  source?: ReadingSource;
  section?: number;
  people?: readonly string[];
};

// A year can index a particular passage or a calendar transition. These
// entries do not extend an event's main date range or create another collection item.
export const qinHanCalendarNote =
  '常用年表以公元前206年对应汉元年。秦汉初以十月为岁首，古历与公元纪年的年界可能错开。前207年和前206年均提供交界入口，保留《秦楚之际月表》十月、十一月、十二月的先后。';

export const timelineReadings: readonly TimelineReading[] = [
  {
    id: 'zhou-256', eventId: 'event-ws-zhou-ends', years: [-256], section: 2,
    title: '西周君献地、周赧王卒', date: '前256年',
  },
  {
    id: 'zhou-249', eventId: 'event-ws-zhou-ends', years: [-249], section: 3,
    title: '秦灭东周君政权', date: '前249年',
  },
  {
    id: 'mianchi', eventId: 'event-story-linxiangru', years: [-279], section: 4,
    title: '渑池之会与廉蔺和解', date: '前279年（会见）',
    text: '赵惠文王二十年，秦赵两王会于渑池。《廉颇蔺相如列传》写蔺相如在席间回击秦王的礼仪施压，廉颇在境上为赵国预作安排。列传接着叙述两人由争执到和解，和解的具体年月难定。渑池会见纪年采用《赵世家》。',
    source: [81, '好會於西河外澠池'], people: ['person-linxiangru', 'person-lianpo'],
  },
  {
    id: 'qin-north', eventId: 'event-qin-unification', years: [-215], title: '蒙恬经营北边',
    date: '前215年起',
    text: '《秦始皇本纪》记始皇三十二年遣蒙恬北击匈奴，次年记沿河设县、修筑边塞、迁民实边。《蒙恬列传》把逐敌、因地形筑塞和长期驻上郡连在一起。战国秦、赵、燕已有边墙，秦帝国此后增修边防。今天常见的明代长城遗存与这些秦代工程年代不同。',
    source: [88, '北逐戎狄'], people: ['person-meng-tian', 'person-qinshihuang'],
  },
  {
    id: 'qin-surrender', eventId: 'event-entry', years: [-207, -206], section: 3,
    title: '子婴出降', date: '汉元年十月',
  },
  {
    id: 'xinan', eventId: 'event-entry', years: [-207, -206], title: '新安处置秦降卒', date: '汉元年十一月',
    text: '巨鹿解围后，章邯率秦军降项羽。按《秦楚之际月表》的编排，子婴出降后的十一月，项羽在新安下令杀降。《项羽本纪》将决定与诸侯军对秦降卒的不信任相联系，并记二十余万人遇害。人数来自传世记载，缺乏独立精确统计。随后是鸿门会见，继之项羽入咸阳、杀子婴及分封诸侯。',
    source: [7, '阬秦卒'], people: ['person-xiangyu', 'person-zhanghan', 'person-ziying'],
  },
  {
    id: 'hongmen', eventId: 'event-hongmen', years: [-207, -206],
    title: '鸿门宴', date: '汉元年十二月',
  },
  {
    id: 'southwest', eventId: 'event-wudi', years: [-135, -109], title: '西南夷往来与设郡',
    date: '建元六年起（前135年）；元封二年（前109年）',
    text: '《西南夷列传》把唐蒙出使南越后了解蜀地至夜郎的贸易与水路，和此后通夜郎、开道置吏联系起来。交通工程劳费很大，经营几经收放。前109年汉军临滇，滇王降汉，汉置益州郡并赐王印。夜郎、邛都、滇各有政治组织，应按各地与汉廷交涉的先后理解。',
    source: [116, '番陽令唐蒙'], people: ['person-wudi'],
  },
  {
    id: 'mayi', eventId: 'event-han-xiongnu', years: [-133], section: 0,
    title: '马邑之谋', date: '元光二年（前133年）',
  },
  {
    id: 'hetao', eventId: 'event-han-xiongnu', years: [-127], section: 1,
    title: '卫青取河套部分地区', date: '元朔二年（前127年）',
  },
  {
    id: 'taixue', eventId: 'event-ae-han-taixue', years: [-124], title: '公孙弘议置博士弟子',
    date: '元朔五年（前124年）',
    text: '《儒林列传》记公孙弘等建议为博士官设置弟子五十人，由太常选补，学满后考试，通经者有任用机会。前124年条目指增设博士弟子，承接此前已有的博士制度。',
    source: [121, '為博士官置弟子五十人'], people: ['person-ae-gongsunhong'],
  },
  {
    id: 'hexi', eventId: 'event-han-xiongnu', years: [-121], section: 2,
    title: '霍去病在河西作战', date: '元狩二年（前121年）',
  },
  {
    id: 'mobei', eventId: 'event-han-xiongnu', years: [-119], section: 3,
    title: '漠北之战', date: '元狩四年（前119年）',
  },
  {
    id: 'wusun', eventId: 'event-western-envoy', years: [-119], title: '张骞再使乌孙', date: '约前119年起',
    text: '张骞向武帝建议联络乌孙。他第二次出使时以乌孙为主要目的地，并分遣副使前往大宛、康居等地。乌孙君长对东迁旧地的提议没有作出明确承诺，后来派使者随张骞入汉。常用年表把出发系于约前119年，《大宛列传》主要提供前后顺序。',
    source: [123, '騫既失侯'], people: ['person-zhangqian', 'person-wudi'],
  },
  {
    id: 'salt-iron', eventId: 'event-wudi', years: [-119, -118, -117], title: '盐铁官营逐步推行', date: '元狩后期（约前119—前117年）',
    text: '《平准书》将盐铁官营放在战争支出扩大、民间煮盐冶铁已成规模的背景下。它记东郭咸阳、孔仅领盐铁事，地方设置盐铁官，私煮盐、私铸铁受到限制。政策从议定到各地经理有先后，年份入口采用元狩后期的约略范围。昭帝前81年的盐铁会议又审议这些制度和民众负担。',
    source: [30, '領鹽鐵事'], people: ['person-wudi', 'person-sang-hongyang'],
  },
  {
    id: 'wuzhu', eventId: 'event-wudi', years: [-118, -113], title: '五铢钱与铸币权集中', date: '前118年、前113年',
    text: '元狩五年，郡国奉令铸五铢钱。此后币制仍有调整，至元鼎四年，朝廷将铸币集中到上林三官，逐步淘汰此前郡国铸钱。前118年是五铢钱推行，前113年是铸币权集中。参看《平准书》及《汉书·食货志》。',
    source: [30, '諸郡國鑄五銖錢'], people: ['person-wudi'],
  },
  {
    id: 'nanyue', eventId: 'event-wudi', years: [-112, -111], title: '南越战事与置郡', date: '元鼎五至六年（前112—前111年）',
    text: '南越自赵佗建国，先后与汉廷交涉。吕嘉反对入朝，发动政变并杀南越王、王太后及汉使。汉廷随后派路博德、杨仆等分路进兵，次年攻克番禺。《南越列传》将战事结束与汉置九郡相接记述。',
    source: [113, '南越已平'], people: ['person-wudi'],
  },
  {
    id: 'equalization', eventId: 'event-wudi', years: [-110], title: '均输与京师平准', date: '元封元年（前110年）',
    text: '《平准书》记桑弘羊为治粟都尉、领大农，设置均输相关机构，令各地按需要调运供应；京师设平准汇集物资，价高时出售、价低时买入。均输主要处理征收和调运，平准着眼于京师物资和市场价格。卷末也记卜式对官营获利的批评，可与前81年盐铁会议对读。',
    source: [30, '置平準于京師'], people: ['person-sang-hongyang'],
  },
  {
    id: 'taishan', eventId: 'event-wudi', years: [-110], title: '汉武帝封禅泰山', date: '元封元年（前110年）',
    text: '《封禅书》把泰山封禅放在武帝朝长期巡祭、讨论郊祀礼制的背景下。武帝先在泰山下行封礼，随少数近侍登山，次日再禅肃然山。史书明说山上部分礼节保密，可依原文辨别已记的程序与无从复原的细节。',
    source: [28, '封泰山下東方'], people: ['person-wudi'],
  },
  {
    id: 'huzi', eventId: 'event-wudi', years: [-109], title: '瓠子堵口', date: '元封二年（前109年）',
    text: '黄河早年在瓠子决口，淹及梁楚。《河渠书》记武帝命汲仁、郭昌发卒堵口，并到决口督工，缺薪柴时取淇园竹材作桩。堵口后建宣房宫。前109年的纪年见《汉书·武帝纪》，《河渠书》详记工程经过及相关歌辞。',
    source: [29, '郭昌發卒數萬人塞瓠子決'], people: ['person-wudi'],
  },
  {
    id: 'joseon', eventId: 'event-wudi', years: [-109, -108], title: '卫氏朝鲜战争与置郡', date: '元封二至三年（前109—前108年）',
    text: '汉使涉何与卫氏朝鲜交涉失败，边境杀人事件使冲突升级。汉廷派荀彘、杨仆出兵，水陆军协同不顺。次年，朝鲜王右渠被杀，王险城终降。《朝鲜列传》以随后置四郡收束叙事。这里的「朝鲜」指当时的卫氏政权。',
    source: [115, '四郡'], people: ['person-wudi'],
  },
  {
    id: 'dayuan', eventId: 'event-western-envoy', years: [-104, -103, -102, -101], title: '李广利两征大宛', date: '太初年间（前104—前101年）',
    text: '《大宛列传》记汉与大宛围绕买马发生争端，汉使被杀，武帝任李广利为贰师将军。第一次远征因补给困难等原因退至敦煌。第二次增加人马与粮运，终以大宛更换君主并交出部分良马告结。两次征讨的补给和外交背景，和张骞出使的任务不同。',
    source: [123, '拜李廣利為貳師將軍'], people: ['person-wudi'],
  },
  {
    id: 'shiji-writing', eventId: 'event-taichu-calendar-event', years: [-108, -104, -99], title: '司马迁继职、李陵之祸与《史记》写作', date: '前108年、前104年、前99年及其后',
    text: '司马谈去世后，司马迁继任太史令，得以查阅朝廷藏书。前104年他参与太初改历，并在《太史公自序》中把论次史稿与这一时期联系起来。前99年李陵兵败降匈奴，司马迁因辩护获罪，后来继续修史。自序交代全书分本纪、表、书、世家和列传，共一百三十篇。写作进程、最后成书时间和全书记事下限是三个问题，关于下限有太初、天汉及武帝末等说法。',
    source: [130, '太史公遭李陵之禍'], people: ['person-simaqian'],
  },
];

