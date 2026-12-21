import { earlySuiTangEntries } from './earlyDetails';
import { midTangEntries } from './midDetails';
import { rebellionEntries } from './rebellionDetails';
import { postwarEntries } from './postwarDetails';
import { yuanheEntries } from './yuanheDetails';
import { lateCourtEntries } from './lateCourtDetails';
import { lateTangEntries } from './lateTangDetails';

export const warTangEntries = [...rebellionEntries, ...postwarEntries];
export const finalTangEntries = [...yuanheEntries, ...lateCourtEntries, ...lateTangEntries];
export const tangDetailEntries = [...earlySuiTangEntries, ...midTangEntries, ...warTangEntries, ...finalTangEntries];
export const tangDetailsById = new Map(tangDetailEntries.map(entry => [entry.id, entry]));
