import type { LearningState } from './learning';
import { mergePilot } from './pilotState';
import { migratePersonAliases } from './personAliasMigration';
import { decodeLearningState, exact, isRecord } from './learningValidation';

export const BACKUP_FORMAT = 'guanshi-learning-backup';
export const BACKUP_VERSION = 1;
export const BACKUP_LIMIT = 2 * 1024 * 1024;
export const RESTORE_POINT_KEY = 'visual-shiji.learning-state.restore-point.v1';
export type LearningBackup = { format: typeof BACKUP_FORMAT; version: typeof BACKUP_VERSION; exportedAt: string; state: LearningState };
export type RestoreMode = 'merge' | 'replace';
const own = (obj: object, key: string) => Object.prototype.hasOwnProperty.call(obj, key);
function invalid(): never { throw new Error('\u5907\u4efd\u683c\u5f0f\u65e0\u6548\u6216\u7248\u672c\u4e0d\u652f\u6301\uff0c\u539f\u8bb0\u5f55\u672a\u4fee\u6539\u3002'); }
function validateState(value: unknown): LearningState {
  try { return decodeLearningState(value,'strict').state; } catch { return invalid(); }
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
  current=migratePersonAliases(current); imported=migratePersonAliases(imported);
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
  const notes = { ...current.notes };
  for (const [key, text] of Object.entries(imported.notes ?? {})) {
    const local = notes[key];
    if (!own(notes, key)) notes[key] = text;
    else if (local !== text && !local.includes('\n\n—— 导入笔记 ——\n' + text)) notes[key] = local + '\n\n—— 导入笔记 ——\n' + text;
  }
  const timelines = { ...current.timelines };
  const recall = { ...current.recall };
  for (const [key, result] of Object.entries(imported.recall ?? {})) {
    if (!recall[key] || recall[key].day < result.day) recall[key] = result;
  }
  for (const [name, events] of Object.entries(imported.timelines ?? {})) {
    timelines[name] = [...new Set([...(timelines[name] ?? []), ...events])];
  }
  return {
    ...current,
    ...(current.pilot || imported.pilot ? { pilot: mergePilot(current.pilot ?? {}, imported.pilot ?? {}) } : {}),
    ...(current.plan || imported.plan ? { plan: current.plan ?? imported.plan } : {}),
    ...(current.recall || imported.recall ? { recall } : {}),
    ...(current.notes || imported.notes ? { notes } : {}),
    ...(current.timelines || imported.timelines ? { timelines } : {}),
    favorites: [...new Set([...imported.favorites,...current.favorites])],
    readItems: [...new Set([...imported.readItems,...current.readItems])],
    recentItems: [...new Set([...current.recentItems,...imported.recentItems])],
    positions, positionHeadings: headings, quiz, lastRound,
  };
}

export function restoreState(current: LearningState, imported: LearningBackup, mode: RestoreMode): LearningState {
  if (mode !== 'merge' && mode !== 'replace') invalid();
  const source = migratePersonAliases(parseLearningBackup(JSON.stringify(imported)).state);
  const next = mode === 'replace' ? source : mergeLearningState(current,source);
  // Validate merged result too before any persistence.
  const validated = validateState(next);
  serializeLearningBackup(validated);
  return validated;
}

export function backupFilename(now = new Date()) {
  return 'guanshi-learning-' + now.toISOString().replace(/[:.]/g,'-') + '.json';
}

