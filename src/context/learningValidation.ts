import type { LearningState, RoundResult } from './learning';
export const MAX_QUIZ_ATTEMPTS = 1_000_000_000;
export const MAX_CALENDAR_DAY = 2_932_896;
export const RECORD_LIMIT = 20000;
const stateKeys = ['favorites','readItems','recentItems','positions','positionHeadings','darkMode','fontScale','quiz','lastRound'];
const quizKeys = ['attempts','correct','lastCorrect','stage','day','due'];
const roundKeys = ['day','score','total'];
const own = (obj: object, key: string) => Object.prototype.hasOwnProperty.call(obj, key);
export const isRecord = (v: unknown): v is Record<string,unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
export const exact = (v: Record<string,unknown>, keys: string[]) => Object.keys(v).length === keys.length && keys.every(k => own(v,k));
const validId = (id: unknown): id is string => typeof id === 'string' && id.length > 0 && id.length <= 200 && id === id.trim() && !['__proto__','prototype','constructor'].includes(id) && !own(Object.prototype,id) && !/[\u0000-\u001f\u007f]/.test(id);
const count = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
const calendarDay = (v: unknown): v is number => count(v) && v <= MAX_CALENDAR_DAY;
const quizCount = (v: unknown): v is number => count(v) && v <= MAX_QUIZ_ATTEMPTS;
const heading = (v: unknown): v is string => typeof v === 'string' && v.length > 0 && v.length <= 1000;
type QuizResult = LearningState['quiz'][string];
const isQuiz = (v: unknown): v is QuizResult => {
  if (!isRecord(v) || !exact(v,quizKeys)) return false;
  const { attempts,correct,lastCorrect,stage,day,due } = v;
  return quizCount(attempts) && attempts > 0 && quizCount(correct) && correct <= attempts && typeof lastCorrect === 'boolean' &&
    (!lastCorrect || correct > 0) && count(stage) && stage <= 5 && (lastCorrect ? stage > 0 : stage === 0) &&
    calendarDay(day) && calendarDay(due) && due > day;
};
const isRound = (v: unknown): v is RoundResult => isRecord(v) && exact(v,roundKeys) && calendarDay(v.day) && quizCount(v.score) && quizCount(v.total) && v.total > 0 && v.score <= v.total;
const scale = (v: number) => Math.min(1.24, Math.max(0.9, Number(v.toFixed(2))));

// Strict backup/normal state validation and explicit recovery share all field predicates.
// Missing v2 headings and v1 visit semantics are the only historical format exceptions.
export function decodeLearningState(value: unknown, mode: 'strict' | 'local' | 'legacy'): { state: LearningState; isolated: number } {
  if (!isRecord(value)) throw new Error('Invalid learning state');
  let isolated = 0;
  const bad = () => { if (mode === 'strict') throw new Error('Invalid learning state'); isolated++; };
  if (mode === 'strict' && !exact(value,stateKeys)) bad();
  // Reject completely unknown objects rather than replacing unreadable data with defaults.
  if (mode !== 'strict' && !stateKeys.some(k=>own(value,k))) throw new Error('Unrecognized learning state');
  const ids = (v: unknown): string[] => {
    if (!Array.isArray(v)) { bad(); return []; }
    const result: string[] = [], seen = new Set<string>();
    for (const id of v) {
      if (!validId(id) || seen.has(id) || result.length >= RECORD_LIMIT) { bad(); continue; }
      seen.add(id); result.push(id);
    }
    return result;
  };
  const map = <T>(v: unknown, valid: (x:unknown)=>x is T): Record<string,T> => {
    if (!isRecord(v)) { bad(); return {}; }
    const result: [string,T][] = [];
    for (const [id,entry] of Object.entries(v)) {
      if (!validId(id) || !valid(entry) || result.length >= RECORD_LIMIT) { bad(); continue; }
      result.push([id,entry]);
    }
    return Object.fromEntries(result);
  };
  const favorites=ids(value.favorites), recentItems=ids(value.recentItems), readItems=ids(value.readItems);
  const darkMode=typeof value.darkMode==='boolean'?value.darkMode:(bad(),false);
  const fontScale=typeof value.fontScale==='number'&&Number.isFinite(value.fontScale)
    ? ((value.fontScale<0.9||value.fontScale>1.24) && bad(),scale(value.fontScale)) : (bad(),1);
  if (mode==='legacy') {
    return {state:{favorites, recentItems:[...new Set([...recentItems,...readItems.reverse()])].slice(0,RECORD_LIMIT),readItems:[],darkMode,fontScale,positions:{},positionHeadings:{},quiz:{},lastRound:null},isolated};
  }
  const positions=map(value.positions,count);
  const positionHeadings=map(mode==='local'&&value.positionHeadings===undefined?{}:value.positionHeadings,heading);
  const quiz=map(value.quiz,isQuiz);
  const lastRound=value.lastRound===null?null:isRound(value.lastRound)?value.lastRound:(bad(),null);
  if (mode==='local') for (const key of Object.keys(value)) if (!stateKeys.includes(key)) bad();
  return {state:{favorites,readItems,recentItems,positions,positionHeadings,darkMode,fontScale,quiz,lastRound},isolated};
}
