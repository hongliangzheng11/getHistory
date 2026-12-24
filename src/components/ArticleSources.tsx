import { AppLink as Link } from '../navigation';
import { Text, View } from 'react-native';
import { type Event } from '../data/shiji';
import { articleCitations } from '../data/articleCitations';
import { OriginalFold } from './OriginalFold';
import { useColors } from './AppUI';
import { EvidenceDetails } from './EvidenceDetails';

export function ArticleSources({ event }: { event: Event }) {
  const c = useColors();
  const citations = articleCitations(event);
  if (!citations.length) return null;
  const checked = citations.filter(c => c.evidence.reviewedAt).length;
  return <OriginalFold title={'本文依据 · ' + citations.length + ' 项'}>
    <Text style={{ color: c.muted, lineHeight: 22 }}>本轮核对 {checked} 项；其余 {citations.length - checked} 项沿用原资料，尚未逐条复核。核对仅针对明确列出的结论，并非全文学术审定。内置《史记》卷可离线阅读。其他出处保留文字信息，不进行外站跳转。</Text>
    {citations.map((citation) => (
      <View key={citation.url} style={{ backgroundColor: c.paper, padding: 14, borderRadius: 11, gap: 5 }}>
        <EvidenceDetails evidence={citation.evidence} />
        {citation.chapterId && <Link href={{ pathname: '/detail/[id]', params: { id: citation.chapterId, original: '1' } }} style={{ color: c.accent, paddingVertical: 12, fontWeight: '600' }}>离线查看原典　›</Link>}
      </View>
    ))}
  </OriginalFold>;
}
