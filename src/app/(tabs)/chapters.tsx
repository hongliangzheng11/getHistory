import { guides, themes, eras, selectionLabel } from '../../data/readingGuides';
import { UNITS, unitHref } from '../../data/units';
import { useAppRouter as useRouter } from '../../navigation';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import {
  AppScreen,
  Card,
  FavoriteButton,
  PageHeading,
  SectionHeading,
  Tag,
  useColors,
} from '../../components/AppUI';
import { art, Artwork, Meter, ModuleTitle, topicCovers } from '../../components/ModuleUI';
import { readingResume, recentReadingResume } from '../../data/readingResume';
import { serif } from '../../components/Ink';
import { useApp } from '../../context/AppContext';
import { tableRowCount } from '../../data/tables';
import { CHAPTERS, CHAPTER_CATEGORIES } from '../../data/shiji';

export default function ChaptersScreen() {
  const router = useRouter();
  const colors = useColors();
  const wide = useWindowDimensions().width >= 960;
  const app = useApp();
  const { readItems, positions, adjustedPositions, fontScale } = app;
  const previous = recentReadingResume(app,id=>CHAPTERS.some(ch=>ch.id===id));
  const book = CHAPTERS.find(ch=>ch.id===previous?.id) ?? CHAPTERS.find(ch=>!readItems.includes(ch.id)) ?? CHAPTERS[0];
  const resume = readingResume(app,book.id);
  const length = tableRowCount(Number(book.number)) || book.classicalBlocks.length;
  const completed = resume.read ? length : resume.valid ? Math.min(positions[book.id]+1, length) : 0;
  const [showCatalog, setShowCatalog] = useState(false);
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
    <AppScreen wide>
      <PageHeading title="研读"/>
      <View style={{flexDirection:wide ? "row" : "column", gap:wide ? 24 : 12}}>
      <View style={wide && {width:380}}>
      <Card style={{flexDirection:"row",alignItems:"center",gap:12}} onPress={()=>router.push({pathname:"/detail/[id]",params:resume.params})}>
        <Artwork source={art.book} style={{width:58,height:76}}/>
        <View style={{flex:1,minWidth:0,gap:4}}>
          <Text style={{color:colors.muted,fontSize:12}}>继续研读</Text>
          <ModuleTitle title={book.title}/>
          <View style={{flexDirection:"row",alignItems:"center",gap:8}}><Meter value={completed} total={length}/>
            <Text style={{color:colors.accent,fontWeight:"700"}}>{resume.valid?"继续阅读":resume.read?"重新阅读":"开始阅读"}　›</Text>
          </View>
        </View>
      </Card>
      <View style={{flexDirection:"row",gap:6,marginVertical:9}}>
        {[
          {label:"全部专题",open:()=>router.push("/topics")},
          {label:"文明演进",open:()=>router.push("/evolution")},
          {label:"史实故事",open:()=>router.push("/stories")},
        ].map(({label,open})=>
          <Pressable key={label} accessibilityRole="button" onPress={open}
            style={{flex:1,minHeight:44,justifyContent:"center",alignItems:"center",backgroundColor:colors.paper,borderColor:colors.line,borderWidth:1,borderRadius:8}}>
            <Text style={{color:colors.green,fontWeight:"700",fontSize:13}}>{label}</Text>
            <Text accessible={false} style={{color:colors.accent,position:"absolute",right:4}}>›</Text>
          </Pressable>)}
      </View>
      <View style={{flexDirection:'row',gap:12}}>
        {UNITS.filter(u=>u.id==='spring'||u.id==='tang').map(u=><View key={u.id} style={{flex:1}}>
          <Card style={{padding:0,overflow:'hidden'}} onPress={()=>router.push(unitHref(u.id))}>
            <Artwork source={topicCovers[u.id]} cover style={{width:'100%',height:58}}/>
            <View style={{padding:9,gap:5}}>
              <Text style={{fontFamily:serif,color:colors.ink,fontWeight:'700',fontSize:17}}>{u.title}</Text>
              <View style={{flexDirection:'row',alignItems:'center',gap:8}}>
                <Text style={{color:colors.accent}}>{u.eventIds.filter(id=>readItems.includes(id)).length}/{u.eventIds.length}</Text>
                <Meter value={u.eventIds.filter(id=>readItems.includes(id)).length} total={u.eventIds.length}/>
              </View>
            </View>
          </Card>
        </View>)}
      </View>
      </View>
      <View style={wide && {flex:1,minWidth:0}}>
      <SectionHeading title="《史记》篇目" note={"全书 " + CHAPTERS.length + " 卷"}/>
      <View style={styles.categories}>
        {['原书目录','按时代','按主题'].map(label=><Pressable key={label} accessibilityRole="button" accessibilityState={{ selected: mode===label }} onPress={()=>{
          setShowCatalog(true);
          setMode(label);
          setCategory(label==='原书目录'?'全部':label==='按时代'?UNITS[0].title:themes[0]);
        }} style={[styles.modeTab, {backgroundColor:mode===label?colors.accent:'transparent'}]}>
          <Text style={{textAlign:'center',fontWeight:'700',color:mode===label?colors.paper:colors.ink}}>{label}</Text>
        </Pressable>)}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{flexGrow:0}} contentContainerStyle={styles.filterRow}>
        {filters.map((item) => (
          <Pressable
            key={item}
            accessibilityRole="button"
            accessibilityState={{ selected: category === item }}
            onPress={() => {setCategory(item); setShowCatalog(true);}}
            style={[
              styles.category,
              {
                backgroundColor: category === item ? colors.accent : colors.paper,
                borderColor: category === item ? colors.accent : colors.line,
              },
            ]}
          >
            <Text style={[styles.categoryText, { color: category === item ? colors.paper : colors.muted }]}>
              {item}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
      {unit && <Card style={styles.chapterCard}>
        <Text style={{color:colors.accent}}>{unit.range}</Text>
        <Text style={{color:colors.ink,lineHeight:25,marginVertical:8}}>{unit.question}</Text>
        <Pressable onPress={()=>router.push(unitHref(unit.id))}><Text style={{color:colors.green,lineHeight:44}}>进入{unit.title}专题　›</Text></Pressable>
        {unit.stages.map(stage=><Pressable key={stage.title} onPress={()=>router.push({pathname:'/detail/[id]',params:{id:'event-'+stage.keys[0]}})}>
          <Text style={{color:colors.ink,paddingVertical:13}}>从「{stage.title}」首件事读起　›</Text>
        </Pressable>)}
      </Card>}

      {visibleChapters.length > 6 && <Pressable onPress={()=>setShowCatalog(!showCatalog)} style={{minHeight:44,justifyContent:'center'}}>
        <Text style={{color:colors.accent}}>{showCatalog?'收起目录':'展开全部 '+visibleChapters.length+' 卷'}</Text>
      </Pressable>}
      {!!visibleChapters.length && <Card style={styles.list}>
        {visibleChapters.slice(0,showCatalog ? undefined : 6).map((chapter, index) => {
          const read = readItems.includes(chapter.id);
          const started = positions[chapter.id] !== undefined;
          const params = { id: chapter.id, ...(read ? { block: "0" } : started ? { original: "1" } : {}) };
          const rowCount = tableRowCount(Number(chapter.number));
          const progress = positions[chapter.id];
          const coverage = (rowCount ? '读表示范 · ' : '导读 · ') + selectionLabel(chapter);
          return (
            <View key={chapter.id} style={[styles.chapterRow, { borderTopWidth: index ? StyleSheet.hairlineWidth : 0, borderColor: colors.line }]}>
              <View style={styles.chapterTop}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push({ pathname: '/detail/[id]', params })}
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
                    <Text numberOfLines={1} style={[styles.chapterSummary,{color:colors.muted,fontSize:14*fontScale,lineHeight:22*fontScale}]}>{chapter.summary}</Text>
                    <Text style={[styles.chapterFootText, { color: read ? colors.green : colors.muted }]}>
                      {read ? "已读完" : progress !== undefined ? "已读至第 " + (progress + 1) + (rowCount ? " 行" : " 节")
                        : adjustedPositions.includes(chapter.id) ? "原位置已失效 · 重新选择" : coverage}
                    </Text>
                  </View>
                </Pressable>
                <FavoriteButton id={chapter.id} size={18} />
              </View>
            </View>
          );
        })}
      </Card>}
      </View>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  filterRow: {flexDirection:'row', gap:7, paddingBottom:8},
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
  modeTab: { flex: 1, minHeight: 44, justifyContent: 'center', borderRadius: 22 },
  list: { padding: 0, gap: 0, borderRadius: 16, overflow: 'hidden' },
  chapterRow: { paddingHorizontal: 13, paddingTop: 14, paddingBottom: 11 },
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
  chapterFootText: { fontSize: 13, flex: 1 },
});
