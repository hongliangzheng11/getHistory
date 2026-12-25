import type { LearningState } from './learning';
import { canonicalPersonId, PERSON_ID_ALIASES } from '../data/personIdentity';

export const PERSON_MIGRATION_ARCHIVE_PREFIX = 'visual-shiji.learning-state.person-alias-archive.v1.';
let sequence = 0;
export function personMigrationArchiveKey() {
  return PERSON_MIGRATION_ARCHIVE_PREFIX + Date.now() + '-' + Math.random().toString(36).slice(2) + '-' + sequence++;
}
const own = (v: object, k: string) => Object.prototype.hasOwnProperty.call(v,k);
function canonicalList(values: string[]): string[] {
  if (!values.some(id=>canonicalPersonId(id)!==id)) return values;
  return [...new Set(values.map(canonicalPersonId))];
}

/** Preserve order and membership. If two historical IDs both have a position,
 * use the more recently visited record; otherwise prefer the original stable
 * ID. A position and heading always move as one pair. The caller archives the
 * complete original snapshot before changing any persisted primary state.
 * Quiz IDs, results and round state are not person IDs and are never rewritten.
 */
export function migratePersonAliases(state: LearningState): LearningState {
  const favorites=canonicalList(state.favorites), readItems=canonicalList(state.readItems), recentItems=canonicalList(state.recentItems);
  let positions=state.positions, positionHeadings=state.positionHeadings;
  for (const [alias,id] of Object.entries(PERSON_ID_ALIASES)) {
    if (!own(positions,alias) && !own(positionHeadings,alias)) continue;
    if (positions===state.positions) positions={...positions};
    if (positionHeadings===state.positionHeadings) positionHeadings={...positionHeadings};
    const aliasPos=own(positions,alias), stablePos=own(positions,id);
    const aliasRecent=state.recentItems.indexOf(alias), stableRecent=state.recentItems.indexOf(id);
    const preferAlias=aliasPos && (!stablePos || (aliasRecent>=0 && (stableRecent<0 || aliasRecent<stableRecent)));
    if (preferAlias) {
      positions[id]=positions[alias];
      if (own(positionHeadings,alias)) positionHeadings[id]=positionHeadings[alias];
      else delete positionHeadings[id];
    } else if (!stablePos && !aliasPos && !own(positionHeadings,id) && own(positionHeadings,alias)) {
      positionHeadings[id]=positionHeadings[alias];
    }
    delete positions[alias];
    delete positionHeadings[alias];
  }
  if (favorites===state.favorites&&readItems===state.readItems&&recentItems===state.recentItems&&positions===state.positions&&positionHeadings===state.positionHeadings) return state;
  return {...state,favorites,readItems,recentItems,positions,positionHeadings};
}
