import { ProgressSummary, EventProgress } from '../../components/LearningProgress';
import { uniqueEventIds, eventMemberships, periodMembershipCount, sharedEventIds } from '../../context/progress';
import { granularityPeriods, historicalGranularity, type HistoricalGranularity } from '../../data/historicalGranularity';
import { GranularityFilter, GranularityTag } from '../../components/Granularity';
import { periods } from '../../data/timelinePeriods';
import { sections as tangStages } from '../../data/suitang/stages';
import { springById } from '../../data/spring';
import { historicalTime } from '../../data/eventYears';
import { UNITS, unitHref } from '../../data/units';
import { Link } from 'expo-router';
import React, { useRef, useState } from 'react';
import { orderedUnits, recommendTopic } from '../../data/topicOrder';
import { Pressable, ScrollView, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { AppScreen, FavoriteButton, Pill, SearchAction, Tag, useColors } from '../../components/AppUI';
import { Icon, Landscape, serif } from '../../components/Ink';
import { useApp } from '../../context/AppContext';
import { findLibraryItem, nameOf, type Event } from '../../data/shiji';
import { recentReadingResume } from '../../data/readingResume';
import { WARRING_STATES } from '../../data/timeline';

const filters = [
  '全部',
  '先秦',
  '秦汉',
  '三国两晋',
  '南北朝',
  '隋唐五代',
  '宋辽夏金',
  '元明清',
  '近现代',
  '汉以后',
];
const springPeriods: [number, number, string][] = [
  [770, 695, '王室东迁与郑国崛起'],
  [694, 644, '齐桓公与诸侯会盟'],
  [643, 621, '宋晋争盟与秦晋交恶'],
  [620, 580, '楚国北上与晋楚争衡'],
  [579, 520, '弭兵与卿族执政'],
  [519, 476, '孔子周游与吴越争雄'],
];
function SpringTimeline({ events }: { events: Event[] }) {
  const c = useColors(),
    [open, setOpen] = useState<number | null>(() => springPeriods.findIndex(([from,to]) => events.some(e=>{const y=springById.get(e.id)?.year;return y!==undefined && y<=from && y>=to;})));
  return (
    <>
      {springPeriods.map(([from, to, title], i) => {
        const group = events.filter((e) => {
          const y = springById.get(e.id)?.year;
          return y && y <= from && y >= to;
        });
        if (!group.length) return null;
        return (
          <View key={from} style={{ gap: 9 }}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: open === i }}
              onPress={() => setOpen(i === open ? null : i)}
              style={{ padding: 14, gap: 6, borderRadius: 12, backgroundColor: c.greenSoft }}
            >
              <Text style={{ color: c.green, fontSize: 13 }}>
                前{from}—前{to}年　·　{group.length} 件
              </Text>
              <Text style={{ fontWeight: '700', fontSize: 16, lineHeight: 24, color: c.ink }}>
                {title}　{open === i ? '−' : '＋'}
              </Text><ProgressSummary ids={group.map(e=>e.id)}/>
            </Pressable>
            {open === i && group.map((e) => <TimelineEvent key={e.id} event={e} />)}
          </View>
        );
      })}
      {events.filter(e => { const y = springById.get(e.id)?.year; return !y || !springPeriods.some(([from, to]) => y <= from && y >= to); }).map(e => <TimelineEvent key={e.id} event={e} />)}
    </>
  );
}
function OtherStudyTimeline({ events, periodId }: { events: Event[]; periodId: string }) {
  const c = useColors();
  const unit = UNITS.find(u => u.eras.includes(periodId));
  const storyStages = unit?.stages ?? [];
  // Main chronology groups by ordered time ranges; thematic stages remain unchanged.
  // Boundaries are editorial grouping boundaries, not event dates.
  const boundaries = periodId === 'warring-states' ? [-Infinity,-355,-287] :
    periodId === 'sui-tang' ? [581,604,618,627,649,705,742,755,763,805,820,859] : undefined;
  const stages = periodId === 'sui-tang' ? tangStages : storyStages;
  const groupIndex = (event: Event) => {
    if (!boundaries) return stages.findIndex(stage => stage.keys.includes(event.id.slice(6)));
    const time = historicalTime(event).sortKey;
    if (time === undefined) return stages.findIndex(stage => stage.keys.includes(event.id.slice(6)));
    return Math.max(0,boundaries.filter(value=>value<=time).length - 1);
  };
  const groups = stages.map((stage,i)=>({
    title:stage.title, note:stage.note, events:events.filter(event=>groupIndex(event)===i),
  })).filter(group=>group.events.length);
  const covered = new Set(groups.flatMap(group=>group.events.map(event=>event.id)));
  const remaining = events.filter(event=>!covered.has(event.id));
  const [open, setOpen] = useState<number | null>(0);
  return <>
    {groups.map((group,i)=><View key={group.title} style={{gap:9}}>
      <Pressable accessibilityRole="button" accessibilityState={{expanded:open===i}}
        onPress={()=>setOpen(open===i?null:i)} style={{padding:14,gap:6,borderRadius:12,backgroundColor:c.greenSoft}}>
        <Text style={{color:c.green,fontSize:13}}>{group.events.length} 篇</Text>
        <Text style={{fontWeight:'700',fontSize:16,lineHeight:24,color:c.ink}}>{group.title} {open===i?'−':'＋'}</Text>
        <Text style={{color:c.muted,fontSize:12,lineHeight:20}}>{group.note}</Text><ProgressSummary ids={group.events.map(e=>e.id)}/>
      </Pressable>
      {open===i&&group.events.map(event=><TimelineEvent key={event.id} event={event}/>)}
    </View>)}
    {remaining.map(event=><TimelineEvent key={event.id} event={event}/>)}
  </>;
}
function TimelineEvent({ event }: { event: Event }) {
  const c = useColors();
  const { readItems, positions, adjustedPositions } = useApp();
  const read = readItems.includes(event.id);
  const section = read ? undefined : positions[event.id];
  const status = read ? '已读' : section !== undefined ? '读到第 ' + (section + 1) + ' 节' : adjustedPositions.includes(event.id) ? '可继续 · 目录已更新' : null;
  return (
    <View style={[s.entry, { borderColor: c.line }]}>
      <Link asChild href={{ pathname: '/detail/[id]', params: { id: event.id, ...(section !== undefined ? { section: String(section) } : {}) } }}>
        <Pressable style={{ flex: 1, paddingVertical: 15, gap: 5 }}>
          <Text style={{ color: c.accent, fontSize: 13, fontWeight: '600' }}>{event.date}</Text>
          {(status || historicalGranularity(event.id)) && <View style={{flexDirection:'row',flexWrap:'wrap',gap:6,alignItems:'center'}}>
            <GranularityTag id={event.id}/><EventProgress id={event.id} showReading={!status}/>
            {status && <Text style={{ color: c.green, fontSize: 12 }}>{status}</Text>}
          </View>}
          <Text style={[s.eventTitle, { color: c.ink }]}>{event.title}　›</Text>
          {event.id === 'event-zhou-start' && <Text style={{color:c.green}}>与商末牧野之战为同一事件 · 周初视角</Text>}
          {event.id === 'event-shang-start' && <Text style={{color:c.green}}>与夏末商汤代夏为同一事件 · 商初视角</Text>}
          <Text style={[s.small, { color: c.muted }]}>{event.summary}</Text>
          {(eventMemberships.get(event.id)?.length ?? 0)>1 && <Text style={{color:c.muted,fontSize:12}}>跨期关联 · {periods.filter(p=>eventMemberships.get(event.id)?.includes(p.id)).map(p=>p.name).join(' / ')}（同一篇）</Text>}
        </Pressable>
      </Link>
      <View style={{ paddingTop: 6 }}>
        <FavoriteButton id={event.id} size={18} />
      </View>
    </View>
  );
}

function PeriodRow({ period, expanded, onToggle, onLayout }: { period: (typeof periods)[number]; expanded: boolean; onToggle: () => void; onLayout: (event: LayoutChangeEvent) => void }) {
  const c = useColors();
  const accent = period.later ? c.green : c.accent;
  const { readItems } = useApp();
  const countRead = period.events.filter(({ id }) => readItems.includes(id)).length;
  const categorized = granularityPeriods.some(id => id === period.id);
  const [level, setLevel] = useState<HistoricalGranularity | 'all'>('all');
  const visibleEvents = categorized && level !== 'all' ? period.events.filter(e => historicalGranularity(e.id) === level) : period.events;
  return (
    <View style={s.row} onLayout={onLayout}>
      <View style={[s.rail, { borderColor: c.line }]}>
        <View style={[s.dot, { borderColor: accent, backgroundColor: expanded ? accent : c.background }]} />
      </View>
      <View style={[s.period, { backgroundColor: c.paper, borderColor: expanded ? accent : c.line }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={period.name + (expanded ? ' 收起' : ' 展开')}
          accessibilityState={{ expanded }}
          style={s.head}
          onPress={onToggle}
        >
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={[s.periodTitle, { color: c.ink }]}>{period.name}</Text>
            <Text style={{ fontSize: 13, color: accent }}>{period.range.split('（')[0]}</Text>
          </View>
          <Text style={{ fontSize: 12, color: c.muted }}>{countRead ? `已读 ${countRead}/${period.events.length} · 共 ` : ''}{period.events.length} 篇</Text>
          <Icon name={expanded ? 'up' : 'down'} size={17} color={accent} />
        </Pressable>
        {expanded && (
          <View style={{ paddingBottom: 10 }}><Text style={{color:c.muted,fontSize:12,paddingTop:8}}>当前筛选 {visibleEvents.length} 篇 · 含 {visibleEvents.filter(e=>(eventMemberships.get(e.id)?.length ?? 0)>1).length} 篇跨期关联 · 学习进度</Text><ProgressSummary ids={visibleEvents.map(e=>e.id)} />
            {UNITS.filter((u) => u.eras.includes(period.id)).map((u) => (
              <Link key={u.id} href={unitHref(u.id)} asChild>
                <Pressable
                  style={{
                    borderRadius: 10,
                    backgroundColor: c.greenSoft,
                    marginVertical: 4,
                    padding: 13,
                    gap: 6,
                  }}
                >
                  <Text style={{ fontSize: 15, fontWeight: '700', color: c.green }}>专题 · {u.title}　→</Text>
                  <Text style={{ fontSize: 13, color: c.muted, lineHeight: 20 }}>{u.question}</Text>
                </Pressable>
              </Link>
            ))}
            <View style={[s.note, { backgroundColor: c.paperAlt }]}>
              <Text style={[s.small, { color: c.ink }]}>{period.note}</Text>
              {'confidence' in period && (
                <Text style={[s.small, { color: accent }]}>{period.confidence}</Text>
              )}
              {'regimes' in period &&
                period.regimes.map((r) => (
                  <View key={r.name}>
                    <Text style={[s.small, { color: c.green, fontWeight: '700' }]}>
                      {r.name}　{r.range}
                    </Text>
                    {!!r.note && <Text style={[s.small, { color: c.muted }]}>{r.note}</Text>}
                  </View>
                ))}
            </View>
            {period.id === 'three-kingdoms' && (
              <Link
                style={StyleSheet.flatten([s.link, { color: c.accent }])}
                href={{ pathname: '/detail/[id]', params: { id: 'event-red-cliffs' } }}
              >
                前史 · 东汉建安十三年，赤壁之战　→
              </Link>
            )}
            {categorized && <GranularityFilter ids={period.events.map(e=>e.id)} active={level} onChange={setLevel}/>}
            {period.id === 'spring-autumn' ? (
              <SpringTimeline key={level} events={visibleEvents} />
            ) : (period.id==='western-zhou'||period.id==='warring-states'||period.id==='sui-tang') ? (
              <OtherStudyTimeline key={level} events={visibleEvents} periodId={period.id}/>
            ) : (
              visibleEvents.map((event) => (
                <React.Fragment key={event.id}>
                  {period.id === 'han-after-shiji' && event.date.startsWith('184') && (
                    <Tag tone="green">东汉末年 · 群雄并起</Tag>
                  )}
                  <TimelineEvent event={event} />
                </React.Fragment>
              ))
            )}
            {period.id === 'warring-states' && (
              <View style={s.note}>
                <Text style={{ color: c.ink, fontWeight: '700' }}>战国七雄 · 秦并六国</Text>
                {WARRING_STATES.map((w) => (
                  <Text style={[s.small, { color: c.muted }]} key={w.name}>
                    {w.date}　{w.name}　{w.note}
                  </Text>
                ))}
              </View>
            )}
            <Pressable
              accessibilityRole="button"
              onPress={onToggle}
              style={{ padding: 12, alignItems: 'center' }}
            >
              <Text style={{ color: accent }}>收起本期 ↑</Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

export default function TimelineScreen() {
  const c = useColors();
  const [filter, setFilter] = useState('全部');
  const { recentItems, readItems, positions, adjustedPositions } = useApp();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const offsets = useRef<Record<string, number>>({});
  const pending = useRef<string | null>(null);
  const recommendation = recommendTopic({ recentItems, readItems });
  const handleLayout = (id: string, e: LayoutChangeEvent) => {
    offsets.current[id] = e.nativeEvent.layout.y;
    if (pending.current === id) {
      pending.current = null;
      scrollRef.current?.scrollTo({ y: Math.max(0, offsets.current[id] - 12), animated: false });
    }
  };
  const toggle = (id: string) => {
    if (expandedId === id) { pending.current = id; setExpandedId(null); return; }
    pending.current = id;
    setExpandedId(id);
  };
  const resume = recentReadingResume({ recentItems, readItems, positions, adjustedPositions }, id => id.startsWith('event-') || !!findLibraryItem(id) && findLibraryItem(id)?.type === 'chapter');
  const last = resume && findLibraryItem(resume.id);
  const rows = periods.filter(
    (p) => filter === '全部' || p.filter === filter || (filter === '汉以后' && p.later),
  );
  return (
    <AppScreen scrollRef={scrollRef}>
      <View style={s.brand}>
        <View style={[s.seal, { backgroundColor: c.accent }]}>
          <Text style={{ fontFamily: serif, color: c.paper, fontSize: 21, fontWeight: '700' }}>史</Text>
        </View>
        <Text style={[s.title, { color: c.ink }]}>观史</Text>
        <SearchAction />
      </View>
      <Link href={unitHref(recommendation.unit.id)} asChild>
        <Pressable style={s.banner} accessibilityLabel={'进入' + recommendation.unit.title + '专题'}>
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            <Landscape />
            <View style={[StyleSheet.absoluteFill,{backgroundColor:'rgba(17,35,30,0.58)'}]} />
          </View>
          <Text style={s.kicker}>{recommendation.reason} · {recommendation.unit.range}</Text>
          <Text style={s.topic}>{recommendation.unit.title}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
            <Text style={{ fontSize: 13, color: '#F0DFB6', flex: 1 }}>{recommendation.stage ? "下一阅读阶段："+recommendation.stage.title : recommendation.unit.question}</Text>
            <Icon name="arrow" size={16} color="#F0DFB6" />
          </View>
        </Pressable>
      </Link>
      {!recentItems.length && !readItems.length && <View style={{marginTop:10,padding:12,borderRadius:12,backgroundColor:c.paper,borderColor:c.line,borderWidth:1,gap:5}}>
        <Text style={{fontWeight:'700',color:c.ink}}>第一次使用？从一段历史开始</Text>
        <Text style={{color:c.muted,lineHeight:22}}>沿时间线选事件，读完标记已读；答题复习巩固记忆。在“我的”保存学习记录备份，离线也可持续学习。</Text>
      </View>}
      {recommendation.eventId && <Link href={{pathname:"/detail/[id]",params:{id:recommendation.eventId}}} style={{color:c.green,minHeight:44,paddingVertical:10,lineHeight:23}}>继续未读：{nameOf(findLibraryItem(recommendation.eventId)!)} ›</Link>}<View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 9, marginBottom: 4 }}>
        <Link
          style={{ color: c.accent, minHeight: 44, paddingVertical: 10, flexShrink: 0, fontWeight: '700', paddingRight: 12 }}
          href="/topics"
        >
          全部专题 {UNITS.length} ›
        </Link>
        <ScrollView style={{ flex: 1, minWidth: 0 }} horizontal showsHorizontalScrollIndicator={false}>
          {orderedUnits
            .map((u) => (
              <Link key={u.id} asChild href={unitHref(u.id)}>
                <Pressable
                  style={{
                    paddingVertical: 12,
                    paddingHorizontal: 12,
                    marginRight: 8,
                    backgroundColor: c.paper,
                    borderRadius: 12,
                  }}
                >
                  <Text style={{ color: c.green, fontWeight: '600' }}>{u.title}</Text>
                </Pressable>
              </Link>
            ))}
        </ScrollView>
      </View>
      {last && resume && (
        <Link asChild href={{ pathname: '/detail/[id]', params: resume.params }}>
          <Pressable style={StyleSheet.flatten([s.resume, { borderColor: c.line }])}>
            <Icon name="chapters" color={c.green} size={18} />
            <View style={{flex:1,minWidth:0,gap:3}}>
              <Text style={{ color: c.muted, fontSize: 13 }}>{resume.valid && last.type === 'event' ? '继续第 ' + (positions[last.id] + 1) + ' 节' : resume.adjusted ? '内容已调整' : resume.label}</Text>
              <Text style={{ color: c.ink, fontWeight: '600' }}>{nameOf(last)}</Text>
            </View>
            <Icon name="arrow" color={c.accent} size={16} />
          </Pressable>
        </Link>
      )}
      <View style={s.labelLine}>
        <Text style={[s.periodTitle, { color: c.ink }]}>历史时间线</Text>
        <Text style={{ color: c.muted, fontSize: 12 }}>上古传说 — 1949 年</Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0 }}
        contentContainerStyle={{ paddingBottom: 10 }}
      >
        {filters.map((item) => (
          <Pill key={item} label={item} active={filter === item} onPress={() => { setFilter(item); setExpandedId(null); pending.current = null; }} />
        ))}
      </ScrollView>
      <Text style={{color:c.muted,fontSize:12,lineHeight:20}}>全库唯一 {uniqueEventIds.length} 篇 · {periods.length} 个时期合计 {periodMembershipCount} 篇次 · {sharedEventIds.length} 篇跨期关联（不重复计入全库）</Text><ProgressSummary ids={uniqueEventIds} explain />
      {filter!=='全部' && <View><Text style={{color:c.muted,fontSize:12}}>当前时期筛选 · 唯一篇数（跨期去重）</Text><ProgressSummary ids={rows.flatMap(p=>p.events.map(e=>e.id))}/></View>}
      {rows.map((period, i) => (
        <React.Fragment key={period.id}>
          {period.later && !rows[i - 1]?.later && (
            <Text style={[s.small, { color: c.green, marginVertical: 12 }]}>
              延伸阅读　·　《史记》记事下限之后
            </Text>
          )}
          <PeriodRow period={period} expanded={expandedId === period.id} onToggle={() => toggle(period.id)} onLayout={e => handleLayout(period.id, e)} />
        </React.Fragment>
      ))}
      <Text style={[s.small, { color: c.muted, marginTop: 12 }]}>
        约数和传说按各期说明阅读。并立政权的起止年份可能重叠。
      </Text>
    </AppScreen>
  );
}

const s = StyleSheet.create({
  brand: { flexDirection: 'row', alignItems: 'center', gap: 11, marginBottom: 15 },
  seal: { height: 34, width: 32, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: serif, fontWeight: '700', fontSize: 23, letterSpacing: 2, flex: 1 },
  banner: {
    backgroundColor: '#29483F',
    borderRadius: 17,
    overflow: 'hidden',
    padding: 19,
    minHeight: 126,
    justifyContent: 'center',
    gap: 7,
  },
  topic: { fontFamily: serif, fontSize: 26, letterSpacing: 2, fontWeight: '700', color: '#FFF7E7' },
  kicker: { fontSize: 11, color: '#F6E1B6', letterSpacing: 0.6 },
  labelLine: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'space-between',
    marginTop: 22,
    marginBottom: 13,
  },
  resume: { flexDirection: 'row', alignItems: 'center', gap: 9, minHeight: 46, paddingVertical:8, borderBottomWidth: 1 },
  row: { flexDirection: 'row', alignItems: 'stretch' },
  rail: { borderLeftWidth: 1, marginLeft: 6, width: 18 },
  dot: { width: 11, height: 11, borderRadius: 6, borderWidth: 2, marginLeft: -6, marginTop: 31 },
  period: { flex: 1, paddingHorizontal: 15, borderWidth: 1, borderRadius: 15, marginBottom: 10 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 76, paddingVertical: 12 },
  periodTitle: { fontFamily: serif, fontSize: 19, lineHeight: 25, fontWeight: '700', letterSpacing: 0.6 },
  eventTitle: { fontSize: 16, fontWeight: '700', lineHeight: 24 },
  small: { fontSize: 13, lineHeight: 22 },
  note: { padding: 12, borderRadius: 10, gap: 7, marginBottom: 12 },
  entry: { borderTopWidth: 1, flexDirection: 'row', alignItems: 'flex-start', marginRight: -6 },
  link: { fontSize: 13, lineHeight: 21, paddingVertical: 10, fontWeight: '600' },
});
