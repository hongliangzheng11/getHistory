import { eventContractById } from './eventContract';

export const stages = ['学习前', '学习后', '七天回测', '三十天回测'] as const;
export const intervals = [0, 0, 7, 30];
export const skills = ['时间定位', '先后顺序', '历史关联'];
type Question = {
  prompt: string; options: string[]; source: string; explanation: string;
  reviewIds: string[]; evidence: { eventId: string; claimId: string }[]; ordering?: string[];
};
type Form = [Question, Question, Question];
type Pilot = { id: string; title: string; reading: string[]; forms: Form[] };

// Fixed forms. Store the chosen option's original index, regardless of how
// the choices are displayed. Each form tests the same three skills.
function question(slug: string, prompt: string, options: [string,string,string], explanation: string,
    refs: string[] = [], compare: string[] = []): Question {
  const source = 'event-' + slug;
  const evidence = refs.map(ref => {
    const [event, claim] = ref.split(':');
    return claim ? { eventId: 'event-' + event, claimId: claim } : { eventId: source, claimId: event };
  });
  return { source, prompt, options, explanation, evidence,
    reviewIds: [...new Set([source, ...compare.map(id => 'event-' + id), ...evidence.map(ref => ref.eventId)])] };
}
function order(first: string, second: string, third: string): Question {
  const rows = [first,second,third].map(slug => eventContractById.get('event-' + slug)!);
  const [a,b,c] = rows.map(row => row.event.title);
  return { ...question(second, '按起始时间从早到晚，哪组顺序正确？',
    [a+' → '+b+' → '+c,b+' → '+a+' → '+c,a+' → '+c+' → '+b],
    rows.map(row => row.event.date + ' · ' + row.event.title).join(' → '), [], [first,third]),
    ordering: rows.map(row => row.id) };
}

// Stable order derived from the form ID and position. Preserve the original
// index in storage; changing the display order never changes prior scores.
export function pilotChoiceOrder(id: string, stage: number, index: number): number[] {
  const choices = [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
  let hash = 2166136261;
  for (const ch of `${id}/${stage}/${index}`) hash = Math.imul(hash ^ ch.charCodeAt(0), 16777619);
  return choices[(hash >>> 0) % choices.length];
}

export const pilots: Pilot[] = [
  { id: 'three-v1', title: '东汉末与三国', reading: ['guandu','jingzhou-succession','red-cliffs','three-kingdoms-start','yiling','me-wu-capital'], forms: [
    [
      question('red-cliffs','赤壁之战发生在哪个时期？',['东汉末年','西汉末年','西晋初年'],'208年是东汉建安十三年。'),
      order('guandu','red-cliffs','yiling'),
      question('jingzhou-succession','曹操南征时，荆州发生了什么变化？',['刘表去世，刘琮降曹','刘备已在成都称帝','孙权迁都建业'],'刘表去世后，刘琮接掌荆州，随后向曹操投降。',['qh-1','qh-3']),
    ],
    [
      question('guandu','官渡之战发生在哪一年？',['200年','208年','221年'],'官渡之战发生于200年，距赤壁之战八年。',[],['red-cliffs']),
      order('red-cliffs','three-kingdoms-start','me-wu-capital'),
      question('red-cliffs','孙权决定与刘备合作后，派谁率军迎战？',['周瑜、程普','陆逊、吕蒙','曹仁、于禁'],'孙权派周瑜、程普等与刘备合作抗曹。',['qh-2']),
    ],
    [
      question('me-wu-capital','孙权称帝并迁都建业是哪一年？',['229年','208年','220年'],'黄龙元年即229年，孙权称帝，同年秋迁都建业。',['qh-1','qh-2']),
      order('guandu','three-kingdoms-start','yiling'),
      question('three-kingdoms-start','曹丕接受禅位时，交出帝位的是谁？',['汉献帝','汉灵帝','刘备'],'汉献帝禅位于曹丕，汉魏政权交替。',['qh-1']),
    ],
    [
      question('red-cliffs','赤壁交战时，曹丕是否已经代汉？',['尚未代汉','刚刚代汉','已经代汉多年'],'赤壁之战在208年，曹丕于220年受禅。',['three-kingdoms-start:qh-1']),
      order('guandu','yiling','me-wu-capital'),
      question('yiling','夷陵之战中，孙权怎样应对刘备东征？',['任陆逊督军迎战','派周瑜联合刘备','请袁绍进攻许县'],'刘备率军东进，孙权任陆逊督众将拒战。',['qh-1']),
    ],
  ] },
  { id: 'jin-v1', title: '三家分晋', reading: ['sp-jinyang','three-jins','sp-jinf'], forms: [
    [
      question('three-jins','周王册命韩赵魏为诸侯是哪一年？',['前403年','前376年','前221年'],'前403年周威烈王册命三家。',['claim-1']),
      order('sp-jinyang','three-jins','sp-jinf'),
      question('sp-jinyang','晋阳之围后，韩赵魏共同消灭了哪一家？',['智氏','田氏','公孙氏'],'《史记·晋世家》记赵、韩、魏共同杀知伯。',['claim-1']),
    ],
    [
      question('sp-jinf','晋国余地被瓜分的年份是哪一年？',['前376年','前403年','约前453年'],'本篇采用前376年纪年，晋公室最终退出。',['claim-1','claim-2']),
      question('three-jins','灭智氏和周王册命，哪件事更早？',['灭智氏','周王册命','两事同年'],'三家灭智氏约在前453年，周王册命在前403年。',['claim-1','sp-jinyang:claim-1']),
      question('three-jins','周王册命改变了三家的什么地位？',['正式取得诸侯名分','首次拥有封邑','成为周王室的继承人'],'三家此前已掌握大量领地，册命确立了诸侯名分。',['claim-1','sp-jinyang:claim-1']),
    ],
    [
      question('sp-jinyang','晋阳之围、三家灭智氏约在何时？',['前453年','前403年','前376年'],'本篇采用约前453年的纪年。',['claim-1']),
      question('sp-jinf','周王册命与晋公室最终退出的先后如何？',['先册命，后退出','先退出，后册命','同一年发生'],'前403年册命，前376年晋国余地被瓜分。',['claim-1','three-jins:claim-1']),
      question('three-jins','谁正式承认韩赵魏为诸侯？',['周威烈王','晋静公','赵襄子'],'《史记·晋世家》记周威烈王命赵韩魏为诸侯。',['claim-1']),
    ],
    [
      question('three-jins','从三家列侯到晋国余地被瓜分，按年份相差多久？',['27年','50年','77年'],'前403年到前376年相差27年。',[],['sp-jinf']),
      question('sp-jinyang','三家灭智氏后，晋君是否立即失位？',['仍有晋君，后来才失位','立即失位','晋君早已失位'],'晋阳之围后晋君仍在，晋公室到前376年才退出。',['claim-1','sp-jinf:claim-2']),
      question('sp-jinf','哪件事标志晋公室最终退出？',['三家瓜分晋国余地','三家联合灭智氏','周王册命三家'],'晋静公失位，晋国剩余土地被三家瓜分。',['claim-1','claim-2']),
    ],
  ] },
  { id: 'tang-v1', title: '安史之乱', reading: ['frontier','anshi-rebellion','lingwu','capitals','end-rebellion','tubo-capital'], forms: [
    [
      question('anshi-rebellion','安史之乱从哪一年开始？',['755年','751年','763年'],'天宝十四载，安禄山于755年起兵。',['ts-1']),
      order('frontier','lingwu','capitals'),
      question('frontier','安禄山兼领三镇后，起兵条件有何变化？',['可调动多个边镇的兵力','朝廷撤销所有边镇','他已获得皇帝禅位'],'兼领平卢、范阳、河东扩大了军队动员条件，不代表必然起兵，决策仍涉及将领的选择。',['ts-1','anshi-rebellion:ts-1']),
    ],
    [
      question('lingwu','李亨在灵武即位发生在哪一年？',['756年','757年','763年'],'李亨在756年七月即位，改元至德。',['ts-1']),
      order('anshi-rebellion','capitals','end-rebellion'),
      question('capitals','唐军首次收复两京后，战事为何仍在继续？',['燕军仍有力量','唐军已经解散','朝廷已迁往江南'],'收复都城后燕军尚未消灭，后来洛阳再次失守。',['ts-2']),
    ],
    [
      question('end-rebellion','按通行纪年，燕政权瓦解发生在哪一年？',['763年','755年','757年'],'通行纪年以763年史朝义败亡为安史之乱的结束。史书对其死亡月份、过程有异说；不能据此题确定具体日期。',['ts-2']),
      order('lingwu','capitals','tubo-capital'),
      question('anshi-rebellion','安禄山起兵时公开提出什么理由？',['讨伐杨国忠','迎接李亨即位','推行两税法'],'天宝十四载，安禄山以讨杨国忠为名起兵。',['ts-1']),
    ],
    [
      question('capitals','唐军第一次收复两京是哪一年？',['757年','751年','763年'],'757年秋冬，唐军先后收复长安和洛阳。',['ts-1','ts-2']),
      order('frontier','anshi-rebellion','end-rebellion'),
      question('tubo-capital','按通行纪年，燕政权瓦解当年，长安又面临什么变化？',['吐蕃军入京，代宗出奔','安禄山在范阳起兵','李亨在灵武即位'],'763年吐蕃入长安，代宗出奔，郭子仪随后恢复京城。',['ts-1','ts-2'],['end-rebellion']),
    ],
  ] },
];
