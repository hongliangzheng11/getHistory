import { Pressable, Text, View } from 'react-native';
import { AppLink as Link } from '../navigation';
import { useApp } from '../context/AppContext';
import { readingRoutes } from '../data/readingRoutes';
import { eventContractById } from '../data/eventContract';
import { unitHref } from '../data/units';
import { SectionHeading, useColors } from './AppUI';
import { practiceFor } from '../data/connectionPractice';
import { RecallExercise } from './RecallExercise';

export function ReadingChoices({ id }: { id: string }) {
  const c = useColors();
  const { fontScale, readItems } = useApp();
  const routes = readingRoutes(id, readItems);
  if (!routes) return null;
  const { before, beforeLabel, beforeNote, nextId, afterLabel, afterNote, systemId, unit } = routes;
  const choices = [
    { label: beforeLabel, target: before, note: beforeNote ?? '前一编年节点，不代表直接因果。' },
    { label: afterLabel, target: nextId, note: afterNote ?? '沿历史顺序继续阅读。' },
    { label: '系统学习 · ' + unit?.title, target: systemId === before || systemId === nextId ? undefined : systemId, note: '补足这一专题尚未阅读的篇目。' },
  ];
  return <View style={{ gap: 8 }}>
    <SectionHeading title="接下来想了解什么？"/>
    {choices.map(({ label, target, note }) => {
      const event = target && eventContractById.get(target)?.event;
      if (!event) return null;
      return <Link key={label} asChild href={{ pathname: '/detail/[id]', params: { id: event.id } }}>
        <Pressable style={{ padding: 13, borderRadius: 12, backgroundColor: c.paper, gap: 5 }}>
          <Text style={{ color: c.accent, fontSize: 13 * fontScale, lineHeight: 20 * fontScale }}>{label} · {event.date}{readItems.includes(event.id) ? ' · 已读' : ''}</Text>
          <Text style={{ color: c.ink, fontWeight: '700', fontSize: 16 * fontScale, lineHeight: 24 * fontScale }}>{event.title}　›</Text>
          <Text style={{ color: c.muted, fontSize: 13 * fontScale, lineHeight: 21 * fontScale }}>{note}</Text>
        </Pressable>
      </Link>;
    })}
    {unit && (!systemId || systemId === before || systemId === nextId) && <Link href={unitHref(unit.id)} style={{ color: c.green, paddingVertical: 12 }}>系统学习 · {unit.title}　›</Link>}
    {practiceFor(id).length > 0 && <Link href={{ pathname: '/review', params: { relatedId: id, practice: 'connections' } }}
      style={{ color: c.green, fontWeight: '700', paddingVertical: 12 }}>练习时间与关联　›</Link>}
    <RecallExercise id={id}/>
  </View>;
}

