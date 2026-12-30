import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppRouter as useRouter } from '../navigation';
import { useApp, useLocalDay } from '../context/AppContext';
import { dayLabel, planReview, ROUND_SIZE } from '../context/learning';
import { QUIZ_QUESTIONS } from '../data/quiz';
import { connectionQuestions } from '../data/connectionPractice';
import { useColors } from './AppUI';
import { InkLandscape, paperElevation } from './PaperArt';
import { Icon, serif } from './Ink';

export function ReviewCard() {
  const router = useRouter();
  const colors = useColors();
  const today = useLocalDay();
  const state = useApp();
  const { lastRound, quiz } = state;
  const due = planReview(state, today, 'due').length;
  const mistakes = planReview(state, today, 'mistakes').length;
  const allQuestions = [...QUIZ_QUESTIONS, ...connectionQuestions];
  const attempts = allQuestions.map((q) => quiz[q.id]).filter(Boolean);
  const next = Math.min(...attempts.map((result) => result.due));
  const total = Math.min(due || QUIZ_QUESTIONS.length, ROUND_SIZE);
  const summary = lastRound
    ? '上轮答对 ' +
      lastRound.score +
      '/' +
      lastRound.total +
      ' · 已练 ' +
      attempts.length +
      '/' +
      allQuestions.length +
      ' 题'
    : '共 ' + allQuestions.length + ' 题，含 ' + connectionQuestions.length + ' 道时间与关联练习';
  const timing = due
    ? '今日待复习 ' + due + ' 题'
    : Number.isFinite(next)
      ? '下次复习 · ' + dayLabel(next, today)
      : '每轮 ' + total + ' 题';
  return (
    <View style={[s.review, { backgroundColor: colors.paper, borderColor: colors.line }]}>
      <InkLandscape colors={colors} subtle style={{height:100}}/>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push({ pathname: '/review', params: { mode: due ? 'due' : 'recommended' } })}
        style={({ pressed }) => [s.reviewTop, { opacity: pressed ? 0.75 : 1 }]}
      >
        <View style={[s.badge,{backgroundColor:colors.accent}]}><Text style={[s.badgeNumber,{color:colors.paper}]}>{due || total}</Text><Text style={{color:colors.paper,fontSize:10}}>题</Text></View>
        <View style={s.flex}>
          <Text style={[s.kicker, { color: colors.accent }]}>综合复习 · {timing}</Text>
          <Text style={[s.reviewTitle, { color: colors.ink }]}>
            {due ? '复习到期的 ' + total + ' 题' : '合上书，想一想'}
          </Text>
          <Text style={[s.caption, { color: colors.muted }]}>{summary}</Text>
        </View>
        <View style={[s.round, { backgroundColor: colors.accent }]}>
          <Text style={[s.start, { color: colors.paper }]}>开始</Text>
        </View>
      </Pressable>
      {mistakes ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/review', params: { mode: 'mistakes' } })}
          style={[s.reviewFoot, { borderTopColor: colors.line }]}
        >
          <Text style={[s.actionText, { color: colors.ink }]}>错题再练 · {mistakes} 题</Text>
          <Icon name="arrow" color={colors.green} size={18} />
        </Pressable>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1, gap: 4 },
  caption: { fontSize: 12, lineHeight: 19 },
  actionText: { fontSize: 13, lineHeight: 20, fontWeight: '600', textAlign: 'center' },
  review: { borderRadius: 15, borderWidth: 1, marginTop: 12, paddingHorizontal: 13, ...paperElevation },
  badge:{width:54,height:54,borderRadius:27,alignItems:'center',justifyContent:'center'},
  badgeNumber:{fontFamily:serif,fontSize:23,lineHeight:26,fontWeight:'700'},
  reviewTop: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingVertical: 17 },
  reviewTitle: { fontFamily: serif, fontSize: 18, fontWeight: '700', lineHeight: 28 },
  kicker: { fontSize: 12, lineHeight: 19, fontWeight: '600' },
  round: {
    borderRadius: 24,
    paddingHorizontal: 12,
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  start: { fontSize: 14, fontWeight: '700' },
  reviewFoot: {
    minHeight: 46,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
