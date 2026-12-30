import { Pressable, Text, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { AppLink as Link } from '../navigation';
import { chronologicalPath } from '../data/chronology';
import { eventContractById } from '../data/eventContract';
import { periods } from '../data/timelinePeriods';
import { art, Artwork, ModuleTitle } from './ModuleUI';
import { OriginalFold } from './OriginalFold';
import { useProgress } from './LearningProgress';
import { useColors } from './AppUI';
import { QUIZ_QUESTIONS } from '../data/quiz';

export function MyHistory() {
  const c = useColors();
  const { fontScale, quiz } = useApp();
  const progress = useProgress();
  const stats = periods.map(period => ({ period, ...progress.counts(period.events.map(e => e.id)) }));
  const gaps = stats.filter(p => !p.read);
  const strongest = stats.filter(p => p.mastered).sort((a,b) => b.mastered / b.total - a.mastered / a.total)[0];
  const personMistakes=QUIZ_QUESTIONS.filter(q=>(q.kind==='person'||q.studyKind==='person')&&quiz[q.id]&&!quiz[q.id].lastCorrect).sort((a,b)=>quiz[b.id].day-quiz[a.id].day);
  const priorityPeriod=stats.filter(p=>p.read>0&&p.read<p.total).sort((a,b)=>(b.read/b.total)-(a.read/a.total))[0]??gaps[0];
  const small = { color: c.muted, fontSize: 13 * fontScale, lineHeight: 21 * fontScale };
  return <View>
    <OriginalFold title="分期学习地图" fontScale={fontScale} header={<View style={{flex:1,paddingTop:15,overflow:'hidden',borderRadius:15}}>
      <View style={{paddingHorizontal:16,gap:5}}>
        <ModuleTitle title="分期学习地图"/>
        <Text style={small}>各时期掌握状态 · {stats.filter(p=>p.read).length}/{stats.length} 个时期有阅读记录</Text>
      </View>
      <Artwork source={art.map} cover style={{width:'100%',height:56}}/>
    </View>}>
      <Text style={small}>深蓝为初步掌握，浅蓝为已读；阅读与掌握分别统计。点选时期查看各篇进度。</Text>
      {strongest && <Text style={small}>掌握比例最高 · {strongest.period.name} {strongest.mastered}/{strongest.total} 篇</Text>}
      { !!gaps.length && <Text style={small}>尚未阅读的时期 · {gaps.length} 个</Text>}
      {priorityPeriod && <Link href={{pathname:'/detail/[id]',params:{id:priorityPeriod.period.events.find(e=>!progress.status(e.id).read)?.id??priorityPeriod.period.events[0].id}}} style={{...small,color:c.green,minHeight:44,paddingVertical:12}}>继续补足 · {priorityPeriod.period.name}　›</Link>}
      <OriginalFold title={'人物知识错题 · '+personMistakes.length+' 道'} fontScale={fontScale}>
        <Text style={small}>根据实际人物题的最近一次作答提示回顾；未练习不代表未理解人物关系。</Text>
        {personMistakes.slice(0,6).map(q=><View key={q.id} style={{gap:4}}><Text style={{...small,color:c.ink}}>{q.question}</Text><Link href={{pathname:'/review',params:{relatedId:q.relatedId,mode:'mistakes'}}} style={{...small,color:c.accent,minHeight:44,paddingVertical:10}}>回练相关错题　›</Link></View>)}
        {!personMistakes.length&&<Text style={small}>暂无已记录的人物知识错题。</Text>}
      </OriginalFold>
      {stats.map(({ period, total, read, mastered }) => {
        return <View key={period.id}>
          <OriginalFold title={period.name + ' · 已读 ' + read + '/' + total} fontScale={fontScale}>
          <View style={{ gap: 6 }}>
            <Text style={small}>已读 {read} 篇 · 初步掌握 {mastered} 篇</Text>
            {period.events.map(event => {
              const s = progress.status(event.id);
              return <Link key={event.id} asChild href={{ pathname: '/detail/[id]', params: { id: event.id } }}>
                <Pressable style={{ paddingVertical: 10, borderBottomWidth: 1, borderColor: c.line }}>
                  <Text style={small}>{event.date} · {s.retained ? '长期记忆' : s.mastered ? '初步掌握' : s.read ? '已读' : '未读'}{s.due ? ' · 待复习' : ''}</Text>
                  <Text style={{ color: c.ink, fontSize: 15 * fontScale, lineHeight: 24 * fontScale }}>{event.title}　›</Text>
                </Pressable>
              </Link>;
            })}
          </View>
          </OriginalFold>
          <View style={{ backgroundColor: c.line, height: 8, borderRadius: 4, overflow: 'hidden' }}>
            <View style={{ height: 8, backgroundColor: c.accentSoft, width: (read / total * 100) + '%' }}>
              <View style={{ height: 8, backgroundColor: c.accent, width: (read ? mastered / read * 100 : 0) + '%' }}/>
            </View>
          </View>
        </View>;
      })}
    </OriginalFold>
  </View>;
}


export function SavedHistory() {
  const c = useColors();
  const { favorites, fontScale } = useApp();
  const saved = chronologicalPath.filter(row => favorites.includes(row.event.id));
  const small = { color: c.muted, fontSize: 13 * fontScale, lineHeight: 21 * fontScale };
  return <View>
    <OriginalFold icon="network" title={'我的时间轴 · 收藏史事 ' + saved.length + ' 篇'} fontScale={fontScale}>
      <Text style={small}>{saved.length ? '按起始年份或分期编排，点年份定位，点标题阅读。' : '在事件页点收藏，即可把史事加入时间轴。'}</Text>
      {saved.map(({ event, periodName }) => {
        const dated = eventContractById.get(event.id)?.time.range;
        return <View key={event.id} style={{ paddingLeft: 14, borderLeftWidth: 2, borderColor: c.line }}>
          {dated ? <Link href={{ pathname: '/history', params: { id: event.id } }}
            style={{ ...small, color: c.accent, paddingVertical: 10 }}>{event.date}　›</Link> :
            <Text style={small}>{periodName} · {event.date}</Text>}
          <Link href={{ pathname: '/detail/[id]', params: { id: event.id } }} style={{ color: c.ink, fontSize: 16 * fontScale, fontWeight: '700', paddingVertical: 10 }}>{event.title}　›</Link>
        </View>;
      })}
    </OriginalFold>
  </View>;
}
