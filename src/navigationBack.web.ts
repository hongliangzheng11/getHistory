import { resolveDestination } from './navigationPolicy';

const markerKey = 'guanshi:navigation-reload-origin';
let restoredOrigin = false;
let initialized = false;
type BrowserNavigation = {
  currentEntry?: { index: number };
  entries(): { index: number; url?: string }[];
};

function currentPath() { return window.location.pathname + window.location.search; }

// Modern browsers expose same-origin entries without revealing external history.
function previousInternalEntry(): boolean | undefined {
  const nav = (window as Window & { navigation?: BrowserNavigation }).navigation;
  if (!nav?.currentEntry) return undefined;
  const previous = nav.entries().find(entry => entry.index === nav.currentEntry!.index - 1);
  if (!previous?.url) return false;
  const url = new URL(previous.url);
  return url.origin === window.location.origin && !!resolveDestination(url.pathname + url.search);
}

/** Retain only temporary navigation metadata across a reload (not learning data).
 * Older browsers lack the Navigation API, so save a boolean for the exact
 * current internal path at pagehide. Never use the marker for a new deep link.
 */
export function installReloadBack(hasAncestor: () => boolean) {
  if (!initialized) try {
    initialized = true;
    const type = (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type;
    const marker = sessionStorage.getItem(markerKey);
    restoredOrigin = type === 'reload' && marker === currentPath();
    sessionStorage.removeItem(markerKey);
  } catch { restoredOrigin = false; }
  function save() {
    try {
      if (hasAncestor() || restoredOrigin) sessionStorage.setItem(markerKey, currentPath());
      else sessionStorage.removeItem(markerKey);
    } catch { /* private browsers may deny session storage */ }
  }
  function clear() { restoredOrigin = false; }
  window.addEventListener('pagehide', save);
  window.addEventListener('popstate', clear);
  return () => {
    window.removeEventListener('pagehide', save);
    window.removeEventListener('popstate', clear);
  };
}

export function backAfterReload(): boolean {
  if (!(previousInternalEntry() ?? restoredOrigin)) return false;
  restoredOrigin = false;
  window.history.back();
  return true;
}