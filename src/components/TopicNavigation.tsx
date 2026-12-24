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
      flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 12,
      borderBottomWidth: 1, borderColor: c.line,
    }}>
      {panels.map(([id, label]) => (
        <Pressable key={id} accessibilityRole="tab" accessibilityState={{ selected: active === id }}
          onPress={() => onSelect(id)} style={{
            width: panels.length > 6 ? '25%' : '16.66%',
            minHeight: 44, flexShrink: 0, justifyContent: 'center', alignItems: 'center',
            paddingHorizontal: 2, borderBottomWidth: 3,
            borderColor: active === id ? c.accent : 'transparent',
          }}>
          <Text style={{ fontWeight: '700', fontSize: 14, textAlign: 'center',
            color: active === id ? c.accent : c.green }}>{label}</Text>
        </Pressable>
      ))}
    </View>
  );
}
export function TopicToolbar({ topic, ids, quizCount }: { topic: string; ids: readonly string[]; quizCount: number }) {
  const c = useColors();
  return (
    <View style={{ paddingHorizontal: 16, paddingVertical: 5, flexDirection: 'row',
      justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
      <Link href="/topics" dismissTo style={{ color: c.accent, fontWeight: '600', lineHeight: 24, paddingVertical: 10, minHeight: 44 }}>全部专题　›</Link>
      <View style={{width:"100%"}}><ProgressSummary ids={ids} explain /></View>
      <Link href={{ pathname: '/review', params: { topic } }} style={{ color: c.green, lineHeight: 24, paddingVertical: 10, minHeight: 44, fontSize: 12 }}>练习 · {quizCount}题　›</Link>
    </View>
  );
}
