import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useApp, useLocalDay } from '../context/AppContext';
import { progressIndex, type ProgressCounts } from '../context/progress';
import { useColors } from './AppUI';

export function useProgress() {
  const app = useApp(), today = useLocalDay();
  return progressIndex(app, today);
}
export function progressLabel(s: ProgressCounts) {
  return '已读 ' + s.read + '/' + s.total + ' · 最近浏览 ' + s.browsed + ' · 已掌握 ' + s.mastered + '/' + s.testable + ' · 待复习 ' + s.due;
}
export function ProgressSummary({ ids, explain = false }: { ids: readonly string[]; explain?: boolean }) {
  const c = useColors(), p = useProgress().counts(ids);
  const [showDetails,setShowDetails] = useState(false);
  return <View style={{gap:4}}>
    <Text style={{color:c.muted,fontSize:12,lineHeight:20}}>{progressLabel(p)}</Text>
    {explain && <Pressable accessibilityRole="button" accessibilityState={{expanded:showDetails}} onPress={()=>setShowDetails(v=>!v)} style={{minHeight:44,justifyContent:"center",alignSelf:"flex-start",paddingVertical:8}}><Text style={{color:c.green,fontSize:12,fontWeight:"600"}}>{showDetails?"收起学习进度说明 −":"学习进度如何计算？ ＋"}</Text></Pressable>}
    {explain && showDetails && <Text style={{color:c.muted,fontSize:12,lineHeight:20}}>已读由读者标记；最近浏览按浏览记录统计，可清除。已掌握仅计有单篇直接证据题的事件（包含明确对应的原典题），要求该篇全部证据题至少进入第二复习阶段且最近答对；待复习按到期证据题关联篇数计。多篇排序、比较及拓展练习不计入单篇掌握，两者可重叠；无单篇证据题不判定掌握。</Text>}
  </View>;
}
export function EventProgress({id, showReading = true}: {id:string; showReading?:boolean}) {
  const c=useColors(), s=useProgress().status(id);
  const labels=[showReading ? (s.read?'已读':s.browsed?'最近浏览':'') : '',s.mastered?'已掌握':'',s.due?'待复习':''].filter(Boolean);
  return labels.length?<Text style={{color:c.green,fontSize:12,lineHeight:20}}>{labels.join(' · ')}</Text>:null;
}
