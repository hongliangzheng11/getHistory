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
  return '已读 ' + s.read + '/' + s.total + ' · 已掌握 ' + s.mastered + '/' + s.testable + ' · 待复习 ' + s.due;
}
export function ProgressSummary({ ids, explain = false, countNote }: { ids: readonly string[]; explain?: boolean; countNote?: string }) {
  const c = useColors(), p = useProgress().counts(ids);
  const [showDetails,setShowDetails] = useState(false);
  return <View style={{gap:4}}>
    <Text style={{color:c.muted,fontSize:12,lineHeight:20}}>{progressLabel(p)}</Text>
    {explain && <Pressable accessibilityRole="button" accessibilityState={{expanded:showDetails}} onPress={()=>setShowDetails(v=>!v)} style={{minHeight:44,justifyContent:"center",alignSelf:"flex-start",paddingVertical:8}}><Text style={{color:c.green,fontSize:12,fontWeight:"600"}}>{showDetails?"收起学习进度说明 −":"学习进度如何计算？ ＋"}</Text></Pressable>}
    {explain && showDetails && <View style={{gap:5}}>{countNote && <Text style={{color:c.muted,fontSize:12,lineHeight:20}}>{countNote}</Text>}<Text style={{color:c.muted,fontSize:12,lineHeight:20}}>最近浏览 {p.browsed} 篇，可在“我的”清除浏览记录。已读：手动标记。已掌握：仅统计有本篇专项练习的文章；本篇专项题均已进入第二复习阶段且最近一次答对后计入。待复习：有到期专项题的文章。掌握与待复习可同时存在，跨篇及拓展练习不计入单篇掌握。</Text></View>}
  </View>;
}
export function EventProgress({id, showReading = true}: {id:string; showReading?:boolean}) {
  const c=useColors(), s=useProgress().status(id);
  const labels=[showReading ? (s.read?'已读':s.browsed?'最近浏览':'') : '',s.mastered?'已掌握':'',s.due?'待复习':''].filter(Boolean);
  return labels.length?<Text style={{color:c.green,fontSize:12,lineHeight:20}}>{labels.join(' · ')}</Text>:null;
}
