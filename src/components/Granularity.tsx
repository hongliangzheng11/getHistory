import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { granularityCounts, granularityMeta, historicalGranularity, levelOrder, type HistoricalGranularity } from '../data/historicalGranularity';
import { useColors } from './AppUI';

export function GranularityTag({ id }: { id: string }) {
  const level = historicalGranularity(id);
  const c = useColors();
  const {fontScale} = useApp();
  return level ? <View style={[styles.tag,{backgroundColor:level==='major'?c.accentSoft:c.paperAlt}]}><Text style={{color:level==='major'?c.accent:c.muted,fontSize:12*fontScale,lineHeight:17*fontScale,fontWeight:'600'}}>{granularityMeta[level].label}</Text></View> : null;
}
export function GranularityFilter({ ids, active, onChange }: {
  ids: readonly string[];
  active: HistoricalGranularity | 'all';
  onChange: (next: HistoricalGranularity | 'all') => void;
}) {
  const c = useColors();
  const {fontScale}=useApp();
  const counts=granularityCounts(ids);
  const chip=(label:string,value:HistoricalGranularity|'all')=><Pressable key={value} accessibilityRole="button" accessibilityState={{selected:active===value}} onPress={()=>onChange(value)} style={({pressed})=>[styles.chip,{backgroundColor:active===value?c.ink:c.paper,borderColor:active===value?c.ink:c.line,opacity:pressed?0.75:1}]}><Text style={{color:active===value?c.paper:c.ink,fontSize:13*fontScale,lineHeight:19*fontScale,fontWeight:'600'}}>{label}</Text></Pressable>;
  return <View style={styles.filter}>
    <Text style={{color:c.ink,fontSize:14*fontScale,lineHeight:22*fontScale}}>当前筛选：{active==='all'?'全部':granularityMeta[active].label}</Text>
    <View style={styles.chips}>
      {chip('全部 '+new Set(ids).size,'all')}
      {levelOrder.filter(level=>counts[level]).map(level=>chip(granularityMeta[level].label+' '+counts[level],level))}
    </View>
  </View>;
}
// Expanded counting guide; no changes to event membership or filters.
export function GranularityExplanation({ids}:{ids:readonly string[]}) {
  const c=useColors(), {fontScale}=useApp(), counts=granularityCounts(ids);
  return <Text style={{ color:c.muted,fontSize:12*fontScale,lineHeight:20*fontScale }}>共 {new Set(ids).size} 篇，其中历史事件 {counts.major+counts.event} 篇，延伸和总览 {counts.reading+counts.overview} 篇。筛选仅改变显示内容。</Text>;
}
export function GranularitySummary({ ids, topic }: { ids: readonly string[]; topic: string }) {
  const c=useColors();
  const reviewed = [...new Set(ids.filter(id=>historicalGranularity(id)))];
  if(!reviewed.length) return null;
  const counts=granularityCounts(reviewed);
  return <View style={{padding:12,gap:5,borderRadius:12,backgroundColor:c.paperAlt}}>
    <Text style={{color:c.ink,fontWeight:'700',fontSize:13}}>研读层级 · {reviewed.length} 篇</Text>
    <Text style={{color:c.muted,fontSize:12,lineHeight:20}}>{levelOrder.filter(l=>counts[l]).map(l=>granularityMeta[l].label+' '+counts[l]).join(' · ')}</Text>
    {topic==='spring' && <Text style={{color:c.muted,fontSize:12,lineHeight:20}}>最后部分延伸至战国初年，便于理解春秋到战国的过渡。</Text>}
    {topic==='states' && <Text style={{color:c.muted,fontSize:12,lineHeight:20}}>专题另包含秦朝衔接内容。</Text>}
    {topic==='origins' && <Text style={{color:c.muted,fontSize:12,lineHeight:20}}>从上古到西周，区分传世叙事、考古证据及争议纪年。</Text>}
  </View>;
}

const styles=StyleSheet.create({
  tag:{alignSelf:"flex-start",borderRadius:99,paddingHorizontal:9,paddingVertical:4},
  filter:{gap:6,paddingTop:10,paddingBottom:15},
  chips:{flexDirection:"row",flexWrap:"wrap",gap:7},
  chip:{minHeight:44,borderRadius:99,paddingHorizontal:11,paddingVertical:9,borderWidth:1,justifyContent:"center"},
});
