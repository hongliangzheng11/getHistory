import { Text, View } from 'react-native';
import { ancientChapterId } from '../data/ancientEntry';
import { findLibraryItem } from '../data/shiji';
import type { TimelineReading } from '../data/timelineReadings';
import { useApp } from '../context/AppContext';
import { AppLink } from '../navigation';
import { useColors } from './AppUI';
import { Connections } from './Reading';

export function TimelineReadingCard({ reading }: { reading: TimelineReading }) {
  const c = useColors();
  const { fontScale } = useApp();
  const [volume, anchor] = reading.source ?? [];
  const chapter = volume ? findLibraryItem(ancientChapterId(volume)) : undefined;
  const block = chapter?.type === 'chapter' && anchor ? chapter.classicalBlocks.findIndex(row => row.text.includes(anchor)) : -1;
  return <View testID={'timeline-reading-' + reading.id} style={{
    gap: 8, padding: 14, backgroundColor: c.paper, borderWidth: 1, borderColor: c.line, borderRadius: 12,
  }}>
    <Text style={{ color: c.accent, fontSize: 13 * fontScale, lineHeight: 21 * fontScale }}>{reading.date}</Text>
    <Text accessibilityRole="header" style={{ color: c.ink, fontWeight: '700', fontSize: 17 * fontScale, lineHeight: 26 * fontScale }}>{reading.title}</Text>
    <Text selectable style={{ color: c.ink, fontSize: 16 * fontScale, lineHeight: 29 * fontScale }}>{reading.text}</Text>
    {chapter?.type === 'chapter' && <AppLink href={{ pathname: '/detail/[id]', params: {
      id: chapter.id, ...(block >= 0 ? { block: String(block), q: anchor } : { original: '1' }),
    } }} style={{ color: c.accent, fontWeight: '700', paddingVertical: 12 }}>依据 · 读《{chapter.title}》 ›</AppLink>}
    {!!reading.people?.length && <Connections ids={[...reading.people]} preserveProfile />}
  </View>;
}

