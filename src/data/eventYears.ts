// 日期标签原样展示。只索引明确的公历边界及有终点的年代范围。
export function eventYears(date: string): readonly [number, number] | undefined {
  const value = date.replace(/\s/g, '');
  const converted = value.match(/[（(]((?:公历|公元)[^）)]+)[）)]/);
  const parts = converted ? [converted[1]] : value.replace(/[（(][^）)]*[）)]/g, '').split('·');
  for (const part of parts) {
    // Remove calendar detail from each end before matching the year range.
    const years = part.replace(/年\d{1,2}(?:[—至]\d{1,2})?月(?:\d{1,2}日)?/g, '年');
    const decade = years.match(/^(\d{3}0)年代[—至](\d{4})年$/);
    if (decade && Number(decade[2]) >= Number(decade[1]) + 9)
      return [Number(decade[1]), Number(decade[2])]; // approximate beginning; the label retains its precision
    const match = years.match(
      /^约?(?:公元|公历)?(前)?([1-9]\d{0,3})(?:年(?:初|末|起|前后)?)?(?:[—至](公元前?|前)?([1-9]\d{0,3})(?:年[初末]?)?)?$/,
    );
    if (!match) continue;
    const [, before, first, secondEra, last] = match;
    const start = before ? -Number(first) : Number(first);
    const lastBefore = secondEra ? secondEra.endsWith('前') : before;
    const end = last ? Number(last) * (lastBefore ? -1 : 1) : start;
    if (end >= start) return [start, end];
  }
}

// Sort dated entries by the starting year. Keep undated entries in their editorial slots;
// ties retain the established reading order.
export function chronologicalEvents<T extends { id?: string; date: string }>(entries: T[]): T[] {
  const dated = entries
    .flatMap(entry => {
      const key = historicalTime(entry).sortKey;
      return key !== undefined ? [{ entry, start: key }] : [];
    })
    .sort((a, b) => a.start - b.start);
  let index = 0;
  return entries.map(entry => historicalTime(entry).sortKey !== undefined ? dated[index++].entry : entry);
}


// 编年日期模型：显示纪年与用于排序/检索的范围分离。editorialOrder 只是编排键，
// 不是史实年份；没有可靠公历范围的传说、王年、争议年代绝不进入年份搜索。
export type TimePrecision = 'year' | 'range' | 'approximate' | 'era' | 'tradition';
export type HistoricalTime = {
  dateLabel: string;
  precision: TimePrecision;
  confidence: 'stated' | 'approximate' | 'undetermined' | 'traditional';
  range?: readonly [number, number];
  sortKey?: number;
  editorialOrder?: number;
};
type DateEntry = { id?: string; date: string };
type EditorialDate = { order: number; precision: 'era' | 'tradition' | 'approximate'; range?: readonly [number, number] };
const order = (n: number, precision: EditorialDate['precision'] = 'era'): EditorialDate => ({ order:n, precision });
const span = (n:number, start:number, end:number): EditorialDate => ({order:n,precision:'approximate',range:[start,end]});
// 58个基线未解析条目经逐条核对现有正文、原始纪年及专题编排。数值为相邻阶段的
// 编辑排序位置，不改原日期。上古诸传说仅按传统叙事次序；无可核定年份的不设range。
export const editorialDates: Readonly<Record<string,EditorialDate>> = {
  'event-five-emperors':order(-5000,'tradition'),
  'event-ae-huangdi-chiyou':order(-4999,'tradition'),
  'event-yu-and-shun':order(-4998,'tradition'),
  'event-ae-shun-offices':order(-4997,'tradition'),
  'event-ae-yu-water':order(-4996,'tradition'),
  'event-xia-lineage':order(-2200,'tradition'),
  'event-ae-xia-ganshi':order(-2199,'tradition'),
  'event-ae-xia-taikang':order(-2198,'tradition'),
  'event-ae-xia-shaokang':order(-2197,'tradition'),
  'event-ae-shang-taijia':order(-1599),
  'event-ae-shang-wuding':order(-1299),
  'event-ae-shang-fuhao':order(-1298),
  'event-ae-shang-oracle':order(-1297),
  'event-zz-fengjian':order(-1045),
  'event-zhou-gong':order(-1044),
  'event-zz-rebellion':order(-1043),
  'event-zz-luoyi':order(-1042),
  'event-zz-yu-ding':order(-1041),
  'event-zz-zhao-south':order(-1040),
  'event-zz-lvxing':order(-1039),
  'event-zz-land':order(-1038),
  'event-zz-you-succession':order(-771.1),
  // 春秋使用既存 springById.year 的编辑定位，而非把近似纪年改写为确切年份。
  'event-sp-zhengdong':order(-770),
  'event-sp-jinwenhou':order(-770),
  'event-sp-qinwen':order(-750),
  'event-sp-jing':order(-735),
  'event-sp-guan':order(-684),
  'event-qihuan':order(-679),
  'event-sp-yanqi':order(-664),
  'event-sp-dou':order(-539),
  'event-story-sunwu':order(-512),
  'event-sp-changdan':order(-494),
  'event-sp-fanli':order(-472.9),
  // 战国无精确年份的思想/人物故事，按原研读时代与正文线索放置。
  'event-ws-mozi':order(-475),
  'event-ws-confucian-mencius':order(-350),
  'event-ws-jixia':order(-340),
  'event-story-suqin':order(-320),
  'event-story-quyuan':order(-313),
  'event-story-mengchang':order(-300),
  'event-story-linxiangru':order(-280),
  'event-ws-xunzi':order(-270),
  'event-ws-dujiangyan':order(-250),
  // 秦汉历月份不直接换算公历，也不把1975年秦简出土作为秦代主节点。
  // 《史记》卷16《秦楚之际月表》：秦二世三年十二月巨鹿解围，
  // 次一岁首汉元年十月子婴降，十二月鸿门相见。以下小数只是相对排序，
  // 不是公历小数年份或月份；不得据此生成确定公历范围。
  'event-entry':order(-206.95),
  'event-ae-qin-law':order(-220),
  'event-hongmen':order(-206.9),
  'event-ae-han-history':order(92),
  'event-me-dianlun':order(220),
  'event-me-guoxiang':order(300),
  'event-me-yungang':span(452,452,465),
  'event-me-qimin':order(550),
  'event-me-zhou-system':span(535,535,577),
  'event-me-tenkingdom-trade':span(907,901,1000),
  'event-me-song-exam':span(973,973,992),
  'event-me-song-jiaozi':span(1023,1023,1024),
  'event-me-song-shibo':span(971,971,1087),
  'event-me-song-academy':span(1179,1179,1181),
  'event-me-liao-administration':order(916),
  'event-ae-siku':span(1773,1773,1789),
};

export function historicalTime(entry: DateEntry): HistoricalTime {
  const dateLabel = entry.date;
  const special = entry.id ? editorialDates[entry.id] : undefined;
  if (special) return {
    dateLabel, precision:special.precision,
    confidence:special.precision==='tradition'?'traditional':special.range?'approximate':'undetermined',
    range:special.range, sortKey:special.order, editorialOrder:special.order,
  };
  const range = eventYears(dateLabel);
  if (!range) return {dateLabel,precision:'era',confidence:'undetermined'};
  const approximate = /约|前后|年代|等$/.test(dateLabel);
  return {dateLabel,range,sortKey:range[0],precision:approximate?'approximate':range[0]===range[1]?'year':'range',confidence:approximate?'approximate':'stated'};
}
