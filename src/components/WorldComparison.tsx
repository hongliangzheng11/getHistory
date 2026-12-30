import { Text, View } from 'react-native';
import { worldAt, worldHistory } from '../data/worldHistory';
import { yearLabel } from '../data/historyAxis';
import { OriginalFold } from './OriginalFold';
import { Card, Pill, useColors } from './AppUI';
import { useApp } from '../context/AppContext';

export function WorldComparison({ year, onYear }: { year: number; onYear: (year: number) => void }) {
  const c = useColors();
  const { fontScale } = useApp();
  const rows = worldAt(year);
  const body = { color: c.ink, fontSize: 15 * fontScale, lineHeight: 24 * fontScale };
  const note = { color: c.muted, fontSize: 13 * fontScale, lineHeight: 21 * fontScale };
  return <OriginalFold title={'中外同期对照 · ' + (rows.length ? rows.length + ' 条' : '选读年份')} fontScale={fontScale}>
    <Text style={note}>{yearLabel(year)} · {worldHistory.length} 条海外精选资料（非世界通史）。按年对照，时期条目不是单年事件；边界年可以并列前后两个阶段，不代表全年并存。同期不等于相互影响。</Text>
    {rows.map(row => <Card key={row.title} style={{ gap: 6 }}>
      <Text style={{ ...note, color: c.accent }}>{row.region} · {row.start === row.end ? '当年事件' : '时期'} · {yearLabel(row.start)}{row.start !== row.end && '至' + yearLabel(row.end)}</Text>
      <Text style={{ ...body, fontWeight: '700' }}>{row.title}</Text>
      <Text style={body}>{row.detail}</Text>
      <Text selectable style={note}>{row.source}</Text>
    </Card>)}
    {!rows.length && <Text style={note}>这一年暂无入选的海外资料，并不表示无史事。选一个年份，同步查看中国史事与海外记录。</Text>}
    <Text style={{ ...body, fontWeight: '700' }}>跳到对照年份</Text>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
      {[...new Set(worldHistory.map(row => row.start))].map(start => <Pill key={start} label={yearLabel(start)} active={start === year} onPress={() => onYear(start)}/>)}
    </View>
  </OriginalFold>;
}
