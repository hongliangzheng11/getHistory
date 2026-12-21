import { songEntry } from './songEntry';

const chapterAliases: Record<number, string> = { 7: 'chapter-xiangyu', 8: 'chapter-gaozu', 55: 'chapter-liuhou' };
export const ancientChapterId = (volume: number) => chapterAliases[volume] ?? 'shiji-' + String(volume).padStart(3, '0');
export const shijiVolumes = (volumes: number[]) => volumes.map(n => 'https://zh.wikisource.org/wiki/史記/卷' + String(n).padStart(3, '0'));
export const hanVolumes = (volumes: string[]) => volumes.map(n => 'https://zh.wikisource.org/wiki/漢書/卷' + n);
export const houHanVolumes = (volumes: string[]) => volumes.map(n => 'https://zh.wikisource.org/wiki/後漢書/卷' + n);

type Draft = Omit<Parameters<typeof songEntry>[0], 'sources'> & {
  volumes?: number[];
  timelineNote?: string;
  sources?: string[];
  period: 'warring-states' | 'qin' | 'chu-han' | 'western-han' | 'han-after-shiji';
};

export function ancientEntry(draft: Draft) {
  const { volumes = [], sources = [], period, timelineNote, ...rest } = draft;
  const entry = songEntry({ ...rest, sources: [...shijiVolumes(volumes), ...sources] });
  return { ...entry, article: { ...entry.article, timelineNote: timelineNote ?? entry.article.timelineNote }, period, chapterIds: volumes.map(ancientChapterId) };
}
