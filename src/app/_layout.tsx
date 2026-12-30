import { Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { AppProvider, useApp } from '../context/AppContext';
import { darkColors, lightColors } from '../theme';
import { useNavigationSupport } from '../navigation';

export { ErrorBoundary } from 'expo-router';

function AppNavigator() {
  useNavigationSupport();
  const { darkMode } = useApp();
  const pathname = usePathname();
  const viewingImage = pathname === '/image-viewer';
  const { width } = useWindowDimensions();
  const workspace = width >= 960 && (pathname.startsWith('/detail/') ||
    ['/people', '/chapters', '/history', '/relations', '/unit', '/search', '/ask', '/topics', '/evolution', '/stories'].includes(pathname));
  const maxWidth = viewingImage ? '100%' : workspace ? 1240 : 480;
  return (
    <View style={[styles.appShell, { maxWidth }, { backgroundColor: darkMode ? darkColors.background : lightColors.background }]}>
      <StatusBar style={darkMode ? 'light' : 'dark'} />
      <Stack screenOptions={{ title: '观史', headerShown: false, contentStyle: { backgroundColor: darkMode ? darkColors.background : lightColors.background, width: '100%', alignSelf: 'center' } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="detail/[id]" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="search" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="review" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="image-viewer" options={{ animation: 'none', gestureEnabled: true, contentStyle: { backgroundColor: '#26231E' } }} />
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
