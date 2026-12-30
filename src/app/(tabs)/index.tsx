import { DivisionComparison } from '../../components/DivisionComparison';
import { periodSnapshots } from '../../data/knowledgeSnapshots';
import { ProgressSummary, EventProgress } from '../../components/LearningProgress';
import { OriginalFold } from '../../components/OriginalFold';
import { uniqueEventIds, eventMemberships, periodMembershipCount, sharedEventIds } from '../../context/progress';
import { granularityPeriods, historicalGranularity, type HistoricalGranularity } from '../../data/historicalGranularity';
import { GranularityExplanation, GranularityFilter, GranularityTag } from '../../components/Granularity';
import { periods } from '../../data/timelinePeriods';
import { sections as tangStages } from '../../data/suitang/stages';
import { springById } from '../../data/spring';
import { historicalTime } from '../../data/eventYears';
import { UNITS, unitHref } from '../../data/units';
import { AppLink as Link } from '../../navigation';
import Svg, { Circle } from 'react-native-svg';
import React, { useRef, useState } from 'react';
import { orderedUnits, recommendTopic } from '../../data/topicOrder';
import { recentContinuation } from '../../data/readingRoutes';
import { Pressable, ScrollView, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { AppScreen, FavoriteButton, SearchAction, Tag, useColors } from '../../components/AppUI';
import { paperElevation } from '../../components/PaperArt';
import { art, Artwork, Meter, periodCovers } from '../../components/ModuleUI';
import { eventArticles } from '../../data/eventArticles';
import { tableRowCount } from '../../data/tables';
import { Icon, serif } from '../../components/Ink';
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
    { fontScale } = useApp(),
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
          <View key={from} style={s.stageGroup}>
            <Pressable
              accessibilityRole="button"
              testID="timeline-stage"
              accessibilityState={{ expanded: open === i }}
              onPress={() => setOpen(i === open ? null : i)}
              style={[s.stageHeader, { backgroundColor: c.paperAlt, borderColor: open === i ? c.accent + '55' : c.line }]}
            >
              <View style={s.stageTitleLine}>
                <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
                  <Text style={{ color: c.accent, fontSize: 12 * fontScale, lineHeight: 18 * fontScale }}>前{from}—前{to}年　·　{group.length} 件</Text>
                  <Text style={{ fontWeight: '700', fontSize: 16 * fontScale, lineHeight: 23 * fontScale, color: c.ink }}>{title}</Text>
                </View>
                <Icon name={open === i ? 'up' : 'down'} size={17} color={c.accent} />
              </View>
              <ProgressSummary ids={group.map(e=>e.id)}/>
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
  const { fontScale } = useApp();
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
    {groups.map((group,i)=><View key={group.title} style={s.stageGroup}>
      <Pressable accessibilityRole="button" testID="timeline-stage" accessibilityState={{expanded:open===i}}
        onPress={()=>setOpen(open===i?null:i)} style={[s.stageHeader,{backgroundColor:c.paperAlt,borderColor:open===i?c.accent+'55':c.line}]}>
        <View style={s.stageTitleLine}>
          <View style={{flex:1,minWidth:0,gap:4}}>
            <Text style={{color:c.accent,fontSize:12*fontScale,lineHeight:18*fontScale}}>{group.events.length} 篇</Text>
            <Text style={{fontWeight:'700',fontSize:16*fontScale,lineHeight:23*fontScale,color:c.ink}}>{group.title}</Text>
          </View>
          <Icon name={open===i?'up':'down'} size={17} color={c.accent}/>
        </View>
        <Text style={{color:c.muted,fontSize:12*fontScale,lineHeight:20*fontScale}}>{group.note}</Text><ProgressSummary ids={group.events.map(e=>e.id)}/>
      </Pressable>
      {open===i&&group.events.map(event=><TimelineEvent key={event.id} event={event}/>)}
    </View>)}
    {remaining.map(event=><TimelineEvent key={event.id} event={event}/>)}
  </>;
}
function TimelineEvent({ event }: { event: Event }) {
  const c = useColors();
  const { readItems, positions, adjustedPositions, fontScale } = useApp();
  const read = readItems.includes(event.id);
  const section = read ? undefined : positions[event.id];
  const status = read ? '已读' : section !== undefined ? '读到第 ' + (section + 1) + ' 节' : adjustedPositions.includes(event.id) ? '可继续 · 目录已更新' : null;
  return (
    <View testID="timeline-event" style={[s.entry, { borderColor: c.line }]}>
      <Link asChild href={{ pathname: '/detail/[id]', params: { id: event.id, ...(section !== undefined ? { section: String(section) } : {}) } }}>
        <Pressable style={s.eventLink}>
          <View style={s.eventMeta}>
            <Text style={{ color: c.accent, fontSize: 14 * fontScale, lineHeight: 21 * fontScale, fontWeight: '700' }}>{event.date}</Text>
            <GranularityTag id={event.id}/>
          </View>
          {(status || historicalGranularity(event.id)) && <View style={{flexDirection:'row',flexWrap:'wrap',gap:6,alignItems:'center'}}>
            <EventProgress id={event.id} showReading={!status}/>
            {status && <Text style={{ color: c.green, fontSize: 12 * fontScale }}>{status}</Text>}
          </View>}
          <Text style={[s.eventTitle, { color: c.ink, fontSize: 17 * fontScale, lineHeight: 25 * fontScale }]}>{event.title}　›</Text>
          {event.id === 'event-zhou-start' && <Text style={{color:c.green,fontSize:12*fontScale,lineHeight:19*fontScale}}>与商末牧野之战为同一事件 · 周初视角</Text>}
          {event.id === 'event-shang-start' && <Text style={{color:c.green,fontSize:12*fontScale,lineHeight:19*fontScale}}>与夏末商汤代夏为同一事件 · 商初视角</Text>}
          <Text style={{color:c.ink,fontSize:14*fontScale,lineHeight:23*fontScale}}>{event.summary}</Text>
          {(eventMemberships.get(event.id)?.length ?? 0)>1 && <Text style={{color:c.muted,fontSize:12*fontScale,lineHeight:19*fontScale}}>跨期关联 · {periods.filter(p=>eventMemberships.get(event.id)?.includes(p.id)).map(p=>p.name).join(' / ')}（同一篇）</Text>}
        </Pressable>
      </Link>
      <View style={s.eventBookmark}>
        <FavoriteButton id={event.id} size={19} />
      </View>
    </View>
  );
}

function PeriodRow({ period, expanded, onToggle, onLayout }: { period: (typeof periods)[number]; expanded: boolean; onToggle: () => void; onLayout: (event: LayoutChangeEvent) => void }) {
  const c = useColors();
  const accent = c.accent;
  const { readItems, fontScale } = useApp();
  const countRead = period.events.filter(({ id }) => readItems.includes(id)).length;

  const categorized = granularityPeriods.some(id => id === period.id);
  const [level, setLevel] = useState<HistoricalGranularity | 'all'>('all');
  const [showNote, setShowNote] = useState(false);
  const visibleEvents = categorized && level !== 'all' ? period.events.filter(e => historicalGranularity(e.id) === level) : period.events;
  const snapshots=expanded?periodSnapshots(period.id):[];
  const periodNote = (
    <View style={[s.note, { backgroundColor: c.paperAlt }]}>
              <Text style={[s.small, { color: c.ink, fontSize:13*fontScale,lineHeight:22*fontScale }]}>{period.note}</Text>
              {'confidence' in period && (
                <Text style={[s.small, { color: accent, fontSize:13*fontScale,lineHeight:22*fontScale }]}>{period.confidence}</Text>
              )}
              {'regimes' in period &&
                period.regimes.map((r) => (
                  <View key={r.name}>
                    <Text style={[s.small, { color: c.green, fontWeight: '700', fontSize:13*fontScale,lineHeight:22*fontScale }]}>
                      {r.name}　{r.range}
                    </Text>
                    {!!r.note && <Text style={[s.small, { color: c.muted, fontSize:13*fontScale,lineHeight:22*fontScale }]}>{r.note}</Text>}
                  </View>
                ))}
            </View>
  );
  return (
    <View testID={"timeline-period-"+period.id} style={s.row} onLayout={onLayout}>
      <View style={[s.period, { backgroundColor: c.paper, borderColor: expanded ? accent + '66' : c.line }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={period.name + (expanded ? ' 收起' : ' 展开')}
          accessibilityState={{ expanded }}
          style={[s.head, expanded && s.expandedHead]}
          onPress={onToggle}
        >
          <Icon name="index" color={c.gold} size={20}/>
          <View style={{ flex: 1, minWidth:0, gap:3 }}>
            <Text style={[s.periodTitle, { color: c.ink, fontSize: 20 * fontScale, lineHeight: 28 * fontScale }]}>{period.name}</Text>
            <View style={s.dateLine}><Text style={{ fontSize: 12 * fontScale, color: accent, lineHeight:19 * fontScale, flexShrink:1 }}>{period.range.split('（')[0]}</Text></View>
          </View>
          <Icon name={expanded ? 'up' : 'down'} size={17} color={accent} />
        </Pressable>
        <View style={{flexDirection:'row',flexWrap:'wrap',gap:6,marginBottom:10}}>
          {!expanded && period.events.slice(0,3).map(event => <Link key={event.id} asChild href={{pathname:'/detail/[id]',params:{id:event.id}}}>
            <Pressable style={{borderColor:c.line,borderWidth:1,borderRadius:20,paddingHorizontal:10,minHeight:44,justifyContent:'center',maxWidth:'100%'}}>
              <Text style={{color:c.ink,fontSize:12*fontScale,flexShrink:1}}>{event.title}</Text>
            </Pressable>
          </Link>)}
        </View>
        <View style={{flexDirection:'row',alignItems:'center',gap:10,marginBottom:10}}>
          <Icon name="chart" color={c.accent} size={18}/>
          <Text style={{fontSize:13*fontScale,color:c.ink}}>史事 {countRead}/{period.events.length} 篇</Text>
          <Meter value={countRead} total={period.events.length}/>
        </View>
        {!expanded && <Artwork source={periodCovers[period.id]} cover style={{width:'100%',height:105,borderBottomLeftRadius:16,borderBottomRightRadius:16}}/>}
        {expanded && (
          <View style={s.expandedBody}>
            <Pressable accessibilityRole="button" accessibilityState={{expanded:showNote}} onPress={()=>setShowNote(!showNote)} style={{minHeight:44,justifyContent:"center",paddingHorizontal:8}}>
              <Text style={{color:c.accent,fontSize:13*fontScale,lineHeight:20*fontScale,fontWeight:"600"}}>{showNote ? "收起时期说明 −" : "时期说明与纪年依据 ＋"}</Text>
            </Pressable>
            {showNote && periodNote}
            {UNITS.filter((u) => u.eras.includes(period.id)).map((u) => (
              <Link key={u.id} href={unitHref(u.id)} asChild>
                <Pressable style={StyleSheet.flatten([s.topicEntry, { backgroundColor: c.paperAlt }])}>
                  <View style={{flex:1,minWidth:0,gap:4}}>
                    <Text style={{ fontSize: 14 * fontScale, lineHeight: 21 * fontScale, fontWeight: '700', color: c.ink }}>专题 · {u.title}</Text>
                    <Text style={{ fontSize: 13 * fontScale, color: c.muted, lineHeight: 20 * fontScale }}>{u.question}</Text>
                  </View>
                  <Icon name="arrow" size={17} color={c.muted}/>
                </Pressable>
              </Link>
            ))}
            {period.id === 'three-kingdoms' && (
              <Link
                style={StyleSheet.flatten([s.link, { color: c.accent }])}
                href={{ pathname: '/detail/[id]', params: { id: 'event-red-cliffs' } }}
              >
                前史 · 东汉建安十三年，赤壁之战　→
              </Link>
            )}
            {!!snapshots.length&&<DivisionComparison snapshots={snapshots} testID={'period-comparison-'+period.id} title="同期局势" description="按确有资料的年份对照政治中心与相关史事" yearLabel="局势年份"/>}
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
                  <Text style={[s.small, { color: c.muted, fontSize:13*fontScale,lineHeight:22*fontScale }]} key={w.name}>
                    {w.date}　{w.name}　{w.note}
                  </Text>
                ))}
              </View>
            )}
            {visibleEvents.length === 0 && <View style={[s.emptyFilter,{borderColor:c.line}]}><Text style={{color:c.muted,fontSize:14*fontScale,lineHeight:22*fontScale}}>当前筛选暂无条目，可切换其他分类。</Text></View>}
            <View style={[s.periodDetails,{borderColor:c.line}]}>
              <Text style={{fontFamily:serif,color:c.ink,fontSize:16*fontScale,lineHeight:23*fontScale,fontWeight:'700'}}>本期学习进度</Text>
              <Text style={{color:c.muted,fontSize:12*fontScale,lineHeight:20*fontScale}}>当前显示 {visibleEvents.length} 篇</Text>
              <ProgressSummary ids={visibleEvents.map(e=>e.id)} />
              {categorized && <OriginalFold title="篇目说明"><GranularityExplanation ids={period.events.map(e=>e.id)} /><Text style={{color:c.muted,fontSize:12*fontScale,lineHeight:20*fontScale}}>当前含 {visibleEvents.filter(e=>(eventMemberships.get(e.id)?.length ?? 0)>1).length} 篇与其他时期相关的文章。</Text></OriginalFold>}
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={onToggle}
              style={[s.collapsePeriod,{borderColor:c.line}]}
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
  const [showIntro,setShowIntro] = useState(false);
  const { recentItems, readItems, positions, adjustedPositions, plan } = useApp();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const offsets = useRef<Record<string, number>>({});
  const pending = useRef<string | null>(null);
  const recommendation = recommendTopic({ recentItems, readItems });
  const continuation = recentContinuation(recentItems, readItems);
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
  const total = last?.type === 'event' ? eventArticles[last.id.slice(6)]?.sections.length :
    last?.type === 'chapter' ? tableRowCount(Number(last.number)) || last.classicalBlocks.length : 0;
  const completed = resume?.read ? total ?? 0 : resume?.valid ? Math.min(positions[resume.id]+1, total ?? 0) : 0;
  const readCount = uniqueEventIds.filter(id=>readItems.includes(id)).length;
  const readRatio = uniqueEventIds.length ? readCount / uniqueEventIds.length : 0;
  const readPercent = readRatio>0 && readRatio<0.01 ? (readRatio*100).toFixed(1) : String(Math.round(readRatio*100));
  const rows = periods.filter(
    (p) => filter === '全部' || p.filter === filter || (filter === '汉以后' && p.later),
  );
  return (
    <AppScreen scrollRef={scrollRef}>
      <View style={s.brand}>
        <Text style={[s.title, { color: c.ink }]}>观史</Text>
        <SearchAction />
      </View>
      <View style={[s.banner,{backgroundColor:c.paper,borderColor:c.line}]}>
        <Link href={continuation ? {pathname:'/detail/[id]',params:{id:continuation.id}} :
          last && resume ? {pathname:'/detail/[id]',params:resume.params} : unitHref(recommendation.unit.id)} asChild>
          <Pressable style={s.bannerMain} accessibilityLabel={continuation ? '继续历史：' + continuation.title : last ? '继续阅读 '+nameOf(last) : '进入' + recommendation.unit.title + '专题'}>
            <Text style={[s.kicker,{color:c.muted}]}>{continuation || last ? '继续上一条线索' : recommendation.reason}</Text>
            <Text style={[s.topic,{color:c.ink}]}>{continuation?.title ?? (last ? nameOf(last) : recommendation.unit.title)}
              <Text style={[s.bannerRange,{color:c.muted}]}>  {continuation?.date ?? (last?.type==='event' ? last.date : last?.type==='chapter' ? '卷'+last.number : recommendation.unit.range)}</Text>
            </Text>
            <Text style={{fontSize:14,lineHeight:22,color:c.muted}} numberOfLines={2}>{continuation?.summary ?? (last && last.type!=='person' ? last.summary : recommendation.unit.question)}</Text>
            <View style={{flexDirection:'row',alignItems:'center',gap:12,marginTop:5}}>
              {last && !continuation && total ? <>
                <Text style={{color:c.muted,fontSize:12}}>已读 {Math.round(100*completed/total)}%</Text>
                <Meter value={completed ?? 0} total={total}/>
              </> : <Text style={{flex:1,color:c.accent,fontSize:13}}>{continuation ? '接着读下一篇' : recommendation.stage ? '下一阅读阶段：'+recommendation.stage.title : recommendation.unit.title}</Text>}
              <Text style={{backgroundColor:c.accent,color:c.paper,paddingHorizontal:19,paddingVertical:9,borderRadius:20,fontWeight:'700'}}>{last || continuation ? '继续' : '开始阅读'}</Text>
            </View>
          </Pressable>
        </Link>
        {(continuation || recommendation.eventId || last) && <View style={[s.bannerFooter,{borderTopColor:c.line}]}>
          {(continuation || last) && <Link asChild href={unitHref(recommendation.unit.id)}>
            <Pressable style={s.bannerFootLink}>
              <Text style={[s.bannerFootText,{color:c.ink}]}><Text style={[s.bannerFootMuted,{color:c.muted}]}>系统专题 · </Text>{recommendation.unit.title} ›</Text>
              {recommendation.stage && <Text style={[s.bannerFootText,s.bannerFootMuted,{color:c.muted}]}>下一阅读阶段：{recommendation.stage.title}</Text>}
            </Pressable>
          </Link>}
          {recommendation.eventId && <Link asChild href={{pathname:"/detail/[id]",params:{id:recommendation.eventId}}}>
            <Pressable style={s.bannerFootLink}>
              <Text style={[s.bannerFootText,{color:c.ink}]}><Text style={[s.bannerFootMuted,{color:c.muted}]}>{continuation?'系统学习 · ':'继续未读：'}</Text>{nameOf(findLibraryItem(recommendation.eventId)!)} ›</Text>
            </Pressable>
          </Link>}
          {continuation && last && resume && (
            <Link asChild href={{ pathname:'/detail/[id]', params:resume.params }}>
              <Pressable style={s.bannerFootLink}>
                <Text style={[s.bannerFootText,s.bannerFootMuted,{color:c.muted}]}>{resume.valid && last.type === 'event' ? '继续第 ' + (positions[last.id] + 1) + ' 节' : resume.adjusted ? '内容已调整' : resume.label}</Text><Text style={[s.bannerFootText,{color:c.ink}]}>{nameOf(last)} ›</Text>
              </Pressable>
            </Link>
          )}
        </View>}
      </View>
      <View style={s.filterLine}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[s.filterRail]} contentContainerStyle={{alignItems:'center',paddingHorizontal:4}}>
          {filters.map((item)=>(
            <Pressable key={item} accessibilityRole="button" accessibilityState={{selected:filter===item}} onPress={()=>{setFilter(item);setExpandedId(null);pending.current=null;}} style={[s.eraFilter,{backgroundColor:filter===item?c.accent:c.paper}]}>
              <Text style={{color:filter===item?c.paper:c.ink,fontSize:12,fontWeight:filter===item?'700':'500'}}>{item}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <View accessibilityLabel={readPercent+'% 已读'} style={s.readGauge}>
          <Svg width={22} height={22} viewBox="0 0 24 24">
            <Circle cx={12} cy={12} r={9} stroke={c.line} strokeWidth={3} fill="none"/>
            <Circle cx={12} cy={12} r={9} stroke={c.accent} strokeWidth={3} strokeLinecap="round" fill="none" strokeDasharray={[56.55,56.55]} strokeDashoffset={56.55*(1-readRatio)}/>
          </Svg>
          <View><Text style={{color:c.accent,fontSize:12,fontWeight:'700'}}>{readPercent}%</Text><Text style={{color:c.muted,fontSize:10}}>已读</Text></View>
        </View>
      </View>
      <Link href="/history" asChild>
        <Pressable style={{backgroundColor:c.paper,padding:16,borderRadius:16,flexDirection:'row',alignItems:'center',gap:8,marginBottom:14,...paperElevation}}>
          <View style={{flex:1,gap:5}}>
            <Text style={[s.periodTitle,{color:c.ink}]}>历史全景</Text>
            <Text style={{fontSize:13,color:c.muted,lineHeight:20}}>缩放时间轴，查看同期局势</Text>
          </View>
          <Artwork source={art.eras} style={{width:'54%',height:44}}/>
        </Pressable>
      </Link>
      <View style={s.labelLine}>
        <Text style={[s.periodTitle, { color: c.ink }]}>历史时间线</Text>
        <Text style={{ color: c.muted, fontSize: 12 }}>上古传说 — 1949 年 · {uniqueEventIds.length} 篇</Text>
      </View>
      <View style={s.topicStrip}>
        <Link style={{color:c.accent,minHeight:44,paddingVertical:12,flexShrink:0,fontWeight:'700',paddingRight:12}} href="/topics">
          全部专题 {UNITS.length} ›
        </Link>
        <ScrollView style={{flex:1,minWidth:0}} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{alignItems:'center'}}>
          {orderedUnits.map(u=>(
            <Link key={u.id} asChild href={unitHref(u.id)}>
              <Pressable style={StyleSheet.flatten([s.topicChip,{backgroundColor:c.paperAlt,borderColor:c.line}])}>
                <Text style={{color:c.ink,fontSize:13,fontWeight:'500'}}>{u.title}</Text>
              </Pressable>
            </Link>
          ))}
        </ScrollView>
      </View>
      {!recentItems.length && !readItems.length && <View style={[s.intro,{borderColor:c.line}]}>
        <Pressable accessibilityRole="button" accessibilityState={{expanded:showIntro}} onPress={()=>setShowIntro(v=>!v)} style={s.introButton}>
          <Text style={{fontSize:12,color:c.accent,fontWeight:'600',flex:1}}>第一次使用？从一段历史开始</Text>
          <Icon name={showIntro?'up':'down'} size={15} color={c.accent}/>
        </Pressable>
        {showIntro && <View style={{gap:6,paddingBottom:8}}>
          <Text style={{color:c.muted,lineHeight:22}}>选择学习方式，或直接向下自由浏览。之后随时可以调整，不需要先设置计划。</Text>
          <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>
            <Link href={{pathname:'/plan',params:{topic:'all'}}} style={{color:c.green,minHeight:44,paddingVertical:12}}>通史学习　›</Link>
            <Link href={{pathname:'/plan',params:{topic:'interest'}}} style={{color:c.green,minHeight:44,paddingVertical:12}}>兴趣探索　›</Link>
            <Link href="/topics" style={{color:c.green,minHeight:44,paddingVertical:12}}>专题学习　›</Link>
            <Link href="/plan" style={{color:c.green,minHeight:44,paddingVertical:12}}>每日学习　›</Link>
            <Link href="/practice" style={{color:c.green,minHeight:44,paddingVertical:12}}>复习巩固　›</Link>
          </View>
        </View>}
      </View>}
      {plan && <Link href="/plan" asChild><Pressable style={{minHeight:44,paddingVertical:10,paddingHorizontal:12,gap:4,marginTop:8,backgroundColor:c.paperAlt,borderRadius:10}}>
        <Text style={{color:c.green,fontSize:14,fontWeight:'700'}}>今日学习　›</Text>
        <Text style={{color:c.muted,fontSize:12}}>本期已读 {plan.ids.filter(id=>readItems.includes(id)).length}/{plan.ids.length} 篇</Text>
      </Pressable></Link>}
      {filter!=='全部' && <View><Text style={{color:c.muted,fontSize:12}}>当前时期学习进度</Text><ProgressSummary ids={rows.flatMap(p=>p.events.map(e=>e.id))}/></View>}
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
      <View style={[s.studySummary,{borderColor:c.line,backgroundColor:c.paper}]}>
        <Text style={{color:c.ink,fontFamily:serif,fontWeight:'700',fontSize:16}}>历史学习概览</Text>
        <Text style={{color:c.muted,fontSize:11,lineHeight:16}}>共 {uniqueEventIds.length} 篇历史文章 · {periods.length} 个时期</Text>
        <ProgressSummary ids={uniqueEventIds} explain countNote={'各时期共收录 '+periodMembershipCount+' 篇次，其中 '+sharedEventIds.length+' 篇与其他时期相关。同一文章仅计一次；同一史事的不同视角可分别学习。'} />
      </View>
      <Text style={[s.small, { color: c.muted, marginTop: 12 }]}>
        约数和传说按各期说明阅读。并立政权的起止年份可能重叠。
      </Text>
    </AppScreen>
  );
}

const s = StyleSheet.create({
  brand:{flexDirection:'row',alignItems:'center',gap:9,marginBottom:10},

  title:{fontFamily:serif,fontWeight:'700',fontSize:29,letterSpacing:1,flex:1},
  banner:{borderRadius:16,marginBottom:13,...paperElevation},
  bannerMain:{paddingHorizontal:16,paddingTop:18,paddingBottom:12,gap:4,minHeight:125,justifyContent:'center'},
  kicker:{fontSize:11,fontWeight:'600',lineHeight:17},
  bannerRange:{fontSize:13,lineHeight:20,fontWeight:'400'},
  topic:{fontFamily:serif,fontSize:22,letterSpacing:0.5,fontWeight:'700',lineHeight:31},
  bannerFooter:{flexDirection:'row',flexWrap:'wrap',alignItems:'stretch',marginHorizontal:15,borderTopWidth:StyleSheet.hairlineWidth},
  bannerFootLink:{minHeight:44,flexGrow:1,flexBasis:130,justifyContent:'center',paddingVertical:9,paddingRight:7},
  bannerFootText:{fontSize:12,fontWeight:'600',lineHeight:18},
  bannerFootMuted:{fontWeight:'400'},
  topicStrip:{flexDirection:'row',alignItems:'center',marginTop:12,marginBottom:2},
  topicChip:{borderWidth:1,borderRadius:24,paddingHorizontal:14,paddingVertical:11,minHeight:44,marginRight:8,justifyContent:'center'},
  intro:{borderBottomWidth:StyleSheet.hairlineWidth},
  introButton:{flexDirection:'row',alignItems:'center',gap:8,minHeight:44,justifyContent:'space-between'},
  labelLine:{flexDirection:'row',alignItems:'baseline',flexWrap:'wrap',gap:5,justifyContent:'space-between',marginTop:13,marginBottom:8},
  filterLine:{flexDirection:'row',alignItems:'center',gap:8,marginBottom:14},
  filterRail:{flex:1,minWidth:0,borderRadius:24},
  readGauge:{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:3,flexShrink:0},
  eraFilter:{minHeight:44,justifyContent:'center',paddingHorizontal:12,borderRadius:24,marginRight:6,marginVertical:1},
  studySummary:{borderWidth:StyleSheet.hairlineWidth,borderRadius:12,paddingHorizontal:12,paddingTop:10,paddingBottom:3,gap:5,marginTop:12},
  row:{flexDirection:'row',alignItems:'stretch'},
  period:{flex:1,minWidth:0,paddingHorizontal:16,borderRadius:16,marginBottom:14,...paperElevation},
  head:{flexDirection:'row',alignItems:'center',gap:8,minHeight:64,paddingVertical:10},
  expandedHead:{minHeight:78,paddingTop:14,paddingBottom:17},
  dateLine:{flexDirection:'row',flexWrap:'wrap',alignItems:'center',gap:4},
  periodTitle:{fontFamily:serif,fontSize:17,lineHeight:23,fontWeight:'700',letterSpacing:0.2},
  expandedBody:{paddingBottom:7},
  topicEntry:{minHeight:58,borderRadius:10,paddingHorizontal:12,paddingVertical:12,flexDirection:'row',alignItems:'center',gap:10,marginBottom:9},
  stageGroup:{marginTop:10,gap:2},
  stageHeader:{padding:12,gap:6,borderWidth:StyleSheet.hairlineWidth,borderRadius:10,minHeight:44},
  stageTitleLine:{flexDirection:'row',alignItems:'center',gap:8},
  eventTitle:{fontFamily:serif,fontSize:17,fontWeight:'700',lineHeight:25},
  small:{fontSize:13,lineHeight:22},
  note:{padding:11,borderRadius:9,gap:7,marginBottom:7},
  entry:{position:'relative',borderTopWidth:StyleSheet.hairlineWidth},
  eventLink:{paddingVertical:15,gap:7,minHeight:44},
  eventMeta:{flexDirection:'row',flexWrap:'wrap',alignItems:'center',minHeight:26,gap:7,marginRight:43},
  eventBookmark:{position:'absolute',right:-4,top:7},
  periodDetails:{borderTopWidth:StyleSheet.hairlineWidth,paddingTop:15,marginTop:5,gap:8},
  emptyFilter:{minHeight:70,borderTopWidth:StyleSheet.hairlineWidth,justifyContent:'center'},
  collapsePeriod:{minHeight:44,padding:12,alignItems:'center',borderTopWidth:StyleSheet.hairlineWidth},
  link:{fontSize:13,lineHeight:21,paddingVertical:10,fontWeight:'600'},
});
