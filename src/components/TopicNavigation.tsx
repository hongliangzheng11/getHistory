import { useRef, type ComponentRef } from 'react';
import { AppLink as Link } from '../navigation';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useColors } from './AppUI';
import { useProgress } from './LearningProgress';
import { Artwork, Meter, topicCovers } from './ModuleUI';
import { type UNITS } from '../data/units';
import { serif } from './Ink';

export function TopicNavigation({ panels, active, onSelect }: {
  panels: readonly (readonly [string, string])[]; active: string; onSelect: (id: string) => void;
}) {
  const c = useColors();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  return (
    <ScrollView ref={scroll} horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow:0 }}>
    <View accessibilityRole="tablist" testID="topic-navigation" style={{
      flexDirection: "row", paddingHorizontal: 16, borderBottomWidth: 1, borderColor: c.line,
    }}>
      {panels.map(([id, label]) => (
        <Pressable key={id} accessibilityRole="tab" accessibilityState={{ selected: active === id }}
          onLayout={active === id ? event => scroll.current?.scrollTo({x:Math.max(0,event.nativeEvent.layout.x-16),animated:false}) : undefined}
          onPress={() => onSelect(id)} style={{
            minWidth: 58,
            minHeight: 44, flexShrink: 0, justifyContent: 'center', alignItems: 'center',
            paddingHorizontal: 12, borderBottomWidth: 2,
            borderColor: active === id ? c.accent : 'transparent',
          }}>
          <Text style={{ fontWeight: '700', fontSize: 14, textAlign: 'center',
            color: active === id ? c.accent : c.muted }}>{label}</Text>
        </Pressable>
      ))}
    </View>
    </ScrollView>
  );
}
export function TopicHeaderAction({ topic, ids, quizCount, map }: { topic: string; ids: readonly string[]; quizCount: number; map: boolean }) {
  const c = useColors();
  const {read,total} = useProgress().counts(ids);
  return map ? <Text style={{color:c.green,fontSize:12}}>进度 {read}/{total}</Text> :
    <Link href={{ pathname:"/review",params:{topic} }} style={{color:c.accent,fontWeight:"600",minHeight:44,lineHeight:44,fontSize:12,paddingHorizontal:4}}>练习 · {quizCount}题</Link>;
}

export function TopicOverview({ unit, onMap, onRelations }: {unit: (typeof UNITS)[number]; onMap:()=>void; onRelations:()=>void}) {
  const c = useColors();
  const {read,total} = useProgress().counts(unit.eventIds);
  const wide = useWindowDimensions().width >= 960;
  return <View style={{borderWidth:1,borderColor:c.line,borderRadius:8,overflow:"hidden",backgroundColor:c.paper}}>
    <Artwork source={topicCovers[unit.id]} cover style={{width:"100%",height:wide?144:92}}/>
    <View style={{paddingHorizontal:12,paddingTop:8,gap:5}}>
      <Text style={{color:c.muted,fontSize:12}}>{unit.range} · 封面为示意插画</Text>
      <Text style={{color:c.ink,fontFamily:serif,fontSize:19,fontWeight:"700"}}>{unit.question}</Text>
      <View style={{flexDirection:"row",alignItems:"center",gap:10}}><Text style={{color:c.green,fontSize:12}}>已读 {read}/{total} 篇</Text><Meter value={read} total={total}/></View>
      <View style={{flexDirection:"row",gap:16}}>
        <Pressable accessibilityRole="button" onPress={onMap} style={{minHeight:44,justifyContent:"center"}}><Text style={{color:c.accent,fontWeight:"600"}}>看地名图　›</Text></Pressable>
        <Pressable accessibilityRole="button" onPress={onRelations} style={{minHeight:44,justifyContent:"center"}}><Text style={{color:c.green,fontWeight:"600"}}>理清人物关系　›</Text></Pressable>
      </View>
    </View>
  </View>;
}
