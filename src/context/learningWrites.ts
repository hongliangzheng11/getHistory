import type { LearningState } from './learning';
import { decodeLearningState } from './learningValidation';
export type LearningUpdate = (state: LearningState) => LearningState;

// Validate each prospective operation using the same strict field contract as
// explicit backup import. The 2 MiB file envelope remains an export/import policy;
// a previously large valid local record must still be reducible. Reject only the offending operation,
// not a whole batch or unrelated valid operations queued alongside it.
export function applyLearningUpdates(base: LearningState, updates: readonly LearningUpdate[]) {
  let state = base, rejected = 0;
  for (const update of updates) {
    const next = update(state);
    if (next === state) continue;
    try { decodeLearningState(next,'strict'); }
    catch { rejected++; continue; }
    state = next;
  }
  return { state, rejected };
}
