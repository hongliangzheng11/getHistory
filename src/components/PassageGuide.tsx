import { Text, View } from 'react-native';
import type { Chapter, Passage } from '../data/shiji';
import { guides } from '../data/readingGuides';
import { normalizeSearch } from '../data/normalize';
import { useApp } from '../context/AppContext';
import { OriginalFold } from './OriginalFold';
import { useColors } from './AppUI';

import { passageWords, passageQuestions } from '../data/passageGuide';

export function PassageGuide({ chapter, passage }: { chapter: Chapter; passage: Passage }) {
  const c = useColors();
  const { fontScale } = useApp();
  const text = normalizeSearch(passage.original);
  const terms = passageWords.filter(([word]) => text.includes(normalizeSearch(word)));
  const prompt = passageQuestions[passage.heading];
  const body = { color: c.ink, fontSize: 15 * fontScale, lineHeight: 24 * fontScale };
  return <OriginalFold title="原典辅助解读" fontScale={fontScale}>
    <View style={{ gap: 8 }}>
      <Text style={{ ...body, color: c.green }}>卷 {chapter.number} · {chapter.title} · 选段</Text>
      <Text style={{ ...body, color: c.muted, fontSize: 13 * fontScale }}>章导读供定位，以下仅解释本段中已编写的词语和问题，不是全文逐句解读。</Text>
      <Text style={body}>{guides[Number(chapter.number)]?.[3]}</Text>
      {!terms.length && !prompt && <Text style={{ ...body, color: c.muted, fontSize: 13 * fontScale }}>本段暂无专项释词或研读题，可对照原文与白话选译，并查看对应古文。</Text>}
      {terms.map(([word, meaning]) => <Text key={word} style={body}><Text style={{ color: c.accent, fontWeight: '700' }}>{word}　</Text>{meaning}</Text>)}
      {prompt && <OriginalFold title={prompt[0]} fontScale={fontScale}><Text style={body}>{prompt[1]}</Text></OriginalFold>}
      <OriginalFold title="选段原文与白话对照" fontScale={fontScale}>
        <Text style={{ ...body, fontWeight: '700' }}>原文选段</Text>
        <Text selectable style={body}>{passage.original}</Text>
        <Text style={{ ...body, color: c.green, fontWeight: '700' }}>白话选译</Text>
        <Text selectable style={{ ...body, color: c.green }}>{passage.translation?.join('\n')}</Text>
      </OriginalFold>
    </View>
  </OriginalFold>;
}
