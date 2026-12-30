import { darkColors } from '../theme';
import { PaperTexture } from '../components/PaperArt';
import { AppLink as Link } from '../navigation';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColors } from '../components/AppUI';
import { useApp } from '../context/AppContext';
import { serif } from '../components/Ink';
import { Bar } from '../components/Reading';
import { useProgress } from '../components/LearningProgress';
import { Artwork, Meter, topicCovers } from '../components/ModuleUI';
import { unitHref } from '../data/units';
import { orderedUnits } from '../data/topicOrder';
export default function Catalog() {
  const c = useColors();
  const { fontScale } = useApp();
  const wide = useWindowDimensions().width >= 960;
  const progress = useProgress();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.background }}>
      <PaperTexture dark={c.background === darkColors.background}/>
      <Bar title="全部专题" compact />
      <ScrollView contentContainerStyle={{ width:'100%', maxWidth:wide?1180:480, alignSelf:'center', padding:18, gap:12, paddingBottom:54, flexDirection:wide?'row':'column', flexWrap:wide?'wrap':'nowrap' }}>
        {orderedUnits.map(unit => {
          const state = progress.counts(unit.eventIds); const count = state.read;
          return (
            <Link key={unit.id} href={unitHref(unit.id)} asChild>
              <Pressable style={{ width:wide?'49%':undefined, borderRadius: 8, borderWidth:1, borderColor:c.line, overflow:'hidden', backgroundColor:c.paper }}>
                <View>
                <Artwork cover source={topicCovers[unit.id]}
                  style={{width:'100%',height:108}}/>
                <Text style={{position:'absolute',left:8,bottom:8,color:'#FFFDF4',backgroundColor:'#292620',borderRadius:4,paddingHorizontal:6,paddingVertical:3,fontSize:12}}>{unit.range}</Text>
                </View>
                <View style={{ padding: 14, gap: 6 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Text
                      style={{ color: c.ink, fontFamily: serif, fontWeight: '700', fontSize: 19, flex: 1 }}
                    >
                      {unit.title}
                    </Text>
                    <Text style={{ color: c.muted, fontSize: 12 }}>{unit.stages.length} 阶段 · {state.total} 篇</Text>
                  </View>
                  <Text style={{color:c.ink,fontSize:15*fontScale,lineHeight:23*fontScale}}>{unit.question}</Text>
                  <View style={{flexDirection:'row',gap:12,alignItems:'center'}}>
                    <Text style={{color:c.accent,fontSize:13}}>已读 {count}/{state.total} 篇</Text>
                    <Meter value={count} total={state.total}/>
                    <Text style={{color:c.green,fontWeight:'700'}}>进入 ›</Text>
                  </View>
                </View>
              </Pressable>
            </Link>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
