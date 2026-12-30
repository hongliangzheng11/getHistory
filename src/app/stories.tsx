import { useState } from 'react';
import { ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { AppLink as Link } from '../navigation';
import { AppScreen, Card, Pill, SearchField, useColors } from '../components/AppUI';
import { OriginalFold } from '../components/OriginalFold';
import { ClaimSource } from '../components/ArticleSources';
import { Bar } from '../components/Reading';
import { useApp } from '../context/AppContext';
import { filterStoryCases, labelMeaning, storyFilters, type StoryFilter } from '../data/credibility';

export default function StoriesScreen() {
  const c = useColors();
  const { fontScale } = useApp();
  const [filter, setFilter] = useState<StoryFilter>('全部');
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(8);
  const wide = useWindowDimensions().width >= 960;
  const { darkMode } = useApp();
  const tones = { "文学演绎":c.accent, "传说故事":darkMode?"#E5BD89":"#875827", "存在争议":darkMode?"#AAC5E0":"#2F4A60", "依据不足":c.muted };
  const selected = filterStoryCases(filter, query);
  const body = { color: c.ink, fontSize: 15 * fontScale, lineHeight: 25 * fontScale };
  const muted = { color: c.muted, fontSize: 13 * fontScale, lineHeight: 21 * fontScale };
  return <AppScreen wide>
    <Bar title="史实与故事" compact/>
    <View style={{flexDirection:wide?"row":"column",gap:12}}>
    <View style={{width:wide?310:undefined,gap:8}}>
    <SearchField label="搜索史实与故事" placeholder="搜索故事、人物或事件" value={query}
      onChangeText={value => { setQuery(value); setLimit(8); }} onClear={()=>{setQuery("");setLimit(8);}}/>
    <ScrollView horizontal={!wide} showsHorizontalScrollIndicator={false} style={{flexGrow:0}} contentContainerStyle={wide?{flexDirection:"row",flexWrap:"wrap"}:undefined}>
      {storyFilters.map(name => <Pill key={name} label={name} active={name === filter} onPress={() => { setFilter(name); setLimit(8); }}/>)}
    </ScrollView>
    <Text style={muted}>{selected.length} 条辨析 · {filter === '全部' ? '文学、传说及有争议的记载；依据不足单独列出。' : labelMeaning[filter]}</Text>
    </View>
    <View style={{flex:1,minWidth:0}}>
    {selected.slice(0, limit).map(row => <Card key={row.key} style={{ gap: 8, marginBottom: 8 }}>
      <View testID={'story-case-'+row.key} style={{ gap: 8 }}>
        <View style={{flexDirection:"row",alignItems:"center",gap:8,flexWrap:"wrap"}}><Text style={{...muted,color:tones[row.label],fontWeight:"700",paddingHorizontal:6,borderWidth:1,borderColor:c.line,borderRadius:4}}>{row.label}</Text><Text style={muted}>{row.date}</Text></View>
        <Text style={{ ...body, fontSize: 17 * fontScale, lineHeight: 27 * fontScale, fontWeight: '700' }}>{row.title}</Text>
        {row.title !== row.claim && <Text style={{ ...body, fontWeight: '600' }}>{row.claim}</Text>}
        <Text style={body}>{row.note}</Text>
        <OriginalFold flat title="出处与原典">
          {row.sources.length ? row.sources.map((source, i) => <ClaimSource key={source.url+':'+i} source={source}/>) :
            <Text style={muted}>暂无可定位出处；不能据此确认该说法。</Text>}
          {!!row.comparison.length && <>
            <Text style={{ ...muted, color: c.ink, fontWeight: '700' }}>同篇可对照的史料</Text>
            <Text style={muted}>以下是同篇中有依据的其他结论，只用于理解背景，不代表上述情节已经证实。</Text>
            {row.comparison.map(fact => <View key={fact.id} style={{ gap: 4 }}>
              <Text style={body}>{fact.claim}</Text>
              {fact.sources.map((source, i) => <ClaimSource key={source.url+':'+i} source={source}/>)}
            </View>)}
          </>}
        </OriginalFold>
        <Link href={{ pathname: '/detail/[id]', params: row.target }}
          style={{ color: c.green, fontWeight: '700', paddingVertical: 12, fontSize: 14 * fontScale }}>{row.target.section !== undefined ? '阅读正文 · 对应小节' : '阅读全文'}　›</Link>
      </View>
    </Card>)}
    {!selected.length && <Text style={muted}>没有找到相关辨析。试试其他名称，或切换类型。</Text>}
    {selected.length > limit && <Pill label="继续阅读" onPress={() => setLimit(limit + 8)}/>}
    </View>
    </View>
  </AppScreen>;
}
