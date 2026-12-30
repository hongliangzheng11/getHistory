import { TimelineReadingCard } from './TimelineReadingCard';
import { qinHanCalendarNote, timelineReadings } from '../data/timelineReadings';
import { HongmenFigure } from './HongmenFigure';
import { TangGallery } from './TangGallery';
import { KnowledgePath } from './KnowledgePath';
import { EventPlayback } from './EventPlayback';
import { ReadingChoices } from './ReadingChoices';
import { eventContractById } from '../data/eventContract';
import { articleAuditFor, auditCaution } from '../data/contentAudit';
import { sectionCredibility } from '../data/credibility';
import { DivisionComparison } from './DivisionComparison';
import { eventSnapshots } from '../data/knowledgeSnapshots';
import { AppLink as Link } from '../navigation';
import { useEffect, useRef, useState } from 'react';
import { Pressable, Text, View, type LayoutChangeEvent } from 'react-native';
import { useApp } from '../context/AppContext';
import { findLibraryItem } from '../data/shiji';
import type { EventTarget } from '../data/search';
import { Mark } from './Reading';
import { ChronologyNav } from './ChronologyNav';
import { eventArticles } from '../data/eventArticles';
import { SectionHeading, useColors } from './AppUI';

type Props = { eventId: string; target: EventTarget; scrollTo: (y: number) => void };

export function EventArticle({ eventId, target, scrollTo }: Props) {
  const c = useColors();
  const { fontScale, positions, adjustedPositions, setPosition, readItems, toggleRead } = useApp();
  const article = eventArticles[eventId];
  const id = 'event-' + eventId;
  const done = readItems.includes(id);
  const readings = timelineReadings.filter(reading => reading.eventId === id);
  const focusedReading = readings.find(reading => reading.id === target.reading && reading.text);
  const transitionYear = eventId === 'entry' ? '-207' : eventId === 'hongmen' ? '-206' : undefined;
  const comparison=eventSnapshots(id);
  const cautions = [...new Set(articleAuditFor(id)?.claims.map(claim => auditCaution(claim.disposition)).filter(Boolean))];
  const { sections, chronology, next: onward } = article;
  const requested = Number(target.section);
  const validSection = Number.isInteger(requested) && !!sections[requested];
  const row = Number(target.node);
  const paragraph = Number(target.paragraph);
  const [open, setOpen] = useState<number | null>(validSection ? requested : 0);
  const resume = positions[id];
  const offsets = useRef(new Map<string, number>());
  const pending = useRef<string[] | null>(
    validSection
      ? sections[requested].paragraphs[paragraph]
        ? ['s' + requested, 'p' + requested + '-' + paragraph]
        : ['s' + requested]
      : focusedReading ? ['reading-' + focusedReading.id] : !article.outlineOnly && chronology[row] ? ['n' + row] : null,
  );
  useEffect(() => {
    if (validSection) setPosition(id, requested);
  }, [validSection, requested, id, setPosition]);

  // Each key records its offset from the enclosing View. Reopening a section
  // remeasures its header after the previous section has collapsed.
  function jumpWhenReady() {
    const keys = pending.current;
    if (!keys) return;
    let y = 0;
    for (const key of ['article', ...keys]) {
      const top = offsets.current.get(key);
      if (top === undefined) return;
      y += top;
    }
    pending.current = null;
    scrollTo(Math.max(0, y - 12));
  }
  function measure(key: string, e: LayoutChangeEvent) {
    offsets.current.set(key, e.nativeEvent.layout.y);
    if (pending.current) requestAnimationFrame(jumpWhenReady);
  }
  function jump(key: string) {
    pending.current = [key];
    jumpWhenReady();
  }
  function show(index: number) {
    const key = 's' + index;
    if (open === index) {
      setPosition(id, index);
      jump(key);
      return;
    }
    offsets.current.delete(key);
    pending.current = [key];
    setOpen(index);
    setPosition(id, index);
  }
  const body = { color: c.ink, fontSize: 16 * fontScale, lineHeight: 30 * fontScale };
  return <View onLayout={e => measure('article', e)} style={{ gap: 13 }}>
    <View style={{ padding: 16, borderRadius: 13, backgroundColor: c.greenSoft, gap: 8 }}>
      <Text style={{ color: c.green, fontWeight: '700', fontSize: 17 }}>先看全局</Text>
      {!!cautions.length && <Text style={{ color: c.accent, fontSize: 13 * fontScale, lineHeight: 21 * fontScale }}>部分结论 · {cautions.join(' · ')}　详见本文依据</Text>}
      {article.outlineOnly ? chronology.map(([label, line]) => (
        <View key={label} style={{ flexDirection: 'row', gap: 10, alignItems: 'baseline' }}>
          <Text style={{ color: c.accent, fontWeight: '700' }}><Mark text={label} query={target.q} /></Text>
          <Text style={[body, { flex: 1, lineHeight: 25 * fontScale }]}><Mark text={line} query={target.q} /></Text>
        </View>
      )) : <Text style={body}><Mark text={article.overview} query={target.q} /></Text>}
      {!article.outlineOnly && (
        <Pressable accessibilityRole="button" onPress={() => jump('timeline')} style={{ minHeight: 44, justifyContent: 'center' }}>
          <Text style={{ color: c.green, fontWeight: '700' }}>查看事件顺序　·　{chronology.length} 个节点　↓</Text>
        </Pressable>
      )}
      {!done && adjustedPositions.includes(id) && !validSection && <Pressable accessibilityRole="button" onPress={() => show(0)} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text style={{ color: c.accent, lineHeight: 23 }}>内容已调整，请重新选择小节 · 从第一节读起　›</Text>
      </Pressable>}
      {!done && resume > 0 && sections[resume] && resume !== open && !validSection && (
        <Pressable accessibilityRole="button" onPress={() => show(resume)} style={{ minHeight: 44, justifyContent: 'center' }}>
          <Text style={{ color: c.accent, lineHeight: 23 }}>接着读第 {resume + 1} 节　·　{sections[resume].title}　›</Text>
        </Pressable>
      )}
    </View>
    {eventId === 'hongmen' && <HongmenFigure />}
    <TangGallery itemId={id} />
    {transitionYear && <Text style={{ color: c.muted, fontSize: 13 * fontScale, lineHeight: 22 * fontScale }}>{qinHanCalendarNote}</Text>}
    {(transitionYear || eventContractById.get(id)?.time.range) && <Link href={{ pathname: '/history', params: { id, ...(transitionYear ? { year: transitionYear } : {}) } }}
      style={{ color: c.green, fontWeight: '700', paddingVertical: 12 }}>在时间轴上查看本篇　›</Link>}
    {readings.some(reading => reading.text) && <SectionHeading title="补读史事" />}
    {readings.filter(reading => reading.text).map(reading => <View key={reading.id} onLayout={e => measure('reading-' + reading.id, e)}>
      <TimelineReadingCard reading={reading} />
    </View>)}
    {comparison&&<DivisionComparison key={id} snapshots={comparison.snapshots} initialIndex={comparison.initialIndex} testID="event-comparison" currentEventId={id} title={comparison.hasOverlap?'同期局势':'前后时期对照'} description={comparison.description} yearLabel="局势年份" yearRoles={comparison.yearRoles}/>}
    <KnowledgePath id={id}/>
    <EventPlayback id={id}/>
    <Link href={{ pathname: '/ask', params: { id } }} style={{ color: c.green, paddingVertical: 12, fontWeight: '700' }}>向史料提问　›</Link>
    <SectionHeading title={eventId === 'diamond' ? '读懂这件经卷' : '按过程阅读'} note={`${sections.length}节 · 点标题展开`} />
    {sections.map((section, index) => <View key={section.title + (open === index ? '-open' : '')} onLayout={e => measure('s' + index, e)} style={{ backgroundColor: c.paper, borderRadius: 14, borderWidth: 1, borderColor: c.line, overflow: 'hidden' }}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open === index }} onPress={() => open === index ? setOpen(null) : show(index)} style={{ minHeight: 56, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 9 }}>
        <Text style={{ color: c.accent, fontWeight: '700' }}>{String(index + 1).padStart(2, '0')}</Text>
        <Text style={{ color: c.ink, fontWeight: '700', fontSize: 17, flex: 1 }}><Mark text={section.title} query={target.q} /></Text>
        <Text style={{ color: c.green }}>{open === index ? '−' : '＋'}</Text>
      </Pressable>
      {open === index && <>
        {!!sectionCredibility(id,section.title).length && <Text testID="section-credibility" style={{color:c.accent,fontSize:13*fontScale,lineHeight:21*fontScale,paddingHorizontal:15,paddingBottom:12}}>本节部分结论 · {sectionCredibility(id,section.title).join(' · ')}</Text>}
        {section.paragraphs.map((p, j) => (
          <Text key={j} onLayout={e => measure('p' + index + '-' + j, e)} selectable style={[body, { paddingHorizontal: 15, marginBottom: 15 }]}>
            <Mark text={p} query={target.q} />
          </Text>
        ))}
        <View style={{ flexDirection: 'row', borderTopWidth: 1, borderColor: c.line, paddingHorizontal: 15 }}>
          {!!index && (
            <Pressable accessibilityRole="button" onPress={() => show(index - 1)} style={{ minHeight: 48, justifyContent: 'center', paddingRight: 12 }}>
              <Text style={{ color: c.muted }}>‹ 上一节</Text>
            </Pressable>
          )}
          <Pressable
            accessibilityRole="button"
            onPress={() => index + 1 < sections.length ? show(index + 1) : toggleRead(id)}
            style={{ flex: 1, minHeight: 48, paddingVertical: 10, justifyContent: 'center' }}
          >
            <Text style={{ color: c.green, textAlign: 'right', fontWeight: '600', lineHeight: 23 }}>
              {index + 1 < sections.length ? '下一节 · ' + sections[index + 1].title + '　›' : done ? '已读完 · 取消标记' : '标记本篇已读完'}
            </Text>
          </Pressable>
        </View>
      </>}
    </View>)}
    {done && <ReadingChoices id={id}/>}
    {!article.outlineOnly && (
      <>
        <View onLayout={e => measure('timeline', e)}>
          <SectionHeading title="事件顺序" note={article.timelineNote ?? '按史料叙事排列'} />
          <Pressable accessibilityRole="button" style={{ minHeight: 44, justifyContent: 'center' }} onPress={() => show(open ?? 0)}>
            <Text style={{ color: c.green, fontWeight: '600' }}>↑　回到正文第 {(open ?? 0) + 1} 节</Text>
          </Pressable>
        </View>
          {chronology.map(([date, description], index) => {
            const linked = findLibraryItem(article.milestones?.[date]);
            return (
              <View key={date + index} onLayout={e => measure('n' + index, e)} style={{ backgroundColor: c.paper, padding: 13, borderRadius: 10, gap: 6 }}>
                <Text style={{ color: c.accent, fontWeight: '700' }}><Mark text={date} query={target.q} /></Text>
                <Text style={body}><Mark text={description} query={target.q} /></Text>
                {linked && linked.type !== 'chapter' && (
                  <Link preserveProfile href={{ pathname: '/detail/[id]', params: { id: linked.id } }}
                    style={{ color: c.green, fontWeight: '600', paddingVertical: 12, lineHeight: 22 }}>
                    {linked.type === 'person' ? '读传记 · ' + linked.name : linked.title}　›
                  </Link>
                )}
              </View>
            );
          })}
      </>
    )}
    <ChronologyNav id={id}/>
    {onward.length > 0 && <SectionHeading title="关联研读" note="不以时间先后排列" />}
    {onward.map(([title, id]) => <Link key={id} href={{ pathname: '/detail/[id]', params: { id } }} asChild><Pressable style={{ backgroundColor: c.greenSoft, padding: 15, minHeight: 48, borderRadius: 10 }}><Text style={{ color: c.green, fontWeight: '700' }}>{title}　›</Text></Pressable></Link>)}
  </View>;
}
