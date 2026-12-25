import { AppLink as Link, useAppRouter as useRouter } from '../navigation';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, Pill, SearchField, Tag, useColors } from '../components/AppUI';
import { type LibraryItem } from '../data/shiji';
import { lookup, usesChapterIndex, type Hit } from '../data/search';
import { requestSearchIndexRetry, searchIndexStatus } from '../data/searchIndex';
import { Mark } from '../components/Reading';
import { serif } from '../components/Ink';
import { normalizeSearch } from '../data/normalize';
import { useApp } from '../context/AppContext';

const categoryLabels = ['全部', '事件', '人物', '篇目'] as const;
type Category = (typeof categoryLabels)[number];

function titleOf(item: LibraryItem) {
  return item.type === 'person' ? item.name : item.title;
}

function typeOf(item: LibraryItem): Exclude<Category, '全部'> {
  return item.type === 'event' ? '事件' : item.type === 'person' ? '人物' : '篇目';
}

export default function SearchScreen() {
  const router = useRouter();
  const colors = useColors();
  const { fontScale } = useApp();
  const [query, updateQuery] = useState('');
  const [category, updateCategory] = useState<Category>('全部');
  const [limit, setLimit] = useState(40);
  const [retryingIndex, setRetryingIndex] = useState(false);
  const retryInFlight = useRef(false);
  const setQuery = (value: string) => {
    retryInFlight.current = false;
    setRetryingIndex(false);
    updateQuery(value);
    setLimit(40);
  };
  const setCategory = (value: Category) => { updateCategory(value); setLimit(40); };
  const normalized = normalizeSearch(query);
  const [failedQuery, setFailedQuery] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const failed = failedQuery === query;
  const [response, setResponse] = useState<{ key: string; list: Hit[]; fallback: boolean }>({ key: '', list: [], fallback: false });
  const busy = !!normalized && !failed && response.key !== query;
  const hits = busy || failed || !normalized ? [] : response.list;
  const showIndexWarning = !failed && !busy && !!normalized && response.key === query && response.fallback;
  const retryIndex = () => {
    if (retryInFlight.current) return;
    retryInFlight.current = true;
    setRetryingIndex(true);
    requestSearchIndexRetry();
    setAttempt(n => n + 1);
  };
  useEffect(() => {
    let active = true;
    const isIndexRetry = retryInFlight.current;
    const timer = setTimeout(() => {
      if (normalized)
        void lookup(query).then((list) => {
          if (active) {
            setFailedQuery(null);
            setResponse({ key: query, list, fallback: usesChapterIndex(query) && searchIndexStatus() === 'fallback' });
            retryInFlight.current = false;
            setRetryingIndex(false);
          }
        }).catch(() => {
          if (active) {
            if (!isIndexRetry) setFailedQuery(query);
            retryInFlight.current = false;
            setRetryingIndex(false);
          }
        });
    }, 140);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, normalized, attempt]);
  const results = hits.filter(({ item }) => category === '全部' || typeOf(item) === category);

  return (
    <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: colors.background }]}>
      <View style={styles.page}>
        <View style={styles.topRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="返回"
            onPress={() => router.back()}
            style={({ pressed }) => [
              styles.back,
              { backgroundColor: colors.paper, borderColor: colors.line, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Text style={{ color: colors.ink, fontSize: 25, marginTop: -3 }}>‹</Text>
          </Pressable>
          <View style={styles.heading}>
            <Text style={[styles.kicker, { color: colors.accent }]}>全文检索</Text>
            <Text style={[styles.title, { color: colors.ink }]}>在历史中寻找</Text>
          </View>
          <View style={[styles.countBadge, {backgroundColor: colors.accent}]}>
            <Text style={[styles.countBadgeText, { color: colors.paper }]}>史</Text>
          </View>
        </View>
        <SearchField
          value={query}
          onChangeText={setQuery}
          autoFocus
          onClear={() => setQuery('')}
          placeholder="搜历史线索"
        />
        {normalized ? (
          <View style={styles.filterRow}>
            {categoryLabels.map((item) => (
              <Pill key={item} label={item} active={category === item} onPress={() => setCategory(item)} />
            ))}
          </View>
        ) : null}
        <View style={styles.resultMeta}>
          <Text style={[styles.hint, { color: colors.muted }]}>
            {failed
              ? '检索暂时失败'
              : busy
              ? '检索中…'
              : normalized
                ? `找到 ${results.length} 条相关内容`
                : '支持简繁体、别名与纪年，如“公元前221年”'}
          </Text>
          {normalized ? (
            <Text numberOfLines={1} style={[{ flexShrink: 1 }, styles.queryLabel, { color: colors.accent }]}>
              “{query.trim()}”
            </Text>
          ) : null}
        </View>
        <ScrollView
          style={styles.resultScroll}
          contentContainerStyle={styles.resultList}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {showIndexWarning && (
            <View style={[styles.indexWarning, { backgroundColor: colors.paper, borderColor: colors.line }]}>
              <Text style={{ color: colors.muted, fontSize: 13 * fontScale, lineHeight: 20 * fontScale }}>
                本地搜索索引暂不可用，已使用完整文本检索，结果仍可正常使用。
              </Text>
              <Pressable accessibilityRole="button" accessibilityState={{ disabled: retryingIndex }} disabled={retryingIndex}
                onPress={retryIndex} style={styles.indexRetry}>
                <Text style={{ color: colors.accent, fontWeight: '600' }}>
                  {retryingIndex ? '正在重试索引…' : '重试索引'}
                </Text>
              </Pressable>
            </View>
          )}
          {!!results.length && <Card style={styles.resultGroup}>
          {results.slice(0, limit).map(({ item, target, preview }, index) => {
            const label = typeOf(item);
            return (
              <Link
                key={item.id}
                href={{ pathname: '/detail/[id]', params: { id: item.id, ...target } }}
                asChild
              >
                <Pressable
                  accessibilityRole="button"
                  style={({ pressed }) => ({ opacity: pressed ? 0.78 : 1 })}
                >
                  <View style={[styles.resultCard, { borderTopColor: colors.line, borderTopWidth: index ? StyleSheet.hairlineWidth : 0 }]}>
                    <View
                      style={[
                        styles.resultMarker,
                        {
                          backgroundColor:
                            label === '人物'
                              ? colors.greenSoft
                              : label === '事件'
                                ? colors.accentSoft
                                : colors.paperAlt,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.resultMarkerText,
                          {
                            color:
                              label === '人物'
                                ? colors.green
                                : label === '事件'
                                  ? colors.accent
                                  : colors.gold,
                          },
                        ]}
                      >
                        {label === '人物' ? '人' : label === '事件' ? '事' : '篇'}
                      </Text>
                    </View>
                    <View style={styles.resultCopy}>
                      <View style={styles.resultTag}>
                        <Tag tone={label === '事件' ? 'accent' : label === '人物' ? 'green' : 'default'}>
                          {label}
                        </Tag>
                      </View>
                      <Text style={[styles.resultTitle, { color: colors.ink }]}>{titleOf(item)}</Text>
                      <Text numberOfLines={2} style={[styles.resultDescription, { color: colors.muted, fontSize: 13 * fontScale, lineHeight: 21 * fontScale }]}>
                        <Mark text={preview} query={query} />
                      </Text>
                    </View>
                    <Text style={[styles.arrow, { color: colors.accent }]}>›</Text>
                  </View>
                </Pressable>
              </Link>
            );
          })}
          </Card>}
          {results.length > limit && <Pressable accessibilityRole="button" onPress={() => setLimit(n => n + 40)} style={{ minHeight: 48, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ color: colors.accent, fontWeight: '600' }}>加载更多 · 已显示 {limit} / {results.length}</Text>
          </Pressable>}
          {failed && <Pressable accessibilityRole="button" onPress={() => { if (usesChapterIndex(query)) requestSearchIndexRetry(); setFailedQuery(null); setAttempt((n) => n + 1); }} style={{ padding: 14 }}>
            <Text style={{ color: colors.accent }}>重试检索</Text>
          </Pressable>}
          {!busy && !failed && normalized && results.length === 0 ? (
            <View style={[styles.empty, { backgroundColor: colors.paper, borderColor: colors.line }]}>
              <Text style={[styles.emptyGlyph, { color: colors.gold }]}>未见此条</Text>
              <Text style={[styles.emptyTitle, { color: colors.ink }]}>暂时没有匹配内容</Text>
              <Text style={[styles.emptyText, { color: colors.muted }]}>
                试试人物姓名、篇名，或原文里的词句。
              </Text>
            </View>
          ) : null}
          {!busy && !failed && !!normalized && !results.length && hits.length > 0 && (
            <Pressable accessibilityRole="button" onPress={() => setCategory(categoryLabels[0])} style={{ padding: 14 }}>
              <Text style={{ color: colors.accent }}>查看全部 {hits.length} 条结果</Text>
            </Pressable>
          )}
          {!normalized ? (
            <View style={styles.suggestions}>
              <Text style={[styles.suggestionTitle, { color: colors.muted }]}>从这些线索开始</Text>
              <View style={styles.suggestionGrid}>
                {['鸿门宴', '赤壁之战', '汉高祖', '王侯将相宁有种乎'].map((word, index) => (
                  <Pressable
                    key={word}
                    onPress={() => setQuery(word)}
                    style={({ pressed }) => [
                      styles.suggestion,
                      { backgroundColor: colors.paper, borderColor: colors.line, opacity: pressed ? 0.7 : 1 },
                    ]}
                  >
                    <Text style={[styles.suggestionIndex, { color: colors.gold }]}>0{index + 1}</Text>
                    <Text style={[styles.suggestionText, { color: colors.ink }]}>{word}</Text>
                    <Text style={[styles.suggestionArrow, { color: colors.accent }]}>›</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, width: '100%', alignItems: 'center' },
  page: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    flex: 1,
    paddingHorizontal: 21,
    paddingTop: 17,
    paddingBottom: 20,
  },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 18 },
  back: {
    width: 44,
    height: 44,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heading: { flex: 1, minWidth: 0 },
  kicker: { fontSize: 12, fontWeight: '700', letterSpacing: 0.6, lineHeight: 18 },
  title: { fontFamily: serif, fontSize: 22, fontWeight: '700', marginTop: 2, lineHeight: 31 },
  countBadge: {
    width: 35,
    height: 35,
    borderRadius: 12,
    backgroundColor: '#EDE5D5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countBadgeText: { fontFamily: serif, fontSize: 20, fontWeight: '700' },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 15 },
  resultMeta: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: 16,
    marginBottom: 9,
  },
  hint: { fontSize: 12, lineHeight: 19, flexShrink: 1 },
  queryLabel: { fontSize: 11, fontWeight: '700' },
  resultScroll: { flex: 1, width: '100%' },
  resultList: { width: '100%', gap: 9, paddingBottom: 26 },
  resultGroup: { padding: 0, gap: 0, overflow: 'hidden', borderRadius: 16 },
  indexWarning: { borderWidth: 1, borderRadius: 14, paddingHorizontal: 12, paddingTop: 12 },
  indexRetry: { minHeight: 44, alignSelf: 'flex-start', justifyContent: 'center', paddingHorizontal: 4 },
  resultCard: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 12, gap: 11 },
  resultMarker: { width: 37, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  resultMarkerText: { fontFamily: serif, fontSize: 18, fontWeight: '700' },
  resultCopy: { flex: 1, minWidth: 0 },
  resultTag: { marginBottom: 5 },
  resultTitle: { fontFamily: serif, fontSize: 17, fontWeight: '700', lineHeight: 24 },
  resultDescription: { fontSize: 12, lineHeight: 19, marginTop: 4 },
  arrow: { fontSize: 16, fontWeight: '800' },
  empty: { borderWidth: 1, padding: 22, borderRadius: 17, alignItems: 'center', marginTop: 10 },
  emptyGlyph: { fontSize: 12, fontWeight: '800', letterSpacing: 2, marginBottom: 9 },
  emptyTitle: { fontFamily: serif, fontSize: 17, fontWeight: '700' },
  emptyText: { fontSize: 11, marginTop: 8, textAlign: 'center' },
  suggestions: { marginTop: 5 },
  suggestionTitle: { fontFamily: serif, fontSize: 16, fontWeight: '700', marginBottom: 10 },
  suggestionGrid: { gap: 8 },
  suggestion: {
    minHeight: 51,
    borderWidth: 1,
    borderRadius: 15,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  suggestionIndex: { fontSize: 12, fontWeight: '700' },
  suggestionText: { fontSize: 13, fontWeight: '700', flex: 1 },
  suggestionArrow: { fontSize: 13, fontWeight: '800' },
});
