import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { AppLink as Link } from '../navigation';
import { articleAuditFor, readerSourceTitle } from '../data/contentAudit';
import { eventContractById } from '../data/eventContract';
import { useApp } from '../context/AppContext';
import { Card, Pill, useColors } from './AppUI';
import { OriginalFold } from './OriginalFold';

const prompts: Record<string,string> = {
  'event-red-cliffs': '孙刘双方如何走向合作？用自己的话写出关键人物和行动。',
  'event-three-jins': '谁承认了三家的诸侯名分？这与实际控制晋国有什么区别？',
  'event-anshi-rebellion': '安禄山以什么名义起兵？你能区分公开理由和实际动机吗？',
};

export function RecallExercise({ id }: { id: string }) {
  const c = useColors();
  const { fontScale, notes, saveNote } = useApp();
  const [draft, setDraft] = useState('');
  const [show, setShow] = useState(false);
  const [checked,setChecked] = useState<string[]>([]);
  const row = eventContractById.get(id);
  const claims = articleAuditFor(id)?.claims.filter(r => r.disposition === 'verified' && r.sources.length) ?? [];
  if (!row || !claims.length) return null;
  const body = { color: c.ink, fontSize: 15 * fontScale, lineHeight: 24 * fontScale };
  const prompt = prompts[id] ?? '这篇史事里有哪些关键人物或选择？先用自己的话概括，再对照史料。';
  return <OriginalFold title="主动回忆" fontScale={fontScale}>
    <Text style={body}>{prompt}</Text>
    <TextInput accessibilityLabel="回忆内容" value={draft} onChangeText={value => { setDraft(value); setShow(false); setChecked([]); }}
      style={{ ...body, backgroundColor: c.paperAlt, borderRadius: 10, minHeight: 112, padding: 12, textAlignVertical: 'top' }}
      placeholder="写下你记得的内容" placeholderTextColor={c.muted} maxLength={1000} multiline/>
    {!!draft.trim() && <Pill label={show ? '收起对照' : '对照已核证结论'} active onPress={() => setShow(!show)}/>}
    {show && <View style={{ gap: 8 }}>
      <Text style={{ color: c.muted, lineHeight: 22 }}>已对照 {checked.length}/{claims.length} 个结论 · 请如实勾选已和自己答案核对的结论。本练习不自动判分，不计入掌握度。</Text>
      {claims.map(claim => <Card key={claim.id} style={{ gap: 6 }}>
        <Pressable accessibilityRole="checkbox" accessibilityState={{checked:checked.includes(claim.id)}} onPress={()=>setChecked(old=>old.includes(claim.id)?old.filter(id=>id!==claim.id):[...old,claim.id])}
          style={{flexDirection:'row',gap:8,alignItems:'flex-start',minHeight:44}}>
          <Text style={{color:c.green,fontSize:16*fontScale}}>{checked.includes(claim.id)?'✓':'□'}</Text>
          <Text style={{...body,flex:1}}>{claim.claim}</Text>
        </Pressable>
        <Text style={{ color: c.muted, lineHeight: 21 }}>{readerSourceTitle(claim.sources[0].title)} · {claim.sources[0].locator}</Text>
      </Card>)}
      <Link href={{ pathname: '/detail/[id]', params: { id } }} style={{ color: c.green, paddingVertical: 12 }}>回看全文　›</Link>
      <Pill label="再试一次" onPress={() => { setDraft(''); setShow(false); setChecked([]); }}/>
      {notes?.[id]?.includes(draft.trim()) ? <Text style={body}>已收录在个人笔记中</Text> :
        (notes?.[id]?.length ?? 0) + draft.trim().length + 2 > 4000 ? <Text style={body}>笔记空间不足，请先整理本篇个人笔记。</Text> :
        <Pill label="追加到个人笔记" onPress={() => saveNote(id, [notes?.[id], draft.trim()].filter(Boolean).join('\n\n'))}/>}
    </View>}
  </OriginalFold>;
}
