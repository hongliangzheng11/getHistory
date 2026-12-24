import { Link, type Href } from 'expo-router';
import { Text, View } from 'react-native';
import { type Event } from '../data/shiji';
import { articleCitations } from '../data/articleCitations';
import { OriginalFold } from './OriginalFold';
import { useColors } from './AppUI';

export function ArticleSources({ event }: { event: Event }) {
  const c = useColors();
  const citations = articleCitations(event);
  if (!citations.length) return null;
  return <OriginalFold title={'本文依据 · ' + citations.length + ' 项'}>
    <Text style={{ color: c.muted, lineHeight: 22 }}>已收录《史记》卷可离线阅读对应原典。其他文献的书名或出处可离线查阅，打开外部原文需要网络。引证关系与事件的主要篇目关联分开记录。</Text>
    {citations.map((citation) => (
      <View key={citation.url} style={{ backgroundColor: c.paper, padding: 14, borderRadius: 11, gap: 5 }}>
        <Text style={{ color: c.green, fontWeight: '700', lineHeight: 23 }}>{citation.label}</Text>
        <Text style={{ color: c.muted, lineHeight: 20, fontSize: 12 }}>{citation.kind}{citation.chapterId && !citation.linked ? ' · 本文引证' : ''}</Text>
        {!!citation.hint && <Text style={{ color: c.ink, lineHeight: 23 }}>{citation.hint}</Text>}
        {citation.chapterId && <Link href={{ pathname: '/detail/[id]', params: { id: citation.chapterId, original: '1' } }} style={{ color: c.accent, paddingVertical: 12, fontWeight: '600' }}>离线查看原典　›</Link>}
        <Link href={citation.url as Href} style={{ color: c.green, paddingVertical: 10 }}>打开文献出处 · 需联网　↗</Link>
      </View>
    ))}
  </OriginalFold>;
}
