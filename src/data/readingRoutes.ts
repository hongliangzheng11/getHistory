import { eventContractById } from './eventContract';
import { knowledgePathFor, type KnowledgeLink } from './knowledgePathIndex';
import { chronologyNeighbors } from './chronology';
import { UNITS } from './units';

// Each explanation is tied to the reviewed claims. A military precondition
// and the choice to rebel are distinct, even when the dates are close.
const frontier: KnowledgeLink = {
  eventId: 'event-frontier', relation: 'background',
  note: '天宝十载，安禄山获任河东节度使，兼领三镇。四年后他以讨杨国忠为名起兵。兼领三镇提供了动员条件，起兵还涉及将领的选择。',
  claimRefs: [{ eventId: 'event-frontier', claimId: 'ts-1' }, { eventId: 'event-anshi-rebellion', claimId: 'ts-1' }],
};
const salt: KnowledgeLink = {
  eventId: 'event-salt', relation: 'sequence',
  note: '第五琦在战争中推行榷盐，刘晏接手后整顿盐利与转运。可对照战时筹款和战后财政安排。',
  claimRefs: [{ eventId: 'event-salt', claimId: 'ts-1' }, { eventId: 'event-salt', claimId: 'ts-2' }],
};
const founding: KnowledgeLink = {
  eventId: 'event-three-kingdoms-start', relation: 'sequence',
  note: '赤壁交战时孙刘联军共同抵抗曹操。十二年后曹丕才接受汉献帝禅位，魏蜀吴相继建立。',
  claimRefs: [{ eventId: 'event-red-cliffs', claimId: 'qh-2' }, { eventId: 'event-three-kingdoms-start', claimId: 'qh-1' }],
};
const linhwu: KnowledgeLink = {
  eventId: 'event-lingwu', relation: 'sequence',
  note: '安禄山起兵次年，李亨在灵武即位，改元至德，尊玄宗为上皇。此时战事仍在继续。',
  claimRefs: [{ eventId: 'event-anshi-rebellion', claimId: 'ts-1' }, { eventId: 'event-lingwu', claimId: 'ts-1' }],
};
const tubo: KnowledgeLink = {
  eventId: 'event-tubo-capital', relation: 'sequence',
  note: '763年燕政权瓦解。同年吐蕃进入长安，唐代宗出奔陕州，郭子仪随后恢复京城。',
  claimRefs: [{ eventId: 'event-tubo-capital', claimId: 'ts-1' }, { eventId: 'event-tubo-capital', claimId: 'ts-2' }],
};

// Use the same evidence in both directions, including when the older
// catalogue only listed the relationship on one side.
const connections: [string, string, string, string, string][] = [
  ['jingzhou', 'qh-2', 'yiling', 'qh-1', '孙权取得荆州、关羽身亡后，刘备面临是否东征的选择。刘备最终率军东进，孙权任陆逊迎战。'],
  ['jingkang', 'ts-1', 'southern-song', 'ts-1', '东京陷落后，赵构在应天府即位，改元建炎。两篇分别呈现旧朝廷失守与新朝廷重建。'],
  ['hanxin-appointed', 'qh-3', 'sanqin', 'qh-2', '刘邦接受萧何的建议，拜韩信为大将并向他问策。随后汉军从故道出兵，攻打章邯。'],
  ['emperor-xu', 'qh-2', 'xu-tuntian', 'qh-1', '汉献帝迁许与许下屯田都发生在196年。前者涉及朝廷的安置，后者涉及军粮供应。'],
  ['xu-tuntian', 'qh-3', 'guandu', 'qh-1', '屯田为军粮提供保障。官渡相持时，曹操需要同时守住前线和后方的粮道。'],
  ['wudi', 'qh-2', 'han-salt-iron', 'qh-1', '汉武帝时期的边疆经营与财政政策，构成后来盐铁会议讨论国家开支的背景。'],
];

export function readingLinks(id: string) {
  let links = baseLinks(id);
  for (const [first, firstClaim, second, secondClaim, note] of connections) {
    const a = 'event-' + first, b = 'event-' + second;
    if (id !== a && id !== b) continue;
    const target = id === a ? b : a;
    const match = links.find(link => link.eventId === target);
    if (match?.relation === 'cause' || match?.relation === 'consequence') continue;
    const relation = first === 'emperor-xu' ? 'context' : id === a ? 'sequence' : 'background';
    const link: KnowledgeLink = { eventId: target, relation, note, claimRefs: [
      { eventId: a, claimId: firstClaim }, { eventId: b, claimId: secondClaim },
    ] };
    links = match ? links.map(l => l.eventId === target ? link : l) : [...links, link];
  }
  return links;
}

function baseLinks(id: string) {
  const links = knowledgePathFor(id)?.links ?? [];
  const add = (extras: KnowledgeLink[]) => {
    // Keep the authored history paths, enriching only matching non-causal links.
    const augmented = [...links];
    for (const extra of extras) {
      const at = augmented.findIndex(link => link.eventId === extra.eventId);
      if (at < 0) augmented.push(extra);
      else if (!['cause','consequence'].includes(augmented[at].relation)) augmented[at] = extra;
    }
    return augmented;
  };
  if (id === 'event-anshi-rebellion') return add([frontier, linhwu, tubo, salt]);
  if (id === linhwu.eventId || id === tubo.eventId) {
    const link = id === linhwu.eventId ? linhwu : tubo;
    return add([{ ...link, eventId: 'event-anshi-rebellion' }]);
  }
  if (id === frontier.eventId) return add([{ ...frontier, eventId: 'event-anshi-rebellion', relation: 'sequence' as const }]);
  if (id === 'event-red-cliffs') return add([founding]);
  if (id === founding.eventId) return add([{ ...founding, eventId: 'event-red-cliffs' }]);
  return links;
}

export function readingRoutes(id: string, readItems: readonly string[]) {
  const row = eventContractById.get(id);
  if (!row) return undefined;
  const links = readingLinks(id).filter(l => l.eventId !== id && eventContractById.has(l.eventId));
  const neighbors = chronologyNeighbors(id);
  const before = links.find(l => l.relation === 'cause') ?? links.find(l => l.relation === 'background');
  const after = id === 'event-red-cliffs' ? founding : id === 'event-anshi-rebellion' ? salt :
    links.find(l => l.relation === 'consequence') ??
    links.find(l => l.relation === 'sequence' && (eventContractById.get(l.eventId)?.time.sortKey ?? -Infinity) > (row.time.sortKey ?? Infinity));
  const unit = UNITS.find(u => u.id === row.topicStages[0]?.topicId);
  const valid = (target?: string) => target && target !== id && eventContractById.has(target) ? target : undefined;
  const previousId = valid(before?.eventId ?? neighbors?.previous?.id);
  const nextId = valid(after?.eventId ?? neighbors?.next?.id);
  const completed = new Set(readItems);
  const systemCandidates = unit?.eventIds.filter(key => key !== id && !completed.has(key) && eventContractById.has(key)) ?? [];
  const systemId = systemCandidates.find(key => key !== previousId && key !== nextId) ?? systemCandidates[0];
  return {
    before: previousId,
    beforeLabel: before?.relation === 'cause' ? '追溯起因' : before ? '了解背景' : '回看前序',
    beforeNote: before?.note,
    nextId,
    afterLabel: after?.relation === 'consequence' ? '结果与影响' : '继续历史',
    afterNote: after?.note,
    systemId,
    unit,
  };
}

// Continue the user's present line of reading. Skip already-read successors,
// ending safely on missing or cyclic related paths rather than restarting a topic.
export function unreadContinuation(id: string, readItems: readonly string[]) {
  const completed = new Set(readItems), seen = new Set<string>([id]);
  let cursor = id;
  for (let i = 0; i < 482; i++) {
    const nextId = readingRoutes(cursor, readItems)?.nextId;
    if (!nextId || seen.has(nextId)) return undefined;
    if (!completed.has(nextId)) return eventContractById.get(nextId)?.event;
    seen.add(nextId);
    cursor = nextId;
  }
  return undefined;
}

export function recentContinuation(recentItems: readonly string[], readItems: readonly string[]) {
  const id = recentItems.find(key => eventContractById.has(key));
  if (!id || !readItems.includes(id)) return undefined;
  return unreadContinuation(id, readItems);
}

