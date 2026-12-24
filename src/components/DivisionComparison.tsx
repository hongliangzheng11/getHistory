import { AppLink as Link } from '../navigation';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import type { RegimeSnapshot } from '../data/divisionSnapshots';
import { useColors } from './AppUI';

export function DivisionComparison({ snapshots, title = '同年政权分布', description = '查看当时的主要政权及都城', yearLabel = '政权年份' }: { snapshots: RegimeSnapshot[]; title?: string; description?: string; yearLabel?: string }) {
  const c = useColors();
  const [selected, setSelected] = useState(0);
  const [open, setOpen] = useState(false);
  const snapshot = snapshots[selected];

  return (
    <View style={{ backgroundColor: c.paper, padding: 14, borderRadius: 13, gap: 10 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        style={{ minHeight: 44, justifyContent: 'center', gap: 5 }}
      >
        <Text style={{ color: c.ink, fontWeight: '700', fontSize: 17 }}>{title}　{open ? '−' : '＋'}</Text>
        <Text style={{ color: c.muted, fontSize: 12, lineHeight: 20 }}>{snapshots.length}个年份 · {description}</Text>
      </Pressable>
      {open && <>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        {snapshots.map(({ year }, index) => (
          <Pressable
            key={year}
            accessibilityRole="button"
            accessibilityLabel={yearLabel + ' ' + year}
            accessibilityState={{ selected: selected === index }}
            onPress={() => setSelected(index)}
            style={{ minHeight: 44, paddingHorizontal: 12, justifyContent: 'center', borderRadius: 9,
              backgroundColor: selected === index ? c.green : c.greenSoft }}
          >
            <Text style={{ color: selected === index ? c.background : c.green, fontWeight: '600' }}>{year}</Text>
          </Pressable>
        ))}
      </ScrollView>
      {snapshot.lanes.map(([region, title, detail, slug]) => (
        <Link key={region} href={{ pathname: '/detail/[id]', params: { id: 'event-' + slug } }} asChild>
          <Pressable style={{ backgroundColor: c.paperAlt, padding: 12, borderRadius: 10, gap: 5, minHeight: 56 }}>
            <Text style={{ color: c.accent, fontSize: 12 }}>{region}</Text>
            <Text style={{ color: c.ink, fontSize: 16, fontWeight: '700', lineHeight: 24 }}>{title}　›</Text>
            <Text style={{ color: c.muted, fontSize: 13, lineHeight: 21 }}>{detail}</Text>
          </Pressable>
        </Link>
      ))}
      <Text style={{ color: c.muted, fontSize: 12, lineHeight: 20 }}>{snapshot.note}</Text>
      </>}
    </View>
  );
}
