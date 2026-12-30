import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { darkColors } from '../theme';
import { findLibraryItem, nameOf } from '../data/shiji';
import type { relationHistory } from '../data/relationHistory';
import { useColors, Pill } from './AppUI';

type Props = {
  root: string;
  rows: ReturnType<typeof relationHistory>;
  selected: string;
  onSelect: (id: string) => void;
  fontScale?: number;
};

function rowName(id: string) {
  const person = findLibraryItem(id);
  return person ? nameOf(person) : id;
}

export function RelationNetwork({ root, rows, selected, onSelect, fontScale = 1 }: Props) {
  const c = useColors();
  const [width, setWidth] = useState(250);
  const page = Math.max(0, Math.floor(rows.findIndex(r => r.id === selected) / 6));
  const visible = rows.slice(page * 6, page * 6 + 6);
  const nodeWidth = Math.min(108, Math.max(68, Math.floor(width * 0.27)));
  const centerWidth = Math.min(76, Math.floor(width * 0.24));
  const nodeFont = 14 * fontScale;
  const lineHeight = 20 * fontScale;
  // Increase vertical spacing for long person names and large-text settings.
  // A conservative CJK line estimate keeps the diagram inside its own box.
  const lineCapacity = Math.max(1, Math.floor((nodeWidth - 10) / nodeFont));
  const longest = Math.max(Array.from(root).length, ...visible.map(r => Array.from(rowName(r.id)).length));
  const nodeHeight = Math.max(54, Math.ceil(longest / lineCapacity) * lineHeight + 30);
  const rowSpacing = nodeHeight + 17;
  const verticalRows = Math.max(1, Math.ceil(visible.length / 2));
  const height = verticalRows * rowSpacing + 4;
  const points = visible.map((row, index) => ({
    row,
    x: index % 2 === 0 ? nodeWidth / 2 + 1 : width - nodeWidth / 2 - 1,
    y: 2 + rowSpacing * (Math.floor(index / 2) + 0.5),
  }));
  const listMode = width < 210 || fontScale > 1.5 || nodeHeight > 128;
  const isCertain = (row: (typeof rows)[number]) => row.audit?.disposition === 'verified' && !row.audit?.contextOnly;
  const hint = (row: (typeof rows)[number]) => row.audit?.contextOnly ? '仅史事关联' :
    row.audit?.disposition === 'disputed' ? '存在争议' :
    row.audit?.disposition === 'insufficient' ? '依据不足' :
    row.audit?.disposition === 'tradition' ? '传说记载' :
    row.audit?.disposition === 'literary' ? '文学演绎' : row.category;
  const tone = (row: (typeof rows)[number]) => {
    if (row.audit?.contextOnly) return c.muted;
    if (/敌对|对手|冲突/.test(row.category)) return c.accent;
    if (/君臣/.test(row.category)) return c.background === darkColors.background ? "#AAC5E0" : "#2F4A60";
    return c.green;
  };
  return <View testID="dynamic-relation-network" style={{ gap: 8 }}
    onLayout={event => { if (event.nativeEvent.layout.width > 0) setWidth(event.nativeEvent.layout.width); }}>
    {listMode ? <View style={{ gap: 6 }}>
      <View style={{ padding: 10, borderRadius: 12, backgroundColor: c.green }}>
        <Text style={{ color: c.background, fontSize: 15 * fontScale, lineHeight, fontWeight: '700', textAlign: 'center' }}>{root}</Text>
      </View>
      {visible.map(row => <Pressable key={row.id} testID={'dynamic-relation-node-'+row.id}
        accessibilityRole="button" accessibilityLabel={rowName(row.id)} accessibilityState={{ selected: row.id === selected }}
        onPress={() => onSelect(row.id)}
        style={{ minHeight: 48, padding: 10, borderRadius: 10, backgroundColor: row.id === selected ? c.accentSoft : c.paperAlt, gap: 3 }}>
        <Text style={{ color: c.ink, fontSize: nodeFont, lineHeight, fontWeight: '700' }}>{rowName(row.id)}</Text>
        <Text style={{ color: c.muted, fontSize: 12 * fontScale, lineHeight }}>{hint(row)}</Text>
      </Pressable>)}
    </View> : <View testID="dynamic-relation-graph" style={{ height, overflow: 'hidden' }}>
      <View pointerEvents="none" style={{ position: 'absolute', width, height }}>
        <Svg width={width} height={height}>
          {points.map(({ row, x, y }) => <Line key={row.id} x1={width / 2} y1={height / 2} x2={x} y2={y}
            stroke={tone(row)} strokeWidth={row.id === selected ? 3 : 1.5}
            strokeDasharray={isCertain(row) ? undefined : '4 4'}/>)}
        </Svg>
      </View>
      <View style={{ position: 'absolute', left: (width - centerWidth) / 2, top: (height - nodeHeight) / 2, width: centerWidth, height: nodeHeight,
        justifyContent: 'center', alignItems: 'center', backgroundColor: c.green, borderRadius: 22, padding: 5 }}>
        <Text style={{ color: c.background, fontSize: nodeFont, lineHeight, fontWeight: '700', textAlign: 'center' }}>{root}</Text>
      </View>
      {points.map(({ row, x, y }) => <Pressable key={row.id} testID={'dynamic-relation-node-'+row.id}
        accessibilityRole="button" accessibilityLabel={rowName(row.id)} accessibilityHint={hint(row)}
        accessibilityState={{ selected: row.id === selected }} onPress={() => onSelect(row.id)}
        style={{ position: 'absolute', left: x - nodeWidth / 2, top: y - nodeHeight / 2, height: nodeHeight, width: nodeWidth,
          padding: 4, borderRadius: 8, borderWidth: 1, borderColor: row.id === selected ? tone(row) : c.line, alignItems: 'center', justifyContent: 'center',
          backgroundColor: row.id === selected ? c.accentSoft : c.paperAlt }}>
        <Text style={{ color: row.id === selected ? c.accent : c.ink, fontWeight: '700', fontSize: nodeFont, lineHeight, textAlign: 'center' }}>
          {rowName(row.id)}
        </Text>
        <Text numberOfLines={1} style={{color:tone(row),fontSize:11*fontScale,textAlign:"center"}}>{hint(row)}</Text>
      </Pressable>)}
    </View>}
    {rows.length > 6 && <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
      {page > 0 ? <Pill label="上一组" onPress={() => onSelect(rows[(page - 1) * 6].id)}/> : <View style={{width:64}}/>}
      <Text style={{ color: c.muted, fontSize: 12 * fontScale }}>{page + 1} / {Math.ceil(rows.length / 6)} 组</Text>
      {(page + 1) * 6 < rows.length ? <Pill label="下一组" onPress={() => onSelect(rows[(page + 1) * 6].id)}/> : <View/>}
    </View>}
    {visible.some(row => !isCertain(row)) && <Text style={{ color: c.muted, fontSize: 12 * fontScale, lineHeight: 19 * fontScale }}>
      {listMode ? '已标注关系的证据边界。' : '虚线表示有争议、依据有限、传统叙事或仅史事关联。'}
    </Text>}
  </View>;
}

