import { eventArticles } from './eventArticles';
import { springOutlines } from './springOutlines';
import { tableRowCount } from './tables';
import { CHAPTERS } from './shiji';

const oldSpringHeadings = ['背景与缘由', '过程与关键选择', '结果与后续影响', '怎样读这段史事', '人物线索'];

// Headings from older article editions before expanded history coverage.
// Older snapshots only recorded an index, so resolve these against that edition.
const legacyHeadings: Record<string, string[]> = {
  "event-yongzhen": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-yuanhe": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-new-yuefu": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-huaixi": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-three-return": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-treaty": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-jingzong": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-ganlu": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-huichang": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-xuanzong-late": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-guiyi": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-diamond": ["为什么要刻印经卷","从卷首图读到卷末题记","实物能证明什么","怎样读这段史事","施印者"],
  "event-pangxun": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-huang-rise": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-huang-capital": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-rivals": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-court": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-move-luoyang": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-mawei": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-lingwu": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-capitals": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-shi-return": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-end-rebellion": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-hebei": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-tubo-capital": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-salt": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-two-tax": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-fengtian": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-nanzhao": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-gaozong": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-tang-law": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-empress": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-goguryeo-end": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-two-saints": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-regency": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-wu-zhou": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-beiting": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-shenlong": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-tanglong": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-xiantian": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-kaiyuan": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-households": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-linfu": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-poets": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-guifei": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-frontier": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-jian-zhen": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-daxing": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-kaihuang-law": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-register": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-granary": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-heir": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-yang-succession": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-east-capital": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-grand-canal": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-goguryeo": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-xuangan": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-wagan": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-jinyang": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-jiangdu": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-tang-founding": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-luoyang-war": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-coin": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-rebuild": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-xuanwu": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-zhenguan": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-turk": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-gao-chang": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-wencheng": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-prince-zhi": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-xuanzang": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-chen-she": ["戍卒为何走向反抗","大泽乡的行动","张楚政权的局限","为何反秦没有随之结束"],
  "event-xiangliang": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-julu": ["为什么各路军队来到巨鹿","项羽怎样取得指挥权","战场胜负与秦军分裂","巨鹿之后还有什么"],
  "event-entry": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-hongmen": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-westward": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-hanxin-appointed": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-sanqin": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-pengcheng": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-xingyang": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-jingxing": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-honggou": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-gaixia": ["项羽为何失去优势","鸿沟之后为何又开战","垓下与乌江","战争结束后的秩序"],
  "event-wu-yue": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-sp-fanli": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-sp-jinyang": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-three-jins": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-sp-tian": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-sp-jinf": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-shang-yang": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-story-suqin": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-story-zhangyi": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-story-mengchang": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-story-quyuan": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-story-linxiangru": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-changping": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-story-pingyuan": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-story-xinling": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-jingke": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-qin-unification": ["秦国为何能连续用兵","从灭韩到灭齐","怎样治理新帝国","统一的成就与代价"],
  "event-qin-death": ["巡行中的突然变故","扶苏与胡亥","二世朝政怎样恶化","从朝廷危机到地方起事"],
  "event-han-founded": ["胜利如何转为帝位","汉初怎样处理地方","战争后的社会恢复","新王朝的未决问题"],
  "event-lu-hou": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-wen-jing": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-seven-states": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-wudi": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-western-envoy": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-taichu-calendar-event": ["背景与缘由","过程与关键选择","结果与后续影响","怎样读这段史事","人物线索"],
  "event-xin-dynasty": ["王莽如何取得权力","改制为何难以落实","新朝怎样灭亡","为什么要把新朝单列"],
  "event-eastern-han": ["新朝灭亡后仍有多个中心","25年称帝与洛阳","统一怎样逐步完成","东汉与西汉的连续和差异"],
  "event-ban-chao": ["东汉为何重新关注西域","班超怎样取得支持","都护与更远的使行","归汉与长期影响"],
  "event-paper": ["为什么需要新的书写材料","蔡伦做了什么","推广不是瞬间替代","怎样理解“发明者”"],
  "event-may-fourth": [
    "山东问题为何激起抗议",
    "5月4日到更大范围",
    "直接结果与持续影响"
  ],
  "event-northern-campaign": [
    "北伐为什么从广东开始",
    "前线怎样推进",
    "1927年的分裂",
    "北京易手与东北易帜"
  ],
  "event-mukden": [
    "关东军为何选择东北",
    "9月18日夜发生了什么",
    "为什么影响远超沈阳",
    "1931与1937的关系"
  ],
  "event-war-resistance": [
    "1937年之前已经发生什么",
    "两个战场怎样并存",
    "为什么战争持续八年",
    "1945年与战后"
  ],
  "event-victory": [
    "胜利怎样到来",
    "三个关键日期",
    "战后首先面对什么"
  ],
  "event-civil-war": [
    "胜利后为何不能立即和平",
    "战事怎样扩大",
    "1948—1949年的转折",
    "1949年之后的边界"
  ],
  "event-prc-founding": [
    "新政府怎样筹备",
    "10月1日发生了什么",
    "时间线到这里意味着什么"
  ]
};

export function eventHeading(id: string, index: number): string | undefined {
  return id.startsWith('event-') ? eventArticles[id.slice(6)]?.sections[index]?.title : undefined;
}

export function migrateEventHeadings(positions: Record<string, number>, headings: Record<string, string>) {
  let result = headings;
  for (const [id, index] of Object.entries(positions)) {
    if (!id.startsWith('event-') || headings[id]) continue;
    const legacy = legacyHeadings[id] ?? (springOutlines[id.slice(6)] ? oldSpringHeadings : undefined);
    const title = legacy ? legacy[index] : eventHeading(id, index);
    if (title) result = { ...result, [id]: title };
  }
  return result;
}

export function resolveEventPosition(sections: readonly { title: string }[], saved: number, heading?: string) {
  if (heading !== undefined) {
    const index = sections.findIndex(section => section.title === heading);
    return index >= 0 ? index : undefined;
  }
  return sections[saved] ? saved : undefined;
}

// Expose only valid positions to reader links, while keeping the original record.
export function readingPositions(positions: Record<string, number>, headings: Record<string, string>) {
  const resolved = { ...positions };
  const adjusted: string[] = [];
  for (const [id, index] of Object.entries(positions)) {
    if (!id.startsWith('event-')) {
      const chapter = CHAPTERS.find(item => item.id === id);
      const rows = chapter ? tableRowCount(Number(chapter.number)) : 0;
      const length = rows || chapter?.classicalBlocks.length || 0;
      if (index < 0 || index >= length) { delete resolved[id]; adjusted.push(id); }
      continue;
    }
    const sections = eventArticles[id.slice(6)]?.sections ?? [];
    const match = resolveEventPosition(sections, index, headings[id]);
    if (match !== undefined) resolved[id] = match;
    else {
      delete resolved[id];
      adjusted.push(id);
    }
  }
  return { positions: resolved, adjustedPositions: adjusted };
}
