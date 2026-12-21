import { earlySuiTangEntries } from './earlyDetails';
import { gaoZongEntries } from './gaoZong';
import { wuZhouEntries } from './wuZhou';
import { kaiYuanEntries } from './kaiYuan';
import { tianBaoEntries } from './tianBao';

export const midTangEntries = [...gaoZongEntries, ...wuZhouEntries, ...kaiYuanEntries, ...tianBaoEntries];
export const tangDetailEntries = [...earlySuiTangEntries, ...midTangEntries];
export const tangDetailsById = new Map(tangDetailEntries.map(entry => [entry.id, entry]));
