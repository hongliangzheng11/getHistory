import { Text, View } from 'react-native';
import { type EvidenceRecord } from '../data/evidence';
import { readerSourceTitle } from '../data/contentAudit';
import { readerEvidenceNote } from '../data/credibility';
import { useColors } from './AppUI';

export function EvidenceDetails({ evidence, compact = false }: { evidence: EvidenceRecord; compact?: boolean }) {
  const c = useColors();
  const checked = evidence.status.startsWith('本轮核对');
  const caution = evidence.status === '传说' || evidence.status === '演义' || evidence.status === '存疑' ? evidence.status : evidence.status.endsWith('有争议') ? '有争议' : null;
  const placeholder = evidence.title === '观史原有导读' || evidence.title === '参考资料（出处记录于本地数据）';
  const name=readerSourceTitle(evidence.title);
  const title = placeholder ? (compact ? null : '参考资料（具体出处未明确）') : evidence.edition.startsWith('维基百科词条') ? '维基百科 · ' + name : name;
  const institution = evidence.evidenceType === '文物与权威机构资料' ? evidence.edition.split(' · ')[0] : null;
  const locator = evidence.locator.includes('待核') || evidence.locator === evidence.title ? null : evidence.locator;
  if (!title && !caution) return null;
  return <View testID={checked ? 'evidence-checked' : 'evidence-pending'} style={{ gap: 4 }}>
    {caution && <Text style={{ color: c.muted, fontWeight: '700', lineHeight: 20, fontSize: 12 }}>{caution}</Text>}
    {title && <Text style={{ color: c.ink, fontWeight: '700', lineHeight: 22, fontSize: compact ? 13 : 15 }}>{institution && !title.includes(institution) ? institution + ' · ' : ''}{title}</Text>}
    {title && locator && <Text style={{ color: c.muted, lineHeight: 20, fontSize: 12 }}>出处：{locator}</Text>}
    {!compact && caution && !evidence.claim.startsWith('原有参考资料') && <Text style={{ color: c.muted, lineHeight: 22, fontSize: 13 }}>{readerEvidenceNote(evidence.claim)}</Text>}
  </View>;
}
