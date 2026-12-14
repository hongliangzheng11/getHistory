import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  AppScreen,
  Card,
  FavoriteButton,
  PageHeading,
  SearchAction,
  SectionHeading,
  Tag,
  useColors,
} from '../../components/AppUI';
import { useApp } from '../../context/AppContext';
import { tableRowCount } from '../../data/tables';
import { CHAPTERS, CHAPTER_CATEGORIES } from '../../data/shiji';

export default function ChaptersScreen() {
  const router = useRouter();
  const colors = useColors();
  const { readItems, positions, recentItems } = useApp();
  const [category, setCategory] = useState<string>('全部');
  const visibleChapters = useMemo(
    () => (category === '全部' ? CHAPTERS : CHAPTERS.filter((chapter) => chapter.category === category)),
    [category],
  );
  return (
    <AppScreen>
      <PageHeading eyebrow="维基文库点校本　·　130 卷" title="史记篇目" action={<SearchAction />} />
      <Text style={{ color: colors.muted, fontSize: 13, lineHeight: 21 }}>
        本纪 12　·　表 10　·　书 8　·　世家 30　·　列传 70
      </Text>
      <SectionHeading title="全书篇目" note={`${visibleChapters.length} 篇`} />
      <View style={styles.categories}>
        {CHAPTER_CATEGORIES.map((item) => (
          <Pressable
            key={item}
            onPress={() => setCategory(item)}
            style={[
              styles.category,
              {
                backgroundColor: category === item ? colors.ink : colors.paper,
                borderColor: category === item ? colors.ink : colors.line,
              },
            ]}
          >
            <Text style={[styles.categoryText, { color: category === item ? colors.paper : colors.muted }]}>
              {item}
            </Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.list}>
        {visibleChapters.map((chapter) => {
          const read = readItems.includes(chapter.id);
          const started = recentItems.includes(chapter.id);
          const rowCount = tableRowCount(Number(chapter.number));
          const progress = positions[chapter.id];
          const coverage = chapter.passages.length ? '已译 ' + chapter.passages.length + ' 处选段' : '古文';
          return (
            <Card key={chapter.id} style={styles.chapterCard}>
              <View style={styles.chapterTop}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push({ pathname: '/detail/[id]', params: { id: chapter.id } })}
                  style={({ pressed }) => [styles.chapterLink, { opacity: pressed ? 0.8 : 1 }]}
                >
                  <View style={[styles.chapterNumberBox, { backgroundColor: colors.paperAlt }]}>
                    <Text style={[styles.chapterNumber, { color: colors.accent }]}>{chapter.number}</Text>
                  </View>
                  <View style={styles.chapterMain}>
                    <View style={styles.chapterMeta}>
                      <Tag tone={chapter.category === '世家' ? 'green' : 'accent'}>{chapter.category}</Tag>
                      <Text style={[styles.readTime, { color: colors.muted }]}>
                        {rowCount ? rowCount + ' 行表格' : chapter.readingTime}
                      </Text>
                    </View>
                    <Text style={[styles.chapterTitle, { color: colors.ink }]}>{chapter.title}</Text>
                    {!!chapter.passages.length && (
                      <Text numberOfLines={2} style={[styles.chapterSummary, { color: colors.muted }]}>
                        {chapter.passages
                          .slice(0, 3)
                          .map((p) => p.heading)
                          .join('　·　')}
                      </Text>
                    )}
                  </View>
                </Pressable>
                <FavoriteButton id={chapter.id} size={18} />
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  router.push({
                    pathname: '/detail/[id]',
                    params: { id: chapter.id, ...(read ? { block: '0' } : {}) },
                  })
                }
                style={[styles.chapterBottom, { borderTopColor: colors.line }]}
              >
                <Text style={[styles.chapterFootText, { color: read ? colors.green : colors.muted }]}>
                  {read
                    ? '已读完'
                    : progress !== undefined
                      ? '已读至第 ' + (progress + 1) + (rowCount ? ' 行' : ' 节')
                      : coverage}
                </Text>
                <Text style={[styles.arrow, { color: colors.accent }]}>
                  {read ? '重新阅读' : started ? '继续阅读' : rowCount ? '查看年表' : '开始阅读'}　↗
                </Text>
              </Pressable>
            </Card>
          );
        })}
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  intro: { borderRadius: 18, padding: 16 },
  introLabel: { fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  introText: { fontSize: 17, fontWeight: '700', marginTop: 9 },
  introNote: { fontSize: 12, lineHeight: 18, marginTop: 7 },
  sourceCard: { borderWidth: 1, borderRadius: 16, padding: 14, gap: 8 },
  sourceTitle: { fontSize: 13, fontWeight: '700' },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: -4, marginBottom: 13 },
  category: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    minHeight: 40,
    justifyContent: 'center',
  },
  categoryText: { fontSize: 11, fontWeight: '700' },
  list: { gap: 11 },
  chapterCard: { padding: 14 },
  chapterTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 5 },
  chapterLink: { flex: 1, flexDirection: 'row', alignItems: 'flex-start', gap: 11 },
  chapterNumberBox: {
    width: 42,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chapterNumber: { fontSize: 17, fontWeight: '700' },
  chapterMain: { flex: 1 },
  chapterMeta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  readTime: { fontSize: 13 },
  chapterTitle: { fontSize: 17, fontWeight: '700', marginTop: 8 },
  chapterSummary: { fontSize: 12, lineHeight: 18, marginTop: 5 },
  chapterBottom: {
    marginTop: 13,
    paddingTop: 11,
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  chapterFootText: { fontSize: 13, flex: 1 },
  arrow: { fontSize: 13, fontWeight: '700' },
  citationText: { fontSize: 12, lineHeight: 19 },
});
