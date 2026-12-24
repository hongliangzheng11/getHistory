import { parseState, MAX_QUIZ_ATTEMPTS, MAX_CALENDAR_DAY, type LearningState } from './learning';

export const BACKUP_FORMAT = 'guanshi-learning-backup';
export const BACKUP_VERSION = 1;
export const BACKUP_LIMIT = 2 * 1024 * 1024;
export const RESTORE_POINT_KEY = 'visual-shiji.learning-state.restore-point.v1';
export type LearningBackup = { format: typeof BACKUP_FORMAT; version: typeof BACKUP_VERSION; exportedAt: string; state: LearningState };
export type RestoreMode = 'merge' | 'replace';
type RecordValue = Record<string, unknown>;
const stateKeys = ['favorites','readItems','recentItems','positions','positionHeadings','darkMode','fontScale','quiz','lastRound'];
const quizKeys = ['attempts','correct','lastCorrect','stage','day','due'];
const roundKeys = ['day','score','total'];
const unsafeKeys = new Set(['__proto__','prototype','constructor']);
const own = (obj: object, key: string) => Object.prototype.hasOwnProperty.call(obj, key);
const validId = (id: unknown): id is string => typeof id === 'string' && id.length > 0 && id.length <= 200 && id === id.trim() && !unsafeKeys.has(id) && !own(Object.prototype,id) && !/[\u0000-\u001f\u007f]/.test(id);
const isRecord = (v: unknown): v is RecordValue => !!v && typeof v === 'object' && !Array.isArray(v);
const count = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
const calendarDay = (v: unknown): v is number => count(v) && v <= MAX_CALENDAR_DAY;
const quizCount = (v: unknown): v is number => count(v) && v <= MAX_QUIZ_ATTEMPTS;
const exact = (v: RecordValue, keys: string[]) => Object.keys(v).length === keys.length && keys.every(k => own(v, k));
const validMap = (v: unknown, check: (value: unknown) => boolean) => isRecord(v) && Object.keys(v).length <= 20000 && Object.entries(v).every(([k,x]) => validId(k) && check(x));
function invalid(): never { throw new Error('备份格式无效或版本不受支持，原记录未修改。'); }

function validateState(value: unknown): LearningState {
  if (!isRecord(value) || !exact(value,stateKeys)) invalid();
  for (const key of ['favorites','readItems','recentItems']) {
    const ids = value[key];
    if (!Array.isArray(ids) || ids.length > 20000 || !ids.every(validId) || new Set(ids).size !== ids.length) invalid();
  }
  if (typeof value.darkMode !== 'boolean' || typeof value.fontScale !== 'number' || !Number.isFinite(value.fontScale) || value.fontScale < 0.9 || value.fontScale > 1.24) invalid();
  if (!validMap(value.positions,count) || !validMap(value.positionHeadings,x => typeof x === 'string' && x.length > 0 && x.length <= 1000)) invalid();
  if (!validMap(value.quiz, q => {
    if (!isRecord(q) || !exact(q,quizKeys)) return false;
    const { attempts,correct,lastCorrect,stage,day,due } = q;
    return quizCount(attempts) && attempts > 0 && quizCount(correct) && correct <= attempts && typeof lastCorrect === 'boolean' &&
      (!lastCorrect || correct > 0) && count(stage) && stage <= 5 && (lastCorrect ? stage > 0 : stage === 0) &&
      calendarDay(day) && calendarDay(due) && due > day;
  })) invalid();
  const round = value.lastRound;
  if (round !== null && (!isRecord(round) || !exact(round,roundKeys) || !calendarDay(round.day) || !quizCount(round.score) || !quizCount(round.total) || round.total === 0 || round.score > round.total)) invalid();
  // The same persisted learning-state parser used by the rest of the app.
  return parseState(JSON.stringify(value));
}

export function parseLearningBackup(raw: string): LearningBackup {
  // Bound both the number of characters and UTF-8 bytes (without assuming TextEncoder on native).
  if (raw.length > BACKUP_LIMIT || utf8Length(raw) > BACKUP_LIMIT) throw new Error('备份文件超过 2 MiB 上限，未导入。');
  let value: unknown;
  try { value = JSON.parse(raw); } catch { invalid(); }
  if (!isRecord(value) || !exact(value,['format','version','exportedAt','state']) ||
      value.format !== BACKUP_FORMAT || value.version !== BACKUP_VERSION ||
      typeof value.exportedAt !== 'string' || !Number.isFinite(Date.parse(value.exportedAt)) ||
      new Date(value.exportedAt).toISOString() !== value.exportedAt) invalid();
  return {format: BACKUP_FORMAT,version: BACKUP_VERSION,exportedAt: value.exportedAt,state:validateState(value.state)};
}

function utf8Length(value: string) {
  let bytes = 0;
  for (const ch of value) {
    const cp = ch.codePointAt(0)!;
    bytes += cp < 0x80 ? 1 : cp < 0x800 ? 2 : cp < 0x10000 ? 3 : 4;
    if (bytes > BACKUP_LIMIT) break;
  }
  return bytes;
}

export function serializeLearningBackup(state: LearningState, now = new Date()): string {
  const envelope: LearningBackup = {format: BACKUP_FORMAT,version: BACKUP_VERSION,exportedAt: now.toISOString(),state};
  const raw = JSON.stringify(envelope);
  parseLearningBackup(raw);
  return raw;
}

export function backupStats(state: LearningState) {
  return { favorites: state.favorites.length, read: state.readItems.length, recent: state.recentItems.length, positions: Object.keys(state.positions).length, quiz: Object.keys(state.quiz).length };
}

export function mergeLearningState(current: LearningState, imported: LearningState): LearningState {
  const positions = { ...imported.positions, ...current.positions };
  const headings = { ...imported.positionHeadings };
  // A reading position and its heading are a single piece of data. Never mix snapshots.
  for (const id of Object.keys(current.positions)) {
    if (own(current.positionHeadings,id)) headings[id] = current.positionHeadings[id];
    else delete headings[id];
  }
  for (const [id,heading] of Object.entries(current.positionHeadings)) if (!own(headings,id) && !own(imported.positions,id)) headings[id] = heading;
  const quiz = { ...current.quiz };
  for (const [id,record] of Object.entries(imported.quiz)) {
    const local = quiz[id];
    if (!local || record.day > local.day || (record.day === local.day && record.attempts > local.attempts)) quiz[id] = record;
  }
  // Snapshots may overlap, so adding attempt counters would double-count old answers.
  const lastRound = !current.lastRound || (imported.lastRound && imported.lastRound.day > current.lastRound.day) ? imported.lastRound : current.lastRound;
  return {
    ...current,
    favorites: [...new Set([...imported.favorites,...current.favorites])],
    readItems: [...new Set([...imported.readItems,...current.readItems])],
    recentItems: [...new Set([...current.recentItems,...imported.recentItems])],
    positions, positionHeadings: headings, quiz, lastRound,
  };
}

export function restoreState(current: LearningState, imported: LearningBackup, mode: RestoreMode): LearningState {
  if (mode !== 'merge' && mode !== 'replace') invalid();
  const source = parseLearningBackup(JSON.stringify(imported)).state;
  const next = mode === 'replace' ? source : mergeLearningState(current,source);
  // Validate merged result too before any persistence.
  const validated = validateState(next);
  serializeLearningBackup(validated);
  return validated;
}

export function backupFilename(now = new Date()) {
  return 'guanshi-learning-' + now.toISOString().replace(/[:.]/g,'-') + '.json';
}

