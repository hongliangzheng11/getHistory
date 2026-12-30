import { tangDetailsById } from './details';

const xuanwu = tangDetailsById.get('xuanwu')!;
const wuZhou = tangDetailsById.get('wu-zhou')!;
const huangRise = tangDetailsById.get('huang-rise')!;
const huangCapital = tangDetailsById.get('huang-capital')!;
// The same text feeds event detail, local search and the SQLite build.
type Essay = {
  background: string;
  course: string[];
  outcome: string;
  turn: string;
  question: string;
  refs: string[];
};
export const essays: Record<string, Essay> = {
  xuanwu: {
    background: xuanwu.background,
    course: xuanwu.course,
    outcome: xuanwu.outcome,
    turn: xuanwu.study.turn,
    question: xuanwu.study.question,
    refs: ['t1', 't2', 't64', 't68', 't71', 'z191'],
  },
  'wu-zhou': {
    background: wuZhou.background,
    course: wuZhou.course,
    outcome: wuZhou.outcome,
    turn: wuZhou.study.turn,
    question: wuZhou.study.question,
    refs: ['t4', 't6', 't7', 't89'],
  },
  'anshi-rebellion': {
    background:
      '唐初府兵强调兵农结合、轮番宿卫与征防；高宗、武后以后逐步衰退，开元时期出现招募长从宿卫等安排，边镇亦渐以长期募兵为主。转变并非全国在同一天停止兵役。维持长期驻军需要稳定供给，节度使统率的军队日渐职业化。天宝十载，安禄山已兼领范阳、平卢、河东三镇，能在东北调动大量兵马。宰相李林甫去世后，安禄山与杨国忠互相猜忌。朝廷一度收到谋反警告，却没有及时解除他的兵权。',
    course: [
      '755年冬，安禄山以讨杨国忠为名从范阳起兵。河北不少州县缺乏准备，叛军很快渡过黄河，攻下洛阳。次年安禄山在这里称帝，国号燕。唐军守住潼关，叛军一时难以进入关中。',
      '756年，守将哥舒翰奉命出关迎战，唐军大败，潼关失守。玄宗仓促离开长安。行至马嵬，随行军士杀死杨国忠，杨贵妃也被迫身亡。玄宗入蜀，太子李亨另行北上。',
      '李亨在灵武即位，成为肃宗，遥尊玄宗为太上皇。新朝廷以西北为依托，调集朔方等地兵马，重新组织反攻。与此同时，河北、河南仍有地方官民抵抗，燕军无法专力向西。',
      '757年，安禄山被杀，儿子安庆绪继位。广平王李俶、郭子仪等借助回纥援军，先后收复长安和洛阳。安庆绪退至邺城，燕军仍有可供集结的据点。',
      '759年，围攻邺城的唐军失利。史思明杀安庆绪，接掌燕政权，再占洛阳。两年后，史思明又在内变中被杀，儿子史朝义继位。接连的内讧削弱了燕军，却没有立刻结束战争。',
      '762年，唐军与回纥军再次收复洛阳。史朝义向河北退却，部将相继降唐。763年史朝义败亡，燕政权结束。为尽快恢复秩序，朝廷允许一批降将继续掌握原部和辖地。',
    ],
    turn: '757年收复两京，唐廷恢复了政治中心。762年再取洛阳后，燕军才失去重新集结的条件。两次收复的差别在于河北局势。',
    outcome:
      '战争使北方人口流散、户籍残缺，中央对江淮财赋和漕运的依赖加深。河北一些军镇得以自行安排军政事务，各地与中央的关系却并不相同。唐朝仍延续了一百多年，削藩、筹饷和恢复运输成为此后多代皇帝的难题。',
    question: '把玄宗、肃宗的行程与长安、洛阳的得失分别列成两条线。为什么还没收复长安，就已经有了新的皇帝？',
    refs: ['t9', 't10', 't11', 't120', 't200上', 't141'],
  },
  'huang-rise': {
    background: huangRise.background,
    course: huangRise.course,
    outcome: huangRise.outcome,
    turn: huangRise.study.turn,
    question: huangRise.study.question,
    refs: ['t19下', 't200下', 'z252', 'z253'],
  },
  'huang-capital': {
    background: huangCapital.background,
    course: huangCapital.course,
    outcome: huangCapital.outcome,
    turn: huangCapital.study.turn,
    question: huangCapital.study.question,
    refs: ['t19下', 't200下', 't182'],
  },
};
