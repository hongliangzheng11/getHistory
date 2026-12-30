import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { AppLink as Link } from '../navigation';
import { eventContracts, eventContractById } from '../data/eventContract';
import { findLibraryItem, nameOf } from '../data/shiji';
import { chronologicalPath } from '../data/chronology';
import { yearLabel } from '../data/historyAxis';
import { OriginalFold } from './OriginalFold';
import { Card, Pill, useColors } from './AppUI';
import { validTimelineName } from '../context/personalKnowledge';

export function NoteEditor({ noteKey, label = '个人笔记', compact = false }: { noteKey: string; label?: string; compact?: boolean }) {
  const c = useColors();
  const { notes, saveNote, fontScale } = useApp();
  const saved = notes?.[noteKey] ?? '';
  const [draft, setDraft] = useState<string>();
  const [confirm, setConfirm] = useState(false);
  const body = { color: c.ink, fontSize: 15 * fontScale, lineHeight: 24 * fontScale };
  const action = (saved ? "编辑" : "写") + label;
  const end = () => { setDraft(undefined); setConfirm(false); };
  return <View style={{ gap: 6 }}>
    {draft === undefined ? <>
      <Pressable accessibilityRole="button" accessibilityLabel={compact ? action : undefined} onPress={() => setDraft(saved)} style={{ minHeight: 44, minWidth: 44, alignSelf:compact?"flex-end":"stretch", alignItems:compact?"center":"flex-start", justifyContent: "center" }}>
        <Text style={{ color: c.green, fontWeight: '600', fontSize: 13 * fontScale }}>{compact ? (saved ? '记 ·' : '记') : action + (saved ? '　›' : '　＋')}</Text>
      </Pressable>
      {!!saved && <Text selectable style={{ ...body, backgroundColor: c.greenSoft, padding: 12, borderRadius: 10 }}>{saved}</Text>}
    </> : <Card style={{ gap: 8, padding: 12 }}>
      <Text style={{ color: c.green, fontWeight: '700' }}>{label} · 仅自己可见</Text>
      <TextInput accessibilityLabel={label} multiline maxLength={4000} value={draft} onChangeText={setDraft}
        placeholder="写下你的理解或疑问" placeholderTextColor={c.muted}
        style={{ ...body, backgroundColor: c.paperAlt, padding: 10, minHeight: 108, textAlignVertical: 'top', borderRadius: 8 }}/>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        <Pill label="保存笔记" active onPress={() => { if (draft.trim()) { saveNote(noteKey, draft); end(); } }}/>
        <Pill label="取消" onPress={end}/>
        {!!saved && <Pill label={confirm ? '确认删除' : '删除笔记'} onPress={() => {
          if (confirm) { saveNote(noteKey, ''); end(); } else setConfirm(true);
        }}/>}
      </View>
      {!draft.trim() && <Text style={{ color: c.muted }}>写入内容后即可保存。</Text>}
    </Card>}
  </View>;
}

export function EventNotebook({ id }: { id: string }) {
  const c = useColors();
  const { timelines, changeTimeline, notes } = useApp();
  const [name, setName] = useState('');
  const [query, setQuery] = useState('');
  const [linked, setLinked] = useState('');
  const [error, setError] = useState('');
  const list = Object.entries(timelines ?? {});
  const matches = query.trim() ? eventContracts.filter(row => row.id !== id && row.event.title.includes(query.trim())).slice(0, 8) : [];
  const connections = Object.keys(notes ?? {}).filter(key => key.includes('|') && key.split('|').includes(id));
  const linkKey = [id, linked].sort().join('|');
  const inputStyle = { color: c.ink, backgroundColor: c.paperAlt, padding: 12, minHeight: 46, borderRadius: 8, fontSize: 16 };
  return <OriginalFold title={'个人笔记与时间轴' + (notes?.[id] || connections.length || list.some(([,events])=>events.includes(id)) ? ' · 已记录' : '')}>
    <NoteEditor noteKey={id}/>
    <Text style={{ color: c.ink, fontWeight: '700' }}>加入自建时间轴</Text>
    {!!list.length && <Text style={{ color: c.muted, lineHeight: 21 }}>点名称加入或移出，已加入的时间轴会高亮。</Text>}
    <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
      {list.map(([title, events]) => <Pill key={title} label={title} active={events.includes(id)}
        onPress={() => changeTimeline(title, id, !events.includes(id))}/>)}
    </View>
    <TextInput accessibilityLabel="时间轴名称" value={name} onChangeText={text => { setName(text); setError(''); }}
      style={inputStyle} placeholder="如 历代改革" placeholderTextColor={c.muted} maxLength={40}/>
    <Pill label="创建并加入" onPress={() => {
      const title = name.trim();
      if (!validTimelineName(title)) { setError('请填写有效的时间轴名称。'); return; }
      if (list.some(([key]) => key === title)) { setError('此名称已存在，点上方名称即可加入。'); return; }
      changeTimeline(title, id, true);
      setName('');
    }}/>
    {!!error && <Text style={{ color: c.accent }}>{error}</Text>}
    <Text style={{ color: c.ink, fontWeight: '700' }}>我的史事关联</Text>
    <Text style={{color:c.muted,lineHeight:21}}>以下是自己的理解和假设，不是已经核证的历史关联。</Text>
    {connections.map(key => {
      const other = key.split('|').find(k => k !== id);
      const item = findLibraryItem(other);
      if (!item || key === linkKey) return null;
      return <View key={key}>
        <Link href={{ pathname: '/detail/[id]', params: { id: item.id } }} style={{ color: c.accent, paddingVertical: 10 }}>{nameOf(item)}　›</Link>
        <NoteEditor noteKey={key} label="关联笔记"/>
      </View>;
    })}
    <TextInput accessibilityLabel="搜索关联史事" value={query} onChangeText={text => { setQuery(text); setLinked(''); }}
      style={inputStyle} placeholder="输入另一篇史事的标题" placeholderTextColor={c.muted}/>
    {matches.map(row => <Pill key={row.id} label={row.event.title} active={linked === row.id} onPress={() => setLinked(row.id)}/>)}
    {!!query.trim() && !matches.length && <Text style={{ color: c.muted }}>没有匹配的其他史事。</Text>}
    {!!linked && <NoteEditor key={linkKey} noteKey={linkKey} label="关联笔记"/>}
  </OriginalFold>;
}

function TimelineCollection({ name, ids }: { name: string; ids: string[] }) {
  const c = useColors();
  const { fontScale, timelines, renameTimeline, deleteTimeline, changeTimeline } = useApp();
  const [editing,setEditing] = useState(false);
  const [draft,setDraft] = useState(name);
  const [confirm,setConfirm] = useState(false);
  const [message,setMessage] = useState('');
  const body={color:c.ink,fontSize:15*fontScale,lineHeight:24*fontScale};
  const muted={color:c.muted,fontSize:13*fontScale,lineHeight:21*fontScale};
  return <OriginalFold title={name+' · '+ids.length+' 篇'} fontScale={fontScale}>
    <Text style={muted}>按史事年代整理；移出文章不会删除原文、收藏或笔记。</Text>
    {!ids.length && <Text style={muted}>时间轴为空。在历史文章页可以继续加入史事。</Text>}
    {chronologicalPath.filter(row=>ids.includes(row.event.id)).map(({event})=>
      <View key={event.id} style={{gap:4,borderLeftWidth:2,borderColor:c.line,paddingLeft:12}}>
        <Link href={{pathname:'/detail/[id]',params:{id:event.id}}}
          style={{...body,color:c.green,paddingVertical:10}}>{event.date} · {event.title}　›</Link>
        <View style={{flexDirection:'row',flexWrap:'wrap',gap:12}}>
          {eventContractById.get(event.id)?.time.range && <Link href={{pathname:'/history',params:{id:event.id}}}
            style={{...muted,color:c.accent,minHeight:44,paddingVertical:10}}>时间轴定位　›</Link>}
          <Pressable accessibilityRole="button" accessibilityLabel={'移出'+event.title}
            onPress={()=>changeTimeline(name,event.id,false)} style={{minHeight:44,justifyContent:'center'}}>
            <Text style={{...muted,color:c.accent}}>移出</Text>
          </Pressable>
        </View>
      </View>)}
    {ids.filter(id=>!findLibraryItem(id)).map(id=><View key={id} style={{gap:5}}>
      <Text style={muted}>{id} · 当前版本暂无此篇</Text>
      <Pill label="移出该条目" onPress={()=>changeTimeline(name,id,false)}/>
    </View>)}
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:6}}>
      <Pill label="重命名" onPress={()=>{setDraft(name);setEditing(true);setConfirm(false);setMessage('')}}/>
      <Pill label="删除时间轴" onPress={()=>{setConfirm(true);setEditing(false);setMessage('')}}/>
    </View>
    {editing && <View style={{gap:6}}>
      <TextInput accessibilityLabel={'时间轴新名称 '+name} value={draft} maxLength={40}
        onChangeText={v=>{setDraft(v);setMessage('')}} style={{...body,backgroundColor:c.paperAlt,minHeight:44,padding:10,borderRadius:8}}/>
      <View style={{flexDirection:'row',flexWrap:'wrap'}}>
        <Pill label="保存名称" active onPress={()=>{
          const value=draft.trim();
          if(value===name){setEditing(false);return;}
          if(!validTimelineName(value)){setMessage('请输入有效的名称。');return;}
          if(Object.prototype.hasOwnProperty.call(timelines??{},value)){setMessage('此名称已存在。');return;}
          renameTimeline(name,value);setEditing(false);
        }}/>
        <Pill label="取消" onPress={()=>setEditing(false)}/>
      </View>
      {!!message&&<Text style={{...muted,color:c.accent}}>{message}</Text>}
    </View>}
    {confirm && <Card style={{gap:8}}>
      <Text style={body}>确认删除「{name}」这个时间轴？其中的历史资料、收藏、笔记及学习进度仍保留。</Text>
      <View style={{flexDirection:'row',flexWrap:'wrap'}}>
        <Pill label="取消" onPress={()=>setConfirm(false)}/>
        <Pill label="确认删除时间轴" onPress={()=>{deleteTimeline(name);setConfirm(false)}}/>
      </View>
    </Card>}
  </OriginalFold>;
}
export function PersonalArchive() {
  const c = useColors();
  const { notes, timelines, fontScale } = useApp();
  const entries = Object.keys(notes ?? {});
  const [query,setQuery]=useState('');
  const [limit,setLimit]=useState(12);
  const lower=query.trim().toLowerCase();
  const matches=entries.filter(key=>!lower||[key,notes?.[key],
    ...key.split('|').map(part=>{const item=findLibraryItem(part.split('#')[0]);return item?nameOf(item):''})]
    .some(text=>text?.toLowerCase().includes(lower)));
  return <View>
    <OriginalFold icon="note" title={'我的笔记 · ' + entries.length + ' 条'} fontScale={fontScale}>
      {!entries.length && <Text style={{ color: c.muted }}>在史事、人物、年份或原典段落旁写下笔记。</Text>}
      {!!entries.length && <TextInput accessibilityLabel="搜索我的笔记" value={query} onChangeText={v=>{setQuery(v);setLimit(12)}}
        placeholder="搜索笔记或史事名称" placeholderTextColor={c.muted} style={{color:c.ink,backgroundColor:c.paperAlt,padding:10,minHeight:44,borderRadius:8,fontSize:15*fontScale}}/>}
      {!!entries.length&&!matches.length&&<Text style={{color:c.muted}}>没有匹配的笔记。</Text>}
      {matches.slice(0,limit).map(key => <Card key={key}>
        {key.includes('|')&&<Text style={{color:c.accent,fontWeight:'700'}}>个人关联 · 自己的理解</Text>}
        {key.startsWith('year/') ? <Link href={{ pathname: '/history', params: { year: key.slice(5) } }}
          style={{ color: c.accent, paddingVertical: 10 }}>{yearLabel(Number(key.slice(5)))}　›</Link> :
          key.split('|').map(part => {
            const [id, block] = part.split('#');
            const item = findLibraryItem(id);
            if (!item) return <Text key={part} style={{ color: c.muted }}>{part}</Text>;
            return <Link key={part} href={{ pathname: '/detail/[id]', params: { id, ...(block ? { original: '1', block } : {}) } }}
              style={{ color: c.accent, paddingVertical: 10 }}>{nameOf(item)}{block ? ' · 原文第' + (Number(block) + 1) + '段' : ''}　›</Link>;
          })}
        <NoteEditor noteKey={key} label={key.includes('|') ? '关联笔记' : '个人笔记'}/>
      </Card>)}
      {matches.length>limit&&<Pill label={'查看更多笔记 · 余'+(matches.length-limit)+'条'} onPress={()=>setLimit(n=>n+12)}/>}
    </OriginalFold>
    <OriginalFold icon="network" title="自定义时间轴" fontScale={fontScale} initiallyOpen={!!Object.keys(timelines??{}).length}>
    {!Object.keys(timelines??{}).length&&<Text style={{color:c.muted}}>在史事详情的「个人笔记与时间轴」中创建时间轴。</Text>}
    {Object.entries(timelines ?? {}).map(([name, ids]) => <TimelineCollection key={name} name={name} ids={ids}/>)}
    </OriginalFold>
  </View>;
}

