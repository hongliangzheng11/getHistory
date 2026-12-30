import { qinHanCalendarNote } from '../data/timelineReadings';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { AppLink as Link } from '../navigation';
import { AppScreen, Card, Pill, SectionHeading, useColors } from '../components/AppUI';
import { Bar } from '../components/Reading';
import { serif } from '../components/Ink';
import { HistoryRuler } from '../components/HistoryRuler';
import { DivisionComparison } from '../components/DivisionComparison';
import { OriginalFold } from '../components/OriginalFold';
import { useApp } from '../context/AppContext';
import { axisWindow, calendarYear, coordinate, firstYear, historyAt, lastYear, parseYear, periodBands, scales, undatedEvents, yearLabel } from '../data/historyAxis';
import { periods } from '../data/timelinePeriods';
import { eventContractById, type EventContract } from '../data/eventContract';
import { granularityMeta } from '../data/historicalGranularity';
import { topicFrames } from '../data/topics/atlas';
import { NoteEditor } from '../components/PersonalNotes';
import { YearAtlas } from '../components/YearAtlas';
import { WorldComparison } from '../components/WorldComparison';
import { findLibraryItem } from '../data/shiji';

function EventList({ rows, onLocate }: { rows: EventContract[]; onLocate?: (year: number) => void }) {
  const c = useColors();
  const { fontScale, readItems } = useApp();
  return <View style={{ gap: 6 }}>
    {rows.map(row => {
      const anchor = row.id.slice(6);
      const mapTopic = !onLocate && row.topicStages.find(stage =>
        topicFrames[stage.topicId]?.some(frame => frame.spots.some(([, slug]) => slug === anchor)))?.topicId;
      return <View key={row.id} style={{ backgroundColor: c.paper, borderRadius: 12, flexDirection: 'row', alignItems: 'center' }}>
        {onLocate && row.time.range && <Pressable accessibilityRole="button" accessibilityLabel={'定位' + row.event.title}
          style={{ paddingHorizontal: 10, minHeight: 50, justifyContent: 'center' }} onPress={() => onLocate(row.time.range![0])}>
          <Text style={{ color: c.accent, fontWeight: '700' }}>{yearLabel(row.time.range[0])}</Text>
        </Pressable>}
        <Link href={{ pathname: '/detail/[id]', params: { id: row.id } }} asChild>
          <Pressable style={{ flex: 1, padding: 12, gap: 4, minHeight: 50 }}>
            <Text style={{ color: c.muted, fontSize: 12 * fontScale, lineHeight: 19 * fontScale }}>
              {row.event.date} · {granularityMeta[row.level].label}{readItems.includes(row.id) ? ' · 已读' : ''}
            </Text>
            <Text style={{ color: c.ink, fontSize: 15 * fontScale, lineHeight: 23 * fontScale, fontWeight: '600' }}>{row.event.title}　›</Text>
          </Pressable>
        </Link>
        {mapTopic && <Link href={{ pathname: '/unit', params: { topic: mapTopic, view: mapTopic === 'tang' ? 'early-map' : 'map', anchor } }}
          style={{ color: c.green, paddingHorizontal: 12, paddingVertical: 16, fontWeight: '600' }}>地名图</Link>}
      </View>;
    })}
  </View>;
}

export default function HistoryScreen() {
  const { id, year: requested } = useLocalSearchParams<{ id?: string; year?: string }>();
  const c = useColors();
  const { fontScale } = useApp();
  const wide = useWindowDimensions().width >= 960;
  const initial = parseYear(requested ?? '') ?? eventContractById.get(id ?? '')?.time.range?.[0];
  const [year, setYear] = useState(initial ?? 208);
  const [level, setLevel] = useState(initial ? 2 : 0);
  const [input, setInput] = useState('');
  const [error, setError] = useState(false);
  const at = historyAt(year);
  const people = [...new Set(at.events.flatMap(row => row.personIds))].map(findLibraryItem);
  const window = axisWindow(year, level);
  const nearby = window.visible.filter(d => d.start > window.center || d.end < window.center);
  const previous = nearby.filter(d => d.end < window.center).at(-1);
  const next = nearby.find(d => d.start > window.center);
  const change = (value: number, scale: number) => {
    setYear(value);
    setLevel(scale);
    setInput('');
    setError(false);
  };
  const locate = () => {
    const value = parseYear(input);
    if (value === undefined) setError(true);
    else change(value, 2);
  };
  const muted = { color: c.muted, fontSize: 13 * fontScale, lineHeight: 21 * fontScale };
  return <AppScreen wide>
    <Bar title="历史全景" compact/>
    <View style={{flexDirection:wide ? "row" : "column", gap:wide ? 20 : 8}}>
    <View style={wide && {flex:1,minWidth:0}}>
    <Card style={{ gap: 10, padding: 12 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 4 }}>
        <Text testID="history-year" style={{ color: c.accent, fontFamily: serif, fontSize: 20, fontWeight: '700' }}>{yearLabel(year)}</Text>
        <View style={{ flexDirection: 'row' }}>
          {scales.map((scale, index) => <Pill compact key={scale.label} label={scale.label} active={level === index} onPress={() => change(year, index)}/>)}
        </View>
      </View>
      <HistoryRuler year={year} level={level} onChange={change}/>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 3 }}>
        <Pill compact label="‹ 上一节点" onPress={() => change(calendarYear(previous?.start ?? Math.max(firstYear, coordinate(year) - scales[level].step)), level)}/>
        <TextInput accessibilityLabel="输入年份" placeholder="年份" placeholderTextColor={c.muted}
          value={input} onChangeText={text => { setInput(text); setError(false); }} onSubmitEditing={locate}
          returnKeyType="go" maxLength={10} style={{ color: c.ink, flex: 1, minWidth: 0, minHeight:44, paddingHorizontal: 6, backgroundColor: c.paperAlt, borderRadius: 8, fontSize: 14 }}/>
        <Pill compact label="定位" onPress={locate}/>
        <Pill compact label="下一节点 ›" onPress={() => change(calendarYear(next?.start ?? Math.min(coordinate(lastYear), coordinate(year) + scales[level].step)), level)}/>
      </View>
      {error && <Text style={{ ...muted, color: c.accent }}>请输入前3300年至1949年之间的年份，公元纪年没有 0 年。</Text>}
    </Card>
    <SectionHeading title="这一年的史事" note={at.events.length + " 篇"}/>
    {at.events.length ? <EventList rows={at.events}/> : <Text style={muted}>这一年暂无可定位的文章，可从附近节点继续阅读。</Text>}
    <SectionHeading title="历史同一刻" note={at.periods.map(p => p.name).join(' · ')}/>
    {at.readings.length > 0 && <Card style={{ gap: 6 }}>
      <Text style={{ color: c.ink, fontWeight: '700', fontSize: 16 * fontScale }}>按纪年继续读</Text>
      {(year === -207 || year === -206) && <Text style={muted}>{qinHanCalendarNote}</Text>}
      {at.readings.map(reading => <Link key={reading.id} asChild href={{ pathname: '/detail/[id]', params: {
        id: reading.eventId,
        ...(reading.text ? { reading: reading.id } : reading.section !== undefined ? { section: String(reading.section) } : {}),
      } }}>
        <Pressable style={{ minHeight: 48, borderTopWidth: 1, borderColor: c.line, paddingVertical: 8 }}>
          <Text style={muted}>{reading.date}</Text>
          <Text style={{ color: c.green, fontWeight: '700', lineHeight: 24 * fontScale }}>{reading.title} ›</Text>
        </Pressable>
      </Link>)}
    </Card>}
    </View>
    <View style={wide && {width:"42%",minWidth:0}}>
    <YearAtlas year={year} onYear={value => change(value, 2)}/>
    <WorldComparison year={year} onYear={value => change(value, 2)}/>
    {(at.regimes.length > 0 || at.openRegimes.length > 0) && <Card style={{ gap: 7 }}>
      <Text style={{color:c.ink,fontWeight:"700"}}>同期政权</Text>
      {[...at.regimes, ...at.openRegimes].map(b => <View key={b.name} style={{ gap: 3 }}>
        <Text style={{ color: c.green, fontWeight: '700', fontSize: 15 * fontScale }}>{b.name} · {b.range}</Text>
        {b.note && <Text style={muted}>{b.note}</Text>}
      </View>)}
      <Text style={muted}>按政权纪年列出，交接年可能同时列出前后政权。仅有起年的条目按所属分期展示。</Text>
    </Card>}
    {at.snapshots.length > 0 && <DivisionComparison key={year} snapshots={at.snapshots} title="同期局势" description="与所选年份重叠的史料截面"/>}
    </View>
    </View>
    <NoteEditor key={'note-' + year} noteKey={'year/' + year} label="年份笔记"/>
    {people.length > 0 && <OriginalFold title={'关联人物 · ' + people.length + ' 位'}>
      <Text style={muted}>来自这一年所列篇目的关联名单，包含背景人物。</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {people.map(person => person?.type === 'person' && <Link key={person.id} href={{ pathname: '/detail/[id]', params: { id: person.id } }}
          style={{ color: c.green, padding: 12, backgroundColor: c.greenSoft, borderRadius: 8 }}>{person.name}　›</Link>)}
      </View>
    </OriginalFold>}
    {level === 0 ? <OriginalFold title="分期与跨度">
      {periodBands.map(b => <Pressable key={b.name} onPress={() => change(calendarYear(b.start), 1)} style={{ paddingVertical: 10, gap: 4 }}>
        <Text style={{ color: c.green, fontWeight: '700' }}>{b.name} · {b.range}　›</Text>
        <Text style={muted}>{b.uncertain ? '约' : ''}{b.end - b.start} 年 · 按起止年份之差计算</Text>
        <Text style={muted}>{b.note}</Text>
      </Pressable>)}
    </OriginalFold> : <View style={{ gap: 8 }}>
      <SectionHeading title={level === 1 ? '附近重大节点' : '附近史事'} note={nearby.length + ' 篇'}/>
      <Text style={muted}>点年份移动时间轴，点标题阅读。</Text>
      <EventList rows={nearby.map(d => d.row)} onLocate={value => change(value, level)}/>
    </View>}
    <OriginalFold title={'按时期阅读 · 年份未定 ' + undatedEvents.length + ' 篇'}>
      {periods.map(p => {
        const rows = undatedEvents.filter(row => row.primaryPeriodId === p.id);
        return rows.length ? <OriginalFold key={p.id} title={p.name + ' · ' + rows.length + ' 篇'}><EventList rows={rows}/></OriginalFold> : null;
      })}
    </OriginalFold>
  </AppScreen>;
}
