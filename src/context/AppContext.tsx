import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, AppState, View } from 'react-native';
import {
  DEFAULT_STATE,
  LEGACY_KEY,
  STORAGE_KEY,
  limitScale,
  localDay,
  parseState,
  recordAnswer,
  type LearningState,
  type RoundResult,
} from './learning';
import Storage from './storage';
import { eventHeading, migrateEventHeadings, readingPositions } from '../data/readingPositions';
import { tableRowCount } from '../data/tables';

type AppContextValue = LearningState & {
  adjustedPositions: string[];
  clearRecent: () => void;
  ready: boolean;
  storageError: 'read' | 'write' | null;
  retryStorage: () => void;
  toggleFavorite: (id: string) => void;
  markRead: (id: string) => void;
  toggleRead: (id: string) => void;
  recordVisit: (id: string) => void;
  setPosition: (id: string, block: number) => void;
  setDarkMode: (value: boolean) => void;
  changeFontScale: (delta: number) => void;
  answerQuestion: (id: string, correct: boolean, round?: Pick<RoundResult, 'score' | 'total'>) => void;
};
const AppContext = createContext<AppContextValue | undefined>(undefined);

type Update = (saved: LearningState) => LearningState;
type Session = {
  committed: LearningState;
  status: 'loading' | 'loaded' | 'readFailed';
  pending: Update[];
  migrated: boolean;
};

async function loadState() {
  const current = await Storage.getItem(STORAGE_KEY);
  if (current !== null) {
    const saved = parseState(current);
    const positionHeadings = migrateEventHeadings(saved.positions, saved.positionHeadings);
    return { saved: { ...saved, positionHeadings }, migrated: positionHeadings !== saved.positionHeadings };
  }
  const legacy = await Storage.getItem(LEGACY_KEY);
  return legacy === null
    ? { saved: DEFAULT_STATE, migrated: false }
    : { saved: parseState(legacy, true), migrated: true };
}

function membership(key: 'favorites' | 'readItems', id: string, include: boolean): Update {
  return (s) => {
    const ids = s[key];
    if (ids.includes(id) === include) return s;
    return { ...s, [key]: include ? [...ids, id] : ids.filter((entry) => entry !== id) };
  };
}

export function AppProvider({ children }: React.PropsWithChildren) {
  const [session, setSession] = useState<Session>({
    committed: DEFAULT_STATE,
    status: 'loading',
    pending: [],
    migrated: false,
  });
  const [readAttempt, setReadAttempt] = useState(0);
  const [writeFailed, setWriteFailed] = useState(false);
  const writing = useRef(false);
  const { committed, status, pending, migrated } = session;
  const saved = useMemo(() => pending.reduce((state, update) => update(state), committed), [pending, committed]);

  useEffect(() => {
    let active = true;
    loadState()
      .then(({ saved: previous, migrated }) => {
        if (!active) return;
        setSession(({ pending }) => ({
          committed: previous,
          status: 'loaded',
          pending,
          migrated,
        }));
      })
      .catch(() => {
        if (active) setSession((s) => ({ ...s, status: 'readFailed' }));
      });
    return () => {
      active = false;
    };
  }, [readAttempt]);

  // Persist each queued user operation against the newest stored snapshot.
  // One in-flight batch is acknowledged only after its write succeeds.
  useEffect(() => {
    if (status !== 'loaded' || writing.current || writeFailed || (!migrated && !pending.length)) return;
    writing.current = true;
    const batch = pending;
    Storage.updateItem(STORAGE_KEY, (raw) => {
      const base = raw === null ? committed : parseState(raw);
      const positionHeadings = migrateEventHeadings(base.positions, base.positionHeadings);
      const current = positionHeadings === base.positionHeadings ? base : { ...base, positionHeadings };
      return JSON.stringify(batch.reduce((state, update) => update(state), current));
    }).then(async (raw) => {
      let next = parseState(raw);
      // Another tab can write immediately after our lock is released.
      try {
        const latest = await Storage.getItem(STORAGE_KEY);
        if (latest !== null) next = parseState(latest);
      } catch {
        // The write itself succeeded. Never replay that acknowledged batch.
      }
      writing.current = false;
      setSession(s => ({ ...s, committed: next, pending: s.pending.slice(batch.length), migrated: false }));
      setWriteFailed(false);
    }).catch(() => {
      writing.current = false;
      setWriteFailed(true);
    });
  }, [status, committed, pending, migrated, writeFailed]);

  useEffect(() => Storage.subscribe(STORAGE_KEY, () => {
    if (writing.current) return;
    void loadState().then(({ saved: latest }) => {
      if (!writing.current) setSession(s => s.status === 'loaded' ? { ...s, committed: latest } : s);
    }).catch(() => {});
  }), []);

  const retryStorage = useCallback(() => {
    if (status === 'readFailed') setReadAttempt((n) => n + 1);
    else if (writeFailed) setWriteFailed(false);
  }, [status, writeFailed]);

  // Keep concrete add/remove, visit, clear and answer operations until they
  // are committed. Optimistic local state is derived from that same queue.
  const change = useCallback((prepare: (current: LearningState) => Update) => {
    setSession(s => {
      const current = s.pending.reduce((state, update) => update(state), s.committed);
      const update = prepare(current);
      return update(current) === current ? s : { ...s, pending: [...s.pending, update] };
    });
  }, []);

  const toggleFavorite = useCallback(
    (id: string) => change((s) => membership('favorites', id, !s.favorites.includes(id))),
    [change],
  );
  const markRead = useCallback((id: string) => change(() => membership('readItems', id, true)), [change]);
  const toggleRead = useCallback(
    (id: string) => change((s) => membership('readItems', id, !s.readItems.includes(id))),
    [change],
  );
  const recordVisit = useCallback(
    (id: string) =>
      change(
        () => (s) =>
          s.recentItems[0] === id
            ? s
            : { ...s, recentItems: [id, ...s.recentItems.filter((item) => item !== id)] },
      ),
    [change],
  );
  const clearRecent = useCallback(() => change(() => s => s.recentItems.length ? { ...s, recentItems: [] } : s), [change]);
  const setPosition = useCallback(
    (id: string, block: number) => {
      if (!Number.isSafeInteger(block) || block < 0) return;
      const rows = /^shiji-\d+$/.test(id) ? tableRowCount(Number(id.slice(6))) : 0;
      if (rows && block >= rows) return;
      const heading = eventHeading(id, block);
      if (id.startsWith('event-') && !heading) return;
      change(() => s => s.positions[id] === block && (!heading || s.positionHeadings[id] === heading) ? s : {
        ...s, positions: { ...s.positions, [id]: block },
        positionHeadings: heading ? { ...s.positionHeadings, [id]: heading } : s.positionHeadings,
      });
    },
    [change],
  );
  const setDarkMode = useCallback((darkMode: boolean) => change(() => (s) => ({ ...s, darkMode })), [change]);
  const changeFontScale = useCallback(
    (delta: number) => change(() => current => ({ ...current, fontScale: limitScale(current.fontScale + delta) })),
    [change],
  );
  const answerQuestion = useCallback<AppContextValue['answerQuestion']>(
    (id, correct, round) => {
      const day = localDay();
      change(() => (s) => recordAnswer(s, id, correct, day, round && { ...round, day }));
    },
    [change],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      ...saved,
      ...readingPositions(saved.positions, saved.positionHeadings),
      clearRecent,
      ready: status !== 'loading',
      storageError: status === 'readFailed' ? 'read' : writeFailed ? 'write' : null,
      retryStorage,
      toggleFavorite,
      markRead,
      toggleRead,
      recordVisit,
      setPosition,
      setDarkMode,
      changeFontScale,
      answerQuestion,
    }),
    [
      saved,
      clearRecent,
      status,
      writeFailed,
      retryStorage,
      toggleFavorite,
      markRead,
      toggleRead,
      recordVisit,
      setPosition,
      setDarkMode,
      changeFontScale,
      answerQuestion,
    ],
  );

  // 首次恢复完成后再挂载阅读器和复习页，避免深链接先把上次位置写成第一段。
  if (!value.ready) {
    return (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator accessibilityLabel="恢复本机学习记录" />
      </View>
    );
  }
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const value = useContext(AppContext);
  if (!value) throw new Error('useApp must be used inside AppProvider');
  return value;
}

// 跨日停留或从后台回来时，及时刷新到期题数。
export function useLocalDay() {
  const [today, setToday] = useState(localDay);
  useEffect(() => {
    const refresh = () => setToday(localDay());
    const timer = setInterval(refresh, 60000);
    const listener = AppState.addEventListener('change', refresh);
    return () => {
      clearInterval(timer);
      listener.remove();
    };
  }, []);
  return today;
}
