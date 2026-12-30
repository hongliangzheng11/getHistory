import { useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { AppLink as Link } from '../navigation';
import { AppScreen, Card, Pill, SectionHeading, useColors } from '../components/AppUI';
import { Icon, serif } from '../components/Ink';
import { InkLandscape, paperElevation } from '../components/PaperArt';
import { Bar } from '../components/Reading';
import { OriginalFold } from '../components/OriginalFold';
import { useApp, useLocalDay } from '../context/AppContext';
import { availableDay, nextStage, score } from '../context/pilotState';
import { dayLabel } from '../context/learning';
import { pilots, pilotChoiceOrder, stages, skills } from '../data/pilot';
import { articleAuditFor } from '../data/contentAudit';
import { claimReadingTarget } from '../data/knowledgePathIndex';
import { eventContractById } from '../data/eventContract';

export default function PilotScreen() {
  const { topic } = useLocalSearchParams<{ topic?: string }>();
  return <PilotBody key={topic ?? 'list'} topic={topic}/>;
}

function PilotBody({ topic }: { topic?: string }) {
  const app = useApp();
  const c = useColors();
  const today = useLocalDay();
  const pilot = pilots.find(p => p.id === topic);
  const [selected, select] = useState<number>();
  const [active, start] = useState(-1);
  const body = { color: c.ink, fontSize: 16 * app.fontScale, lineHeight: 26 * app.fontScale };
  const muted = { color: c.muted, fontSize: 13 * app.fontScale, lineHeight: 21 * app.fontScale };
  if (!pilot) return <AppScreen landscape>
    <Bar title="学习测评"/>
    <Text style={body}>选一段历史，先答三题，再沿阅读路线学习。完成后测后，第 7 天和第 30 天可回测。</Text>
    <Text style={muted}>每轮3道不同题目，观察时间定位、先后顺序及历史关联；不同题目难度可能不同。成绩用于个人自测，不代表总体历史能力或已验证的学习效果。</Text>
    {pilots.map(p => {
      const rounds = app.pilot?.[p.id] ?? [];
      const stage = nextStage(rounds);
      return <Link key={p.id} href={{ pathname: '/pilot', params: { topic: p.id } }} asChild>
        <Pressable style={{padding:16,gap:6,backgroundColor:c.paper,borderColor:c.line,borderWidth:1,borderRadius:14,marginTop:10,...paperElevation}}>
          <Text style={{ ...body, color: c.ink,fontFamily:serif,fontWeight: '700' }}>{p.title}　›</Text>
          <Text style={muted}>{stage === stages.length ? '四轮已完成' : !rounds.length ? '尚未测评 · 每轮 3 题' :
            stages[stage] + ' · ' + (rounds[stage] ? '已答 ' + rounds[stage].answers.length + '/3' : dayLabel(availableDay(rounds,stage),today) + '可答')}</Text>
        </Pressable>
      </Link>;
    })}
  </AppScreen>;
  const rounds = app.pilot?.[pilot.id] ?? [];
  const stage = nextStage(rounds);
  const current = rounds[stage];
  const index = current?.answers.length ?? 0;
  const question = pilot.forms[stage]?.[index];
  const ready = stage < stages.length && today >= availableDay(rounds,stage) && today >= (current?.day ?? 0);
  if (active === stage && question && ready) {
    return <AppScreen landscape>
      <Bar title={stages[stage]}/>
      <View style={{position:'relative',paddingTop:12,paddingBottom:15,gap:7}}>
        <InkLandscape colors={c} subtle sun style={{height:95}}/>
        <Text style={{ ...muted, color: c.accent }}>{pilot.title} · {skills[index]} · {index + 1}/3</Text>
        <View style={{height:7,borderRadius:4,backgroundColor:c.paperAlt,overflow:'hidden'}}><View style={{height:7,borderRadius:4,backgroundColor:c.accent,width:(index+1)/3*100+'%'}}/></View>
        <Text accessibilityRole="header" style={{ ...body, fontFamily:serif,fontSize:22*app.fontScale,lineHeight:33*app.fontScale,fontWeight: '700' }}>{question.prompt}</Text>
      </View>
      {pilotChoiceOrder(pilot.id, stage, index).map((choice, displayIndex) => {
        return <Pressable key={choice} accessibilityRole="radio" accessibilityState={{ checked: selected === choice }}
          onPress={() => select(choice)} style={{padding:15,marginVertical:5,borderRadius:14,borderWidth:selected===choice?2:1,
            borderColor:selected===choice?c.accent:c.line,backgroundColor:selected===choice?c.accentSoft:c.paper,flexDirection:'row',alignItems:'center',gap:12,minHeight:65,...paperElevation}}>
          <View style={{width:34,height:34,borderRadius:17,borderWidth:1,borderColor:selected===choice?c.accent:c.line,backgroundColor:selected===choice?c.accentSoft:c.paperAlt,alignItems:'center',justifyContent:'center'}}><Text style={{fontFamily:serif,fontSize:17,fontWeight:'700',color:selected===choice?c.accent:c.ink}}>{String.fromCharCode(65+displayIndex)}</Text></View>
          <Text style={{...body,flex:1,minWidth:0}}>{question.options[choice]}</Text>
        </Pressable>;
      })}
      {selected !== undefined && <Pill label={index === 2 ? '提交本轮' : '确认并继续'} active onPress={() => {
        app.answerPilot(pilot.id, stage, index, selected);
        select(undefined);
      }}/>}
      <Text style={muted}>{app.storageError ? '本机保存遇到问题，请重试。' : app.backupReady ? '已保存进度，完成本轮再查看答案。' : '正在保存进度…'}</Text>
    </AppScreen>;
  }
  const done = rounds.filter(r => r.answers.length === 3);
  const latest = done.at(-1);
  const missed = latest ? pilot.forms[done.length - 1].filter((_,i) => latest.answers[i] !== 0) : [];
  const change = done.length >= 2 ? score(done[1]) - score(done[0]) : 0;
  const readCount = pilot.reading.filter(slug => app.readItems.includes('event-' + slug)).length;
  return <AppScreen landscape>
    <Bar title={pilot.title}/>
    <Card style={{ gap: 10 }}>
      <View style={{flexDirection:'row',gap:8,alignItems:'center'}}><Icon name="chart" color={c.accent} size={24}/><Text style={{...body,fontFamily:serif,fontWeight:'700'}}>学习前后对照</Text></View>
      <Text style={muted}>各轮独立3题；分数仅供个人回看，不等于教学效果研究。</Text>
      {stages.map((label,i) => <View key={label} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 6 }}>
        <Text style={body}>{label}</Text>
        <Text style={{ ...body, color: c.accent,fontWeight:'700' }}>{done[i] ? score(done[i]) + '/3' : i === stage && current ? '已答 ' + index + '/3' :
          i === stage && !ready ? dayLabel(availableDay(rounds,i),today) + '开放' : '待完成'}</Text>
      </View>)}
      {done.length >= 2 && <Text style={muted}>后测比前测{change === 0 ? '答对题数相同' : (change > 0 ? '多' : '少') + '答对 ' + Math.abs(change) + ' 题'}。各轮题目不同，分数仅供个人回顾。</Text>}
      {!!done.length && skills.map((skill,i) => <Text key={skill} style={muted}>
        {skill} · {done.map(r => r.answers[i] === 0 ? '答对' : '答错').join(' → ')}
      </Text>)}
    </Card>
    {stage === 0 && ready && <Pill label={current ? '继续前测' : '开始前测'} active onPress={() => start(0)}/>}
    {stage > 0 && <>
      {ready && <Pill label={(current ? '继续' : '开始') + (stage === 1 ? '后测' : stages[stage])} active onPress={() => start(stage)}/>}
      {stage === stages.length && <Text style={body}>本专题四轮测评已完成。</Text>}
      {stage >= 2 && <Text style={muted}>从后测完成日算起，第 7 天和第 30 天开放回测。可在开放后继续作答。</Text>}
      {!!missed.length && <Card style={{ gap: 6 }}>
        <Text style={{ ...body, fontWeight: '700' }}>建议先回看</Text>
        {[...new Set(missed.flatMap(q => q.reviewIds))].map(id => <Link key={id} href={{ pathname: '/detail/[id]', params: { id } }}
          style={{ ...body, color: c.green, paddingVertical: 10 }}>{eventContractById.get(id)?.event.title}　›</Link>)}
      </Card>}
      <SectionHeading title="阅读路线" note={'已读 ' + readCount + '/' + pilot.reading.length + ' 篇'}/>
      <Text style={muted}>已读状态包含此前阅读，不代表本轮测评期间的学习量。{stage === 1 && readCount < pilot.reading.length ? ' 建议先按路线完成阅读，再开始后测。' : ''}</Text>
      {pilot.reading.map(slug => {
        const row = eventContractById.get('event-' + slug)!;
        return <Link key={row.id} href={{ pathname: '/detail/[id]', params: { id: row.id } }}
          style={{ ...body, color: c.green, paddingVertical: 9 }}>{row.event.title} · {app.readItems.includes(row.id) ? '已读' : '未读'}　›</Link>;
      })}
    </>}
    {done.map((round,i) => <OriginalFold key={i} title={stages[i] + ' · 查看答案'} fontScale={app.fontScale}>
      {pilot.forms[i].map((q,j) => <Card key={j} style={{ gap: 6 }}>
        <Text style={{ ...muted, color: c.accent }}>{skills[j]} · {round.answers[j] === 0 ? '答对' : '答错'}</Text>
        <Text style={body}>{q.prompt}</Text>
        <Text style={muted}>你的选择 · {q.options[round.answers[j]]}</Text>
        <Text style={{ ...body, color: c.green, fontWeight: '700' }}>正确答案 · {q.options[0]}</Text>
        <Text style={body}>{q.explanation}</Text>
        <Link href={{ pathname: '/detail/[id]', params: { id: q.source } }} style={{ color: c.green, paddingVertical: 10 }}>回看史事　›</Link>
        {q.reviewIds.filter(id => id !== q.source).map(id => <Link key={id} href={{ pathname: '/detail/[id]', params: { id } }}
          style={{ color: c.green, paddingVertical: 10 }}>对照 · {eventContractById.get(id)?.event.title}　›</Link>)}
        {q.evidence.map(ref => {
          const claim = articleAuditFor(ref.eventId)?.claims.find(c => c.id === ref.claimId && c.disposition === 'verified');
          if (!claim) return null;
          return <Link key={ref.eventId + ref.claimId} href={{ pathname: '/detail/[id]', params: claimReadingTarget(ref) ?? { id: ref.eventId } }}
            style={{ ...muted, color: c.green, paddingVertical: 8 }}>相关依据 · {claim.claim}　›</Link>;
        })}
      </Card>)}
    </OriginalFold>)}
  </AppScreen>;
}
