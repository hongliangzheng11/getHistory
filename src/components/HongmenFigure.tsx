import { Text } from 'react-native';
import { AppLink } from '../navigation';
import { findLibraryItem } from '../data/shiji';
import { useColors } from './AppUI';
import { ReadingFigure, type ReadingImage } from './ReadingFigure';

export const hongmenFigure: ReadingImage = {
  title: '鸿门宴经过',
  kind: '过程示意',
  description: '宴前项伯告急，刘邦赴鸿门见项羽，席间离席脱身。图示按叙事顺序阅读。',
  image: require('../../assets/images/guanshi/hongmen-sequence.png'),
  width: 1080,
  height: 618,
};

export function HongmenFigure() {
  const c = useColors();
  const id = 'chapter-xiangyu';
  const chapter = findLibraryItem(id);
  const anchor = '沛公旦日從百餘騎來見項王';
  const block = chapter?.type === 'chapter' ? chapter.classicalBlocks.findIndex(entry => entry.text.includes(anchor)) : -1;
  return <ReadingFigure id="hongmen-sequence" figure={hongmenFigure} frameStyle={{ aspectRatio: 1080 / 618 }}>
    <AppLink href={{ pathname: '/detail/[id]', params: { id, ...(block >= 0 ? { block: String(block), q: anchor } : {}) } }}
      style={{ color: c.accent, fontWeight: '700', paddingVertical: 12 }}>
      <Text>图源 · 读《项羽本纪》鸿门宴段 ›</Text>
    </AppLink>
  </ReadingFigure>;
}

