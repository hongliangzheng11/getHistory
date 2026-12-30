/** Navigation policy for the app's single root stack.
 * Collection -> content is a drill-down. Profiles (people/events) and reading
 * chapters are peers within their own lane; following peers replaces the
 * current screen. Maps, source chapters and practice remain legitimate child
 * screens. Revisiting an ancestor closes that cycle instead of pushing it.
 */
import { canonicalPersonId } from './data/personIdentity';

export type TabName = "index" | "people" | "chapters" | "practice" | "me";
export type RouteEntry = { name: string; key: string; params?: object; tab?: TabName };
type Snapshot = { index?: number; routes: readonly (Omit<RouteEntry, 'key'> & { key?: string; state?: Snapshot })[] };

// Expo Router places the application stack under a generated root route.
// Descend focused wrapper routes but stop at our stack, not its child tabs.
export function appStack(state: Snapshot | undefined): RouteEntry[] {
  if (!state?.routes.length) return [];
  const index = state.index ?? state.routes.length - 1;
  const active = state.routes.slice(0, index + 1);
  if (state.routes.some(route => ['(tabs)', 'detail/[id]', 'unit', 'search', 'topics', 'review', 'history', 'relations', 'evolution', 'ask', 'plan', 'stories', 'pilot', 'modal', 'image-viewer'].includes(route.name))) {
    return active.map(route => {
      const tab = route.name === "(tabs)" ? route.state?.routes[route.state.index ?? 0]?.name as TabName | undefined : undefined;
      return { ...route, key: route.key ?? route.name, ...(tab ? { tab } : {}) };
    });
  }
  return appStack(state.routes[index]?.state);
}

export type Destination = { name: string; params: Record<string, string>; tab?: TabName };
export type NavigationPlan = { action: 'push' | 'replace' | 'stay' | 'tab' } | { action: 'pop'; count: number };

function stringParams(params?: object): Record<string, string> {
  return Object.fromEntries(Object.entries(params ?? {}).filter(([, value]) => value != null)
    .map(([key, value]) => [key, key === 'id' || key === 'relatedId' ? canonicalPersonId(String(value)) : String(value)]));
}

function matches(route: RouteEntry, destination: Destination) {
  if (route.name !== destination.name) return false;
  if (route.name === "(tabs)" && destination.tab) return route.tab === destination.tab;
  const previous = stringParams(route.params);
  const next = destination.params;
  // A link without a reading anchor may re-use the existing article position.
  if (route.name === 'detail/[id]' && Object.keys(next).length === 1 && next.id)
    return previous.id === next.id;
  return Object.keys(previous).length === Object.keys(next).length &&
    Object.entries(next).every(([key, value]) => previous[key] === value);
}

function peerLane(route: Pick<RouteEntry, 'name' | 'params'>) {
  if (route.name === 'detail/[id]') {
    const { id = '' } = stringParams(route.params);
    return id.startsWith('event-') || id.startsWith('person-') ? 'profile' : 'chapter';
  }
  if (route.name === 'unit') {
    const { view = '', year = '', chapter = '', royal = '' } = stringParams(route.params);
    return view || year || chapter || royal ? 'unit-subview' : 'unit-guide';
  }
  return null;
}

export function planNavigation(routes: readonly RouteEntry[], destination: Destination, preserveProfile = false): NavigationPlan {
  const current = routes[routes.length - 1];
  if (!current) return { action: 'push' };
  if (matches(current, destination)) return { action: 'stay' };
  // Explicit tabs must select the nested screen rather than only pop.
  if (destination.name === '(tabs)' && destination.tab) return { action: 'tab' };
  // Keep the nearest collection/quiz as the business origin. A matching
  // article *below* a search or quiz must not close that active workflow.
  const origins = ['(tabs)', 'search', 'topics', 'review', 'history', 'relations', 'evolution', 'ask', 'plan', 'stories', 'pilot'];
  // Opening an existing collection or practice itself is an explicit return
  // to that workflow, even if another collection was opened in between.
  const boundary = origins.includes(destination.name) ? -1 : routes.findLastIndex(route => origins.includes(route.name));
  const ancestor = routes.findLastIndex((route, index) => index >= boundary && matches(route, destination));
  if (ancestor >= 0) return { action: 'pop', count: routes.length - 1 - ancestor };
  const lane = peerLane(current);
  const preserve = preserveProfile && lane === 'profile';
  return !preserve && lane && lane === peerLane(destination) ? { action: 'replace' } : { action: 'push' };
}

/** Only known bundled app destinations are accepted by the shared navigator. */
export function resolveDestination(href: string): Destination | null {
  if (!href.startsWith('/') || href.startsWith('//')) return null;
  const [path, search = ''] = href.split('?', 2);
  const params: Record<string, string> = {};
  new URLSearchParams(search).forEach((value, key) => { params[key] = key === 'id' || key === 'relatedId' ? canonicalPersonId(value) : value; });
  const detail = /^\/detail\/([^/]+)$/.exec(path);
  if (detail) {
    try { return { name: 'detail/[id]', params: { ...params, id: canonicalPersonId(decodeURIComponent(detail[1])) } }; }
    catch { return null; }
  }
  if (['/unit', '/topics', '/search', '/review', '/history', '/relations', '/evolution', '/ask', '/plan', '/stories', '/pilot', '/modal', '/image-viewer'].includes(path))
    return { name: path.slice(1), params };
  const tabPaths: Record<string, TabName> = { '/': 'index', '/people': 'people', '/chapters': 'chapters', '/practice': 'practice', '/me': 'me' };
  if (Object.prototype.hasOwnProperty.call(tabPaths, path)) return { name: '(tabs)', params, tab: tabPaths[path] };
  return null;
}
