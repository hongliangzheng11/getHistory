import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, AppState, View } from 'react-native';
import {
  DEFAULT_STATE,
  STORAGE_KEY,
  limitScale,
  localDay,
  parseState,
  recordAnswer,
  type LearningState,
  type RoundResult,
} from './learning';
import Storage from './storage';
import { recoverLocalState } from './learningRecovery';
import { migratePersonAliases, personMigrationArchiveKey } from './personAliasMigration';
import { canonicalPersonId } from '../data/personIdentity';
import { applyLearningUpdates, type LearningUpdate } from './learningWrites';
import { recordPilot } from './pilotState';
import { setTimelineMembership, renameTimeline as renameCollection, deleteTimeline as deleteCollection } from './personalKnowledge';
import { LearningWriteNotice } from './LearningWriteNotice';
import { RESTORE_POINT_KEY, parseLearningBackup, restoreState, serializeLearningBackup, type LearningBackup, type RestoreMode } from './learningBackup';
import { eventHeading, migrateEventHeadings, readingPositions } from '../data/readingPositions';
import { tableRowCount } from '../data/tables';

type AppContextValue = LearningState & {
  adjustedPositions: string[];
  clearRecent: () => void;
  ready: boolean;
  storageError: 'read' | 'write' | null;
  isolatedRecords: number;
  dismissIsolationNotice: () => void;
  retryStorage: () => void;
  backupReady: boolean;
  exportLearningBackup: () => Promise<string>;
  getRestorePoint: () => Promise<LearningBackup | null>;
  restoreLearningBackup: (backup: LearningBackup, mode: RestoreMode) => Promise<void>;
  toggleFavorite: (id: string) => void;
  saveNote: (key: string, text: string) => void;
  setPlan: (plan: NonNullable<LearningState['plan']>) => void;
  answerPilot: (id: string, stage: number, index: number, choice: number) => void;
  changeTimeline: (name: string, eventId: string, include: boolean) => void;
  renameTimeline: (oldName: string, newName: string) => void;
  deleteTimeline: (name: string) => void;
  markRead: (id: string) => void;
  toggleRead: (id: string) => void;
  recordVisit: (id: string) => void;
  setPosition: (id: string, block: number) => void;
  setDarkMode: (value: boolean) => void;
  changeFontScale: (delta: number) => void;
  answerQuestion: (id: string, correct: boolean, round?: Pick<RoundResult, 'score' | 'total'>) => void;
};
const AppContext = createContext<AppContextValue | undefined>(undefined);

type Update = LearningUpdate;
type Session = {
  committed: LearningState;
  status: 'loading' | 'loaded' | 'readFailed';
  pending: Update[];
  migrated: boolean;
  writeRejected: boolean;
};

async function loadState() {
  const { saved, isolated, migrated } = await recoverLocalState();
  const positionHeadings = migrateEventHeadings(saved.positions, saved.positionHeadings);
  const next = positionHeadings === saved.positionHeadings ? saved : applyLearningUpdates(saved,[state => ({ ...state, positionHeadings })]).state;
  return { saved: next, isolated, migrated: migrated || next !== saved };
}

function membership(key: 'favorites' | 'readItems', id: string, include: boolean): Update {
  id=canonicalPersonId(id);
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
    writeRejected: false,
  });
  const [readAttempt, setReadAttempt] = useState(0);
  const [writeFailed, setWriteFailed] = useState(false);
  const [isolatedRecords, setIsolatedRecords] = useState(0);
  const dismissIsolationNotice = useCallback(() => setIsolatedRecords(0), []);
  const [restoring, setRestoring] = useState(false);
  const writing = useRef(false);
  const { committed, status, pending, migrated } = session;
  const saved = useMemo(() => applyLearningUpdates(committed,pending).state, [pending, committed]);
  const dismissWriteNotice = useCallback(() => setSession(s => ({ ...s, writeRejected: false })), []);

  useEffect(() => {
    let active = true;
    loadState()
      .then(({ saved: previous, migrated, isolated }) => {
        if (!active) return;
        if (isolated) setIsolatedRecords(isolated);
        setSession(s => ({
          ...s,
          committed: previous,
          status: 'loaded',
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
    let rejected = 0, aliasChanged = false;
    Storage.updateItem(STORAGE_KEY, (raw) => {
      const previous = raw === null ? committed : parseState(raw);
      const base = migratePersonAliases(previous);
      aliasChanged = base !== previous;
      const positionHeadings = migrateEventHeadings(base.positions, base.positionHeadings);
      const current = positionHeadings === base.positionHeadings ? base : applyLearningUpdates(base,[state => ({ ...state, positionHeadings })]).state;
      const result = applyLearningUpdates(current,batch);
      rejected = result.rejected;
      return !aliasChanged && result.state === base && raw !== null ? raw : JSON.stringify(result.state);
    }, {key: personMigrationArchiveKey(), snapshot: raw => aliasChanged ? raw ?? undefined : undefined}).then(async (raw) => {
      let next = parseState(raw);
      // Another tab can write immediately after our lock is released.
      try {
        const latest = await Storage.getItem(STORAGE_KEY);
        if (latest !== null) next = parseState(latest);
      } catch {
        // The write itself succeeded. Never replay that acknowledged batch.
      }
      writing.current = false;
      const canonical = migratePersonAliases(next);
      setSession(s => ({ ...s, committed: canonical, pending: s.pending.slice(batch.length), migrated: canonical !== next, writeRejected: s.writeRejected || rejected > 0 }));
      setWriteFailed(false);
    }).catch(() => {
      writing.current = false;
      setWriteFailed(true);
    });
  }, [status, committed, pending, migrated, writeFailed]);

  useEffect(() => Storage.subscribe(STORAGE_KEY, () => {
    if (writing.current) return;
    void loadState().then(({ saved: latest, isolated, migrated }) => {
      if (isolated) setIsolatedRecords(isolated);
      if (!writing.current) setSession(s => s.status === 'loaded' ? { ...s, committed: latest, migrated: s.migrated || migrated } : s);
    }).catch(() => {});
  }), []);

  const retryStorage = useCallback(() => {
    if (status === 'readFailed' || writeFailed) {
      // A concurrent malformed write must be recovered before replaying our queued operations.
      setSession(s => ({ ...s, status: 'loading' }));
      setReadAttempt(n => n + 1);
      setWriteFailed(false);
    }
  }, [status, writeFailed]);

  // Keep concrete add/remove, visit, clear and answer operations until they
  // are committed. Optimistic local state is derived from that same queue.
  const change = useCallback((prepare: (current: LearningState) => Update) => {
    setSession(s => {
      const current = applyLearningUpdates(s.committed,s.pending).state;
      const update = prepare(current);
      const result = applyLearningUpdates(current,[update]);
      if (result.rejected) return { ...s, writeRejected: true };
      return result.state === current ? s : { ...s, pending: [...s.pending, update] };
    });
  }, []);

  const answerPilot = useCallback((id: string, stage: number, index: number, choice: number) => {
    const day = localDay();
    change(() => state => recordPilot(state, id, stage, index, choice, day));
  }, [change]);
  const setPlan = useCallback((plan: NonNullable<LearningState['plan']>) => change(() => state => ({ ...state, plan })), [change]);
  const saveNote = useCallback((key: string, text: string) => change(() => state => {
    const notes = { ...state.notes };
    if (text.trim()) notes[key] = text.trim();
    else delete notes[key];
    return { ...state, notes };
  }), [change]);
  const changeTimeline = useCallback((name: string, eventId: string, include: boolean) =>
    change(() => state => setTimelineMembership(state,name,eventId,include)), [change]);
  const renameTimeline = useCallback((oldName: string, newName: string) =>
    change(() => state => renameCollection(state,oldName,newName)), [change]);
  const deleteTimeline = useCallback((name: string) =>
    change(() => state => deleteCollection(state,name)), [change]);
  const toggleFavorite = useCallback(
    (id: string) => change((s) => membership('favorites', id, !s.favorites.includes(canonicalPersonId(id)))),
    [change],
  );
  const markRead = useCallback((id: string) => change(() => membership('readItems', id, true)), [change]);
  const toggleRead = useCallback(
    (id: string) => change((s) => membership('readItems', id, !s.readItems.includes(canonicalPersonId(id)))),
    [change],
  );
  const recordVisit = useCallback(
    (rawId: string) => {
      const id=canonicalPersonId(rawId);
      change(
        () => (s) =>
          s.recentItems[0] === id
            ? s
            : { ...s, recentItems: [id, ...s.recentItems.filter((item) => item !== id)] },
      );
    },
    [change],
  );
  const clearRecent = useCallback(() => change(() => s => s.recentItems.length ? { ...s, recentItems: [] } : s), [change]);
  const setPosition = useCallback(
    (rawId: string, block: number) => {
      const id=canonicalPersonId(rawId);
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

  const backupReady = status === 'loaded' && !writeFailed && !restoring && !migrated && pending.length === 0;
  const assertBackupReady = useCallback(() => {
    if (!backupReady || writing.current) throw new Error('请等待学习记录保存完成，或先重试存储。');
  }, [backupReady]);
  const exportLearningBackup = useCallback(async () => {
    assertBackupReady();
    const raw = await Storage.getItem(STORAGE_KEY);
    return serializeLearningBackup(raw === null ? committed : parseState(raw));
  }, [assertBackupReady, committed]);
  const getRestorePoint = useCallback(async () => {
    assertBackupReady();
    const raw = await Storage.getItem(RESTORE_POINT_KEY);
    return raw === null ? null : parseLearningBackup(raw);
  }, [assertBackupReady]);
  const restoreLearningBackup = useCallback(async (backup: LearningBackup, mode: RestoreMode) => {
    assertBackupReady();
    // Validate before touching storage; update against the latest snapshot inside
    // the platform storage lock to preserve changes from other browser tabs.
    const validated = parseLearningBackup(JSON.stringify(backup));
    const base = (raw: string | null) => raw === null ? committed : parseState(raw);
    writing.current = true;
    setRestoring(true);
    try {
      // Imported aliases may also contain two different legacy positions. Keep
      // the complete imported snapshot locally before resolving that collision.
      if (migratePersonAliases(validated.state)!==validated.state)
        await Storage.updateItem(personMigrationArchiveKey(),()=>JSON.stringify(validated));
      const raw = await Storage.updateItem(STORAGE_KEY, current => {
        return JSON.stringify(restoreState(base(current), validated, mode));
      }, { key: RESTORE_POINT_KEY, snapshot: current => serializeLearningBackup(base(current)) });
      let next = parseState(raw);
      try {
        const latest = await Storage.getItem(STORAGE_KEY);
        if (latest !== null) next = parseState(latest);
      } catch {
        // Primary write already succeeded; never replay a confirmed replacement.
      }
      const canonical=migratePersonAliases(next);
      setSession(s => ({ ...s, committed: canonical, migrated: canonical!==next }));
      setWriteFailed(false);
    } catch (error) {
      setWriteFailed(true);
      throw error;
    } finally {
      writing.current = false;
      setRestoring(false);
    }
  }, [assertBackupReady, committed]);

  const value = useMemo<AppContextValue>(
    () => ({
      ...saved,
      ...readingPositions(saved.positions, saved.positionHeadings),
      clearRecent,
      ready: status !== 'loading',
      storageError: status === 'readFailed' ? 'read' : writeFailed ? 'write' : null,
      retryStorage,
      isolatedRecords,
      dismissIsolationNotice,
      backupReady,
      exportLearningBackup,
      getRestorePoint,
      restoreLearningBackup,
      saveNote,
      setPlan,
      answerPilot,
      changeTimeline,
      renameTimeline,
      deleteTimeline,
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
      isolatedRecords,
      dismissIsolationNotice,
      backupReady,
      exportLearningBackup,
      getRestorePoint,
      restoreLearningBackup,
      saveNote,
      setPlan,
      answerPilot,
      changeTimeline,
      renameTimeline,
      deleteTimeline,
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
  if (status === 'loading') {
    return (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator accessibilityLabel="恢复本机学习记录" />
      </View>
    );
  }
  return <AppContext.Provider value={value}>{children}<LearningWriteNotice visible={session.writeRejected} darkMode={saved.darkMode} dismiss={dismissWriteNotice} /></AppContext.Provider>;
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
