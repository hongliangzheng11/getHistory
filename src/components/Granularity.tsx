import { Text, View } from 'react-native';
import { granularityCounts, granularityMeta, historicalGranularity, levelOrder, type HistoricalGranularity } from '../data/historicalGranularity';
import { Pill, Tag, useColors } from './AppUI';

export function GranularityTag({ id }: { id: string }) {
  const level = historicalGranularity(id);
  return level ? <Tag tone={granularityMeta[level].tone}>{granularityMeta[level].label}</Tag> : null;
}
export function GranularityFilter({ ids, active, onChange }: {
  ids: readonly string[];
  active: HistoricalGranularity | 'all';
  onChange: (next: HistoricalGranularity | 'all') => void;
}) {
  const c = useColors();
  const counts=granularityCounts(ids);
  return <View style={{ gap:8, paddingVertical:10 }}>
    <Text style={{ color:c.ink,fontWeight:'700',fontSize:14 }}>按历史颗粒度学习</Text>
    <Text style={{ color:c.muted,fontSize:12,lineHeight:20 }}>共 {new Set(ids).size} 篇 · 独立节点 {counts.major+counts.event} · 延伸与总览 {counts.reading+counts.overview}。所有内容完整保留，选择筛选仅改变当前列表。</Text>
    <Text style={{color:c.muted,fontSize:12}}>当前筛选：{active==='all'?'全部':granularityMeta[active].label}</Text>
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:5}}>
      <Pill label={'全部 '+new Set(ids).size} active={active==='all'} onPress={()=>onChange('all')}/>
      {levelOrder.filter(level=>counts[level]).map(level=><Pill key={level} label={granularityMeta[level].label+' '+counts[level]} active={active===level} onPress={()=>onChange(level)}/>)}
    </View>
  </View>;
}
export function GranularitySummary({ ids, topic }: { ids: readonly string[]; topic: string }) {
  const c=useColors();
  const reviewed = [...new Set(ids.filter(id=>historicalGranularity(id)))];
  if(!['origins','spring','states'].includes(topic) || !reviewed.length) return null;
  const counts=granularityCounts(reviewed);
  return <View style={{padding:12,gap:5,borderRadius:12,backgroundColor:c.paperAlt}}>
    <Text style={{color:c.ink,fontWeight:'700',fontSize:13}}>研读层级 · {reviewed.length} 篇</Text>
    <Text style={{color:c.muted,fontSize:12,lineHeight:20}}>{levelOrder.filter(l=>counts[l]).map(l=>granularityMeta[l].label+' '+counts[l]).join(' · ')}</Text>
    {topic==='spring' && <Text style={{color:c.muted,fontSize:12,lineHeight:20}}>专题含春秋101篇及进入战国的6篇；时间线按时期分开统计，不重复增加全库事件。</Text>}
    {topic==='states' && <Text style={{color:c.muted,fontSize:12,lineHeight:20}}>专题另保留秦朝衔接内容；综合总览与人物延伸不重复计作独立事件。</Text>}
    {topic==='origins' && <Text style={{color:c.muted,fontSize:12,lineHeight:20}}>上方统计仅为本轮完成分层的西周篇目；上古、夏、商原内容保留。</Text>}
  </View>;
}
