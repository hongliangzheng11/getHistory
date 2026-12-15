import { Link, type Href } from 'expo-router';
import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { familyOf, names, roles, succession, familyNotes } from '../data/suitang/family';
import { useColors } from './AppUI';
import { serif } from './Ink';

export function TangFamily({ initial }: { initial?: string }) {
  const c = useColors();
  const [id, focus] = useState(initial && Object.hasOwn(names, initial) ? initial : 'liyuan');
  const { father, mother, spouse, spouseTitle, siblings, offspring, turns } = familyOf(id);
  const node = (key: string, label?: string) => (
    <Pressable
      key={key}
      accessibilityRole="button"
      accessibilityLabel={'查看家谱 ' + names[key]}
      onPress={() => focus(key)}
      style={[s.node, { backgroundColor: c.paper, borderColor: c.line }]}
    >
      <Text style={{ fontWeight: 'bold', color: c.ink, fontSize: 15 }}>{names[key]}</Text>
      <Text style={{ fontSize: 12, color: c.green, lineHeight: 18 }}>
        {label ?? roles[key] ?? succession.find((t) => t.id === key)?.title}
      </Text>
    </Pressable>
  );
  const line = <View style={{ height: 16, alignSelf: 'center', width: 1, backgroundColor: c.muted }} />;
  return (
    <View style={{ gap: 13 }}>
      <Text style={{ fontSize: 13, lineHeight: 21, color: c.muted }}>
        点姓名切换到这一支。上看父母，下看子女，传位顺序另列。这里只列与皇位更替有关的部分成员。
      </Text>
      <View style={s.row}>
        {['liyuan', 'li-shimin', 'wu-zetian', 'li-longji', 'li-heng-mu', 'li-ye'].map((k) => (
          <Pressable
            key={k}
            accessibilityRole="button"
            accessibilityState={{ selected: id === k }}
            onPress={() => focus(k)}
            style={{
              backgroundColor: id === k ? c.green : c.paper,
              paddingHorizontal: 12,
              borderRadius: 18,
              justifyContent: 'center',
              minHeight: 40,
            }}
          >
            <Text style={{ color: id === k ? c.background : c.ink, fontSize: 13 }}>{names[k]}</Text>
          </Pressable>
        ))}
      </View>
      <View style={{ padding: 12, borderRadius: 16, backgroundColor: c.paperAlt }}>
        {father && (
          <>
            <View style={s.row}>
              {node(father, '父亲')}
              {mother && node(mother, '母亲')}
            </View>
            {line}
          </>
        )}
        <View style={s.row}>
          <Link asChild href={{ pathname: '/detail/[id]', params: { id: 'person-' + id } }}>
            <Pressable
              style={StyleSheet.flatten([s.node, { backgroundColor: c.green, borderColor: c.green }])}
            >
              <Text style={{ color: c.background, fontWeight: 'bold', fontFamily: serif, fontSize: 18 }}>
                {names[id]} ›
              </Text>
              <Text style={{ fontSize: 12, color: c.background }}>
                {id === 'wu-zetian' ? '周皇帝' : (turns[0]?.r.title ?? '查看生平')}
              </Text>
            </Pressable>
          </Link>
          {spouse && node(spouse, spouseTitle)}
        </View>
        {offspring.length > 0 && (
          <>
            {line}
            <Text style={[s.subtitle, { color: c.muted, textAlign: 'center' }]}>{names[id]}的子女</Text>
            <View style={s.row}>{offspring.map((key) => node(key))}</View>
          </>
        )}
        {siblings.length > 0 && (
          <>
            <Text style={[s.subtitle, { color: c.muted, marginTop: 14, textAlign: 'center' }]}>兄弟姐妹</Text>
            <View style={s.row}>{siblings.map((key) => node(key))}</View>
          </>
        )}
      </View>
      {familyNotes[id] && <Text style={[s.body, { color: c.ink }]}>{familyNotes[id]}</Text>}
      {turns.length > 0 && (
        <Text style={{ fontFamily: serif, fontSize: 18, fontWeight: '700', color: c.ink }}>皇位交接</Text>
      )}
      {turns.map(({ r, before, after, restored }) => (
        <View key={r.range} style={{ gap: 9, padding: 14, borderRadius: 14, backgroundColor: c.paper }}>
          <Text style={{ color: c.accent, fontWeight: '600' }}>
            {r.range} 年　{r.title} · {restored ? '复位' : '即位'}
          </Text>
          <Text style={[s.body, { color: c.ink }]}>{r.entry}</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {[before, after].map((neighbor, i) => (
              <Pressable
                key={i}
                disabled={!neighbor}
                accessibilityRole="button"
                onPress={() => neighbor && focus(neighbor.id)}
                style={{ flex: 1, padding: 10, borderRadius: 10, backgroundColor: c.greenSoft }}
              >
                <Text style={{ fontSize: 12, color: c.muted }}>{i ? '继任' : '前任'}</Text>
                <Text style={{ color: c.green, fontWeight: '600', lineHeight: 23 }}>
                  {neighbor ? names[neighbor.id] + ' ›' : i ? '唐亡' : '唐朝开国'}
                </Text>
              </Pressable>
            ))}
          </View>
          <Link
            href={{ pathname: '/detail/[id]', params: { id: 'event-' + r.event } }}
            style={{ color: c.green, paddingVertical: 12 }}
          >
            阅读相关事件　›
          </Link>
        </View>
      ))}
      <Link
        style={{ color: c.green, lineHeight: 24, paddingVertical: 10 }}
        href={'https://zh.wikisource.org/wiki/舊唐書' as Href}
      >
        史料 · 《旧唐书》本纪、后妃与诸子传 ↗
      </Link>
    </View>
  );
}
const s = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, justifyContent: 'center', alignItems: 'center' },
  node: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
    paddingHorizontal: 10,
    paddingVertical: 10,
    gap: 3,
    minWidth: 74,
    borderWidth: 1,
  },
  subtitle: { fontSize: 12, marginBottom: 6 },
  body: { fontSize: 15, lineHeight: 25 },
});
