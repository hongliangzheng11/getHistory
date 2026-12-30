import { sections } from '../data/suitang/stages';
import { UNITS } from '../data/units';
import { useLocalSearchParams } from 'expo-router';
import { useAppRouter as useRouter } from '../navigation';
import React, { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, useColors } from '../components/AppUI';
import { InkLandscape, PaperTexture, paperElevation } from '../components/PaperArt';
import { Icon, serif } from '../components/Ink';
import { useApp, useLocalDay } from '../context/AppContext';
import { dayLabel, localDay, scopedReview, nextReviewRound, ROUND_SIZE, type QuizMode, type LearningState } from '../context/learning';
import { StorageNotice } from '../context/StorageNotice';
import { isRelatedQuestion, type QuizQuestion } from '../data/quiz';
import { CHAPTERS, findLibraryItem } from '../data/shiji';
import { eventArticles } from '../data/eventArticles';
import { eventContractById } from '../data/eventContract';
import { practiceFor, type ConnectionQuestion } from '../data/connectionPractice';
import { articleAuditFor, readerSourceTitle } from '../data/contentAudit';
import { OriginalFold } from '../components/OriginalFold';
import { TopicAtlas } from '../components/TopicAtlas';
import { SequenceExercise } from '../components/SequenceExercise';
import { topicFrames } from '../data/topics/atlas';

const TITLES = { recommended: '轻量回顾', mistakes: '错题再练', due: '到期复习' };
const optionLetter = (i: number) => String.fromCharCode(65 + i);
function prepareRound(list: QuizQuestion[], quiz: LearningState['quiz']) {
  return list.slice(0, ROUND_SIZE).map(q => {
    // Freeze both the options and their explanations until the round ends.
    const initial = q.skill ? Array.from(q.id).reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 3, 0) : 0;
    const shift = ((quiz[q.id]?.attempts ?? 0) + initial) % 3;
    if (!shift) return q;
    const rotate = (items: QuizQuestion['options']): QuizQuestion['options'] =>
      [items[shift], items[(shift + 1) % 3], items[(shift + 2) % 3]];
    return { ...q, options: q.map ? q.options : rotate(q.options), map: q.map && { ...q.map, places: rotate(q.map.places) }, answer: ((q.answer + 3 - shift) % 3) as QuizQuestion['answer'],
      optionExplanations: q.optionExplanations && rotate(q.optionExplanations) };
  });
}
const STUDY_KINDS={chronology:'时间理解题',cause:'因果关系题',person:'人物关系题',institution:'制度理解题',evidence:'史料辨析题'};
const QUESTION_KINDS = { fact: '历史知识题', cause: '因果关系题', person: '人物联系题', evidence: '史料辨析题', order: '时间排序题' };

function MapExercise({ question, selected, choose }: { question: QuizQuestion; selected?: number; choose: (i: number) => void }) {
  const map = question.map!;
  const unit = UNITS.find(u => u.id === map.topic)!;
  const frame = topicFrames[map.topic].find(f => f.date === map.date)!;
  const spots = map.places.map(name => frame.spots.find(([p]) => name === p)!);
  return <TopicAtlas unit={unit} preview={{ ...frame, spots }} exercise={{ labels: question.options, selected, choose }}/>;
}

function SourceLink({ question }: { question: QuizQuestion }) {
  const router = useRouter();
  const colors = useColors();
  const chapter = CHAPTERS.find((item) => item.id === question.relatedId);
  if (!chapter) {
    const event = findLibraryItem(question.relatedId);
    if (event?.type !== 'event') return null;
    const article = eventArticles[event.id.slice(6)];
    const answerSection = question.anchor ? article?.sections.findIndex(s => s.title === question.anchor || s.paragraphs.some(p => p.includes(question.anchor))) ?? -1 : -1;
    return (
      <>
        <Pressable
          accessibilityRole="link"
          onPress={() => router.push({ pathname: '/detail/[id]', params: { id: event.id, ...(answerSection >= 0 ? { section: String(answerSection) } : {}) } })}
          style={s.source}
        >
          <Text style={[s.sourceText, { color: colors.green }]}>回看事件{answerSection>=0?" · 定位小节":"全文"} · {event.title}　›</Text>
        </Pressable>
        {eventContractById.get(event.id)?.time.range && <Pressable accessibilityRole="link" onPress={()=>router.push({pathname:'/history',params:{id:event.id}})} style={s.source}>
          <Text style={[s.sourceText,{color:colors.accent}]}>在时间轴定位本题史事　›</Text>
        </Pressable>}
        {!!(question as ConnectionQuestion).claimRefs?.length && <OriginalFold title="查看题目依据" fontScale={1}>{(question as ConnectionQuestion).claimRefs?.map(ref => {
          const claim = articleAuditFor(ref.eventId)?.claims.find(c => c.id === ref.claimId);
          const source = claim?.sources[0];
          if (!source) return null;
          return <Text key={ref.eventId+'/'+ref.claimId} style={{color:colors.muted,fontSize:12,lineHeight:19}}>{readerSourceTitle(source.title)} · {source.locator}</Text>;
        })}</OriginalFold>}
        {question.sourceEventIds?.filter(id => id !== event.id).map(id => {
          const source = findLibraryItem(id);
          return source?.type === 'event' ? (
            <Pressable key={id} accessibilityRole="link" style={s.source}
              onPress={() => router.push({ pathname: '/detail/[id]', params: { id } })}>
              <Text style={[s.sourceText, { color: colors.green }]}>回看事件全文 · {source.title}　›</Text>
            </Pressable>
          ) : null;
        })}
      </>
    );
  }
  const block = question.anchor ? chapter.classicalBlocks.findIndex((part) => part.text.includes(question.anchor)) : -1;
  const params =
    block === -1 ? { id: chapter.id } : { id: chapter.id, block: String(block), q: question.anchor };
  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => router.push({ pathname: '/detail/[id]', params })}
      style={s.source}
    >
      <Text style={[s.sourceText, { color: colors.green }]}>查看《{chapter.title}》{block>=0?"定位原文":"全文"}　›</Text>
    </Pressable>
  );
}

function Action({ label, onPress, secondary }: { label: string; onPress: () => void; secondary?: boolean }) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        {
          borderColor: secondary ? colors.line : colors.accent,
          backgroundColor: secondary ? colors.paper : colors.accent,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <Text style={[s.buttonText, { color: secondary ? colors.ink : colors.paper }]}>{label}</Text>
    </Pressable>
  );
}

export default function ReviewScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    mode?: string;
    relatedId?: string;
    practice?: string;
    topic?: string;
    chapter?: string;
  }>();
  const unit = UNITS.find((u) => u.id === params.topic);
  const section = unit?.id === 'tang' ? sections.find((s) => s.keys[0] === params.chapter) : undefined;
  const title = section?.title ?? unit?.title ?? (params.relatedId ? '相关回顾' : '综合复习');
  const colors = useColors();
  const app = useApp();
  const today = useLocalDay();
  const initialMode = params.mode === 'mistakes' || params.mode === 'due' ? params.mode : 'recommended';
  // 固定本轮题目，作答或跳回原文更新学习记录时，题目不会在用户眼前重新排序。
  const [mode, setMode] = useState<QuizMode>(initialMode);
  const skillRoutes: Record<string,ConnectionQuestion['skill']> = {
    date:'时间定位', sequence:'时间排序', concurrent:'同期判断', cause:'因果分析', map:'地图定位',
  };
  const requestedSkill = params.practice ? skillRoutes[params.practice] : undefined;
  const explicitPractice = params.practice === 'connections' || !!requestedSkill;
  const connections = explicitPractice ? practiceFor(params.relatedId ?? '').filter(q => !requestedSkill || q.skill === requestedSkill) : [];
  const [questions, setQuestions] = useState(() => prepareRound(
    explicitPractice ? connections : scopedReview(app, today, initialMode, params.relatedId, unit?.id, section?.ids).questions,
    app.quiz));
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const locked = useRef(false);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const question = questions[index];
  const relatedPerson = params.relatedId ? findLibraryItem(params.relatedId) : undefined;
  const personNames = relatedPerson?.type === 'person' ? [relatedPerson.name, ...(relatedPerson.aliases ?? [])] : [];
  const questionText = question ? [question.question, ...question.options, question.explanation].join(' ') : '';
  const kindLabel = question?.skill ?? (question?.studyKind ? STUDY_KINDS[question.studyKind] : question?.kind ? QUESTION_KINDS[question.kind] : '单选题');
  const relevantLabel = params.relatedId && question
    ? !isRelatedQuestion(question, params.relatedId) ? '拓展题 · ' + kindLabel
      : personNames.length && !personNames.some(name => questionText.includes(name)) ? '关联事件题 · ' + kindLabel : kindLabel
    : kindLabel;
  const finished = index >= questions.length;
  const selected = answers[index];
  const answered = selected !== undefined;
  const score = answers.filter((choice, i) => choice === questions[i].answer).length;
  const wrong = questions.filter((q, i) => answers[i] !== undefined && answers[i] !== q.answer);
  const scope = (kind: QuizMode) => scopedReview(app, today, kind, params.relatedId, unit?.id, section?.ids);
  const due = scope('due').questions;
  const mistakes = scope('mistakes').questions;
  const recommendedScope = scope('recommended').scope;
  const scopeLabel = explicitPractice ? requestedSkill ? '本轮仅练习'+requestedSkill+'，答题记录会进入正常间隔复习。' : '本轮练习时间与历史关联。' : recommendedScope === 'stage' ? '暂无本篇专项练习，以下为同阶段复习题。'
    : recommendedScope === 'period' ? '暂无本篇专项练习，以下为同一时期的拓展练习。'
    : params.relatedId && !unit ? '按关联人物或史事选题，可能涉及多个专题。' : undefined;
  const nextDue = Math.min(...questions.map((q) => app.quiz[q.id]?.due ?? Infinity));
  const back = () => router.back();

  const choose = (option: number) => {
    if (locked.current || answered || finished) return;
    locked.current = true;
    const correct = option === question.answer;
    setAnswers([...answers, option]);
    // 每题立即保存，最后一题同时记录整轮得分，无需等到打开结算页。
    app.answerQuestion(
      question.id,
      correct,
      index === questions.length - 1
        ? { score: score + Number(correct), total: questions.length }
        : undefined,
    );
  };

  const next = () => {
    if (!locked.current || !answered) return;
    locked.current = false;
    setIndex(index + 1);
  };

  const start = (kind: QuizMode, subset?: QuizQuestion[]) => {
    const list = subset ?? (explicitPractice ? connections : scopedReview(app, localDay(), kind, params.relatedId, unit?.id, section?.ids).questions);
    setQuestions(prepareRound(list, app.quiz));
    setMode(kind);
    setIndex(0);
    setAnswers([]);
    locked.current = false;
  };

  const nextMode: QuizMode = due.length
    ? 'due'
    : mode === 'mistakes' && mistakes.length > wrong.length
      ? 'mistakes'
      : 'recommended';
  const nextGroup = nextReviewRound(explicitPractice ? connections : scope(nextMode).questions, questions);
  const nextLabel = nextGroup.repeated ? '再练本组' : explicitPractice ? '继续关联练习' : nextMode === 'due' ? '继续复习到期题' : nextMode === 'mistakes' ? '继续练习其他错题' : '换一组';
  return (
    <SafeAreaView
      edges={['top', 'bottom', 'left', 'right']}
      style={[s.safe, { backgroundColor: colors.background }]}
    >
      <PaperTexture dark={app.darkMode}/>
      <View style={s.header}>
        <InkLandscape colors={colors} subtle sun style={{height:95,bottom:-8}}/>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="返回"
          onPress={back}
          style={[s.back, { backgroundColor: colors.paper, borderColor: colors.line }]}
        >
          <Icon name="back" color={colors.ink} />
        </Pressable>
        <Text style={[s.headerTitle, { color: colors.ink }]}>{explicitPractice ? requestedSkill ?? '时间与关联' : TITLES[mode]}</Text>
        <Text style={[s.counter, { color: colors.accent }]}>
          {finished ? '回顾' : index + 1 + ' / ' + questions.length}
        </Text>
      </View>
      <ScrollView
        key={index}
        ref={scroll}
        style={s.flex}
        contentContainerStyle={s.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator
      >
        <StorageNotice />
        {!!scopeLabel && <Text style={[s.caption, { color: colors.muted }]}>{scopeLabel}</Text>}
        {!questions.length ? (
          <View style={s.result}>
            <Text style={[s.title, { color: colors.ink, fontSize: 21 * app.fontScale, lineHeight: 33 * app.fontScale }]}>
              {mode === 'due' ? '今天没有到期题' : mode === 'mistakes' ? '暂无待练错题' : '暂无相关练习'}
            </Text>
            {mode !== 'recommended' && <Action label="开始推荐练习" onPress={() => start('recommended')} />}
            <Action label="返回阅读" onPress={back} />
          </View>
        ) : finished ? (
          <View style={s.result}>
            <View style={[s.summary, { backgroundColor: colors.paper, borderColor: colors.line }]}>
              <Text style={[s.eyebrow, { color: colors.accent }]}>{title} · 本轮答对</Text>
              <Text accessibilityRole="header" style={[s.score, { color: colors.ink }]}>
                {score} / {questions.length}
              </Text>
              <Text style={[s.body, { color: colors.ink, fontSize: 16 * app.fontScale, lineHeight: 25 * app.fontScale }]}>
                {wrong.length ? '还有 ' + wrong.length + ' 题值得再读。' : '这一轮全部答对。'}
                {Number.isFinite(nextDue) ? '下次复习在' + dayLabel(nextDue, today) + '。' : ''}
              </Text>
            </View>
            {wrong.map((q) => (
              <Card key={q.id} style={s.wrongCard}>
                <Text style={[s.body, { color: colors.ink }]}>{q.question}</Text>
                <Text style={[s.explanation, { color: colors.green, fontSize: 15 * app.fontScale, lineHeight: 24 * app.fontScale }]}>正确答案　{q.options[q.answer]}{q.map ? ' · ' + q.map.places[q.answer] : ''}</Text>
                <SourceLink question={q} />
              </Card>
            ))}
            {wrong.length > 0 ? (
              <Action
                label={'重练本轮错题 · ' + wrong.length + ' 题'}
                onPress={() => start('mistakes', wrong)}
              />
            ) : null}
            {!!nextGroup.questions.length && <Action label={nextLabel} onPress={() => start(nextMode, nextGroup.questions)} secondary={wrong.length > 0} />}
            {params.relatedId && practiceFor(params.relatedId).length > 0 && <Action
              label={connections.length ? '回顾本篇知识' : '练习时间与关联'}
              onPress={() => router.push({ pathname: '/review', params: { relatedId: params.relatedId!, ...(connections.length ? {} : { practice: 'connections' }) } })}
              secondary/>}
            <Action label="结束回顾" onPress={back} secondary />
            <Text style={[s.caption, { color: colors.muted }]}>
              答对后按 1、3、7、14、30
              天的间隔复习。答错的题次日再练，也可以立即重做。提前答对不推迟复习日期。
            </Text>
          </View>
        ) : (
          <>
            <View style={s.steps}>
              {questions.map((q, i) => (
                <View
                  key={q.id}
                  style={[
                    s.step,
                    {
                      backgroundColor:
                        answers[i] === undefined
                          ? i === index
                            ? colors.gold
                            : colors.line
                          : answers[i] === q.answer
                            ? colors.green
                            : colors.accent,
                    },
                  ]}
                />
              ))}
            </View>
            <Text style={[s.eyebrow, { color: colors.accent }]}>{title} · {relevantLabel}</Text>
            <Text accessibilityRole="header" style={[s.title, { color: colors.ink,fontSize:22*app.fontScale,lineHeight:34*app.fontScale }]}>
              {question.skill === '时间排序' ? '按起始年份排列史事' : question.question}
            </Text>
            {question.map && <MapExercise question={question} selected={selected} choose={choose}/>}
            {question.skill === '时间排序' ?
              <SequenceExercise key={question.id + ':' + ((app.quiz[question.id]?.attempts ?? 0) - Number(answered))} question={question} answered={answered} choose={choose}/> :
              <View style={s.options}>
              {question.options.map((option, i) => {
                const correct = answered && i === question.answer;
                const wrongPick = selected === i && !correct;
                const tone = correct ? colors.green : wrongPick ? colors.accent : colors.muted;
                return (
                  <Pressable
                    key={option}
                    disabled={answered}
                    onPress={() => choose(i)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selected === i, disabled: answered }}
                    style={({ pressed }) => [
                      s.option,
                      {
                        backgroundColor: correct
                          ? colors.greenSoft
                          : wrongPick
                            ? colors.accentSoft
                            : colors.paper,
                        borderColor: correct || wrongPick ? tone : pressed ? colors.gold : colors.line,
                        borderWidth:correct||wrongPick?2:1,
                        opacity: pressed ? 0.8 : 1,
                      },
                    ]}
                  >
                    <View style={[s.letterBadge,{backgroundColor:correct?colors.greenSoft:wrongPick?colors.accentSoft:colors.paperAlt,borderColor:correct||wrongPick?tone:colors.line}]}><Text style={[s.letter,{color:correct||wrongPick?tone:colors.ink}]}>{optionLetter(i)}</Text></View>
                    <Text style={[s.body, s.flex, { color: colors.ink, fontSize: 16 * app.fontScale, lineHeight: 25 * app.fontScale }]}>{option}{answered && question.map ? ' · ' + question.map.places[i] : ''}</Text>
                    {correct || wrongPick ? (
                      <Text style={[s.letter, { color: tone }]}>{correct ? '✓' : '×'}</Text>
                    ) : null}
                  </Pressable>
                );
              })}
            </View>}
            {answered ? (
              <View style={s.feedback} onLayout={() => scroll.current?.scrollToEnd({ animated: true })}>
                <Card style={s.wrongCard}>
                  <Text
                    accessibilityLiveRegion="polite"
                    style={[
                      s.verdict,
                      { color: selected === question.answer ? colors.green : colors.accent },
                    ]}
                  >
                    {selected === question.answer ? '答对了' : question.skill === '时间排序' ? '再看看各篇纪年' : '正确答案是 ' + optionLetter(question.answer) + (question.map ? ' · ' + question.map.places[question.answer] : '')}
                  </Text>
                  <Text style={[s.explanation, { color: colors.ink, fontSize: 15 * app.fontScale, lineHeight: 24 * app.fontScale }]}>{question.explanation}</Text>
                  {question.optionExplanations&&<View testID="quiz-option-explanations" style={{gap:6,marginTop:9}}>
                    <Text style={{color:colors.ink,fontSize:14*app.fontScale,fontWeight:'700'}}>选项解析</Text>
                    {question.optionExplanations.map((text,i)=><Text key={i} style={{color:i===question.answer?colors.green:colors.muted,fontSize:13*app.fontScale,lineHeight:21*app.fontScale}}>{optionLetter(i)} · {text}</Text>)}
                  </View>}
                  <SourceLink question={question} />
                </Card>
              </View>
            ) : null}
          </>
        )}
      </ScrollView>
      {!finished && answered ? (
        <View style={[s.footer, { borderTopColor: colors.line,backgroundColor:colors.paper }]}>
          <Text style={[s.hint, { color: colors.muted }]}>本轮答对 {score} 题</Text>
          <Action label={index === questions.length - 1 ? '查看结果' : '下一题'} onPress={next} />
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, width: '100%', maxWidth: 480, alignSelf: 'center' },
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 20, paddingVertical: 10 },
  back: {
    minWidth: 46,
    minHeight: 46,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { flex: 1, fontFamily: serif, fontSize: 21, fontWeight: '700', textAlign: 'center' },
  counter: {
    minWidth: 46,
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  content: { flexGrow: 1, paddingHorizontal: 21, paddingTop: 8, paddingBottom: 22 },
  steps: { flexDirection: 'row', gap: 6, marginBottom: 24 },
  step: { flex: 1, height: 5, borderRadius: 3 },
  eyebrow: { fontSize: 12, fontWeight: '700', letterSpacing: 1, lineHeight: 20 },
  title: {
    fontFamily: serif,
    fontSize: 21,
    fontWeight: '700',
    lineHeight: 33,
    marginTop: 9,
    marginBottom: 21,
  },
  options: { gap: 11 },
  option: {
    minHeight: 66,
    ...paperElevation,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 17,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },
  letterBadge:{width:34,height:34,borderRadius:17,borderWidth:1,alignItems:'center',justifyContent:'center'},
  letter: { fontFamily:serif,fontSize: 17, fontWeight: '700' },
  body: { fontSize: 16, lineHeight: 25 },
  feedback: { marginTop: 15 },
  verdict: { fontSize: 15, fontWeight: '700', lineHeight: 22 },
  explanation: { fontSize: 15, lineHeight: 24, marginTop: 7 },
  source: { minHeight: 46, justifyContent: 'center', marginTop: 5 },
  sourceText: { fontWeight: '700', fontSize: 14, lineHeight: 21 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 21,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  hint: { flex: 1, fontSize: 13, lineHeight: 20 },
  button: {
    minHeight: 48,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { fontFamily:serif,fontSize: 16, lineHeight: 23, fontWeight: '700', textAlign: 'center' },
  result: { gap: 12, paddingVertical: 8 },
  summary: { ...paperElevation,alignItems: 'center', paddingVertical: 25, paddingHorizontal: 15, borderRadius: 13, borderWidth: 1, gap: 8 },
  score: { fontFamily: serif, fontSize: 38, fontWeight: '700', fontVariant: ['tabular-nums'] },
  wrongCard: { paddingBottom: 5 },
  caption: { fontSize: 13, lineHeight: 22, paddingHorizontal: 4 },
});
