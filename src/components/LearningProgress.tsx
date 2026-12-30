import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useApp, useLocalDay } from '../context/AppContext';
import { progressIndex, weakArticleRecommendations, type ProgressCounts } from '../context/progress';
import { useColors } from './AppUI';
import { AppLink as Link } from '../navigation';
import { eventContractById } from '../data/eventContract';
import { QUIZ_QUESTIONS } from '../data/quiz';
import { connectionQuestions } from '../data/connectionPractice';
import { knowledgePathFor } from '../data/knowledgePathIndex';
import { findLibraryItem } from '../data/shiji';

export function useProgress() {
  const app = useApp(), today = useLocalDay();
  return progressIndex(app, today);
}
export function progressLabel(s: ProgressCounts) {
  return '已浏览 ' + s.browsed + ' · 已读 ' + s.read + '/' + s.total + ' · 已做题 ' + s.attempted + ' · 初步掌握 ' + s.mastered + '/' + s.testable + ' · 待复习 ' + s.due;
}
export function ProgressSummary({ ids, explain = false, countNote }: { ids: readonly string[]; explain?: boolean; countNote?: string }) {
  const c = useColors(), progress = useProgress(), p = progress.counts(ids), {fontScale}=useApp();
  const [showDetails,setShowDetails] = useState(false);
  const m=explain&&showDetails?progress.milestones(ids):undefined;
  return <View style={{gap:4}}>
    <Text style={{color:c.muted,fontSize:12*fontScale,lineHeight:20*fontScale}}>{progressLabel(p)}</Text>
    {explain && <Pressable accessibilityRole="button" accessibilityState={{expanded:showDetails}} onPress={()=>setShowDetails(v=>!v)} style={{minHeight:44,justifyContent:"center",alignSelf:"flex-start",paddingVertical:8}}><Text style={{color:c.green,fontSize:12*fontScale,fontWeight:"600"}}>{showDetails?"收起学习进度说明 −":"学习进度如何计算？ ＋"}</Text></Pressable>}
    {explain && showDetails && <View style={{gap:5}}>{countNote && <Text style={{color:c.muted,fontSize:12*fontScale,lineHeight:20*fontScale}}>{countNote}</Text>}<Text style={{color:c.muted,fontSize:12*fontScale,lineHeight:20*fontScale}}>最近浏览 {p.browsed} 篇，可在“我的”清除浏览记录；已读：手动标记。已做题 {p.attempted} 篇，含本篇专属题和时间与关联练习。初步掌握须标记已读，所有专属题均进入第二复习阶段并答对。只有一道专属题时，还须答对一道时间与关联练习。近期答错的题需先订正。长期记忆还须专属题在相隔至少30天的实际复习中答对，专属题达到第四阶段，单题篇仍须有一道关联练习达到第二阶段。以上仅描述真实学习记录，不证明所有史实都已记牢。待复习与掌握状态可同时显示。</Text>
      {m && <View style={{gap:3}}>
        <Text style={{color:c.ink,fontSize:13*fontScale,fontWeight:'700'}}>学习能力记录 · 达到第二复习阶段</Text>
        {[
          ['基本史实',m.facts],['历史时序',m.chronology],['历史关联（同期、因果、地图）',m.links],['30天实际回忆',m.delayed],
        ].map(([label,count])=>typeof count==='object'?<Text key={String(label)} style={{color:c.muted,fontSize:12*fontScale,lineHeight:20*fontScale}}>{String(label)} · {count.done}/{count.total} 篇</Text>:null)}
        <Text style={{color:c.muted,fontSize:12*fontScale,lineHeight:20*fontScale}}>分母仅统计有对应题型的文章；主动回忆由本人对照，不自动判作正确。</Text>
      </View>}</View>}
  </View>;
}
export function EventProgress({id, showReading = true}: {id:string; showReading?:boolean}) {
  const c=useColors(), s=useProgress().status(id), {fontScale}=useApp();
  const labels=[showReading ? (s.read?'已读':s.browsed?'最近浏览':'') : '',s.retained?'长期记忆':s.mastered?'初步掌握':s.attempted?'已做题':'',s.due?'待复习':''].filter(Boolean);
  return labels.length?<Text style={{color:c.green,fontSize:12*fontScale,lineHeight:20*fontScale}}>{labels.join(' · ')}</Text>:null;
}

export function WeakArticleReview() {
 const c=useColors(),app=useApp(),today=useLocalDay();
 const rows=weakArticleRecommendations(app,today);
 if(!rows.length)return null;
 return <View testID="weak-article-review" style={{gap:10,marginBottom:14}}>
  <Text style={{fontSize:16*app.fontScale,lineHeight:24*app.fontScale,fontWeight:'700',color:c.ink}}>回顾薄弱知识</Text>
  {rows.map(r=>{
   const event=eventContractById.get(r.eventId),q=[...QUIZ_QUESTIONS,...connectionQuestions].find(x=>x.id===r.questionId);
   if(!event||!q)return null;
   const section=event.sectionRefs.find(s=>s.title===q.anchor||event.article.sections[s.index]?.paragraphs.some(p=>p.includes(q.anchor)&&q.anchor));
   const related=knowledgePathFor(r.eventId)?.links[0],other=related?findLibraryItem(related.eventId):undefined;
   return <View key={r.eventId} style={{borderWidth:1,borderColor:c.line,backgroundColor:c.paper,borderRadius:12,padding:12,gap:7}}>
    <Text style={{fontSize:12*app.fontScale,lineHeight:19*app.fontScale,color:r.reason==='mistake'?c.accent:c.green,fontWeight:'700'}}>{r.reason==='mistake'?'最近答错':'复习到期'}</Text>
    <Text style={{fontSize:15*app.fontScale,lineHeight:23*app.fontScale,color:c.ink,fontWeight:'700'}}>{event.event.title}</Text>
    <Link asChild href={{pathname:'/detail/[id]',params:{id:r.eventId,...(section?{section:String(section.index)}:{})}}}>
      <Pressable testID="weak-article-reading" style={{minHeight:44,justifyContent:'center'}}>
       <Text style={{fontSize:13*app.fontScale,lineHeight:21*app.fontScale,color:c.green}}>回看{section?'对应段落：'+section.title:'文章'}　›</Text>
      </Pressable>
    </Link>
    {other?.type==='event'&&<Link asChild href={{pathname:'/detail/[id]',params:{id:other.id}}}>
      <Pressable style={{minHeight:44,justifyContent:'center'}}>
       <Text style={{fontSize:13*app.fontScale,lineHeight:21*app.fontScale,color:c.muted}}>关联史事：{other.title}　›</Text>
      </Pressable>
    </Link>}
    <Link asChild href={{pathname:'/review',params:{relatedId:r.eventId,mode:r.reason==='mistake'?'mistakes':'due'}}}>
      <Pressable testID="weak-article-practice" style={{minHeight:44,justifyContent:'center',borderTopWidth:1,borderColor:c.line}}>
       <Text style={{fontSize:13*app.fontScale,lineHeight:21*app.fontScale,color:c.green,fontWeight:'700'}}>重新练习本篇　›</Text>
      </Pressable>
    </Link>
   </View>;
  })}
 </View>;
}
