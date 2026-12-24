import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StyleSheet, View } from 'react-native';
import { AppProvider, useApp } from '../context/AppContext';
import { darkColors, lightColors } from '../theme';
import { useNavigationSupport } from '../navigation';

export { ErrorBoundary } from 'expo-router';

function AppNavigator() {
  useNavigationSupport();
  const { darkMode } = useApp();
  return (
    <View style={[styles.appShell, { backgroundColor: darkMode ? darkColors.background : lightColors.background }]}>
      <StatusBar style={darkMode ? 'light' : 'dark'} />
      <Stack screenOptions={{ title: '观史', headerShown: false, contentStyle: { backgroundColor: darkMode ? darkColors.background : lightColors.background } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="detail/[id]" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="search" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="review" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
      </Stack>
    </View>
  );
}

export default function RootLayout() {
  return <SafeAreaProvider style={styles.provider}><AppProvider><AppNavigator /></AppProvider></SafeAreaProvider>;
}

const styles = StyleSheet.create({
  provider: { flex: 1, width: '100%' },
  appShell: { flex: 1, width: '100%', maxWidth: 480, alignSelf: 'center', overflow: 'hidden', shadowColor: '#243027', shadowOpacity: 0.13, shadowRadius: 28, shadowOffset: { width: 0, height: 8 }, elevation: 8 },
});
