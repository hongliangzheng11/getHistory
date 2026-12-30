import { useMemo, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import { AppLink as Link } from '../navigation';
import { AppScreen, Card, Pill, SearchField, useColors } from '../components/AppUI';
import { OriginalFold } from '../components/OriginalFold';
import { Bar } from '../components/Reading';
import { useApp } from '../context/AppContext';
import { answerQuestion, originalReadingTarget, verifiedCount } from '../data/answers';
import { readerSourceTitle } from '../data/contentAudit';
import { eventContractById } from '../data/eventContract';
import { claimReadingTarget } from '../data/knowledgePathIndex';

export default function AskScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return <AskBody key={id ?? 'global'} id={id}/>;
}

function AskBody({ id }: { id?: string }) {
  const item = eventContractById.get(id ?? '');
  const c = useColors();
  const { fontScale } = useApp();
  const wide = useWindowDimensions().width >= 960;
  const [input, setInput] = useState('');
  const [query, setQuery] = useState('');
  const [local, setLocal] = useState(!!item);
  const scope = local ? item?.id : undefined;
  const rows = useMemo(() => query ? answerQuestion(query, scope) : [], [query, scope]);
  const body = { color: c.ink, fontSize: 16 * fontScale, lineHeight: 26 * fontScale };
  const note = { color: c.muted, fontSize: 13 * fontScale, lineHeight: 21 * fontScale };
  const ask = (value: string) => { setInput(value); setQuery(value.trim()); };
  const examples = local && item ? [[item.event.date,item.event.title]] :
    [["东汉","赤壁之战谁与刘备合作？"],["唐","安禄山何时起兵？"],["战国","三家列侯是谁册命的？"]];
  return <AppScreen wide>
    <Bar title="史料问答" compact/>
    <View style={{flexDirection:wide?"row":"column",gap:12}}>
    <View style={{width:wide?380:undefined,gap:8}}>
    <SearchField label="历史问题" value={input} onChangeText={setInput} placeholder="输入人物、事件或史书名称"
      maxLength={100} onSubmit={()=>ask(input)} onClear={()=>ask("")} action={<Pressable accessibilityRole="button" onPress={()=>ask(input)}
        style={{minHeight:44,paddingHorizontal:7,justifyContent:"center"}}><Text style={{color:c.accent,fontWeight:"700"}}>查找依据</Text></Pressable>}/>
    <Text style={{...note,fontSize:12,color:c.green}}>离线核证 · {verifiedCount} 条史料论断 · 非生成式 AI</Text>
    {item && <View style={{flexDirection:"row",flexWrap:"wrap"}}>
      <Pill label="本篇" active={local} onPress={()=>setLocal(true)}/>
      <Pill label="全库" active={!local} onPress={()=>setLocal(false)}/>
      {local && <Text style={note}>{item.event.title}</Text>}
    </View>}
    {(!query || wide) && examples.map(([period,q])=><Pressable key={q} accessibilityRole="button" onPress={()=>ask(q)}
      style={{minHeight:48,flexDirection:"row",alignItems:"center",gap:8,padding:8,borderWidth:1,borderColor:c.line,borderRadius:8,backgroundColor:c.paper}}>
      <Text style={{color:c.green,backgroundColor:c.greenSoft,padding:4,fontSize:12}}>{period}</Text>
      <Text style={{color:c.ink,flex:1}}>{q}</Text><Text style={{color:c.accent}}>›</Text>
    </Pressable>)}
    </View>
    <View style={{flex:1,minWidth:0,gap:8}}>
    {!!query && <Text style={note}>查找 · {query}</Text>}
    {!!query && !rows.length && <Text style={body}>没有找到足够匹配的已核证资料。这不表示该史实不存在。可尝试具体人名、事件名或改查全库。</Text>}
    {!!rows.length && <Text style={note}>相关已核证片段（请结合原文判断是否回答了问题）</Text>}
    {rows.map(({ row, claim }) => <Card key={row.id + claim.id} style={{ gap: 8, marginBottom: 8 }}>
      <Text style={{ ...note, color: c.accent }}>{row.event.date} · {row.event.title}</Text>
      <Text style={body}>{claim.claim}</Text>
      <OriginalFold flat title="史料出处" initiallyOpen>
      {claim.sources.map((source, index) => {
        const original = originalReadingTarget(source.chapterId, source.anchor);
        return <View key={index} style={{ gap: 4 }}>
          <Text selectable style={note}>{readerSourceTitle(source.title)} · {source.locator}</Text>
          {!!source.quote && <Text selectable style={note}>{source.quote}</Text>}
          {original && <Link href={{ pathname: '/detail/[id]', params: original }}
            style={{ color: c.green, paddingVertical: 10 }}>查阅原文　›</Link>}
        </View>;
      })}
      </OriginalFold>
      <Link href={{ pathname: '/detail/[id]', params: claimReadingTarget({ eventId: row.id, claimId: claim.id }) ?? { id: row.id } }}
        style={{ color: c.green, paddingVertical: 10, fontWeight: '700' }}>查看{claim.sectionTitle}　›</Link>
      {row.time.range && <Link href={{ pathname: '/history', params: { id: row.id } }} style={{ color: c.accent, paddingVertical: 10 }}>时间轴定位　›</Link>}
    </Card>)}
    </View>
    </View>
  </AppScreen>;
}
