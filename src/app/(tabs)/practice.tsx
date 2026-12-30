import { paperElevation } from '../../components/PaperArt';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { AppLink as Link } from '../../navigation';
import { AppScreen, PageHeading, SectionHeading, Pill, Card, useColors } from '../../components/AppUI';
import { Icon, serif } from '../../components/Ink';
import { art, Artwork, Shortcuts, Meter } from '../../components/ModuleUI';
import { uniqueEventIds } from '../../context/progress';
import { orderedUnits } from '../../data/topicOrder';
import { planProgress } from '../../context/studyPlan';
import { planReview } from '../../context/learning';

import { EventProgress, WeakArticleReview, useProgress } from '../../components/LearningProgress';
import { useApp, useLocalDay } from '../../context/AppContext';
import { eventContractById, eventContracts } from '../../data/eventContract';
import { periods } from '../../data/timelinePeriods';
import { articleAuditFor } from '../../data/contentAudit';
import { OriginalFold } from '../../components/OriginalFold';
import { practiceFor } from '../../data/connectionPractice';
import { RecallExercise } from '../../components/RecallExercise';
import { StudyInsights } from '../../components/StudyInsights';
import { pilots, stages } from '../../data/pilot';
import { nextStage, availableDay } from '../../context/pilotState';


const librarySkills = ['时间定位','时间排序','同期判断','因果分析','地图定位','主动回忆'] as const;
type LibrarySkill = typeof librarySkills[number];
const practiceRoute: Record<Exclude<LibrarySkill,'主动回忆'>, string> = {
  时间定位:'date', 时间排序:'sequence', 同期判断:'concurrent', 因果分析:'cause', 地图定位:'map',
};

function PracticeLibrary() {
  const c = useColors();
  const { fontScale } = useApp();
  const [open, setOpen] = useState(false);
  const [skill, setSkill] = useState<LibrarySkill>('时间排序');
  const [period, setPeriod] = useState('all');
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(12);
  const rows = useMemo(() => {
    const q = query.trim();
    return eventContracts.filter(row => {
      if (period !== 'all' && !row.periodIds.includes(period)) return false;
      if (q && !row.event.title.includes(q) && !row.event.date.includes(q)) return false;
      if (skill === '主动回忆') return !!articleAuditFor(row.id)?.claims.some(claim => claim.disposition === 'verified' && claim.sources.length);
      return practiceFor(row.id).some(question => question.skill === skill);
    });
  },[skill,period,query]);
  const body = { color:c.ink,fontSize:15*fontScale,lineHeight:24*fontScale };
  const note = { color:c.muted,fontSize:13*fontScale,lineHeight:21*fontScale };
  const reset = () => setLimit(12);
  const tools = [
    require('../../../assets/images/guanshi/skill0.webp'),
    require('../../../assets/images/guanshi/skill1.webp'),
    require('../../../assets/images/guanshi/skill2.webp'),
    require('../../../assets/images/guanshi/skill3.webp'),
    require('../../../assets/images/guanshi/skill4.webp'),
  ];
  return <>
    <SectionHeading title="专项练习"/>
    <Shortcuts items={tools.map((image,i) => ({
      image, label: librarySkills[i], action: () => { setSkill(librarySkills[i]); reset(); setOpen(true); },
    }))}/>
    <OriginalFold open={open} onChange={setOpen} title="按题型与时期查找练习" fontScale={fontScale}>
    <View testID="practice-library" style={{gap:8}}>
      <View style={{flexDirection:'row',flexWrap:'wrap'}}>
        {librarySkills.map(value => <Pill key={value} label={value} active={value===skill} onPress={()=>{setSkill(value);reset();}}/>)}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {[{id:'all',name:'全部时期'}, ...periods].map(value => <Pill key={value.id} label={value.name}
          active={period===value.id} onPress={()=>{setPeriod(value.id);reset();}}/>)}
      </ScrollView>
      <TextInput accessibilityLabel="查找练习文章" value={query} onChangeText={value=>{setQuery(value);reset();}}
        placeholder="按标题或纪年查找" placeholderTextColor={c.muted}
        style={{...body,minHeight:44,backgroundColor:c.paperAlt,borderRadius:8,paddingHorizontal:12}}/>
      <Text style={note}>{skill} · {rows.length} 篇可练习。{skill==='主动回忆'?'自己作答，对照史料，不计作机器判分。':'未核实的精确年代、因果及地点不自动出题。'}</Text>
      {rows.slice(0,limit).map(row => <View key={row.id} style={{gap:4,paddingVertical:8,borderBottomWidth:1,borderColor:c.line}}>
        <Text style={note}>{row.event.date}</Text>
        {skill==='主动回忆' ? <>
          <Text style={{...body,fontWeight:'700'}}>{row.event.title}</Text>
          <RecallExercise id={row.id}/>
        </> : <Link href={{pathname:'/review',params:{relatedId:row.id,practice:practiceRoute[skill]}}}
          style={{...body,color:c.green,fontWeight:'700',paddingVertical:10}}>{row.event.title}　›</Link>}
      </View>)}
      {!rows.length && <Text style={note}>当前筛选没有可核资料的这一类练习，试试其他时期或题型。</Text>}
      {rows.length>limit && <Pill label="显示更多练习" onPress={()=>setLimit(limit+12)}/>}
    </View>
  </OriginalFold></>;
}

export default function PracticeScreen() {
  const c = useColors();
  const today = useLocalDay();
  const app = useApp();
  const { recentItems, readItems, fontScale, plan, recall, pilot } = app;
  const progress = plan && planProgress(plan, readItems, today);
  const {read,mastered} = useProgress().counts(uniqueEventIds);
  const attempts = Object.values(app.quiz);
  const accuracy = attempts.length ? Math.round(100 * attempts.filter(q => q.lastCorrect).length / attempts.length) + '%' : '—';
  const title = plan?.topic === 'all' ? '通史学习' : orderedUnits.find(u=>u.id===plan?.topic)?.title ?? '兴趣探索';
  const reviewDue = planReview(app,today,'due').length;
  const mistakes = planReview(app,today,'mistakes').length;
  const due = pilots.filter(p => {
    const rounds = pilot?.[p.id] ?? [];
    const stage = nextStage(rounds);
    return stage >= 2 && stage < stages.length && today >= availableDay(rounds,stage);
  });
  const recent = [...new Set([...recentItems, ...readItems.slice().reverse()])]
    .filter(id => eventContractById.has(id)).slice(0, 4);
  const examples = ['event-red-cliffs', 'event-three-jins', 'event-anshi-rebellion'];
  return <AppScreen>
    <PageHeading title="温故"/>
    <Link href={{pathname:'/review',params:{mode:reviewDue?'due':'recommended'}}} asChild>
      <Pressable accessibilityRole="button" style={{backgroundColor:'#304D66',borderRadius:16,padding:17,overflow:'hidden',gap:7}}>
        <Artwork source={art.calendar} cover style={{position:'absolute',right:0,top:0,bottom:0,width:'47%',height:'100%'}}/>
        <Text style={{color:c.white,fontSize:15}}>今日复习</Text>
        <Text style={{color:c.white,fontFamily:serif,fontSize:25,fontWeight:'700'}}>{reviewDue ? reviewDue+' 题待完成' : '推荐复习'}</Text>
        <Text style={{color:'#E2EBF3',fontSize:13}}>到期题 {reviewDue} · 错题 {mistakes}</Text>
        <Text style={{alignSelf:'flex-start',backgroundColor:c.white,color:'#304D66',borderRadius:22,paddingHorizontal:20,paddingVertical:10,fontWeight:'700',marginTop:8}}>开始复习</Text>
      </Pressable>
    </Link>
    <Card style={{marginTop:14,gap:10}}>
      <Link href="/plan" asChild>
        <Pressable style={{gap:10}}>
          <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:8}}>
            <Text style={{flex:1,color:c.ink,fontFamily:serif,fontSize:18*fontScale,fontWeight:'700'}}>{plan ? plan.duration+' 天 · '+title : '学习计划'}　›</Text>
            <Text style={{color:c.muted,fontSize:13}}>{plan ? '每天 '+plan.daily+' 篇' : '制定学习计划'}</Text>
          </View>
          {progress && plan && <View style={{flexDirection:'row',alignItems:'center',gap:12}}>
            <Text style={{color:c.ink,fontSize:14}}>已读 {progress.complete}/{plan.ids.length} 篇</Text>
            <Meter value={progress.complete} total={plan.ids.length}/>
          </View>}
          {progress && <Text style={{color:c.muted}}>今日待读 {progress.today.length} 篇 · 待补读 {progress.missed} 篇</Text>}
        </Pressable>
      </Link>
      {!plan && <View style={{flexDirection:'row',gap:10}}>
        {[7,14,30].map(n=><Link key={n} href={{pathname:'/plan',params:{duration:String(n)}}} asChild>
          <Pressable style={{backgroundColor:c.accentSoft,borderRadius:20,paddingHorizontal:16,minHeight:44,justifyContent:'center'}}>
            <Text style={{color:c.accent,fontWeight:'600'}}>{n} 天</Text>
          </Pressable>
        </Link>)}
      </View>}
    </Card>
    <PracticeLibrary/>
    <Card style={{marginTop:14,gap:14}}>
      <Text style={{fontFamily:serif,fontSize:18,color:c.ink,fontWeight:'700'}}>学习数据</Text>
      <View style={{flexDirection:'row'}}>
        {[{icon:'check',label:'正确率',value:accuracy},{icon:'chart',label:'已掌握',value:mastered},{icon:'clock',label:'已读史事',value:read}].map((item,i)=>
          <View key={item.label} style={{flex:1,alignItems:'center',gap:4,borderLeftWidth:i?1:0,borderColor:c.line}}>
            <Icon name={item.icon} size={24} color={i===2?c.gold:c.accent}/>
            <Text style={{fontFamily:serif,fontWeight:'700',fontSize:23,color:c.ink}}>{item.value}</Text>
            <Text style={{fontSize:13,color:c.muted}}>{item.label}</Text>
          </View>)}
      </View>
    </Card>
    <StudyInsights/>
    <SectionHeading title="学习工具"/>
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:10}}>
    <Link href="/pilot" asChild>
      <Pressable style={{flexGrow:1,flexBasis:'45%',minWidth:0,backgroundColor:c.paper,borderColor:c.line,borderWidth:1,padding:12,borderRadius:14,gap:7,alignItems:'center',...paperElevation}}>
        <View style={{width:46,height:46,borderRadius:23,backgroundColor:c.greenSoft,alignItems:'center',justifyContent:'center'}}><Icon name="assessment" color={c.green} size={25}/></View>
        <View style={{gap:5,alignItems:'center'}}><Text style={{color:c.ink,fontFamily:serif,fontSize:16*fontScale,fontWeight:'700',textAlign:'center'}}>学习测评　›</Text>
        <Text style={{color:c.muted,fontSize:12,lineHeight:18,textAlign:'center'}}>{due.length ? '待回测 · '+due.map(p=>p.title).join('、') : '三国、三家分晋、安史之乱 · 前测与回测'}</Text></View>
      </Pressable>
    </Link>
    <Link href={{pathname:'/review',params:{mode:'mistakes'}}} asChild>
      <Pressable style={{flexGrow:1,flexBasis:'45%',minWidth:0,backgroundColor:c.paper,borderColor:c.line,borderWidth:1,padding:12,borderRadius:14,gap:7,alignItems:'center',...paperElevation}}>
        <View style={{width:46,height:46,borderRadius:23,backgroundColor:c.accentSoft,alignItems:'center',justifyContent:'center'}}><Icon name="practice" color={c.accent} size={25}/></View>
        <Text style={{color:c.ink,fontFamily:serif,fontSize:16*fontScale,fontWeight:'700',textAlign:'center'}}>错题再练</Text><Text style={{color:c.muted,fontSize:12,lineHeight:18,textAlign:'center'}}>{mistakes?mistakes+' 题待再练':'暂无错题'}</Text>
      </Pressable>
    </Link>
    </View>

    <Card style={{gap:6,marginTop:14}}>
      <Text style={{ color: c.ink, fontWeight: '700' }}>间隔回忆 · 同题最近一次达标复习</Text>
      {[7,30].map(days => {
        const rows = Object.entries(recall ?? {}).filter(([key]) => key.startsWith(days + '/'));
        return <Text key={days} style={{ color: c.muted, lineHeight: 22 }}>{days === 7 ? '间隔 7–29 天' : '间隔 30 天及以上'} · {rows.length ? '答对 ' + rows.filter(([,r]) => r.correct).length + '/' + rows.length + ' 题' : '暂无记录'}</Text>;
      })}
    </Card>
    <WeakArticleReview/>
    <SectionHeading title="时间与关联" note={recent.length ? '最近阅读' : '选一段历史开始'}/>
    {[...new Set([...recent, ...examples])].map(id => {
      const row = eventContractById.get(id)!;
      const exercises = practiceFor(id);
      return <Card key={id} style={{ gap: 6, marginBottom:9 }}>
        <Link href={{ pathname: '/detail/[id]', params: { id } }} asChild>
          <Pressable style={{ gap: 5 }}>
            <Text style={{ color: c.muted, fontSize: 13 * fontScale, lineHeight: 20 * fontScale }}>{row.event.date}</Text>
            <Text style={{ color: c.ink, fontWeight: '700', fontSize: 16 * fontScale, lineHeight: 24 * fontScale }}>{row.event.title}　›</Text>
            <EventProgress id={id}/>
          </Pressable>
        </Link>
        <RecallExercise id={id}/>
        {exercises.some(q => q.skill === '时间排序') && <Link href={{ pathname: '/review', params: { relatedId: id, practice: 'sequence' } }}
          style={{ color: c.green, paddingVertical: 12, fontWeight: '700' }}>排列史事　›</Link>}
        {exercises.some(q => q.map) && <Link href={{ pathname: '/review', params: { relatedId: id, practice: 'map' } }}
          style={{ color: c.green, paddingVertical: 12, fontWeight: '700' }}>地图定位　›</Link>}
        <Link href={{ pathname: '/review', params: { relatedId: id, practice: 'connections' } }} asChild>
          <Pressable style={{ paddingVertical: 12, borderTopWidth: 1, borderColor: c.line }}>
            <Text style={{ color: c.green, fontSize: 14 * fontScale, lineHeight: 22 * fontScale, fontWeight: '600' }}>
              {exercises.filter(q => !q.map).map(q => q.skill).join(' · ')}　›
            </Text>
          </Pressable>
        </Link>
      </Card>;
    })}
  </AppScreen>;
}
