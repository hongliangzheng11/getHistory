import { CHAPTERS, EVENTS, type Person } from './shiji';
import { HISTORY_SOURCES } from './history';
import { historicalTime } from './eventYears';
import { personBiographyEvidence } from './spring/biographyEvidence';
import { springPersonChronology } from './spring/personChronology';

const sourceById = new Map(HISTORY_SOURCES.map(source => [source.id, source]));
const chapterById = new Map(CHAPTERS.map(chapter => [chapter.id, chapter]));
const chapterByVolume = new Map(CHAPTERS.map(chapter => [Number(chapter.number), chapter]));
const eventById = new Map(EVENTS.map(event => [event.id,event]));
const personEvents = new Map<string, string[]>();
for (const event of EVENTS) for (const personId of event.personIds) {
  const ids = personEvents.get(personId) ?? [];
  ids.push(event.id);
  personEvents.set(personId, ids);
}

function exactChapter(url: string) {
  // Only an actual Shiji volume URL resolves to bundled Shiji. Never infer an
  // offline reader for other books merely because their volume number matches.
  const match = decodeURI(url).match(/\/(?:wiki|zh-hans|zh-hant)\/史[记記]\/卷(\d{1,3})(?=$|[#?])/);
  return match ? chapterByVolume.get(Number(match[1])) : undefined;
}

export function personLifeTimeline(person: Person) {
  const spring = new Map(springPersonChronology(person).map(work => [work.entry.id, work]));
  return [...new Set([...person.eventIds, ...(personEvents.get(person.id) ?? [])])]
    .flatMap(id => {
      const event = eventById.get(id);
      return event ? [{event, time: historicalTime(event), explicitlyListed: event.personIds.includes(person.id), springWork:spring.get(id)}] : [];
    })
    .sort((a,b) => (a.time.sortKey ?? a.time.editorialOrder ?? Number.MAX_SAFE_INTEGER) - (b.time.sortKey ?? b.time.editorialOrder ?? Number.MAX_SAFE_INTEGER));
}

export function personReadingSources(person: Person) {
  const checked = personBiographyEvidence(person.id);
  const linkedVolumes = new Set<string>(checked?.chapterId ? [checked.chapterId] : []);
  const seen = new Set<string>();
  const sourceRows = (person.sourceIds ?? []).flatMap(id => {
    const source = sourceById.get(id);
    if (!source || seen.has(source.url)) return [];
    seen.add(source.url);
    const chapter = exactChapter(source.url);
    if (chapter && linkedVolumes.has(chapter.id)) return [];
    if (chapter) linkedVolumes.add(chapter.id);
    return [{id:source.id, title:source.title, chapterId:chapter?.id}];
  });
  const chapterRows = person.chapterIds.flatMap(id => {
    const chapter = chapterById.get(id);
    if (!chapter || linkedVolumes.has(id)) return [];
    linkedVolumes.add(id);
    return [{id, title:'《史记》' + chapter.title + ' · 卷' + Number(chapter.number), chapterId:id}];
  });
  return {checked, sourceRows, chapterRows};
}
