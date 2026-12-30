import { useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { AppLink as Link } from '../navigation';
import { useApp, useLocalDay } from '../context/AppContext';
import { planReview, dayLabel } from '../context/learning';
import { createPlan, planProgress } from '../context/studyPlan';
import { orderedUnits } from '../data/topicOrder';
import { eventContractById } from '../data/eventContract';
import { AppScreen, Card, Pill, SectionHeading, useColors } from '../components/AppUI';
import { Bar } from '../components/Reading';
import { Icon, serif } from '../components/Ink';
import { InkLandscape, paperElevation } from '../components/PaperArt';
import { OriginalFold } from '../components/OriginalFold';

const topics = [{ id: 'interest', title: '兴趣探索' }, { id: 'all', title: '通史学习' }, ...orderedUnits];

export default function PlanScreen() {
  const c = useColors();
  const app = useApp();
  const today = useLocalDay();
  const { plan, fontScale } = app;
  const { topic: requestedTopic, duration: requestedDuration } = useLocalSearchParams<{ topic?: string; duration?: string }>();
  const preselected = topics.some(t => t.id === requestedTopic) ? requestedTopic : undefined;
  const [editing, setEditing] = useState(!plan || (!!preselected && preselected !== plan?.topic));
  const [duration, setDuration] = useState([7, 14, 30].includes(Number(requestedDuration)) ? Number(requestedDuration) : plan?.duration ?? 14);
  const [daily, setDaily] = useState(plan?.daily ?? 1);
  const [topic, setTopic] = useState(preselected ?? plan?.topic ?? 'interest');
  const draft = createPlan(app, today, duration, daily, topic);
  const progress = plan && planProgress(plan, app.readItems, today);
  const due = planReview(app, today, 'due').length;
  const body = { color: c.ink, fontSize: 16 * fontScale, lineHeight: 26 * fontScale };
  const note = { color: c.muted, fontSize: 13 * fontScale, lineHeight: 21 * fontScale };
  return <AppScreen landscape>
    <Bar title="学习计划"/>
    <Text style={note}>选择适合自己的路线；不设置计划也可以自由阅读，已有学习记录不会重置。</Text>
    {editing || !plan || !progress ? <>
      <SectionHeading title="选择路线"/>
      <Text style={note}>通史从头梳理；兴趣探索延续当前线索；也可挑选一个专题按计划阅读。</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {topics.map(t => <Pill key={t.id} label={t.title} active={topic === t.id} onPress={() => setTopic(t.id)}/>)}
      </View>
      <Text style={note}>{topic === 'interest' ? '优先当前线索、其后续史事和收藏，再补足同一专题的未读篇目。' : '按所选路线安排未读篇目。'}</Text>
      <SectionHeading title="学习周期"/>
      <View style={{ flexDirection: 'row' }}>{[7,14,30].map(n => <Pill key={n} label={n + ' 天'} active={n === duration} onPress={() => setDuration(n)}/>)}</View>
      <SectionHeading title="每天阅读"/>
      <View style={{ flexDirection: 'row' }}>{[1,2,3].map(n => <Pill key={n} label={n + ' 篇'} active={n === daily} onPress={() => setDaily(n)}/>)}</View>
      <Card style={{ gap: 8 }}>
        <Text style={body}>{draft.ids.length ? '本期安排 ' + draft.ids.length + ' 篇，从今天开始。' : '这条路线暂无未读文章。'}</Text>
        {draft.ids.slice(0,daily).map(id => <Text style={note} key={id}>{eventContractById.get(id)?.event.title}</Text>)}
        {!!draft.ids.length && <Pill label={plan ? '替换当前计划' : '开始计划'} active onPress={() => { app.setPlan(draft); setEditing(false); }}/>}
        {plan && <Pill label="取消调整" onPress={() => setEditing(false)}/>}
      </Card>
    </> : <>
      <Card style={{ gap: 8 }}>
        <InkLandscape colors={c} subtle style={{height:110}}/>
        <Text style={{ ...body, color: c.ink,fontFamily:serif,fontSize:21*fontScale,lineHeight:30*fontScale, fontWeight: '700' }}>{topics.find(t => t.id === plan.topic)?.title} · {plan.duration} 天</Text>
        <Text style={body}>已读 {progress.complete}/{plan.ids.length} 篇 · 每天 {plan.daily} 篇</Text>
        <View style={{ backgroundColor: c.paperAlt, borderRadius: 6, overflow: 'hidden' }}>
          <View style={{ height: 9, backgroundColor: c.accent, width: progress.complete / plan.ids.length * 100 + '%' }}/>
        </View>
        <Text style={note}>{progress.pending.length === 0 ? '本期阅读已完成。' : progress.elapsed > plan.duration ? '计划到期，继续完成剩余篇目。' :
          '第 ' + progress.elapsed + ' 天 · 计划截止 ' + dayLabel(plan.start + plan.duration - 1, today)}</Text>
        {!!progress.missed && <Text style={note}>另有 {progress.missed} 篇待补读。</Text>}
        <Pill label="调整计划" onPress={() => setEditing(true)}/>
      </Card>
      <SectionHeading title="今日学习"/>
      {!!due && <Link href={{ pathname: '/review', params: { mode: 'due' } }} style={{ ...body, color: c.accent, paddingVertical: 12 }}>复习到期的 {due} 题　›</Link>}
      {progress.today.map(id => <Link key={id} href={{ pathname: '/detail/[id]', params: { id } }} asChild>
        <Pressable style={{flexDirection:'row',alignItems:'center',gap:12,backgroundColor:c.paper,borderColor:c.line,borderWidth:1,borderRadius:14,padding:15,marginBottom:10,...paperElevation}}>
          <InkLandscape colors={c} subtle style={{height:74,opacity:.18}}/>
          <View style={{height:24,width:24,borderRadius:12,borderWidth:2,borderColor:c.accent}}/>
          <View style={{flex:1,minWidth:0,gap:4}}><Text style={{...body,fontFamily:serif,fontWeight:'700'}}>{eventContractById.get(id)?.event.title ?? id}　›</Text><Text style={note}>{eventContractById.get(id)?.event.date}</Text></View>
          <Icon name="arrow" color={c.accent} size={18}/>
        </Pressable></Link>)}
      {!progress.today.length && <Card><Text style={note}>今日阅读已完成。</Text></Card>}
      <OriginalFold title="本期全部篇目">
        {plan.ids.map(id => <Link key={id} href={{ pathname: '/detail/[id]', params: { id } }}
          style={{ ...body, paddingVertical: 10 }}>{app.readItems.includes(id) ? '已读' : '未读'} · {eventContractById.get(id)?.event.title ?? id}　›</Link>)}
      </OriginalFold>
    </>}
  </AppScreen>;
}

