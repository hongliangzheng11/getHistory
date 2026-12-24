import { type Person } from '../shiji';
import { eventArticles } from '../eventArticles';
import { springById } from '.';

// An explicit milestone person ID is the strongest evidence for a personal
// action. When there is no attributable passage, show only the related event.
export function springPersonChronology(person: Person) {
  const names = [person.name, ...(person.aliases ?? [])].filter(name => name.length >= 2);
  type Work = { entry: NonNullable<ReturnType<typeof springById.get>>; text?: string; date: string; node?: number; section?: number; paragraph?: number };
  return person.eventIds.flatMap<Work>(id => {
    const entry = springById.get(id);
    if (!entry) return [];
    // These passages establish the families' relevance, but do not attribute the individual action.
    if ((id === 'event-sp-shui' && person.name === '季文子') || (id === 'event-sp-sanhuan' && person.name === '孟献子')) {
      return [{ entry, date: entry.date }];
    }
    const article = eventArticles[id.slice(6)];
    const node = article?.chronology.findIndex(([label]) => article.milestones?.[label] === person.id) ?? -1;
    if (article && node >= 0) {
      const [date, text] = article.chronology[node];
      return [{ entry, text, date, node, section: undefined, paragraph: undefined }];
    }
    if (article) {
      for (let section = 0; section < article.sections.length; section++) {
        const index = article.sections[section].paragraphs.findIndex(p => names.some(name => p.includes(name)));
        if (index >= 0) {
          return [{ entry, text: article.sections[section].paragraphs[index], date: entry.date, node: undefined, section, paragraph: index }];
        }
      }
    }
    return [{ entry, text: undefined, date: entry.date, node: undefined, section: undefined, paragraph: undefined }];
  }).sort((a,b) => b.entry.year - a.entry.year);
}
