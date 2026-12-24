import { Tabs } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '../../components/AppUI';

import { Icon } from '../../components/Ink';

export default function TabLayout() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarIconStyle: { height: 27, flexGrow: 0, flexShrink: 0 },
        tabBarLabelPosition: 'below-icon',
        tabBarLabel: ({ color, focused, children }) => (
          <View style={styles.labelWrap}>
            <Text style={[styles.label, { color, fontWeight: focused ? '700' : '500' }]}>{children}</Text>
            <View style={[styles.indicator, { backgroundColor: focused ? colors.accent : 'transparent' }]} />
          </View>
        ),
        tabBarIcon: ({ color, focused }) => (
          <View style={[styles.iconWrap, { backgroundColor: focused ? colors.accentSoft : 'transparent' }]}>
            <Icon name={route.name} size={21} color={typeof color === 'string' ? color : colors.muted} />
          </View>
        ),
        tabBarStyle: {
          position: 'absolute',
          left: 10,
          right: 10,
          bottom: 8,
          backgroundColor: colors.paper,
          borderWidth: 1,
          borderTopWidth: 1,
          borderColor: colors.line,
          borderRadius: 18,
          height: 72 + Math.max(0, insets.bottom - 8),
          paddingTop: 4,
          paddingBottom: Math.max(4, insets.bottom - 8),
          shadowColor: '#3C3024',
          shadowOpacity: 0.11,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 7 },
          elevation: 7,
        },
        tabBarItemStyle: { paddingTop: 1 },
      })}
    >
      <Tabs.Screen name="index" options={{ title: '时间线' }} />
      <Tabs.Screen name="people" options={{ title: '人物' }} />
      <Tabs.Screen name="chapters" options={{ title: '读史' }} />
      <Tabs.Screen name="me" options={{ title: '我的' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconWrap: { width: 40, height: 27, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  labelWrap: { alignItems: 'center', gap: 3, paddingTop: 2 },
  label: { fontSize: 12, lineHeight: 17, flexShrink: 0 },
  indicator: { width: 34, height: 3, borderRadius: 2 },
});
