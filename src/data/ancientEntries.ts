import { chuQin } from './chuQin';
import { chuWarEarly } from './chuWarEarly';
import { chuWarLate } from './chuWarLate';
import { statesEarly } from './statesEarly';
import { statesMiddle } from './statesMiddle';
import { statesLate } from './statesLate';
import { hanWestern } from './hanWestern';
import { hanLater } from './hanLater';

export const statesEntries = [...statesEarly, ...statesMiddle, ...statesLate];
export const hanEntries = [...hanWestern, ...hanLater];
export const chuWarEntries = [...chuQin, ...chuWarEarly, ...chuWarLate];
export const chuEntries = [...chuWarEntries, hanWestern[0]];
export const ancientEntries = [...statesEntries, ...chuWarEntries, ...hanEntries];
