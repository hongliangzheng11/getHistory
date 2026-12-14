import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  AppScreen,
  Card,
  FavoriteButton,
  PageHeading,
  Pill,
  SearchField,
  SectionHeading,
  Tag,
  useColors,
} from '../../components/AppUI';
import { normalizeSearch } from '../../data/normalize';
import { CATEGORIES, PEOPLE, EVENTS } from '../../data/shiji';

const suiTang = new Set(EVENTS.filter((e) => e.laterEraId === 'sui-tang').flatMap((e) => e.personIds));
const groups: Record<string, RegExp> = {
  上古至战国: /传说|上古|^夏$|^商$|西周|东周|春秋|战国/,
  秦汉: /秦|西汉|东汉|汉初/,
  三国两晋: /东汉末|吴|蜀汉|曹魏|晋|前秦/,
  两晋南北朝: /西晋|东晋|十六国|北魏|南朝|北周|北朝|前秦/,
  五代宋辽金元: /北宋|南宋|^元|五代|辽|西夏|金|后周/,
  明清近代: /明|清|民国|近代|现代/,
};

export default function PeopleScreen() {
  const router = useRouter();
  const colors = useColors();
  const [category, setCategory] = useState<string>('全部');
  const [query, setQuery] = useState('');
  const [period, setPeriod] = useState('所有时期');
  const people = useMemo(
    () =>
      PEOPLE.filter((p) => {
        if (category !== '全部' && category !== p.role) return false;
        if (period === '隋唐' && !suiTang.has(p.id)) return false;
        if (groups[period] && !groups[period].test(p.era ?? '')) return false;
        return [p.name, p.courtesy, p.era, ...(p.aliases ?? [])].some(
          (x) => x && normalizeSearch(x).includes(normalizeSearch(query)),
        );
      }),
    [category, query, period],
  );
  return (
    <AppScreen>
      <PageHeading eyebrow="人物志" title="历史人物" />
      <SearchField
        placeholder="姓名、别称、时代"
        value={query}
        onChangeText={setQuery}
        onClear={() => setQuery('')}
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, marginTop: 14 }}>
        {['所有时期', '隋唐', ...Object.keys(groups)].map((g) => (
          <Pill key={g} label={g} active={period === g} onPress={() => setPeriod(g)} />
        ))}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, marginTop: 6 }}>
        {CATEGORIES.map((item) => (
          <Pill key={item} label={item} active={category === item} onPress={() => setCategory(item)} />
        ))}
      </ScrollView>
      <SectionHeading title="人物索引" note={people.length + ' 位'} />
      {!people.length && (
        <Pressable
          style={styles.note}
          onPress={() => {
            setQuery('');
            setCategory('全部');
            setPeriod('所有时期');
          }}
        >
          <Text style={{ color: colors.accent }}>暂无匹配人物　·　清除筛选</Text>
        </Pressable>
      )}
      <View style={styles.list}>
        {people.map((person) => (
          <Card key={person.id} style={styles.personCard}>
            <View style={styles.personTop}>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push({ pathname: '/detail/[id]', params: { id: person.id } })}
                style={({ pressed }) => [styles.personLink, { opacity: pressed ? 0.8 : 1 }]}
              >
                <View style={[styles.avatar, { backgroundColor: person.color }]}>
                  <Text style={styles.avatarGlyph}>{person.initial}</Text>
                </View>
                <View style={styles.personText}>
                  <View style={styles.nameLine}>
                    <Text style={[styles.personName, { color: colors.ink }]}>{person.name}</Text>
                    {person.courtesy ? (
                      <Text style={[styles.courtesy, { color: colors.muted }]}>{person.courtesy}</Text>
                    ) : null}
                  </View>
                  <View style={styles.personTags}>
                    <Tag tone={person.role === '君主' ? 'accent' : 'green'}>{person.role}</Tag>
                    {person.era ? (
                      <Text style={[styles.personEra, { color: colors.muted }]}>{person.era}</Text>
                    ) : null}
                  </View>
                  <Text style={[styles.personSummary, { color: colors.muted }]}>{person.summary}</Text>
                </View>
              </Pressable>
              <FavoriteButton id={person.id} size={18} />
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push({ pathname: '/detail/[id]', params: { id: person.id } })}
              style={[styles.cardFoot, { borderTopColor: colors.line }]}
            >
              <Text style={[styles.imageNote, { color: colors.muted }]}>
                {person.eventIds.length} 个事件
                {person.chapterIds.length ? '　·　' + person.chapterIds.length + ' 篇古文' : ''}
              </Text>
              <Text style={{ color: colors.accent }}>读生平　→</Text>
            </Pressable>
          </Card>
        ))}
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  filters: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 },
  list: { gap: 11 },
  personCard: { padding: 14 },
  personTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  personLink: { flex: 1, flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  avatar: {
    width: 55,
    height: 55,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  avatarGlyph: { color: '#FBF7ED', fontSize: 24, fontWeight: '700' },
  avatarSeal: {
    position: 'absolute',
    right: -3,
    bottom: -3,
    width: 20,
    height: 20,
    borderRadius: 7,
    backgroundColor: '#F3F0E8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarSealText: { color: '#9F4E3D', fontSize: 9, fontWeight: '700' },
  personText: { flex: 1 },
  nameLine: { flexDirection: 'row', alignItems: 'baseline', gap: 7, marginBottom: 7 },
  personName: { fontSize: 18, fontWeight: '700' },
  personTags: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 7 },
  personEra: { fontSize: 12, fontWeight: '600' },
  courtesy: { fontSize: 11 },
  personSummary: { fontSize: 14, lineHeight: 22, marginTop: 8 },
  cardFoot: {
    borderTopWidth: 1,
    marginTop: 12,
    paddingTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  imageNote: { fontSize: 12 },
  arrow: { fontSize: 15, fontWeight: '700' },
  note: { borderRadius: 16, padding: 15 },
  noteTitle: { fontSize: 13, fontWeight: '700', marginBottom: 6 },
  noteText: { fontSize: 12, lineHeight: 19 },
});
