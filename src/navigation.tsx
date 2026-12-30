import { Link as ExpoLink, useNavigationContainerRef, useRouter, type Href, type LinkProps } from 'expo-router';
import { BackHandler, Platform } from 'react-native';
import { useCallback, useEffect } from 'react';
import { backAfterReload, installReloadBack } from './navigationBack';
import { appStack, planNavigation, resolveDestination } from './navigationPolicy';

// Shared across links and imperative buttons. Ignore additional taps from
// the same still-visible screen while one transition is queued.
let pending: { key: string; until: number } | undefined;

function guarded(key: string) {
  const now = Date.now();
  if (pending?.key === key && now < pending.until) return false;
  pending = { key, until: now + 450 };
  return true;
}

export function useNavigationSupport() {
  const navigation = useNavigationContainerRef();
  const { back } = useAppRouter();
  useEffect(() => {
    const removeReload = installReloadBack(() => appStack(navigation.getRootState()).length > 1);
    // SDK 58 can delegate an Android system Back to the Activity even when
    // our nested app stack has a previous screen. Use the same business back
    // action as the visible toolbar; at the tab root keep Android's default.
    const hardwareBack = Platform.OS === 'android' ? BackHandler.addEventListener('hardwareBackPress', () => {
      const routes = appStack(navigation.getRootState());
      if (!routes.length || (routes.length === 1 && routes[0].name === '(tabs)')) return false;
      back();
      return true;
    }) : undefined;
    return () => { hardwareBack?.remove(); removeReload(); };
  }, [navigation, back]);
}

export function useAppRouter() {
  const router = useRouter();
  const navigation = useNavigationContainerRef();
  function snapshot() {
    const state = navigation.getRootState();
    return appStack(state);
  }
  function push(href: Href, dismissTo = false, preserveProfile = false) {
    const result = resolveDestination(ExpoLink.resolveHref(href));
    if (!result) return;
    const routes = snapshot();
    const current = routes[routes.length - 1];
    const plan = planNavigation(routes, result, preserveProfile);
    if (plan.action === 'stay' || !guarded(current?.key ?? 'initial')) return;
    if (plan.action === 'tab') {
      if (current?.name === '(tabs)') router.navigate(href);
      else if (routes.some(route => route.name === '(tabs)')) router.dismissTo(href);
      else router.replace(href);
    } else if (dismissTo) router.dismissTo(href);
    else if (plan.action === 'pop') router.dismiss(plan.count);
    else if (plan.action === 'replace') router.replace(href);
    else router.push(href);
  }
  const back = useCallback(() => {
    const routes = appStack(navigation.getRootState());
    if (!guarded(routes[routes.length - 1]?.key ?? 'initial')) return;
    if (router.canGoBack()) router.back();
    else if (!backAfterReload()) router.replace('/');
  }, [navigation, router]);
  return { push, back };
}

// Keep Expo's real href, accessibility and modified web click behavior.
// Every ordinary activation routes through the same live stack policy.
export function AppLink({ onPress, href, dismissTo, push, replace, preserveProfile, ...props }: LinkProps & { preserveProfile?: boolean }) {
  const router = useAppRouter();
  // Explicit legacy push/replace flags are intentionally superseded by policy.
  void push; void replace;
  if (!resolveDestination(ExpoLink.resolveHref(href))) return null;
  return <ExpoLink {...props} href={href} onPress={event => {
    onPress?.(event);
    if (event.defaultPrevented) return;
    if (Platform.OS === 'web' && 'button' in event &&
      ((event.button != null && event.button !== 0) || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey ||
        (props.target && props.target !== '_self'))) return;
    event.preventDefault();
    router.push(href, dismissTo, preserveProfile);
  }} />;
}