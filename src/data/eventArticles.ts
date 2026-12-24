import { allEraArticles } from './eraExpansion';
import { warringStatesArticles } from './warringStatesDeepening';
import { westernZhouArticles } from './westernZhouDeepening';
import { supplementalEntries } from './supplementalEvents';
import { springDetailEntries } from './spring/detailArticles';
import { tangDetailEntries } from './suitang/details';
import { ancientEntries } from './ancientEntries';
import { earlyArticles } from './earlyArticles';
import { annotatedArticles } from './annotatedArticles';
import { lateHanArticles, type EventArticle } from './lateHanArticles';
import { medievalArticles } from './medievalArticles';
import { modernArticles } from './modernArticles';
import { republicArticles } from './republicArticles';
import { yellowTurbanChronology, yellowTurbanNext, yellowTurbanOverview, yellowTurbanSections, yellowTurbanSources } from './yellowTurban';

export const eventArticles: Record<string, EventArticle> = {
  ...annotatedArticles,
  ...earlyArticles,
  'yellow-turban': {
    overview: yellowTurbanOverview,
    sections: yellowTurbanSections,
    chronology: yellowTurbanChronology as [string, string][],
    timelineNote: '中平元年 · 月份按汉历',
    milestones: {
      '184年二月': 'person-zhangjue',
      三月: 'person-han-lu-zhi',
      五月: 'person-huangfu-song',
      六月至八月: 'person-dongzhuo',
      十一月: 'person-zhu-jun',
    },
    next: yellowTurbanNext,
    sources: yellowTurbanSources,
  },
  ...lateHanArticles,
  ...medievalArticles,
  ...modernArticles,
  ...republicArticles,
  ...Object.fromEntries(ancientEntries.map(entry => [entry.id, entry.article])),
  ...Object.fromEntries(springDetailEntries.map(entry => [entry.id, entry.article])),
  ...Object.fromEntries(tangDetailEntries.map(entry => [entry.id, entry.article])),
  ...Object.fromEntries(supplementalEntries.map(entry => [entry.id, entry.article])),
  ...westernZhouArticles,
  ...warringStatesArticles,
  ...allEraArticles,
};

// The legacy overview IDs stay intact; split nodes are optional onward reading.
for(const [parent,children] of Object.entries({'qi-wei-wars':[['桂陵之战','event-ws-guiling'],['马陵之战','event-ws-maling']], 'yan-qi-war':[['五国伐齐','event-ws-yan-qi-invasion'],['田单复齐','event-ws-tian-dan-restores']]})){
  const a=eventArticles[parent];
  eventArticles[parent]={...a,next:[...a.next,...children as [string,string][]]};
}

// Offline supplementary reading only: no new external URL or link.
// Keep old section names, IDs and complete old paragraph text.
const additionalReading: Record<string,string[]> = {
  'zz-xuan-restore': [
    '延伸研读：虢季子白盘。中国国家博物馆馆藏的这件铜盘以周宣王十二年为铭文纪年，传统折算前816年。铭文记载王室对作器者的认可、宴享和赏赐，可与前文的王室修政背景互相参照。它保留了西周当时对贵族身份和服务的记述，是不同于后世通史的直接物证，但器物所记并不能证明整个王朝已全面恢复稳定。',
    '阅读资料（离线文字出处）：中国国家博物馆《虢季子白青铜盘》与《百年国博：虢季子白盘》。结合前篇大盂鼎册命，可比较早晚两期王权与贵族关系。铭文纪年、文物所呈现的自我叙述及现代研究解释应分别理解，不将荣誉性的叙事当作全部社会状况。',
  ],
  'sp-xingShu': [
    '延伸研读：晋国铸刑鼎。鲁昭公二十九年，即前513年，《左传》另记晋国赵鞅和荀寅把范宣子的刑书铸入鼎，引出孔子及蔡史墨对既有秩序与制定法规权威的评论。与本篇前536年郑国子产铸刑书的背景、主持者和时间均不同，是理解春秋法令公示的另一关键节点。',
    '阅读资料（离线文字出处）：《左传·昭公二十九年》。传文本身没有完整保存刑书条文，也不能证明所有晋人实际认识或能查阅全部内容。将郑、晋两案并读，可见法令可见性、卿族权力与行政规范之间的复杂关系，不宜以现代法治概念直接套用。此处扩展阅读不另行增加时间线篇数，保留原小节名称与正文。',
  ],
};
for(const [slug,paragraphs] of Object.entries(additionalReading)){
  const article=eventArticles[slug],last=article.sections.length-1;
  eventArticles[slug]={...article,sections:article.sections.map((section,index)=>index===last?{...section,paragraphs:[...section.paragraphs,...paragraphs]}:section)};
}
