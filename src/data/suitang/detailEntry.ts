import { songEntry } from '../songEntry';
import { UNIT_SOURCES } from '../unitSources';
import { SUITANG_SOURCES } from './sources';
import { stories1 } from './events1';
import { stories2 } from './events2';
import { stories3 } from './events3';
import { periods } from './stages';

type Draft = Omit<Parameters<typeof songEntry>[0], 'title' | 'date' | 'era' | 'sources'> & {
  sources?: string[];
};

const stories = [...stories1, ...stories2, ...stories3];
const sourceUrls = new Map([...SUITANG_SOURCES, ...UNIT_SOURCES].map(source => [source.id, source.url]));
const remap: Record<string, string> = { h0: 't184', r18: 'x11' };

// Keep the original IDs, dates and titles used by the ruler charts, maps and saved reading records.
export function detailEntry(draft: Draft) {
  const story = stories.find(item => item[0] === draft.id);
  if (!story) throw new Error('缺少隋唐事件 ' + draft.id);
  const [, date, title, , refs] = story;
  const sources = refs.split(' ').map(ref => {
    const id = ref.startsWith('unit-') ? ref : 'st-' + (remap[ref] ?? ref);
    const url = sourceUrls.get(id);
    if (!url) throw new Error('缺少出处 ' + id);
    return url;
  });
  return songEntry({
    ...draft, title, date,
    era: periods.slice(0, 2).some(period => period.keys.includes(draft.id)) ? '隋' : ['wu-zhou', 'beiting'].includes(draft.id) ? '武周' : '唐',
    sources: [...new Set([...sources, ...(draft.sources ?? [])])],
  });
}
