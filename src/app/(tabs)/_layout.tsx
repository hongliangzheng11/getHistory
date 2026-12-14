import { Tabs } from 'expo-router';
import { StyleSheet, View } from 'react-native';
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
        tabBarLabelStyle: {
          fontSize: 11,
          lineHeight: 17,
          height: 18,
          flexShrink: 0,
          fontWeight: '600',
          marginTop: 2,
        },
        tabBarIcon: ({ color, focused }) => (
          <View style={[styles.iconWrap, { backgroundColor: focused ? colors.accentSoft : 'transparent' }]}>
            <Icon name={route.name} size={21} color={typeof color === 'string' ? color : colors.muted} />
          </View>
        ),
        tabBarStyle: {
          position: 'absolute',
          left: 14,
          right: 14,
          bottom: 8,
          backgroundColor: colors.paper,
          borderTopWidth: 0,
          borderRadius: 23,
          height: 67 + Math.max(0, insets.bottom - 8),
          paddingTop: 4,
          paddingBottom: Math.max(4, insets.bottom - 8),
          shadowColor: '#24281f',
          shadowOpacity: 0.15,
          shadowRadius: 18,
          shadowOffset: { width: 0, height: 7 },
          elevation: 12,
        },
        tabBarItemStyle: { paddingTop: 1 },
      })}
    >
      <Tabs.Screen name="index" options={{ title: '时间线' }} />
      <Tabs.Screen name="people" options={{ title: '人物' }} />
      <Tabs.Screen name="chapters" options={{ title: '篇目' }} />
      <Tabs.Screen name="me" options={{ title: '我的' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconWrap: { width: 34, height: 27, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
