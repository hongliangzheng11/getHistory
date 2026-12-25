import { AppLink as Link } from '../navigation';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColors } from '../components/AppUI';
import { useApp } from '../context/AppContext';
import { serif } from '../components/Ink';
import { Bar } from '../components/Reading';
import { useProgress, progressLabel } from '../components/LearningProgress';
import { UnitArt } from '../components/UnitArt';
import { UNITS, unitHref } from '../data/units';
import { orderedUnits } from '../data/topicOrder';
export default function Catalog() {
  const c = useColors();
  const { fontScale } = useApp();
  const progress = useProgress();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.background }}>
      <Bar title="全部专题" />
      <ScrollView contentContainerStyle={{ width:'100%', maxWidth:480, alignSelf:'center', padding:18, gap:12, paddingBottom:54 }}>
        <Text style={{ fontSize: 22, fontWeight: '700', color: c.ink, fontFamily: serif }}>按时代选读</Text>
        <Text style={{ fontSize: 13, color: c.muted, lineHeight: 20, marginBottom: 4 }}>
          从上古传说到 1949 年 · 共 {UNITS.length} 个专题
        </Text>
        {orderedUnits.map((unit, i) => {
          const state = progress.counts(unit.eventIds); const count = state.read;
          return (
            <Link key={unit.id} href={unitHref(unit.id)} asChild>
              <Pressable style={{ borderRadius: 13, borderWidth:1, borderColor:c.line, overflow:'hidden', backgroundColor:c.paper }}>
                <View style={{ aspectRatio: 3.15, backgroundColor: unit.tone, overflow: 'hidden' }}>
                  <UnitArt unit={unit} small />
                  <View
                    style={{
                      position: 'absolute',
                      top: 12,
                      left: 13,
                      borderColor: '#FFF5DE99',
                      borderRadius: 5,
                      borderWidth: 1,
                      padding: 4,
                    }}
                  >
                    <Text style={{ color: '#FFF6DF', fontSize: 12, fontWeight: '700' }}>
                      {String(i + 1).padStart(2, '0')}
                    </Text>
                  </View>
                </View>
                <View style={{ padding: 14, gap: 6 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Text
                      style={{ color: c.ink, fontFamily: serif, fontWeight: '700', fontSize: 19, flex: 1 }}
                    >
                      {unit.title}
                    </Text>
                    <Text style={{ color: c.accent, fontSize: 20 }}>›</Text>
                  </View>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 4,
                      flexWrap: 'wrap',
                    }}
                  >
                    <Text style={{ color: c.accent, fontSize: 12 }}>{unit.range}</Text>
                    <Text style={{ color: count ? c.accent : c.muted, fontSize: 12 }}>
                      {progressLabel(state)}
                    </Text>
                  </View>
                  <Text style={{ color: c.muted, fontSize: 14 * fontScale, lineHeight: 22 * fontScale }}>{unit.question}</Text>
                  <Text style={{ color: c.green, fontSize: 12, lineHeight: 20 }}>
                    脉络 · 人物关系 · 人物精读 · 制度 · 地图 · 图录
                  </Text>
                </View>
                {count > 0 && (
                  <View
                    style={{
                      height: 4,
                      backgroundColor: c.accent,
                      width: ((100 * count) / unit.eventIds.length + '%') as `${number}%`,
                    }}
                  />
                )}
              </Pressable>
            </Link>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
