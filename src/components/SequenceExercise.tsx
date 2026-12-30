import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import type { QuizQuestion } from '../data/quiz';
import { useApp } from '../context/AppContext';
import { Pill, useColors } from './AppUI';

export function SequenceExercise({ question, answered, choose }: {
  question: QuizQuestion; answered: boolean; choose: (option: number) => void;
}) {
  const c = useColors();
  const { fontScale, quiz } = useApp();
  const [order, setOrder] = useState<string[]>([]);
  const correct = question.options[question.answer].split(' → ');
  const permutations = [[1,0,2],[2,1,0],[0,2,1],[1,2,0],[2,0,1],[0,1,2]];
  const [start] = useState(() => ((quiz[question.id]?.attempts ?? 0) + Array.from(question.id).reduce((n,ch)=>(n*31+ch.charCodeAt(0))%6,0)) % 6);
  const choices = permutations[start].map(index=>correct[index]);
  const body = { color: c.ink, fontSize: 16 * fontScale, lineHeight: 25 * fontScale };
  return <View style={{ gap: 8 }}>
    <Text style={body}>依次点选，从最早到最晚。再次点选可撤回。</Text>
    {choices.map(title => {
      const position = order.indexOf(title);
      return <Pressable key={title} accessibilityRole="button" accessibilityState={{ selected: position >= 0, disabled: answered }}
        disabled={answered} onPress={() => setOrder(position < 0 ? [...order, title] : order.filter(s => s !== title))}
        style={{ minHeight: 54, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 12,
          backgroundColor: position >= 0 ? c.greenSoft : c.paper, borderWidth: 1, borderColor: position >= 0 ? c.green : c.line }}>
        <Text style={{ color: c.green, fontWeight: '700' }}>{position < 0 ? '○' : position + 1}</Text>
        <Text style={{ ...body, flex: 1 }}>{title}</Text>
      </Pressable>;
    })}
    {!answered && order.length === 3 && <Pill label="提交顺序" active
      onPress={() => choose(order.join(' → ') === question.options[question.answer] ? question.answer : (question.answer + 1) % 3)}/>}
    {answered && <>
      <Text style={{...body,color:c.muted}}>你的顺序 · {order.join(' → ')}</Text>
      <Text style={{ ...body, color: c.green }}>正确顺序 · {correct.join(' → ')}</Text>
    </>}
  </View>;
}
