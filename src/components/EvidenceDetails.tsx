import { Text, View } from 'react-native';
import { type EvidenceRecord } from '../data/evidence';
import { useColors } from './AppUI';

export function EvidenceDetails({ evidence, compact = false }: { evidence: EvidenceRecord; compact?: boolean }) {
  const c = useColors();
  const checked = evidence.status.startsWith('本轮核对');
  const caution = evidence.status === '传说' || evidence.status === '演义' || evidence.status === '存疑' ? evidence.status : evidence.status.endsWith('有争议') ? '有争议' : null;
  return <View testID={checked ? 'evidence-checked' : 'evidence-pending'} style={{ gap: 4 }}>
    {!compact ? <Text style={{ color: checked ? c.green : c.muted, fontWeight: '700', lineHeight: 20, fontSize: 12 }}>{evidence.evidenceType} · {evidence.status}</Text> : caution ? <Text style={{ color: c.muted, fontWeight: '700', lineHeight: 20, fontSize: 12 }}>{caution}</Text> : null}
    <Text style={{ color: c.ink, fontWeight: '700', lineHeight: 22, fontSize: compact ? 13 : 15 }}>{evidence.title}</Text>
    {!compact && <Text style={{ color: c.muted, lineHeight: 20, fontSize: 12 }}>版本／藏品：{evidence.edition}</Text>}
    <Text style={{ color: c.muted, lineHeight: 20, fontSize: 12 }}>定位：{evidence.locator}</Text>
    {!compact && <Text style={{ color: c.ink, lineHeight: 22, fontSize: compact ? 13 : 14 }}>支持的结论：{evidence.claim}</Text>}
    <Text style={{ color: c.muted, lineHeight: 20, fontSize: 12 }}>核对日期：{evidence.reviewedAt ?? '尚未记录'}</Text>
  </View>;
}
