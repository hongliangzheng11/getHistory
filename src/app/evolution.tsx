import { useLocalSearchParams } from 'expo-router';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import { AppLink as Link } from '../navigation';
import { AppScreen, Card, SectionHeading, useColors } from '../components/AppUI';
import { Bar } from '../components/Reading';
import { OriginalFold } from '../components/OriginalFold';
import { useApp } from '../context/AppContext';
import { evolutionTracks, trackReadings, trackTimeline } from '../data/evolution';
import { auditCaution, readerSourceTitle } from '../data/contentAudit';
import { EventProgress } from '../components/LearningProgress';

export default function EvolutionScreen() {
  const { topic } = useLocalSearchParams<{ topic?: string }>();
  const c = useColors();
  const { fontScale, readItems } = useApp();
  const wide = useWindowDimensions().width >= 960;
  const track = evolutionTracks.find(t => t.title === topic);
  const body = { color: c.ink, fontSize: 16 * fontScale, lineHeight: 25 * fontScale };
  const muted = { color: c.muted, fontSize: 13 * fontScale, lineHeight: 21 * fontScale };
  const label = { ...muted, color: c.accent, fontWeight: '700' as const };
  const tracks = <View style={wide && {width:320}}>
    <SectionHeading title="跨朝代阅读"/>
    {evolutionTracks.map((t,index) => {
      const steps = trackReadings(t);
      const timeline = trackTimeline(t);
      const count = steps.filter(s => readItems.includes(s.row.id)).length;
      return <Link key={t.title} href={{ pathname: '/evolution', params: { topic: t.title } }} asChild>
        <Pressable accessibilityRole="link" style={({ pressed }) => ({
          backgroundColor: c.paper, borderColor: c.line, borderWidth: 1,
          borderRadius: 8, padding: 12, gap: 6, marginBottom: 8, opacity: pressed ? .75 : 1,
          borderLeftWidth: t===track?3:1, borderLeftColor:t===track?c.green:c.line,
        })}>
          <View style={{flexDirection:'row',gap:8,alignItems:'center'}}>
            <Text style={{color:c.green,backgroundColor:c.greenSoft,padding:5,borderRadius:4,fontWeight:'700'}}>{String(index+1).padStart(2,'0')}</Text>
            <Text style={{...body,flex:1,fontWeight:'700',color:c.green}}>{t.title}　›</Text>
          </View>
          <Text style={body}>{t.question}</Text>
          <Text style={muted}>{timeline[0].date} — {timeline.at(-1)!.date}</Text>
          <Text style={muted}>已读 {count}/{steps.length} 篇</Text>
          <View style={{ height: 4, borderRadius: 2, backgroundColor: c.line, overflow: 'hidden' }}>
            <View style={{ height: 4, width: count / steps.length * 100 + '%', borderRadius: 2, backgroundColor: c.accent }}/>
          </View>
        </Pressable>
      </Link>;
    })}
  </View>;
  if (!track && !wide) return <AppScreen><Bar title="文明演进" compact/>{tracks}</AppScreen>;
  const activeTrack = track ?? evolutionTracks[0];
  const readings = trackReadings(activeTrack);
  const timeline = trackTimeline(activeTrack);
  const count = readings.filter(s => readItems.includes(s.row.id)).length;
  return <AppScreen wide key={activeTrack.title}>
    <Bar title={wide?"文明演进":activeTrack.title} compact/>
    <View style={{flexDirection:wide?"row":"column",gap:20}}>
    {wide && tracks}
    <View style={{flex:1,minWidth:0}}>
    {wide && <SectionHeading title={activeTrack.title}/>}
    <Card style={{ gap: 10 }}>
      <Text style={{ ...body, color: c.green, fontWeight: '700', fontSize: 19 * fontScale, lineHeight: 28 * fontScale }}>{activeTrack.question}</Text>
      <Text style={body}>{activeTrack.overview}</Text>
      <View style={{ gap: 4, borderLeftWidth: 3, borderLeftColor: c.green, paddingLeft: 12 }}>
        <Text style={label}>对照要点</Text>
        <Text style={body}>{activeTrack.comparison}</Text>
      </View>
      <Text style={muted}>已读 {count}/{readings.length} 篇 · {timeline.length} 个代表节点</Text>
    </Card>
    <SectionHeading title="演进脉络"/>
    {timeline.map((node, index) => {
      const isArticle = node.kind === 'article';
      const key = isArticle ? node.row.id : 'supplement-' + index;
      const hasEvidence = (isArticle && node.claims.length > 0) || node.sources.length > 0;
      return <View key={key} style={{ flexDirection: 'row', alignItems: 'stretch', paddingTop: 4, gap: 10 }}>
        <View style={{ width: 16, alignItems: 'center' }}>
          <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: c.accent, marginTop: 16 }}/>
          {index < timeline.length - 1 && <View style={{ width: 1, flex: 1, backgroundColor: c.line, marginTop: 5 }}/>}
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Card style={{ gap: 10 }}>
            <Text style={label}>{node.date}</Text>
            <Text accessibilityRole="header" style={{ ...body, fontSize: 18 * fontScale, lineHeight: 26 * fontScale, fontWeight: '700' }}>{node.title}</Text>
            <Text style={{ ...body, color: c.green, fontWeight: '600' }}>{node.prompt}</Text>
            <View style={{ gap: 7 }}>
              <Text style={body}><Text style={{ fontWeight: '700' }}>制度或知识变化　</Text>{node.change}</Text>
              <Text style={{...body,borderTopWidth:1,borderColor:c.line,paddingTop:7}}><Text style={{ fontWeight: '700' }}>作用　</Text>{node.effect}</Text>
              <View style={{ borderTopWidth:1,borderColor:c.line,paddingTop:7 }}>
                <Text style={{ ...muted, color: c.ink }}><Text style={{ fontWeight: '700', color: c.accent }}>理解边界　</Text>{node.boundary}</Text>
              </View>
            </View>
            {hasEvidence && <OriginalFold flat title="史料依据" fontScale={fontScale}>
              {isArticle && node.claims.map(claim => (
                <View key={claim.id} style={{ gap: 5, borderBottomWidth: 1, borderColor: c.line, paddingBottom: 8 }}>
                  <Text style={body}>{claim.claim}</Text>
                  {!!auditCaution(claim.disposition) && <Text style={label}>{auditCaution(claim.disposition)}</Text>}
                  {claim.sources.map((source, j) => (
                    <Text key={j} style={muted}>{readerSourceTitle(source.title)}　{source.locator}</Text>
                  ))}
                </View>
              ))}
              {node.sources.map((source, j) => (
                <Text key={j} style={muted}>{readerSourceTitle(source.title)}　{source.locator}</Text>
              ))}
            </OriginalFold>}
            {isArticle ? <View style={{ gap: 6, borderTopWidth: 1, borderColor: c.line, paddingTop: 8 }}>
              <EventProgress id={node.row.id}/>
              <Link href={{ pathname: '/detail/[id]', params: { id: node.row.id, section: String(node.section) } }}
                style={{ ...body, color: c.green, fontWeight: '700', paddingVertical: 10 }}>读原文解读：{node.heading}　›</Link>
              {node.row.time.range && <Link href={{ pathname: '/history', params: { id: node.row.id } }}
                style={{ ...muted, color: c.accent, paddingVertical: 10 }}>在时间轴上查看　›</Link>}
            </View> : <Text style={muted}>史料补充节点</Text>}
          </Card>
        </View>
      </View>;
    })}
    <Text style={{...muted,marginTop:16}}>按代表时期排列，节点之间并不都构成直接因果。</Text>
    </View>
    </View>
  </AppScreen>;
}

