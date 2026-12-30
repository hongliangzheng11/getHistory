import { AppLink as Link } from '../navigation';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import type { RegimeSnapshot } from '../data/divisionSnapshots';
import { useColors } from './AppUI';
import { useApp } from '../context/AppContext';

export function DivisionComparison({ snapshots, title = '同年政权分布', description = '查看当时的主要政权及都城', yearLabel = '政权年份', initialIndex=0,testID,currentEventId,yearRoles }: { snapshots: RegimeSnapshot[]; title?: string; description?: string; yearLabel?: string;initialIndex?:number;testID?:string;currentEventId?:string;yearRoles?:Record<string,string> }) {
  const c = useColors(),{fontScale}=useApp();
  const [selected, setSelected] = useState(Math.max(0,Math.min(initialIndex,snapshots.length-1)));
  const [open, setOpen] = useState(false);
  const selectedIndex=Math.max(0,Math.min(selected,snapshots.length-1));
  const snapshot = snapshots[selectedIndex];
  if(!snapshot)return null;

  return (
    <View testID={testID} style={{ backgroundColor: c.paper, padding: 10, borderRadius: 13, gap: 10, maxWidth:'100%' }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        style={{ minHeight: 44, justifyContent: 'center', gap: 5 }}
      >
        <Text style={{ color: c.ink, fontWeight: '700', fontSize: 16*fontScale,lineHeight:24*fontScale }}>{title}　{open ? '−' : '＋'}</Text>
        <Text style={{ color: c.muted, fontSize: 12*fontScale, lineHeight: 20*fontScale }}>{snapshots.length}个历史截面 · {description}</Text>
      </Pressable>
      {open && <>
      <ScrollView horizontal style={{maxWidth:'100%'}} showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        {snapshots.map(({ year }, index) => (
          <Pressable
            key={year}
            accessibilityRole="button"
            accessibilityLabel={yearLabel + ' ' + year}
            accessibilityState={{ selected: selectedIndex === index }}
            testID="comparison-year"
            onPress={() => setSelected(index)}
            style={{ minHeight: 44, paddingHorizontal: 12, justifyContent: 'center', borderRadius: 9,
              backgroundColor: selectedIndex === index ? c.green : c.greenSoft }}
          >
            <Text style={{ color: selectedIndex === index ? c.background : c.green, fontWeight: '600',fontSize:14*fontScale }}>{year}</Text>
            {yearRoles?.[year]&&<Text style={{color:selectedIndex===index?c.background:c.muted,fontSize:11*fontScale,lineHeight:16*fontScale}}>{yearRoles[year]}</Text>}
          </Pressable>
        ))}
      </ScrollView>
      <Text testID="comparison-selected-year" style={{color:c.accent,fontWeight:'700',fontSize:13*fontScale,lineHeight:20*fontScale}}>{snapshot.year} · {yearRoles?.[snapshot.year]??'局势截面'}</Text>
      {snapshot.lanes.map(([region, title, detail, slug]) => {
        const id='event-'+slug,current=currentEventId===id,ended=title.includes('终结');
        const style={backgroundColor:c.paperAlt,padding:12,borderRadius:10,gap:5,minHeight:56};
        const text=<>
          <Text style={{color:c.accent,fontSize:12*fontScale,lineHeight:20*fontScale}}>{region}{current?' · 当前篇':''}</Text>
          <Text style={{color:ended?c.muted:c.ink,fontSize:16*fontScale,fontWeight:'700',lineHeight:24*fontScale}}>{title}{current?'':'　›'}</Text>
          <Text style={{color:c.muted,fontSize:13*fontScale,lineHeight:21*fontScale}}>{detail}</Text>
        </>;
        return current?<View key={region} testID="comparison-current-lane" style={style}>{text}</View>:
          <Link key={region} href={{pathname:'/detail/[id]',params:{id}}} asChild>
            <Pressable testID="comparison-lane" style={style}>{text}</Pressable>
          </Link>;
      })}
      <Text style={{ color: c.muted, fontSize: 12*fontScale, lineHeight: 20*fontScale }}>{snapshot.note}</Text>
      {snapshot.evidence?.map((e,index)=><Text key={index} style={{color:c.muted,fontSize:12*fontScale,lineHeight:19*fontScale}}>{e.title} · {e.locator}</Text>)}
      </>}
    </View>
  );
}
