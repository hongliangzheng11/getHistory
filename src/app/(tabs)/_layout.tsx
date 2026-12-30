import { Tabs } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '../../components/AppUI';

import { Icon, serif } from '../../components/Ink';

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
          <View style={[styles.iconWrap, { backgroundColor: 'transparent' }]}>
            <Icon name={route.name} size={23} color={typeof color === 'string' ? color : colors.muted} />
          </View>
        ),
        tabBarStyle: {
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: colors.paper,
          borderWidth: 0,
          borderTopWidth: 1,
          borderColor: colors.line,
          borderTopLeftRadius: 17, borderTopRightRadius: 17,
          height: 66 + insets.bottom,
          paddingTop: 4,
          paddingBottom: Math.max(4, insets.bottom),
          shadowColor: '#3C3024',
          shadowOpacity: 0.08,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 7 },
          elevation: 7,
        },
        tabBarItemStyle: { paddingTop: 1 },
      })}
    >
      <Tabs.Screen name="index" options={{ title: '观史' }} />
      <Tabs.Screen name="people" options={{ title: '探索' }} />
      <Tabs.Screen name="chapters" options={{ title: '研读' }} />
      <Tabs.Screen name="practice" options={{ title: '温故' }} />
      <Tabs.Screen name="me" options={{ title: '我的' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconWrap: { width: 40, height: 27, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  labelWrap: { alignItems: 'center', gap: 3, paddingTop: 2 },
  label: { fontFamily: serif, fontSize: 12, lineHeight: 17, flexShrink: 0 },
  indicator: { width: 25, height: 3, borderRadius: 2 },
});
