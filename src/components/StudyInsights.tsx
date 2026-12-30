import { Text, View } from 'react-native';
import { AppLink as Link } from '../navigation';
import { useApp } from '../context/AppContext';
import { connectionQuestions } from '../data/connectionPractice';
import { eventContractById } from '../data/eventContract';
import { OriginalFold } from './OriginalFold';
import { Icon, serif } from './Ink';
import { Card, useColors } from './AppUI';

export function StudyInsights() {
  const c = useColors();
  const { quiz, fontScale, readItems, notes } = useApp();
  const body = { color: c.ink, fontSize: 15 * fontScale, lineHeight: 24 * fontScale };
  const muted = { color: c.muted, fontSize: 13 * fontScale, lineHeight: 21 * fontScale };
  const skills = ['时间定位','时间排序','同期判断','因果分析','地图定位'];
  const links = Object.keys(notes ?? {}).filter(k => k.includes('|')).length;
  return <OriginalFold title="学习反馈" fontScale={fontScale}>
    <Text style={muted}>按题型统计每道题最近一次作答。点错题回看对应史事。</Text>
    <Card style={{gap:8}}>
    <View style={{flexDirection:'row',gap:8,alignItems:'center'}}><Icon name="chart" color={c.accent} size={24}/><Text style={{...body,fontFamily:serif,fontWeight:'700'}}>各类题正确率</Text></View>
    {skills.map(skill => {
      const attempted = connectionQuestions.filter(q => q.skill === skill && quiz[q.id]);
      const mistakes = attempted.filter(q => !quiz[q.id].lastCorrect).sort((a,b) => quiz[b.id].day - quiz[a.id].day);
      const correct = attempted.length - mistakes.length;
      return <View key={skill} style={{ gap: 6, paddingVertical: 9,borderTopWidth:1,borderColor:c.line }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={{ ...body, fontWeight: '700' }}>{skill}</Text>
          <Text style={muted}>{attempted.length ? '答对 ' + correct + '/' + attempted.length : '尚未练习'}</Text>
        </View>
        <View style={{flexDirection:'row',alignItems:'center',gap:8}}><View style={{flex:1,height:8,borderRadius:5,backgroundColor:c.paperAlt,overflow:'hidden'}}>
          <View style={{height:8,backgroundColor:c.accent,width:(attempted.length?correct * 100 / attempted.length:0)+'%'}}/>
        </View><Text style={{...muted,color:c.accent,fontWeight:'700'}}>{attempted.length?Math.round(correct*100/attempted.length)+'%':'—'}</Text></View>
        {mistakes.slice(0,3).map(q => <Link key={q.id} href={{ pathname: '/detail/[id]', params: { id: q.relatedId } }}
          style={{ ...muted, color: c.accent, paddingVertical: 10 }}>•　{eventContractById.get(q.relatedId)?.event.title}　›</Link>)}
      </View>;
    })}
    </Card>
    <View style={{flexDirection:'row',gap:9}}>
      <View style={{flex:1,backgroundColor:c.accentSoft,borderRadius:12,padding:13,gap:5}}><Icon name="chapters" color={c.accent}/><Text style={muted}>已读史事</Text><Text style={{...body,fontFamily:serif,fontSize:22*fontScale,fontWeight:'700',color:c.accent}}>{readItems.filter(id=>eventContractById.has(id)).length} 篇</Text></View>
      <View style={{flex:1,backgroundColor:c.greenSoft,borderRadius:12,padding:13,gap:5}}><Icon name="people" color={c.green}/><Text style={muted}>个人关联</Text><Text style={{...body,fontFamily:serif,fontSize:22*fontScale,fontWeight:'700',color:c.green}}>{links} 条</Text></View>
    </View>
  </OriginalFold>;
}
