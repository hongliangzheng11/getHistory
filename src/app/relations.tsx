import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { AppLink as Link } from '../navigation';
import { AppScreen, Card, Pill, SearchField, SectionHeading, useColors } from '../components/AppUI';
import { Bar } from '../components/Reading';
import { EvidenceDetails } from '../components/EvidenceDetails';
import { OriginalFold } from '../components/OriginalFold';
import { useApp } from '../context/AppContext';
import { PEOPLE, findLibraryItem } from '../data/shiji';
import { eventContractById } from '../data/eventContract';
import { RelationNetwork } from '../components/RelationNetwork';
import { relationHistory } from '../data/relationHistory';
import { readerSourceTitle, auditCaution, type AuditSource } from '../data/contentAudit';
import { canonicalPersonId } from '../data/personIdentity';

function RelationSources({ sources }: { sources: readonly AuditSource[] }) {
  const c = useColors(), { fontScale } = useApp();
  const muted = { color: c.muted, fontSize: 13 * fontScale, lineHeight: 21 * fontScale };
  return <View style={{ gap: 10 }}>
    {sources.map((source,i) => <View key={i} style={{ gap: 4 }}>
      <Text selectable style={{ ...muted, color: c.ink, fontWeight: '600' }}>{readerSourceTitle(source.title)}</Text>
      <Text selectable style={muted}>{source.locator}</Text>
      {!!source.quote && <Text selectable style={muted}>原文：{source.quote}</Text>}
      {source.chapterId && <Link href={{ pathname: '/detail/[id]', params: { id: source.chapterId, original: '1', ...(source.anchor ? { q: source.anchor } : {}) } }}
        style={{ color: c.green, fontSize: 14 * fontScale, lineHeight: 22 * fontScale, minHeight: 44, paddingVertical: 10 }}>查看原典　›</Link>}
    </View>)}
  </View>;
}

function RelationsReader({ id, peer }: { id: string; peer?: string }) {
  const root = findLibraryItem(id);
  const c = useColors();
  const { fontScale } = useApp();
  const rows = useMemo(() => relationHistory(id), [id]);
  const wide = useWindowDimensions().width >= 960;
  const [switching, setSwitching] = useState(false);
  const [query, setQuery] = useState("");
  const candidates = query.trim() ? PEOPLE.filter(person => person.id !== id && [person.name, person.courtesy, ...(person.aliases ?? [])].some(name=>name?.includes(query.trim()))).slice(0, 8) : [];
  const [category, setCategory] = useState('全部');
  const [current, select] = useState(peer);
  const groupOf = (row: (typeof rows)[number]) => row.audit?.contextOnly ? '仅史事关联' : row.category;
  const groups = [...new Set(rows.map(groupOf))];
  const visible = rows.filter(r => category === '全部' || groupOf(r) === category);
  const chosen = visible.find(r => r.id === current) ?? visible[0];
  const other = chosen ? findLibraryItem(chosen.id) : undefined;
  const text = { color: c.ink, fontSize: 15 * fontScale, lineHeight: 24 * fontScale };
  const muted = { color: c.muted, fontSize: 13 * fontScale, lineHeight: 21 * fontScale };
  const action = { color: c.green, fontSize: 14 * fontScale, lineHeight: 23 * fontScale, minHeight: 44, paddingVertical: 10 };
  const heading = <>
    <Bar title={root?.type === "person" ? root.name + " · 关系网" : "人物关系网"} compact action={
      <Pressable accessibilityRole="button" accessibilityState={{expanded:switching}} onPress={()=>setSwitching(!switching)}
        style={{minHeight:44,minWidth:72,justifyContent:"center",paddingHorizontal:7}}>
        <Text style={{color:c.accent,fontWeight:"700",fontSize:13}}>切换人物</Text>
      </Pressable>}/>
    {switching && <View style={{paddingVertical:8,gap:4}}>
      <SearchField label="查找中心人物" placeholder="输入姓名或别称" value={query} onChangeText={setQuery} onClear={()=>setQuery("")}/>
      <View style={{flexDirection:"row",flexWrap:"wrap",gap:8}}>
        {candidates.map(person => <Link key={person.id} href={{pathname:"/relations",params:{id:person.id}}} style={action}>{person.name}　›</Link>)}
      </View>
      {!!query.trim() && !candidates.length && <Text style={muted}>没有找到匹配人物。</Text>}
    </View>}
  </>;
  if (root?.type !== 'person' || !chosen || other?.type !== 'person') return <AppScreen>
    {heading}
    <Text style={muted}>暂无可展示的已收录人物关系。</Text>
  </AppScreen>;
  const audit = chosen.audit;
  const caution = audit ? auditCaution(audit.disposition) : null;
  const contextOnly = !!audit?.contextOnly;
  return <AppScreen wide>
    {heading}
    <View style={{flexDirection:wide?"row":"column",gap:wide?20:8}}>
    <View style={wide && {width:"46%",minWidth:0}}>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{flexGrow:0}} contentContainerStyle={{ gap: 3 }}>
      {['全部', ...groups].map(key => <Pill key={key} label={key} active={key === category} onPress={() => {
        setCategory(key);
        if (key !== '全部' && chosen && groupOf(chosen) !== key) select(undefined);
      }}/>)}
    </ScrollView>
    <Card style={{ gap: 8 }}>
      <Text style={muted}>选择人物查看关系与史事 · {visible.length} 位</Text>
      <RelationNetwork root={root.name} rows={visible} selected={chosen.id} onSelect={select} fontScale={fontScale}/>
      {rows.some(row => row.audit?.contextOnly) && <Text style={muted}>“仅史事关联”不表示有直接交往证据。</Text>}
    </Card>
    </View>
    <View key={chosen.id} testID="relation-selected-panel" style={{ gap: 8, flex:wide?1:undefined, minWidth:0 }}>
      <SectionHeading title={root.name + '与' + other.name} note={contextOnly ? '仅史事关联' : chosen.category}/>
      <Text style={text}>{chosen.label}</Text>
      {contextOnly && <Text style={{ ...muted, color: c.accent }}>这组人物可用于理解同一史事背景，目前没有足够材料确认两人直接交往。</Text>}
      {caution && <Text testID="relation-caution" style={{ ...muted, color: c.accent }}>{caution}{audit?.readerNote ? ' · '+audit.readerNote : ''}</Text>}
      {!!chosen.changes.length ? <>
        <SectionHeading title="关系的时间脉络" note={chosen.changes.length + ' 个阶段'}/>
        <Text style={muted}>日期是相关史事的年代范围；最早一条已收录记录并不等于两人初次相识。</Text>
        {chosen.changes.map(({ event, time, label, summary, sources, sectionTitle }, index) => {
          const contract = eventContractById.get(event.id);
          const section = contract?.sectionRefs.find(ref => ref.title === sectionTitle)?.index;
          const note = time.confidence === 'approximate' ? '纪年约略' : time.confidence === 'undetermined' ? '纪年未定' : time.confidence === 'traditional' ? '传统叙事' : '';
          return <View key={event.id + index} testID="relation-history-phase" style={{ paddingLeft: 12, borderLeftWidth: 2, borderColor: c.green, gap: 5 }}>
            <Text style={{ ...muted, color: c.accent }}>{event.date} · {label}{note ? ' · '+note : ''}</Text>
            <Text style={text}>{summary}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              <Link href={{ pathname: '/detail/[id]', params: { id: event.id, ...(section !== undefined ? { section: String(section) } : {}) } }}
                style={action}>{event.title}　›</Link>
              {time.range && <Link href={{ pathname: '/history', params: { id: event.id } }}
                style={{ ...action, color: c.accent }}>时间轴　›</Link>}
            </View>
            <OriginalFold title="本阶段史料出处" fontScale={fontScale}>
              <RelationSources sources={sources}/>
            </OriginalFold>
          </View>;
        })}
      </> : <Text testID="relation-no-dated-phase" style={muted}>暂未整理出可定位的关系阶段，不从生卒年或关联篇目推断交往时间。</Text>}
      {audit ? <Card style={{ gap: 7 }}>
        <Text style={{ ...text, fontWeight: '700' }}>现有史料记载</Text>
        <Text style={text}>{audit.claim}</Text>
        {[audit.context, audit.change, audit.impact].filter(value => value && value !== audit.claim).map((value,i) =>
          <Text key={i} style={text}>{value}</Text>)}
        {!!audit.sources.length && <OriginalFold title="关系史料出处" fontScale={fontScale}>
          <RelationSources sources={audit.sources}/>
        </OriginalFold>}
      </Card> : <EvidenceDetails evidence={chosen.evidence}/>}
      {!!chosen.shared.length && <OriginalFold key={'shared-'+chosen.id} title={'共同关联的史事 · ' + chosen.shared.length + ' 篇'} fontScale={fontScale}>
        <Text style={muted}>两人均见于这些篇目的关联名单，但同篇出现不等于相识、共同参与或有直接联系；具体角色以正文记载为准。</Text>
        {chosen.shared.map(row => <Link key={row.id} href={{ pathname: '/detail/[id]', params: { id: row.id } }}
          style={action}>{row.event.date} · {row.event.title}　›</Link>)}
      </OriginalFold>}
      <Link href={{ pathname: '/detail/[id]', params: { id: other.id } }} asChild>
        <Pressable style={{ backgroundColor: c.greenSoft, minHeight: 48, padding: 14, borderRadius: 12 }}>
          <Text style={{ ...text, color: c.green, fontWeight: '700' }}>查看{other.name}的生平与关系　›</Text>
        </Pressable>
      </Link>
      <Link href={{ pathname: '/relations', params: { id: other.id } }} asChild>
        <Pressable style={{ backgroundColor: c.paper, borderWidth: 1, borderColor: c.line, minHeight: 48, padding: 14, borderRadius: 12 }}>
          <Text style={{ ...text, color: c.green, fontWeight: '600' }}>以{other.name}为中心继续探索　›</Text>
        </Pressable>
      </Link>
    </View>
    </View>
  </AppScreen>;
}

export default function RelationsScreen() {
  const { id, peer } = useLocalSearchParams<{ id?: string; peer?: string }>();
  const subject = canonicalPersonId(typeof id === 'string' ? id : '');
  const initialPeer = typeof peer === 'string' ? canonicalPersonId(peer) : undefined;
  return <RelationsReader key={subject + '|' + (initialPeer ?? '')} id={subject} peer={initialPeer}/>;
}

