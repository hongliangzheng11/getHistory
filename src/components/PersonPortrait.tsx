import { useState } from 'react';
import { Image, Text, View } from 'react-native';
import type { Person } from '../data/shiji';
import { personPortraits } from '../data/personPortraitManifest';
import { useColors } from './AppUI';
import { serif } from './Ink';
import { OriginalFold } from './OriginalFold';

const kinds = { photo: '历史照片', historical: '历史肖像', traditional: '后世画像', uncertain: '传世画像' } as const;
const sizes = { list: [58, 70], relation: [36, 44], detail: [156, 188] } as const;

type AvatarProps = { person: Person; size?: keyof typeof sizes; label?: boolean };

function AvatarContent({ person, size = 'list', label = false }: AvatarProps) {
  const c = useColors();
  const record = personPortraits[person.id];
  const [failed, setFailed] = useState(false);
  const [width, height] = sizes[size];
  const showImage = !!record && !failed;
  const testSuffix = size === 'relation' ? '-relation' : '';
  return (
    <View testID={'person-avatar-' + person.id + testSuffix} style={{ width: size === 'detail' ? '100%' : width + (label ? 8 : 0), flexShrink: 0, alignItems: 'center', gap: 3 }}>
      <View style={{ width: showImage ? width : size === 'detail' ? 82 : width, height: showImage ? height : size === 'detail' ? 82 : width, borderRadius: size === 'relation' ? 7 : 12, borderWidth: 1, borderColor: c.line, backgroundColor: showImage ? c.paperAlt : c.accentSoft, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
        {showImage
          ? <Image testID={'person-image-' + person.id + testSuffix} accessible accessibilityLabel={person.name + ' · ' + kinds[record.kind]} source={record.image} resizeMode="contain" style={{width: '100%', height: '100%'}} onError={() => setFailed(true)} />
          : <View testID={'person-seal-' + person.id + testSuffix} accessibilityLabel={person.name + ' · 姓名印章'} style={{ borderWidth: 1, borderColor: c.accent, borderRadius: 6, alignItems: 'center', justifyContent: 'center', width: '78%', height: '78%' }}><Text style={{ fontFamily: serif, fontSize: size === 'detail' ? 33 : size === 'relation' ? 16 : 24, color: c.accent, fontWeight: '700' }}>{person.initial || Array.from(person.name)[0]}</Text></View>}
      </View>
      {label && (showImage || size === 'detail') && <Text testID={'portrait-label-' + person.id + testSuffix} style={{ color: c.muted, fontSize: size === 'detail' ? 13 : 11, lineHeight: size === 'detail' ? 20 : 16, textAlign: 'center' }}>{showImage ? kinds[record.kind] : failed ? '图像未能显示' : '暂无收录肖像'}</Text>}
    </View>
  );
}

export function PersonAvatar(props: AvatarProps) {
  // Reset a failed asset when React reuses the row for a different identity.
  return <AvatarContent key={props.person.id} {...props} />;
}

export function PersonPortraitPanel({ person }: { person: Person }) {
  const c = useColors();
  const record = personPortraits[person.id];
  return <View style={{ alignItems: 'stretch', marginTop: 4, marginBottom: 14, padding: 12, borderRadius: 16, borderColor: c.line, borderWidth: 1, backgroundColor: c.paper }}>
    <PersonAvatar person={person} size="detail" label />
    {record && <>
      {record.kind === 'traditional' && <Text style={{ color: c.muted, fontSize: 12, lineHeight: 20, textAlign: 'center', marginTop: 2 }}>传统历史形象，不代表本人真实容貌</Text>}
      {record.kind === 'uncertain' && <Text style={{ color: c.muted, fontSize: 12, lineHeight: 20, textAlign: 'center', marginTop: 2 }}>成画年代未明确，不作为本人真实容貌依据</Text>}
      {record.kind === 'historical' && <Text style={{ color: c.muted, fontSize: 12, lineHeight: 20, textAlign: 'center', marginTop: 2 }}>同时代或接近同时代的绘画肖像，并非照片</Text>}
      <OriginalFold title="图像出处与版权">
        <Text selectable style={{ color: c.ink, fontWeight: '700', lineHeight: 23 }}>{record.title}</Text>
        <Text selectable style={{ color: c.muted, fontSize: 13, lineHeight: 21 }}>{record.creator} · {record.depictedDate}</Text>
        <Text selectable style={{ color: c.muted, fontSize: 13, lineHeight: 21 }}>{record.institution}{record.accession ? ' · ' + record.accession : ''}</Text>
        <Text selectable style={{ color: c.muted, fontSize: 12, lineHeight: 20 }}>{record.credit} · {record.license}{record.licenseUrl ? ' · ' + record.licenseUrl : ''}</Text>
        {record.license.startsWith('CC BY') && <Text selectable style={{ color: c.muted, fontSize: 11, lineHeight: 18 }}>出处页（离线文字）：{record.sourcePage}{record.mirrorPage ? '；图像镜像：' + record.mirrorPage : ''}</Text>}
        <Text selectable style={{ color: c.muted, fontSize: 12, lineHeight: 20 }}>{record.treatment}</Text>
      </OriginalFold>
    </>}
  </View>;
}
