import { useAppRouter as useRouter } from '../../navigation';
import React, { memo, useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  FavoriteButton,
  PageHeading,
  Pill,
  SearchField,
  SectionHeading,
  Tag,
  useColors,
} from '../../components/AppUI';
import { serif } from '../../components/Ink';
import { PersonAvatar } from '../../components/PersonPortrait';
import { useApp } from '../../context/AppContext';
import { normalizeSearch } from '../../data/normalize';
import { PERSON_PERIODS, personPeriods, type PersonPeriod } from '../../data/personPeriods';
import { CATEGORIES, PEOPLE, type Person } from '../../data/shiji';

const periods = ['所有时期', ...PERSON_PERIODS] as const;
const periodIndex = new Map(PEOPLE.map((person) => [person.id, personPeriods(person)]));

export default function PeopleScreen() {
  const colors = useColors();
  const [category, updateCategory] = useState<string>('全部');
  const [query, updateQuery] = useState('');
  const [period, updatePeriod] = useState<'所有时期' | PersonPeriod>('所有时期');
  const [limit, setLimit] = useState(40);
  const setQuery = (value: string) => { updateQuery(value); setLimit(40); };
  const setCategory = (value: string) => { updateCategory(value); setLimit(40); };
  const setPeriod = (value: '所有时期' | PersonPeriod) => { updatePeriod(value); setLimit(40); };
  const needle = normalizeSearch(query);
  const queryPeriod = PERSON_PERIODS.find((label) => normalizeSearch(label) === needle);
  const people = useMemo(
    () =>
      PEOPLE.filter((p) => {
        if (category !== '全部' && category !== p.role) return false;
        const membership = periodIndex.get(p.id);
        if (period !== '所有时期' && !membership?.includes(period)) return false;
        if (!needle || (queryPeriod && membership?.includes(queryPeriod))) return true;
        return [p.name, p.courtesy, p.era, ...(p.aliases ?? [])].some(
          (x) => x && normalizeSearch(x).includes(needle),
        );
      }),
    [category, needle, period, queryPeriod],
  );
  // Keep the existing forty-at-a-time access rule, but do not keep every
  // progressively revealed row mounted. FlatList windows only visible rows;
  // identifiers/order/counts still come from the same filtered PEOPLE array.
  const loaded = useMemo(() => people.slice(0, limit), [people, limit]);
  return (
    <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: colors.background }]}>
      <FlatList
        testID="people-virtual-list"
        data={loaded}
        keyExtractor={(person) => person.id}
        style={styles.pageScroll}
        contentContainerStyle={[styles.pageContent, { backgroundColor: colors.background }]}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={12}
        maxToRenderPerBatch={12}
        updateCellsBatchingPeriod={24}
        windowSize={5}
        ListHeaderComponent={(
          <View testID={'people-list-summary-'+loaded.length+'-of-'+people.length}>
            <PageHeading eyebrow="人物志" title="历史人物" />
            <SearchField
              placeholder="姓名、别称、时代"
              value={query}
              onChangeText={setQuery}
              onClear={() => setQuery('')}
            />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, marginTop: 14 }}>
              {periods.map((g) => (
                <Pill key={g} label={g} active={period === g} onPress={() => setPeriod(g)} />
              ))}
            </ScrollView>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, marginTop: 6 }}>
              {CATEGORIES.map((item) => (
                <Pill key={item} label={item} active={category === item} onPress={() => setCategory(item)} />
              ))}
            </ScrollView>
            <SectionHeading title="人物索引" note={people.length + ' 位'} />
          </View>
        )}
        ListEmptyComponent={(
          <View>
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
          </View>
        )}
        renderItem={({ item: person, index }) => (
          <PersonListRow person={person} first={index===0} last={index===loaded.length-1} />
        )}
        ListFooterComponent={(
          <View>
            {people.length > limit && <Pressable testID="people-load-more" accessibilityRole="button" onPress={() => setLimit(n => n + 40)} style={{ minHeight: 48, justifyContent: 'center', alignItems: 'center' }}>
              <Text style={{ color: colors.accent, fontWeight: '600' }}>加载更多 · 已显示 {limit} / {people.length}</Text>
            </Pressable>}
          </View>
        )}
      />
    </SafeAreaView>
  );
}

// A window shift or forty-item append must not re-render every already mounted
// row. Context still supplies live color/font/learning state, and FavoriteButton
// retains its own live subscription. The last row alone updates its border.
const PersonListRow = memo(function PersonListRow({person,first,last}:{person:Person;first:boolean;last:boolean}) {
  const router=useRouter();
  const colors=useColors();
  const {fontScale}=useApp();
  return (
          <View testID={"people-row-"+person.id} style={[styles.personCard, { backgroundColor: colors.paper, borderColor: colors.line, borderTopWidth: first ? 1 : StyleSheet.hairlineWidth, borderBottomWidth: last ? 1 : 0, borderTopLeftRadius: first ? 16 : 0, borderTopRightRadius: first ? 16 : 0, borderBottomLeftRadius: last ? 16 : 0, borderBottomRightRadius: last ? 16 : 0 }]}>
            <View style={styles.personTop}>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push({ pathname: '/detail/[id]', params: { id: person.id } })}
                style={({ pressed }) => [styles.personLink, { opacity: pressed ? 0.8 : 1 }]}
              >
                <PersonAvatar person={person} label />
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
                      <Text style={[styles.personEra, { color: colors.accent }]}>{person.era}</Text>
                    ) : null}
                  </View>
                  <Text style={[styles.personSummary, { color: colors.muted, fontSize: 14 * fontScale, lineHeight: 22 * fontScale }]}>{person.summary}</Text>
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
          </View>
  );
});
const styles = StyleSheet.create({
  filters: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 },
  safe: { flex: 1, width: '100%', alignItems: 'center' },
  pageScroll: { flex: 1, width: '100%' },
  pageContent: { width: '100%', maxWidth: 480, alignSelf: 'center', flexGrow: 1, paddingHorizontal: 18, paddingTop: 17, paddingBottom: 112 },
  personCard: { paddingHorizontal: 13, paddingTop: 14, paddingBottom: 4, borderLeftWidth: 1, borderRightWidth: 1, overflow: 'hidden' },
  personTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  personLink: { flex: 1, flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  personText: { flex: 1, minWidth: 0 },
  nameLine: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: 6, marginBottom: 6 },
  personName: { fontFamily: serif, fontSize: 19, fontWeight: '700', lineHeight: 27 },
  personTags: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 7 },
  personEra: { fontSize: 12, fontWeight: '600' },
  courtesy: { fontSize: 11 },
  personSummary: { fontSize: 14, lineHeight: 22, marginTop: 8 },
  cardFoot: {
    borderTopWidth: 1,
    marginTop: 9,
    minHeight: 44,
    gap: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  imageNote: { fontSize: 12, flex: 1, lineHeight: 19 },
  arrow: { fontSize: 15, fontWeight: '700' },
  note: { borderRadius: 16, padding: 15 },
  noteTitle: { fontSize: 13, fontWeight: '700', marginBottom: 6 },
  noteText: { fontSize: 12, lineHeight: 19 },
});
