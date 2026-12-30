import { useAppRouter as useRouter } from '../../navigation';
import React, { memo, useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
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
import { PaperTexture } from '../../components/PaperArt';
import { art, Artwork, Shortcuts } from '../../components/ModuleUI';
import { eventContractById } from '../../data/eventContract';
import { historyAt } from '../../data/historyAxis';
import { Icon, serif } from '../../components/Ink';
import { PersonAvatar } from '../../components/PersonPortrait';
import { orderedUnits } from '../../data/topicOrder';
import { topicFrames } from '../../data/topics/atlas';
import { useApp } from '../../context/AppContext';
import { normalizeSearch } from '../../data/normalize';
import { PERSON_PERIODS, personPeriods, type PersonPeriod } from '../../data/personPeriods';
import { CATEGORIES, PEOPLE, type Person } from '../../data/shiji';

const periods = ['所有时期', ...PERSON_PERIODS] as const;
const periodIndex = new Map(PEOPLE.map((person) => [person.id, personPeriods(person)]));

export default function PeopleScreen() {
  const router = useRouter();
  const {darkMode} = useApp();
  const colors = useColors();
  const wide = useWindowDimensions().width >= 960;
  const [panel, setPanel] = useState<'index'|'map'|null>(null);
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
  const featured = eventContractById.get('event-anshi-rebellion')?.event;
  const related = historyAt(755).events.flatMap(row=>row.personIds);
  const sameYear = [...new Set(related)].map(id=>PEOPLE.find(person=>person.id===id)).filter(person=>person!==undefined).slice(0,2);
  const loaded = useMemo(() => people.slice(0, limit), [people, limit]);
  const controls = <View style={{gap:3}}>
            <Pressable accessibilityRole="button" onPress={()=>router.push("/search")}
              style={{flexDirection:"row",gap:10,alignItems:"center",backgroundColor:colors.paper,paddingHorizontal:12,minHeight:44,borderWidth:1,borderColor:colors.line,borderRadius:8}}>
              <Icon name="search" size={18} color={colors.muted}/>
              <Text style={{fontSize:15,color:colors.muted}}>{panel==="index" ? "全局搜索　›" : "搜索人物、事件、篇目"}</Text>
            </Pressable>
            <Shortcuts items={[
              {label:"人物索引",icon:"me",active:panel==="index",action:()=>setPanel(panel==="index"?null:"index")},
              {label:"关系网",icon:"network",action:()=>router.push({pathname:"/relations",params:{id:"person-liubei",peer:"person-sunquan"}})},
              {label:"同一刻",icon:"clock",action:()=>router.push("/history")},
              {label:"史料问答",icon:"chapters",action:()=>router.push("/ask")},
              {label:"历史地图",icon:"map",active:panel==="map",action:()=>setPanel(panel==="map"?null:"map")},
            ]}/>
            {panel==="map" && <View style={{marginTop:12,flexDirection:"row",flexWrap:"wrap"}}>
              {orderedUnits.filter(u=>topicFrames[u.id]?.length).map(u=><Pill key={u.id} label={u.title} onPress={()=>router.push({pathname:"/unit",params:{topic:u.id,view:u.id==="tang"?"early-map":"map"}})}/>)}
            </View>}
            {panel==='index' && <View style={{marginTop:14}}>
              <SearchField placeholder="姓名、别称、时代" value={query} onChangeText={setQuery} onClear={()=>setQuery('')}/>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginTop:10}}>
                {CATEGORIES.map(item=><Pill key={item} label={item} active={category===item} onPress={()=>setCategory(item)}/>)}
              </ScrollView>
            </View>}
  </View>;
  const featuredCard = panel!=="index" && period==="所有时期" && !needle && category==="全部" && featured &&
              <View style={{minWidth:0,marginTop:wide?0:10,borderWidth:1,borderColor:colors.line,borderRadius:8,backgroundColor:colors.paper,overflow:"hidden"}}>
                <Pressable accessibilityRole="button" onPress={()=>router.push({pathname:"/detail/[id]",params:{id:featured.id}})}
                  style={{backgroundColor:colors.accentSoft,position:"relative",overflow:"hidden"}}>
                  <View style={{width:"67%",gap:4,padding:12}}>
                    <Text style={{color:colors.accent,fontSize:12}}>今日历史同一刻 · 755 年</Text>
                    <Text style={{color:colors.ink,fontFamily:serif,fontWeight:"700",fontSize:20}}>{featured.title}　›</Text>
                    <Text numberOfLines={2} style={{color:colors.muted,fontSize:13,lineHeight:19}}>{featured.summary}</Text>
                  </View>
                  <View pointerEvents="none" style={{position:"absolute",right:0,top:0,bottom:0,width:"33%"}}>
                    <Artwork source={art.gateway} cover style={{width:"100%",height:"100%"}}/>
                  </View>
                </Pressable>
                <View style={{paddingHorizontal:12,borderTopWidth:1,borderColor:colors.line,flexDirection:"row",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap"}}>
                  <Text style={{color:colors.muted,fontSize:12}}>同刻人物 · {sameYear.map(person=>person.name).join("、")}</Text>
                  <Pressable accessibilityRole="button" onPress={()=>router.push({pathname:"/history",params:{year:"755"}})} style={{minHeight:44,justifyContent:"center"}}>
                    <Text style={{color:colors.accent,fontSize:13,fontWeight:"600"}}>进入 755 年全景　›</Text>
                  </Pressable>
                </View>
              </View>;
  return (
    <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: colors.background }]}>
      <PaperTexture dark={darkMode}/>
      {wide && <View style={styles.desktopHeading}><PageHeading title="探索" action={<Artwork source={art.fan} style={{width:53,height:42}}/>}/></View>}
      <View style={wide ? styles.desktop : styles.mobile}>
      {wide && <ScrollView style={styles.rail} contentContainerStyle={{gap:12,paddingBottom:96}} keyboardShouldPersistTaps="handled">
        {controls}
        {featuredCard}
      </ScrollView>}
      <FlatList
        testID="people-virtual-list"
        data={loaded}
        keyExtractor={(person) => person.id}
        style={styles.pageScroll}
        contentContainerStyle={[styles.pageContent, wide && {maxWidth:"100%",paddingTop:0,paddingHorizontal:0}]}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={12}
        maxToRenderPerBatch={12}
        updateCellsBatchingPeriod={24}
        windowSize={5}
        ListHeaderComponent={(
          <View testID={'people-list-summary-'+loaded.length+'-of-'+people.length}>
            {!wide && <PageHeading title="探索" action={<Artwork source={art.fan} style={{width:53,height:42}}/>}/>}
            {!wide && controls}
            {!wide && featuredCard}
            <SectionHeading title="人物索引" note={people.length + " 位"} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, marginBottom: 8 }}>
              {periods.map((g) => (
                <Pill key={g} label={g} active={period === g} onPress={() => setPeriod(g)} />
              ))}
            </ScrollView>
            {(category!=='全部'||!!needle) && <Pressable onPress={()=>{setQuery('');setCategory('全部')}}>
              <Text style={{color:colors.accent,paddingVertical:12}}>清除筛选 · {query || category}　×</Text>
            </Pressable>}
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
      </View>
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
                  <Text numberOfLines={2} style={[styles.personSummary, { color: colors.muted, fontSize: 14 * fontScale, lineHeight: 22 * fontScale }]}>{person.summary}</Text>
                  <Text style={[styles.imageNote, { color: colors.muted }]}>{person.eventIds.length} 个事件{person.chapterIds.length ? " · " + person.chapterIds.length + " 篇古文" : ""}</Text>
                </View>
              </Pressable>
              <FavoriteButton id={person.id} size={18} />
            </View>
          </View>
  );
});
const styles = StyleSheet.create({
  safe: { flex: 1, width: '100%', alignItems: 'center' },
  desktopHeading: {width:"100%",maxWidth:1160,paddingHorizontal:18,paddingTop:13},
  desktop: {flex:1,flexDirection:"row",width:"100%",maxWidth:1160,gap:22,paddingHorizontal:18},
  mobile: {flex:1,width:"100%"},
  rail: {width:360,flexGrow:0,flexShrink:0},
  pageScroll: { flex: 1, width: '100%' },
  pageContent: { width: '100%', maxWidth: 480, alignSelf: 'center', flexGrow: 1, paddingHorizontal: 18, paddingTop: 13, paddingBottom: 112 },
  personCard: { paddingHorizontal: 13, paddingTop: 14, paddingBottom: 12, borderLeftWidth: 1, borderRightWidth: 1, overflow: 'hidden' },
  personTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  personLink: { flex: 1, flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  personText: { flex: 1, minWidth: 0 },
  nameLine: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: 6, marginBottom: 6 },
  personName: { fontFamily: serif, fontSize: 19, fontWeight: '700', lineHeight: 27 },
  personTags: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 7 },
  personEra: { fontSize: 12, fontWeight: '600' },
  courtesy: { fontSize: 11 },
  personSummary: { fontSize: 14, lineHeight: 22, marginTop: 8 },
  imageNote: { fontSize: 12, flex: 1, lineHeight: 19 },
  note: { borderRadius: 16, padding: 15 },
});
