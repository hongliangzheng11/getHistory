import { AppLink as Link } from '../navigation';
import { Pressable, Text, View } from 'react-native';
import { useColors } from './AppUI';
import { ProgressSummary } from './LearningProgress';

export function TopicNavigation({ panels, active, onSelect }: {
  panels: readonly (readonly [string, string])[]; active: string; onSelect: (id: string) => void;
}) {
  const c = useColors();
  return (
    <View accessibilityRole="tablist" testID="topic-navigation" style={{
      flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: 16, padding: 4,
      borderWidth: 1, borderColor: c.line, borderRadius: 14, backgroundColor: c.paper,
    }}>
      {panels.map(([id, label]) => (
        <Pressable key={id} accessibilityRole="tab" accessibilityState={{ selected: active === id }}
          onPress={() => onSelect(id)} style={{
            width: panels.length > 6 ? '25%' : '16.66%',
            minHeight: 44, flexShrink: 0, justifyContent: 'center', alignItems: 'center',
            paddingHorizontal: 2, borderRadius: 10,
            backgroundColor: active === id ? c.ink : 'transparent',
          }}>
          <Text style={{ fontWeight: '700', fontSize: 14, textAlign: 'center',
            color: active === id ? c.paper : c.green }}>{label}</Text>
        </Pressable>
      ))}
    </View>
  );
}
export function TopicToolbar({ topic, ids, quizCount }: { topic: string; ids: readonly string[]; quizCount: number }) {
  const c = useColors();
  return (
    <View style={{ marginHorizontal: 16, marginTop: 12, marginBottom: 10, paddingHorizontal: 12, paddingVertical: 4, flexDirection: 'row',
      backgroundColor: c.paper, borderWidth: 1, borderColor: c.line, borderRadius: 14,
      justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
      <Link href="/topics" dismissTo style={{ color: c.accent, fontWeight: '600', lineHeight: 24, paddingVertical: 10, minHeight: 44 }}>全部专题　›</Link>
      <Link href={{ pathname: '/review', params: { topic } }} style={{ color: c.green, lineHeight: 24, paddingVertical: 10, minHeight: 44, fontSize: 12 }}>练习 · {quizCount}题　›</Link>
      <View style={{width:"100%"}}><ProgressSummary ids={ids} explain /></View>
    </View>
  );
}
