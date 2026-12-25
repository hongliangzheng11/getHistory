import { guides, themes, eras, selectionLabel } from '../../data/readingGuides';
import { UNITS, unitHref } from '../../data/units';
import { useAppRouter as useRouter } from '../../navigation';
import React, { useState } from 'react';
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
import { serif } from '../../components/Ink';
import { useApp } from '../../context/AppContext';
import { tableRowCount } from '../../data/tables';
import { CHAPTERS, CHAPTER_CATEGORIES } from '../../data/shiji';

export default function ChaptersScreen() {
  const router = useRouter();
  const colors = useColors();
  const { readItems, positions, adjustedPositions, fontScale } = useApp();
  const [category, setCategory] = useState<string>('全部');
  const [mode, setMode] = useState('原书目录');
  const byEra = mode === '按时代';
  const choices = byEra ? UNITS.map(u=>u.title).concat('跨时代') : themes;
  const filters = mode === '原书目录' ? [...CHAPTER_CATEGORIES, '多处选译'] : choices;
  const selected = choices.indexOf(category);
  const unit = byEra && selected>=0 ? UNITS[selected] : undefined;
  const visibleChapters = CHAPTERS.filter(chapter=>{
      if (mode === '原书目录') {
        if (category === '多处选译') return chapter.passages.length > 1;
        return category === '全部' || chapter.category === category;
      }
      const [era,theme]=guides[Number(chapter.number)];
      if(!byEra) return theme===selected+1;
      if(!unit) return era===eras.length;
      return unit.chapters.includes(chapter.id)||(selected<5&&era===selected+1);
    });
  return (
    <AppScreen>
      <PageHeading eyebrow="《史记》130 卷 · 历代专题" title="读史" action={<SearchAction />} />
      <View style={styles.categories}>
        {['原书目录','按时代','按主题'].map(label=><Pressable key={label} accessibilityRole="button" accessibilityState={{ selected: mode===label }} onPress={()=>{
          setMode(label);
          setCategory(label==='原书目录'?'全部':label==='按时代'?UNITS[0].title:themes[0]);
        }} style={[styles.modeTab, {backgroundColor:mode===label?colors.ink:'transparent'}]}>
          <Text style={{textAlign:'center',fontWeight:'700',color:mode===label?colors.paper:colors.ink}}>{label}</Text>
        </Pressable>)}
      </View>
      <View style={styles.categories}>
        {filters.map((item) => (
          <Pressable
            key={item}
            accessibilityRole="button"
            accessibilityState={{ selected: category === item }}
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
      {unit && <Card style={styles.chapterCard}>
        <Text style={{color:colors.accent}}>{unit.range}</Text>
        <Text style={{color:colors.ink,lineHeight:25,marginVertical:8}}>{unit.question}</Text>
        <Pressable onPress={()=>router.push(unitHref(unit.id))}><Text style={{color:colors.green,lineHeight:44}}>进入{unit.title}专题　›</Text></Pressable>
        {unit.stages.map(stage=><Pressable key={stage.title} onPress={()=>router.push({pathname:'/detail/[id]',params:{id:'event-'+stage.keys[0]}})}>
          <Text style={{color:colors.ink,paddingVertical:13}}>从「{stage.title}」首件事读起　›</Text>
        </Pressable>)}
      </Card>}
      {!!visibleChapters.length && <SectionHeading title="《史记》篇目" note={visibleChapters.length+' 卷'} />}
      {!!visibleChapters.length && <Card style={styles.list}>
        {visibleChapters.map((chapter, index) => {
          const read = readItems.includes(chapter.id);
          const started = positions[chapter.id] !== undefined;
          const rowCount = tableRowCount(Number(chapter.number));
          const progress = positions[chapter.id];
          const coverage = (rowCount ? '读表示范 · ' : '导读 · ') + selectionLabel(chapter);
          return (
            <View key={chapter.id} style={[styles.chapterRow, { borderTopWidth: index ? StyleSheet.hairlineWidth : 0, borderColor: colors.line }]}>
              <View style={styles.chapterTop}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push({ pathname: '/detail/[id]', params: { id: chapter.id } })}
                  style={({ pressed }) => [styles.chapterLink, { opacity: pressed ? 0.8 : 1 }]}
                >
                  <View style={[styles.chapterNumberBox, { backgroundColor: colors.accentSoft, borderColor: colors.line }]}>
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
                    <Text style={[styles.chapterSummary,{color:colors.muted,fontSize:14*fontScale,lineHeight:22*fontScale}]}>{chapter.summary}</Text>
                  </View>
                </Pressable>
                <FavoriteButton id={chapter.id} size={18} />
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  router.push({
                    pathname: '/detail/[id]',
                    params: { id: chapter.id, ...(read ? { block: '0' } : started ? { original: '1' } : {}) },
                  })
                }
                style={[styles.chapterBottom, { borderTopColor: colors.line }]}
              >
                <Text style={[styles.chapterFootText, { color: read ? colors.green : colors.muted }]}>
                  {read
                    ? '已读完'
                    : progress !== undefined
                      ? '已读至第 ' + (progress + 1) + (rowCount ? ' 行' : ' 节')
                      : adjustedPositions.includes(chapter.id) ? '原位置已失效 · 重新选择' : coverage}
                </Text>
                <Text style={[styles.arrow, { color: colors.accent }]}>
                  {read ? '重新阅读' : started ? '继续阅读' : rowCount ? '学读此表' : '开始阅读'}　›
                </Text>
              </Pressable>
            </View>
          );
        })}
      </Card>}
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
    minHeight: 44,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryText: { fontSize: 12, fontWeight: '600' },
  modeTabs: { flexDirection: 'row', padding: 3, borderRadius: 25, marginBottom: 14 },
  modeTab: { flex: 1, minHeight: 44, justifyContent: 'center', borderRadius: 22, paddingHorizontal: 5 },
  list: { padding: 0, gap: 0, borderRadius: 16, overflow: 'hidden' },
  chapterRow: { paddingHorizontal: 13, paddingTop: 14, paddingBottom: 4 },
  chapterCard: { padding: 13, borderRadius: 13 },
  chapterTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 5 },
  chapterLink: { flex: 1, flexDirection: 'row', alignItems: 'flex-start', gap: 11 },
  chapterNumberBox: {
    width: 42,
    height: 48,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chapterNumber: { fontFamily: serif, fontSize: 18, fontWeight: '700', fontVariant: ['tabular-nums'] },
  chapterMain: { flex: 1, minWidth: 0 },
  chapterMeta: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  readTime: { fontSize: 13 },
  chapterTitle: { fontFamily: serif, fontSize: 19, fontWeight: '700', lineHeight: 27, marginTop: 6 },
  chapterSummary: { fontSize: 13, lineHeight: 21, marginTop: 4 },
  chapterBottom: {
    marginTop: 13,
    minHeight: 44,
    paddingTop: 8,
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
