import { springSnapshots } from '../data/spring/snapshots';
import { chuSnapshots } from '../data/chuSnapshots';
import { statesSnapshots, hanSnapshots } from '../data/ancientSnapshots';
import { republicSnapshots } from '../data/republicSnapshots';
import { lateQingSnapshots } from '../data/lateQingSnapshots';
import { DivisionComparison } from './DivisionComparison';
import { divisionSnapshots } from '../data/divisionSnapshots';
import { empireSnapshots } from '../data/empireSnapshots';
import { songSnapshots } from '../data/songSnapshots';
import { OriginalFold } from './OriginalFold';
import { springStages } from '../data/spring';
import { ChapterGuide, SpringStories, SpringStates, Journeys } from './Spring';
import { portraits } from '../data/spring/portraits';
import { Link, type Href } from 'expo-router';
import { useMemo, useRef, useState, type ElementRef } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { useColors, SectionHeading } from './AppUI';
import { Bar, Connections } from './Reading';
import { serif } from './Ink';
import { UnitArt } from './UnitArt';
import { RelationshipTree } from './UnitGuide';
import { TopicAtlas } from './TopicAtlas';
import { readingResume } from '../data/readingResume';
import { UNITS } from '../data/units';
import { findLibraryItem, type Person, type Event } from '../data/shiji';
import { QUIZ_QUESTIONS, quizUnit } from '../data/quiz';
import { eventArticles } from '../data/eventArticles';
import { topicStudies } from '../data/topics/studies';
import { topicProfiles } from '../data/topics/profiles';
import { topicTerms } from '../data/topics/terms';
import { topicVisuals } from '../data/topics/visuals';
import { topicCourts } from '../data/topics/courts';
import { normalizeSearch } from '../data/normalize';

const standardPanels = [
  ['path', '脉络'],
  ['family', '关系'],
  ['people', '人物'],
  ['terms', '制度'],
  ['map', '地图'],
  ['gallery', '图录'],
];
function RowLink({ id, label, note, section }: { id: string; label: string; note?: string; section?: number }) {
  const c = useColors();
  return (
    <Link href={{ pathname: '/detail/[id]', params: { id, ...(section !== undefined ? { section: String(section) } : {}) } }} asChild>
      <Pressable style={{ backgroundColor: c.paper, padding: 15, borderRadius: 12, gap: 6, minHeight: 52 }}>
        {!!note && <Text style={{ fontSize: 12, color: c.green, lineHeight: 19 }}>{note}</Text>}
        <Text style={{ color: c.ink, fontSize: 16, fontWeight: '600', lineHeight: 24 }}>{label}　›</Text>
      </Pressable>
    </Link>
  );
}
export function TopicGuide({
  unit,
  view,
  anchor,
  royal,
}: {
  unit: (typeof UNITS)[number];
  view?: string;
  anchor?: string;
  royal?: string;
}) {
  const c = useColors(),
    { recentItems, readItems, positions, adjustedPositions, fontScale } = useApp();
  const spring = unit.id === 'spring';
  const division = unit.id === 'division';
  const comparison = spring ? springSnapshots : unit.id === 'chu' ? chuSnapshots : unit.id === 'states' ? statesSnapshots : unit.id === 'han' ? hanSnapshots : division ? divisionSnapshots : unit.id === 'song' ? songSnapshots : unit.id === 'empire' ? empireSnapshots : unit.id === 'qing' ? lateQingSnapshots : unit.id === 'modern' ? republicSnapshots : undefined;
  const questionMode = unit.id === 'three' || !!comparison;
  const [questions, showQuestions] = useState(questionMode && view === 'questions');
  const panels = spring
    ? [
        ['path', '脉络'],
        ['states', '列国'],
        ['people', '人物'],
        ['family', '关系'],
        ['stories', '典故'],
        ['terms', '制度'],
        ['map', '地图'],
        ['gallery', '图录'],
      ]
    : standardPanels;
  const [limit, setLimit] = useState(24);
  const [tab, setTab] = useState(panels.some((p) => p[0] === view) ? view! : 'path');
  const [open, setOpen] = useState<number | null>(0);
  const [filter, setFilter] = useState(''),
    [subject, setSubject] = useState(royal ?? unit.leaders[0]);
  const [relations, setRelations] = useState('全部');
  const scroll = useRef<ElementRef<typeof ScrollView>>(null);
  const people = useMemo(() => {
    const ids = [
      ...new Set([
        ...unit.leaders,
        ...unit.ties.flatMap((t) => t.slice(0, 2)),
        ...unit.eventIds.flatMap((id) => {
          const e = findLibraryItem(id);
          return e?.type === 'event' ? e.personIds.map((x) => x.slice(7)) : [];
        }),
      ]),
    ];
    return ids
      .map((id) => findLibraryItem('person-' + id))
      .filter((p): p is Person => p?.type === 'person')
      .sort(
        (a, b) => Number(unit.leaders.includes(b.id.slice(7))) - Number(unit.leaders.includes(a.id.slice(7))),
      );
  }, [unit]);
  const deep = unit.eventIds.filter((id) => topicStudies[id.slice(6)]);
  const count = unit.eventIds.filter((id) => readItems.includes(id) || (!spring && recentItems.includes(id))).length;
  const quiz = QUIZ_QUESTIONS.filter((q) => quizUnit(q) === unit.id);
  const list = people.filter(
    (p) =>
      !filter ||
      normalizeSearch([p.name, p.courtesy, ...(p.aliases ?? []), p.role, p.summary].join(' ')).includes(
        normalizeSearch(filter),
      ),
  );
  const ties = unit.ties.filter((t) => {
    const r = t[2] + ' ' + t[3];
    return (
      relations === '全部' ||
      (relations === '亲属'
        ? /父|母|儿|女|兄|弟|夫妻|配偶/.test(r)
        : relations === '君臣'
          ? /任|辅|丞相|命|派|提携|提拔|在位|将领/.test(r)
          : !/父|母|儿|女|兄|弟|夫妻|配偶/.test(r))
    );
  });
  const visual = topicVisuals[unit.id],
    terms = topicTerms[unit.id],
    p = findLibraryItem('person-' + subject);
  function switchTab(id: string) {
    setTab(id);
    scroll.current?.scrollTo({ y: 0, animated: false });
  }
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.background }}>
      <Bar title={unit.title} />
      <View
        style={{
          paddingHorizontal: 16,
          paddingVertical: 5,
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Link href="/topics" style={{ color: c.accent, fontWeight: '600', lineHeight: 40 }}>
          全部专题　›
        </Link>
        <Text style={{ fontSize: 12, color: c.muted }}>
          {spring ? '读完' : '已看'} {count}/{unit.eventIds.length}
        </Text>
        <Link
          href={{ pathname: '/review', params: { topic: unit.id } }}
          style={{ color: c.green, lineHeight: 40, fontSize: 12 }}
        >
          复习 · {quiz.length}题　›
        </Link>
      </View>
      <View
        accessibilityRole="tablist"
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          paddingHorizontal: 12,
          borderBottomWidth: 1,
          borderColor: c.line,
        }}
      >
        {panels.map(([id, label]) => (
          <Pressable
            key={id}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === id }}
            onPress={() => switchTab(id)}
            style={{
              ...(spring ? { width: '25%' as const } : { flex: 1 }),
              minHeight: 44,
              justifyContent: 'center',
              alignItems: 'center',
              borderBottomWidth: tab === id ? 3 : 0,
              borderColor: c.accent,
            }}
          >
            <Text style={{ fontWeight: '700', fontSize: 14, color: tab === id ? c.accent : c.green }}>
              {label}
            </Text>
          </Pressable>
        ))}
      </View>
      <ScrollView
        ref={scroll}
        contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 60 }}
        keyboardShouldPersistTaps="handled"
      >
        {tab === 'states' && <SpringStates anchor={anchor} />}
        {tab === 'stories' && <SpringStories />}
        {tab === 'path' && (
          <>
            <View
              style={{
                minHeight: 180,
                backgroundColor: '#203132',
                borderRadius: 16,
                overflow: 'hidden',
                justifyContent: 'flex-end',
                padding: 17,
              }}
            >
              <UnitArt unit={unit} />
              <Text style={{ color: '#F1D7AC', fontSize: 12 }}>{unit.range}</Text>
              <Text
                style={{
                  color: '#FFF6DF',
                  fontSize: 22,
                  fontFamily: serif,
                  fontWeight: '700',
                  lineHeight: 32,
                  marginTop: 8,
                }}
              >
                {unit.question}
              </Text>
            </View>
            <Text style={{ color: c.muted, fontSize: 12, lineHeight: 20 }}>
              意境插画 · {unit.stages.length}
              {spring ? '章' : '个阶段'} · {unit.eventIds.length}个事件 · {people.length}位关联人物
            </Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {[
                ['map', '看地名图'],
                ['family', '理清人物关系'],
              ].map(([id, label]) => (
                <Pressable
                  key={id}
                  accessibilityRole="button"
                  onPress={() => switchTab(id)}
                  style={{
                    flex: 1,
                    minHeight: 48,
                    backgroundColor: c.greenSoft,
                    borderRadius: 10,
                    justifyContent: 'center',
                    padding: 12,
                  }}
                >
                  <Text style={{ color: c.green, fontWeight: '700' }}>{label}　›</Text>
                </Pressable>
              ))}
            </View>
            {spring && (
              <Text style={{ color: c.muted, lineHeight: 22 }}>
                分章循着人物和国家讲述，时间会有回溯。最后几章延伸到战国初年，逐年顺读请看时间线。
              </Text>
            )}
            {comparison && !questions && <DivisionComparison snapshots={comparison} {...(spring ? { title: '同年时局对读', description: '分清同年异地、同事先后与约年', yearLabel: '同年对读' } : unit.id === 'states' ? { title: '同年列国时局', description: '查看同一年各诸侯国的政治与军事变化', yearLabel: '列国年份' } : ['chu', 'han', 'qing', 'modern'].includes(unit.id) ? { title: '同年时局对照', description: '并看当时的战争、改革与政治局势', yearLabel: '时局年份' } : {})} />}
            {questionMode ? (
              <View style={{ flexDirection: 'row', backgroundColor: c.paper, borderRadius: 12, padding: 4 }}>
                {[false, true].map(byQuestion => (
                  <Pressable
                    key={String(byQuestion)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: questions === byQuestion }}
                    onPress={() => showQuestions(byQuestion)}
                    style={{
                      flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 9,
                      backgroundColor: questions === byQuestion ? c.green : c.paper,
                    }}
                  >
                    <Text style={{ color: questions === byQuestion ? c.background : c.green, fontWeight: '700' }}>
                      {byQuestion ? '重点事件精读 ' + deep.length : '按阶段学习 ' + unit.eventIds.length}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : <SectionHeading title={spring ? '分章精读' : '按阶段学习'} note="点标题展开" />}
            {!questions && unit.stages.map((stage, i) => (
              <View
                key={stage.title}
                style={{ backgroundColor: c.paper, borderRadius: 13, overflow: 'hidden' }}
              >
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ expanded: open === i }}
                  onPress={() => setOpen(open === i ? null : i)}
                  style={{ padding: 15, minHeight: 62, gap: 6 }}
                >
                  <Text style={{ color: c.ink, fontSize: 17, fontWeight: '700', lineHeight: 25 }}>
                    {String(i + 1).padStart(2, '0')}　{stage.title}　{open === i ? '−' : '＋'}
                  </Text>
                  <Text style={{ color: c.muted, lineHeight: 22, fontSize: 13 }}>{stage.note}</Text>
                </Pressable>
                {open === i && spring && <ChapterGuide stage={springStages[i]} expanded />}
                {open === i &&
                  stage.keys.map((key) => {
                    const e = findLibraryItem('event-' + key) as Event;
                    const done = readItems.includes(e.id);
                    const saved = positions[e.id];
                    const resume = readingResume({recentItems, readItems, positions, adjustedPositions}, e.id);
                    const status = done ? '已读完' : resume.valid ? '继续第 ' + (saved + 1) + ' 节' :
                      adjustedPositions.includes(e.id) ? '内容已调整' : recentItems.includes(e.id) ? '已浏览' : '';
                    return (
                      <Link key={key} href={{
                        pathname: '/detail/[id]',
                        params: resume.params,
                      }} asChild>
                        <Pressable style={{ padding: 15, borderTopWidth: 1, borderColor: c.line, gap: 6 }}>
                          <Text style={{ fontSize: 12, color: c.green }}>
                            {e.date}{status && ' · ' + status}
                          </Text>
                          <Text style={{ fontWeight: '600', fontSize: 16, color: c.ink, lineHeight: 24 }}>
                            {e.title}　›
                          </Text>
                          <Text style={{ color: c.muted, fontSize: 13, lineHeight: 22 }}>{e.summary}</Text>
                        </Pressable>
                      </Link>
                    );
                  })}
              </View>
            ))}
            {!questionMode && <SectionHeading title="重点事件精读" note={deep.length + '篇'} />}
            {questions && (
              <Text style={{ fontSize: 13, color: c.muted, lineHeight: 22 }}>点问题直接读相关小节，上一节和下一节可查看前因与后续。</Text>
            )}
            {(!questionMode || questions) && deep.map((id) => {
              const e = findLibraryItem(id) as Event;
              const key = id.slice(6);
              const study = topicStudies[key];
              const answer = eventArticles[key].sections.findIndex(s => s.title === study.focus);
              return answer >= 0 ? (
                <RowLink key={id} id={id} label={study.question}
                  note={e.title + ' · 第 ' + (answer + 1) + ' 节' + (readItems.includes(id) ? ' · 已读完' : '')} section={answer} />
              ) : (
                <RowLink key={id} id={id} label={e.title} note={study.question} />
              );
            })}
            {!!unit.chapters.length && (
              <OriginalFold title="《史记》古文 · 相关篇目">
                <Connections ids={unit.chapters} />
              </OriginalFold>
            )}
          </>
        )}
        {tab === 'family' && (
          <>
            <Text style={{ fontSize: 22, color: c.ink, fontFamily: serif, fontWeight: '700' }}>
              人物与权力关系
            </Text>
            <Text style={{ color: c.muted, fontSize: 13, lineHeight: 23 }}>
              先选人物，再看亲属、君臣与合作对抗。不同政权及非皇室人物分别呈现，关系文字说明方向。
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {['全部', '亲属', '君臣', '合作与对抗'].map((r) => (
                <Pressable
                  key={r}
                  accessibilityRole="button"
                  accessibilityState={{ selected: relations === r }}
                  onPress={() => setRelations(r)}
                  style={{
                    padding: 11,
                    minHeight: 44,
                    borderRadius: 9,
                    backgroundColor: relations === r ? c.green : c.paper,
                  }}
                >
                  <Text style={{ color: relations === r ? c.background : c.ink }}>{r}</Text>
                </Pressable>
              ))}
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {people
                .filter((person) =>
                  ties.some((t) => t[0] === person.id.slice(7) || t[1] === person.id.slice(7)),
                )
                .map((person) => (
                  <Pressable
                    key={person.id}
                    accessibilityRole="button"
                    accessibilityLabel={'关系人物 ' + person.name}
                    accessibilityState={{ selected: subject === person.id.slice(7) }}
                    onPress={() => setSubject(person.id.slice(7))}
                    style={{
                      minHeight: 44,
                      padding: 11,
                      backgroundColor: subject === person.id.slice(7) ? c.green : c.paper,
                      borderRadius: 9,
                    }}
                  >
                    <Text style={{ color: subject === person.id.slice(7) ? c.background : c.ink }}>
                      {person.name}
                    </Text>
                  </Pressable>
                ))}
            </View>
            {ties.some((t) => t[0] === subject || t[1] === subject) ? (
              <RelationshipTree ties={ties} subject={'person-' + subject} />
            ) : (
              <Text style={{ color: c.muted, lineHeight: 24 }}>
                当前人物没有这一类关系，点上方其他姓名查看。
              </Text>
            )}
            {p?.type === 'person' && <RowLink id={p.id} label={'阅读' + p.name + '生平'} note={p.summary} />}
            <SectionHeading title="政权与继承节点" note="按事件选读" />
            <Text style={{ color: c.muted, lineHeight: 23, fontSize: 13 }}>
              这里列出部分重要节点。并立政权、摄政者和共和时期的职位分别说明，不作为完整世系表。
            </Text>
            {topicCourts[unit.id].map(([key, date, relation, event]) => (
              <View key={key} style={{ backgroundColor: c.paper, padding: 14, borderRadius: 11, gap: 8 }}>
                <Text style={{ color: c.accent, fontSize: 12 }}>{date}</Text>
                <Link
                  href={{ pathname: '/detail/[id]', params: { id: 'person-' + key } }}
                  style={{ color: c.green, fontSize: 17, fontWeight: '700', lineHeight: 30 }}
                >
                  {(findLibraryItem('person-' + key) as Person).name}　›
                </Link>
                <Text style={{ color: c.ink, lineHeight: 23 }}>{relation}</Text>
                <Link
                  href={{ pathname: '/detail/[id]', params: { id: 'event-' + event } }}
                  style={{ color: c.green, fontSize: 13, lineHeight: 30 }}
                >
                  查看相关事件　›
                </Link>
              </View>
            ))}
            <SectionHeading title="本专题关系对照" note={ties.length + '条'} />
            {ties.map(([a, b, from, to]) => (
              <View
                key={a + '/' + b}
                style={{ backgroundColor: c.paper, padding: 13, borderRadius: 11, gap: 8 }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  {[a, b].map((key, i) => (
                    <View key={key} style={{ flex: 1 }}>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={'查看关系 ' + (findLibraryItem('person-' + key) as Person).name}
                        onPress={() => {
                          setSubject(key);
                          scroll.current?.scrollTo({ y: 0, animated: true });
                        }}
                        style={{ minHeight: 44, justifyContent: 'center' }}
                      >
                        <Text style={{ color: c.green, fontWeight: '700', fontSize: 16 }}>
                          {(findLibraryItem('person-' + key) as Person).name}
                        </Text>
                      </Pressable>
                      <Text style={{ color: c.muted, lineHeight: 20, fontSize: 12 }}>
                        {i === 0 ? from : to}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </>
        )}
        {tab === 'people' && (
          <>
            <Text style={{ fontSize: 22, fontWeight: '700', fontFamily: serif, color: c.ink }}>人物精读</Text>
            {spring && !filter && (
              <RowLink id="person-jinwen" label="重耳的一生" note="人物长读 · 10 节 · 约三千字" />
            )}
            <TextInput
              accessibilityLabel="搜索专题人物"
              placeholder="搜索姓名、别名或身份"
              placeholderTextColor={c.muted}
              value={filter}
              onChangeText={setFilter}
              style={{
                backgroundColor: c.paper,
                minHeight: 48,
                borderRadius: 11,
                color: c.ink,
                paddingHorizontal: 13,
                fontSize: 15,
              }}
            />
            <Text style={{ color: c.muted, fontSize: 12 }}>
              {list.length}位人物 · 关联本专题事件与人物关系
            </Text>
            {!list.length && (
              <Text style={{ color: c.muted, padding: 22, lineHeight: 24 }}>
                没有找到对应人物，请更换姓名或别名。
              </Text>
            )}
            {list.slice(0, spring ? limit : list.length).map((person) => (
              <RowLink
                key={person.id}
                id={person.id}
                label={person.name}
                note={
                  person.role +
                  (topicProfiles[person.id.slice(7)] || portraits[person.name] || person.biography.length >= 4
                    ? ' · 生平详读'
                    : spring
                      ? ' · 小传'
                      : '') +
                  '\n' +
                  person.summary
                }
              />
            ))}
          </>
        )}
        {tab === 'people' && spring && limit < list.length && (
          <Pressable accessibilityRole="button" onPress={() => setLimit((x) => x + 24)}>
            <Text style={{ color: c.green, lineHeight: 48, textAlign: 'center' }}>查看更多人物　＋</Text>
          </Pressable>
        )}
        {tab === 'terms' && (
          <>
            <Text style={{ fontSize: 22, color: c.ink, fontWeight: '700', fontFamily: serif }}>
              制度与历史名词
            </Text>
            {terms.map(([name, description, event]) => (
              <View key={name} style={{ backgroundColor: c.paper, padding: 16, borderRadius: 13, gap: 10 }}>
                <Text style={{ fontSize: 18, color: c.accent, fontWeight: '700' }}>{name}</Text>
                <Text
                  selectable
                  style={{ fontSize: 15 * fontScale, lineHeight: 27 * fontScale, color: c.ink }}
                >
                  {description}
                </Text>
                <Link
                  href={{ pathname: '/detail/[id]', params: { id: 'event-' + event } }}
                  style={{ color: c.green, lineHeight: 25, paddingVertical: 9 }}
                >
                  结合事件阅读 · {(findLibraryItem('event-' + event) as Event).title}　›
                </Link>
              </View>
            ))}
          </>
        )}
        {tab === 'map' && <TopicAtlas unit={unit} anchor={anchor} />}
        {tab === 'map' && spring && <Journeys />}
        {tab === 'gallery' && (
          <>
            <Text style={{ fontSize: 22, color: c.ink, fontFamily: serif, fontWeight: '700' }}>图录</Text>
            <View style={{ backgroundColor: c.paper, borderRadius: 15, padding: 17, gap: 12 }}>
              <Text style={{ color: c.accent, fontSize: 12 }}>学习示意 · 本应用绘制</Text>
              <Text style={{ color: c.ink, fontSize: 20, fontFamily: serif, fontWeight: '700' }}>
                {visual.title}
              </Text>
              {visual.nodes.map((node, i) => (
                <View key={node} style={{ gap: 8, alignItems: 'center' }}>
                  {i > 0 && (
                    <Text style={{ color: c.accent, fontSize: 20 }}>
                      {unit.id === 'division' && i === 1 ? '∥' : '↓'}
                    </Text>
                  )}
                  <View
                    style={{ backgroundColor: c.greenSoft, borderRadius: 12, width: '100%', padding: 17 }}
                  >
                    <Text style={{ color: c.green, fontSize: 17, fontWeight: '700', lineHeight: 26 }}>
                      {node}
                    </Text>
                  </View>
                </View>
              ))}
              <Text style={{ fontSize: 13, color: c.muted, lineHeight: 23 }}>{visual.caption}</Text>
              <RowLink id={'event-' + visual.event} label="结合历史事件阅读" />
            </View>
            {!visual.url.includes('wikisource.org') && (
              <View style={{ backgroundColor: c.paper, borderRadius: 13, padding: 16, gap: 10 }}>
                <Text style={{ color: c.accent, fontSize: 12 }}>博物馆馆藏</Text>
                <Text style={{ color: c.ink, fontWeight: '700', fontSize: 18 }}>{visual.artifact}</Text>
                <Text style={{ color: c.ink, lineHeight: 26 }}>{visual.question}</Text>
                <Link
                  href={visual.url as Href}
                  style={{ color: c.green, fontWeight: '600', lineHeight: 25, paddingVertical: 10 }}
                >
                  查看馆藏图版与说明　↗
                </Link>
                <Text style={{ color: c.muted, fontSize: 12, lineHeight: 20 }}>
                  外部页面需要联网。上方流程图为学习示意，与文物原件及历史实拍分开标明。
                </Text>
              </View>
            )}
          </>
        )}
        <Link href={{ pathname: '/review', params: { topic: unit.id } }} asChild>
          <Pressable
            style={{
              backgroundColor: c.ink,
              borderRadius: 12,
              padding: 16,
              minHeight: 52,
              alignItems: 'center',
            }}
          >
            <Text style={{ color: c.background, fontWeight: '700' }}>复习本专题　→</Text>
          </Pressable>
        </Link>
        {UNITS[UNITS.indexOf(unit) + 1] && (
          <Link
            href={{ pathname: '/unit', params: { topic: UNITS[UNITS.indexOf(unit) + 1].id } }}
            style={{ color: c.green, paddingVertical: 13, textAlign: 'center' }}
          >
            下一个专题 · {UNITS[UNITS.indexOf(unit) + 1].title}　›
          </Link>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
