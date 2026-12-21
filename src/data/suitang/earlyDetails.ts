import { earlySui } from './earlySui';
import { lateSui } from './lateSui';
import { tangFounding } from './tangFounding';
import { zhenguan } from './zhenguan';

export const earlySuiTangEntries = [...earlySui, ...lateSui, ...tangFounding, ...zhenguan];
export const earlySuiTangById = new Map(earlySuiTangEntries.map(entry => [entry.id, entry]));
