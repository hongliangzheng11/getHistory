import { AppLink as Link } from '../navigation';
import { Text,View,Pressable } from 'react-native';
import { chronologyNeighbors } from '../data/chronology';
import { SectionHeading,useColors } from './AppUI';
export function ChronologyNav({id}:{id:string}) {
  const c=useColors(), path=chronologyNeighbors(id);
  if(!path) return null;
  return <View style={{gap:8}}>
    <SectionHeading title="编年阅读" note={path.periodName+' · 按起始纪年或编排顺序；并立时期可能交叠'}/>
    {[['上一重大节点',path.previous],['下一重大节点',path.next]].map(([label,event])=>{
      if(typeof event==='string'||!event) return <Text key={String(label)} style={{color:c.muted,paddingVertical:8}}>{label as string}：无</Text>;
      return <Link key={String(label)} href={{pathname:'/detail/[id]',params:{id:event.id}}} asChild>
        <Pressable accessibilityRole="link" accessibilityLabel={label+': '+event.title} style={{backgroundColor:c.greenSoft,borderRadius:10,padding:13,minHeight:48,gap:4}}>
          <Text style={{color:c.muted,fontSize:12}}>{label as string} · {event.date}</Text>
          <Text style={{color:c.green,fontWeight:'700',lineHeight:24,flexShrink:1}}>{event.title}　›</Text>
        </Pressable>
      </Link>;
    })}
  </View>;
}
