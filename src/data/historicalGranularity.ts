import { allEraLevels } from './eraExpansion';
import { springGranularityById } from './spring/granularity';

export type HistoricalGranularity = 'major' | 'event' | 'reading' | 'overview';
export const granularityMeta = {
  major: { label: '重大节点', description: '政权、制度或列国格局的长期改变', tone: 'accent' },
  event: { label: '具体事件', description: '可独立说明的历史变化与史料证据', tone: 'green' },
  reading: { label: '延伸研读', description: '人物经历、思想文化或争议材料补充', tone: 'default' },
  overview: { label: '综合总览', description: '串联多项事件，不重复计作独立节点', tone: 'default' },
} as const;
export const levelOrder: HistoricalGranularity[] = ['major','event','reading','overview'];
export const granularityPeriods = ['legend','xia','shang','western-zhou','spring-autumn','warring-states','qin','chu-han','western-han','han-after-shiji','three-kingdoms','jin-sixteen','north-south','sui-tang','five-dynasties','song-liao-xia-jin','yuan-ming-qing','late-qing','republic'] as const;

const major = new Set([
  'zhou-start','western-end','zz-fengjian','zz-rebellion','zz-luoyi','zz-republic','zz-xuan-restore',
  'wu-yue','sp-jinyang','three-jins','wei-reforms','sp-tian','sp-jinf','shang-yang','qin-bashu','changping',
  'ws-wuqi-chu','ws-qin-relocate','ws-maling','ws-qin-title','ws-xuzhou-kings','ws-zhao-hufu','ws-yan-dynastic','ws-song-falls','ws-yan-qi-invasion','ws-tian-dan-restores','ws-ying-falls','ws-zhou-ends','ws-dujiangyan','ws-zhengguo',
  'qin-unification','tang-end','yuan-founding','yashan','republic-start',
]);
const overview = new Set(['zhou-gong','qi-wei-wars','yan-qi-war']);
const reading = new Set(['sp-fanli','story-suqin','story-mengchang','story-quyuan','story-linxiangru','ws-mozi','ws-confucian-mencius','ws-xunzi','ws-jixia','zz-yu-ding','zz-land','zz-lvxing']);
const events = new Set(['story-zhangyi','story-pingyuan','story-xinling','jingke','ws-guiling','ws-wei-hui-king','ws-danyang','ws-chu-huai-detained','ws-fan-ju','qin-death','zz-zhao-south','zz-li-crisis','zz-you-succession']);

export function historicalGranularity(id: string): HistoricalGranularity | undefined {
  const slug = id.startsWith('event-') ? id.slice(6) : id;
  if (overview.has(slug)) return 'overview';
  if (major.has(slug)) return 'major';
  if (reading.has(slug)) return 'reading';
  if (events.has(slug)) return 'event';
  return springGranularityById['event-' + slug] ?? allEraLevels['event-'+slug];
}
export function granularityCounts(ids: readonly string[]) {
  const counts: Record<HistoricalGranularity,number> = { major:0,event:0,reading:0,overview:0 };
  for(const id of new Set(ids)) {
    const level = historicalGranularity(id);
    if(level) counts[level]++;
  }
  return counts;
}
