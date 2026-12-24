import type { QuizQuestion } from '../quiz';

type Draft = [id: string, event: string, anchor: string, events: string[], question: string,
  correct: string, wrong1: string, wrong2: string, explanation: string];

const drafts: Draft[] = [
  ['spring-bei-xing-kui-order','sp-kui','葵丘以前的信誉积累',['sp-bei','sp-xing'],
    '北杏会合、救邢迁夷仪和葵丘会盟的正确先后是什么？',
    '北杏 → 救邢 → 葵丘','葵丘 → 救邢 → 北杏','救邢 → 北杏 → 葵丘',
    '北杏会合在前681年，救邢迁夷仪在前659年，葵丘会盟在前651年。救邢与葵丘都晚于北杏，葵丘在三件事中最晚。'],
  ['spring-xing-reputation','sp-xing','营城解决的是后续生活',['sp-bei','sp-kui'],
    '为什么救邢及帮助安置迁民有利于齐国的联盟信誉？',
    '把救援落实为安全、器用与居住条件','齐国因此自动获得邢国君位','救援立刻消除了所有诸侯争端',
    '诸侯援邢后还安排迁居、器用和营城，使承诺产生实际效果。邢仍是诸侯国；其他争端也继续存在。'],
  ['spring-kui-authority','sp-kui','赐胙为什么带有周王的名义',['qihuan'],
    '葵丘会盟中，周王赐胙与齐桓公协调诸侯体现什么差别？',
    '王室礼制名分与盟主组织能力','周王退出天下政治，齐桓公称天子','齐桓公只能主持自己的国内事务',
    '周王以礼制赐予优待，齐桓公以盟主身份组织诸侯。礼位和实际动员能力并存，齐桓公没有因此成为周天子。'],
  ['spring-wuyue-order','sp-liwu','停战不等于恢复原有实力',['sp-kuaiji','sp-huangchi'],
    '夫椒、黄池、笠泽三件史事如何排序？',
    '夫椒 → 黄池 → 笠泽','黄池 → 笠泽 → 夫椒','笠泽 → 夫椒 → 黄池',
    '夫椒发生于前494年，黄池在前482年，笠泽在前478年。吴越多次攻守相隔数年。'],
  ['spring-huangchi-opportunity','sp-huangchi','南方越是另外一方行动能力',['sp-kuaiji','sp-liwu'],
    '夫差率主力北上黄池，为什么给越国创造进攻机会？',
    '吴在本土的防御和应变力量减弱','越军受晋国会盟礼仪直接指挥','夫差已正式将吴国交给勾践',
    '吴国的军政重心转向北方，越利用本土防御减弱发动进攻。史书没有记载晋国直接指挥越军，也没有吴王让国。'],
  ['spring-huangchi-concurrent','sp-huangchi','败报传到会场怎样改变筹码',['sp-liwu'],
    '前482年吴晋在黄池争先时，吴国内同时发生什么？',
    '越军袭吴，太子友被俘','越军已灭吴、夫差死亡','伍子胥正率军在柏举攻楚',
    '《史记·吴太伯世家》和《左传·哀公十三年》均记吴军败、太子友被俘。吴国直到前473年才覆亡，柏举则在前506年。'],
  ['spring-tian-sequence','sp-tian','田氏为何能在齐国扩大力量',['sp-wan','sp-jianqi'],
    '陈完奔齐、齐简公遇害、田和列侯的先后是什么？',
    '陈完奔齐 → 齐简公遇害 → 田和列侯','田和列侯 → 陈完奔齐 → 齐简公遇害','齐简公遇害 → 田和列侯 → 陈完奔齐',
    '陈完奔齐通常系于前672年，齐简公遇害在前481年，田和获册在前386年。家族积累、专政与正式列侯是不同阶段。'],
  ['spring-tian-recognition','sp-tian','田和为何争取诸侯认可',['sp-jianqi'],
    '田氏控制齐君废立后，为什么仍争取周王册命？',
    '把实际权力转化为得到诸侯承认的名分','掌握国内政权即等于已获得诸侯名分','周王会替田氏直接管理齐国全部土地',
    '控制齐政与得到周王确认是不同层面。册命有助于降低旧王室名义引发的外部干涉，周王并不会替田氏管理齐地。'],
  ['spring-tian-three-jins','sp-tian','与三家分晋有何联系',['three-jins','sp-jinf'],
    '田和列侯时，比较三晋与晋君的处境，哪项正确？',
    '韩赵魏已获诸侯名分，晋君仍保有少量领地','三晋尚未被周王承认','晋国在田和列侯之前已完全退出',
    '三晋在前403年列侯，田和在前386年列侯，晋国残余领地到前376年才被瓜分。三次时间不同。'],
];
export const SPRING_PILOT_QUIZ: QuizQuestion[] = drafts.map(([id,event,anchor,events,question,correct,wrong1,wrong2,explanation], index) => {
  const answer = index % 3 as 0|1|2;
  const options = [wrong1,wrong2];
  options.splice(answer, 0, correct);
  return { id, unit: 'spring', question, options: options as [string,string,string], answer, explanation,
    anchor, relatedId: 'event-' + event, topics: events.map(slug => 'event-' + slug) };
});
