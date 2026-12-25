import { AppLink as Link } from '../navigation';
import { View } from 'react-native';
import { type Event } from '../data/shiji';
import { articleCitations } from '../data/articleCitations';
import { OriginalFold } from './OriginalFold';
import { useColors } from './AppUI';
import { EvidenceDetails } from './EvidenceDetails';

export function ArticleSources({ event }: { event: Event }) {
  const c = useColors();
  const citations = articleCitations(event);
  if (!citations.length) return null;
  return <OriginalFold title={'本文依据 · ' + citations.length + ' 项'}>
    {citations.map((citation) => (
      <View key={citation.url} style={{ backgroundColor: c.paper, padding: 14, borderRadius: 11, gap: 5 }}>
        <EvidenceDetails evidence={citation.evidence} />
        {citation.chapterId && <Link href={{ pathname: '/detail/[id]', params: { id: citation.chapterId, original: '1' } }} style={{ color: c.accent, paddingVertical: 12, fontWeight: '600' }}>离线查看原典　›</Link>}
      </View>
    ))}
  </OriginalFold>;
}
