import { allEraDrafts, allEraPeople } from './eraExpansion';
import type { Person } from './shiji';

// 按时间线的分期排列。逐项匹配完整时代名，避免把“前秦”误判为“秦”。
const erasByPeriod = {
  先秦: ['上古传说', '夏', '商', '商末', '西周', '东周', '春秋', '战国', '战国·魏', '战国·秦', '战国·齐', '战国·楚', '战国·燕', '战国·赵', '战国·韩'],
  秦汉: [
    '秦', '秦末', '秦末—楚汉', '秦末—汉初', '秦末—西汉', '西汉', '西汉·匈奴', '西汉末—新', '东汉初', '两汉之际',
    '东汉', '东汉末', '东汉末—蜀汉', '东汉末—东吴', '东汉末—曹魏',
  ],
  三国两晋: [
    '东汉末', '东汉末—蜀汉', '东汉末—东吴', '东汉末—曹魏', '曹魏', '蜀汉', '孙吴', '东吴', '曹魏—蜀汉', '曹魏—西晋',
    '西晋', '东晋', '前秦', '东晋末—南朝宋', '汉赵', '前赵', '后赵', '成汉', '东晋末', '北魏', '北凉',
  ],
  南北朝: ['东晋末—南朝宋', '南朝宋', '南朝齐', '南朝梁', '南朝梁—陈', '南朝陈', '北魏', '北魏末', '北魏末—东魏', '北魏末—西魏', '北凉', '北齐', '北周', '东魏—南朝梁'],
  隋唐五代: ['隋', '隋末', '隋末唐初', '唐', '唐与武周', '武周', '新罗·唐代', '高句丽·唐代', '日本·唐代', '回纥·唐代', '吐蕃·唐代', '南诏·唐代', '唐末', '唐末五代', '后梁', '后唐', '后晋', '后汉', '后周', '前蜀', '后蜀', '南唐', '吴越'],
  宋辽夏金: ['北宋', '南宋', '辽', '西夏', '辽金之际', '南宋与金', '西夏前期', '西辽', '北宋末', '北宋末—南宋初', '南宋—元', '伪齐', '金', '蒙古', '后蜀', '南唐', '吴越'],
  元明清: ['元', '元末', '元末—明初', '明初', '南宋—元', '蒙古', '蒙古瓦剌', '明', '明末', '明末—清初', '后金', '南明', '明清之际', '清初', '清', '准噶尔', '晚清', '晚清—近代'],
  近现代: ['晚清', '晚清—近代', '近代', '民国', '近现代', '民国时期 · 德国'],
};

export type PersonPeriod = keyof typeof erasByPeriod;
export const PERSON_PERIODS = Object.keys(erasByPeriod) as PersonPeriod[];

// 地域或政权名称未必标明时代。跨时期人物也可在相邻两期找到。
const additionalPeople: Partial<Record<PersonPeriod, string[]>> = {
  隋唐五代: [
    'person-yuwen-chan', 'person-chen-shubao', 'person-jieli', 'person-qu-wentai',
    'person-eulji', 'person-qu-zhisheng', 'person-gar-tongtsen', 'person-shilabhadra', 'person-harsha',
    'person-songtsen', 'person-ralpacan', 'person-rongrui', 'person-puzhao', 'person-yimouxun',
    'person-abaogi', 'person-yelu-deguang',
  ],
  宋辽夏金: ['person-kublai', 'person-aju', 'person-bayan', 'person-zhang-hongfan'],
  元明清: ['person-coyett', 'person-staunton', 'person-macartney'],
  近现代: [
    'person-linzexu', 'person-hong-xiuquan', 'person-zeng-guofan', 'person-li-hongzhang', 'person-deng-shichang', 'person-charles-elliot', 'person-pottinger', 'person-elgin', 'person-seymour', 'person-ito-hirobumi', 'person-yakub-beg',
  ],
};

const newPeopleIds=new Set(allEraPeople.map(person=>person.id));
const expansionPeriod: Record<string,PersonPeriod>={"legend":"先秦","xia":"先秦","shang":"先秦","western-zhou":"先秦","spring-autumn":"先秦","warring-states":"先秦","qin":"秦汉","chu-han":"秦汉","western-han":"秦汉","han-after-shiji":"秦汉","three-kingdoms":"三国两晋","jin-sixteen":"三国两晋","north-south":"南北朝","sui-tang":"隋唐五代","five-dynasties":"隋唐五代","song-liao-xia-jin":"宋辽夏金","yuan-ming-qing":"元明清","late-qing":"近现代","republic":"近现代"};
const relatedPeriod=(personId:string,period:PersonPeriod)=>newPeopleIds.has(personId)&&allEraDrafts.some(d=>expansionPeriod[d.period]===period&&d.people.includes(personId.slice(7)));
export function personPeriods(person: Pick<Person, 'id' | 'era'>): readonly PersonPeriod[] {
  return PERSON_PERIODS.filter(
    (period) => erasByPeriod[period].includes(person.era ?? '') || additionalPeople[period]?.includes(person.id) || relatedPeriod(person.id,period),
  );
}
