import { parseLocalState, parseState, STORAGE_KEY, LEGACY_KEY, DEFAULT_STATE } from './learning';
import Storage from './storage';
import { migratePersonAliases, personMigrationArchiveKey } from './personAliasMigration';
export const QUARANTINE_PREFIX = 'visual-shiji.learning-state.quarantine.v1.';
let sequence = 0;
function quarantineKey() {
  return QUARANTINE_PREFIX + Date.now() + '-' + Math.random().toString(36).slice(2) + '-' + sequence++;
}
// Keep the complete original bytes in a separate local key before writing the
// recovered primary state. A failed quarantine write aborts primary writes.
export async function recoverLocalState() {
  const raw = await Storage.getItem(STORAGE_KEY);
  if (raw !== null) {
    const initial = parseLocalState(raw);
    if (!initial.isolated && migratePersonAliases(initial.state) === initial.state) return { saved: initial.state, isolated: 0, migrated: false };
    let isolated = 0, aliasChanged = false;
    const next = await Storage.updateItem(STORAGE_KEY, current => {
      if (current === null) throw new Error('Learning state changed during recovery');
      const checked = parseLocalState(current);
      isolated = checked.isolated;
      const migrated = migratePersonAliases(checked.state);
      aliasChanged = migrated !== checked.state;
      return isolated || aliasChanged ? JSON.stringify(migrated) : current;
    }, {key: initial.isolated ? quarantineKey() : personMigrationArchiveKey(), snapshot: current => isolated || aliasChanged ? current ?? undefined : undefined});
    return { saved: parseState(next), isolated, migrated: false };
  }
  const legacy = await Storage.getItem(LEGACY_KEY);
  if (legacy === null) return { saved: DEFAULT_STATE, isolated: 0, migrated: false };
  const decoded = parseLocalState(legacy,true);
  // V1 remains untouched as the recovery source; v2 will be migrated later.
  return { saved: migratePersonAliases(decoded.state), isolated: decoded.isolated, migrated: true };
}
