import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { AppLink as Link } from '../navigation';
import { useApp } from '../context/AppContext';
import { eventContractById } from '../data/eventContract';
import { articleAuditFor, readerSourceTitle } from '../data/contentAudit';
import { findLibraryItem, nameOf } from '../data/shiji';
import { Card, Pill, useColors } from './AppUI';
import { OriginalFold } from './OriginalFold';

const questions: Record<string, { stage: number; prompt: string; claimId: string }> = {
  'event-red-cliffs': { stage: 5, prompt: '诸葛亮出使柴桑之后，孙权怎样应对曹操南下？', claimId: 'qh-2' },
  'event-anshi-rebellion': { stage: 0, prompt: '安禄山起兵时，公开提出的理由是什么？', claimId: 'ts-1' },
  'event-three-jins': { stage: 1, prompt: '三家掌握了实际权力，谁又承认了他们的诸侯名分？', claimId: 'claim-1' },
};

export function EventPlayback({ id }: { id: string }) {
  return <EventPlaybackBody key={id} id={id}/>;
}

function EventPlaybackBody({ id }: { id: string }) {
  const c = useColors();
  const { fontScale } = useApp();
  const [index, setIndex] = useState(0);
  const [reveal, setReveal] = useState(false);
  const row = eventContractById.get(id);
  if (!row || row.article.chronology.length < 2) return null;
  const { chronology, milestones } = row.article;
  const [date, detail] = chronology[index];
  const linked = findLibraryItem(milestones?.[date]);
  const q = questions[id];
  const claim = q?.stage === index ? articleAuditFor(id)?.claims.find(x => x.id === q.claimId && x.disposition === 'verified') : undefined;
  const body = { color: c.ink, fontSize: 16 * fontScale, lineHeight: 26 * fontScale };
  const muted = { color: c.muted, fontSize: 13 * fontScale, lineHeight: 21 * fontScale };
  const choose = (next: number) => { setIndex(next); setReveal(false); };
  return <OriginalFold title={'事件推演 · ' + chronology.length + ' 步'} fontScale={fontScale}>
    <Text style={muted}>按原文编年及叙事顺序逐步阅读，不是假设情节，也不表示相邻节点必然存在因果关系。</Text>
    {!!row.article.timelineNote && <Text style={muted}>{row.article.timelineNote}</Text>}
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      {chronology.map(([label], i) => <Pill key={i} active={i === index} label={label} onPress={() => choose(i)}/>)}
    </ScrollView>
    <Card style={{ gap: 9 }}>
      <Text style={{ ...muted, color: c.accent }}>{index + 1} / {chronology.length} · {date}</Text>
      <Text style={body}>{detail}</Text>
      {linked && linked.id !== id && <Link href={{ pathname: '/detail/[id]', params: { id: linked.id } }}
        style={{ color: c.green, paddingVertical: 10 }}>{nameOf(linked)}　›</Link>}
      {claim && <View style={{ gap: 6, borderTopWidth: 1, borderColor: c.line, paddingTop: 10 }}>
        <Text style={{ ...body, color: c.green }}>{q.prompt}</Text>
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: reveal }} onPress={() => setReveal(!reveal)} style={{ minHeight: 44, justifyContent: 'center' }}>
          <Text style={{ color: c.accent, fontWeight: '700' }}>{reveal ? '收起依据' : '查看史料记载'}</Text>
        </Pressable>
        {reveal && <><Text style={body}>{claim.claim}</Text>
          {claim.sources.map((s,i) => <Text key={i} style={muted}>{readerSourceTitle(s.title)} · {s.locator}</Text>)}</>}
      </View>}
    </Card>
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      {index > 0 ? <Pill label="上一步" onPress={() => choose(index - 1)}/> : <View/>}
      {index + 1 < chronology.length ? <Pill label="下一步" active onPress={() => choose(index + 1)}/> :
        <Pill label="从头回看" onPress={() => choose(0)}/>}
    </View>
  </OriginalFold>;
}
