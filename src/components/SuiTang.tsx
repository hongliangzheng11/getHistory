import { Link, type Href } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { findLibraryItem, type Person, type Event } from '../data/shiji';
import { HISTORY_SOURCES } from '../data/history';
import { UNITS } from '../data/units';
import { QUIZ_QUESTIONS } from '../data/quiz';
import { sections } from '../data/suitang/stages';
import { terms } from '../data/suitang/terms';
import { reigns } from '../data/suitang/cast';
import { storyLinks } from '../data/suitang/links';
import { normalizeSearch } from '../data/normalize';
import { Bar } from './Reading';
import { Pill, SearchField, useColors, SectionHeading } from './AppUI';
import { serif } from './Ink';
import { PlaceMap, RelationshipTree } from './UnitGuide';
import { UnitArt } from './UnitArt';
import { useApp } from '../context/AppContext';

const unit = UNITS.find((u) => u.id === 'tang')!;
const getEvent = (slug: string) => findLibraryItem('event-' + slug) as Event;
const getPerson = (slug: string) => findLibraryItem('person-' + slug) as Person;
const members = [...new Set(unit.eventIds.flatMap((id) => (findLibraryItem(id) as Event).personIds))].map(
  (id) => findLibraryItem(id) as Person,
);
const tabs = ['脉络', '帝王', '人物', '制度', '地名'];
const number = (i: number) => String(i + 1).padStart(2, '0');
const toItem = (id: string) => ({ pathname: '/detail/[id]' as const, params: { id } });
const review = (chapter?: string) => ({
  pathname: '/review' as const,
  params: { topic: 'tang', ...(chapter ? { chapter } : {}) },
});
const quiz = QUIZ_QUESTIONS.filter((q) => q.unit === 'tang');
export function StageList({ compact = false, start }: { compact?: boolean; start?: string }) {
  const c = useColors(),
    { recentItems, quiz: saved } = useApp();
  const [expanded, setExpanded] = useState(() =>
    sections.filter((s) => s.keys[0] === start).map((s) => s.keys[0]),
  );
  const [single, limit] = useState(expanded.length > 0);
  return (
    <View style={{ gap: 10 }}>
      {single && (
        <Pressable accessibilityRole="button" onPress={() => limit(false)} style={{ paddingVertical: 12 }}>
          <Text style={{ color: c.green }}>‹ 查看全部阶段</Text>
        </Pressable>
      )}
      {sections.map((s, i) => {
        const slug = s.keys[0];
        if (single && slug !== start) return null;
        const open = expanded.includes(slug);
        const viewed = s.ids.filter((id) => recentItems.includes(id)).length;
        const questions = quiz.filter((q) => s.ids.includes(q.relatedId));
        return (
          <View
            key={s.title}
            style={{
              backgroundColor: compact ? c.paperAlt : c.paper,
              borderWidth: 1,
              borderColor: open ? c.green : c.line,
              borderRadius: 14,
              overflow: 'hidden',
            }}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: open }}
              accessibilityLabel={s.title + (open ? ' 收起' : ' 展开')}
              onPress={() => setExpanded((prev) => (open ? prev.filter((k) => k !== slug) : [...prev, slug]))}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 11,
                paddingHorizontal: 13,
                paddingVertical: 14,
              }}
            >
              <Text style={{ color: c.accent, fontFamily: serif, fontSize: 20 }}>{number(i)}</Text>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={{ fontSize: 16, lineHeight: 23, fontWeight: '700', color: c.ink }}>
                  {s.title}
                </Text>
                <Text style={{ color: c.muted, fontSize: 12 }}>
                  {s.range} 年　·　{viewed ? '已看 ' + viewed + '/' : ''}
                  {s.keys.length} 件
                </Text>
              </View>
              <Text style={{ fontSize: 21, color: c.green }}>{open ? '−' : '＋'}</Text>
            </Pressable>
            {open && (
              <View style={{ paddingHorizontal: 14 }}>
                <Text style={{ color: c.green, fontSize: 14, lineHeight: 23, marginBottom: 10 }}>
                  {s.note}
                </Text>
                {s.keys.map((k) => {
                  const e = getEvent(k);
                  return (
                    <Link key={k} asChild href={toItem(e.id)}>
                      <Pressable
                        style={{ paddingVertical: 12, borderTopWidth: 1, borderColor: c.line, gap: 4 }}
                      >
                        <Text style={{ fontSize: 12, color: c.accent }}>
                          {e.date}
                          {recentItems.includes(e.id) ? '　✓ 已浏览' : ''}
                        </Text>
                        <Text style={{ fontWeight: '600', fontSize: 16, lineHeight: 23, color: c.ink }}>
                          {e.title}　›
                        </Text>
                        <Text style={{ color: c.muted, lineHeight: 21, fontSize: 13 }}>{e.summary}</Text>
                      </Pressable>
                    </Link>
                  );
                })}
                <Link asChild href={review(s.keys[0])}>
                  <Pressable
                    style={{ padding: 13, backgroundColor: c.greenSoft, borderRadius: 10, marginBottom: 14 }}
                  >
                    <Text style={{ color: c.green, fontWeight: '600', textAlign: 'center' }}>
                      本节复习　{questions.filter((q) => saved[q.id]).length}/{questions.length} 题　→
                    </Text>
                  </Pressable>
                </Link>
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}
function RoyalList() {
  const c = useColors();
  const [filter, set] = useState('全部');
  const [active, select] = useState(-1);
  return (
    <>
      <Text style={[s.body, { color: c.muted }]}>
        按登基顺序列出，点开可看亲属关系、年号和传位经过。复位分列。年份沿用传统纪年，岁末换算到公历可能已是次年。
      </Text>
      <View style={s.row}>
        {['全部', '隋', '唐与武周'].map((t) => (
          <Pill key={t} label={t} active={filter === t} onPress={() => set(t)} />
        ))}
      </View>
      {reigns.map((r, i) => {
        if ((filter === '隋' && i >= 5) || (filter === '唐与武周' && i < 5)) return null;
        const open = active === i;
        return (
          <View key={r.id + r.range}>
            {i === 2 && (
              <Text style={[s.note, { color: c.accent }]}>隋末并立 · 长安、江都兵变军中与洛阳各有拥立</Text>
            )}
            {i === 5 && (
              <Text style={[s.note, { color: c.accent }]}>李唐与武周 · 中宗、睿宗均曾两次在位</Text>
            )}
            <View
              style={{
                borderLeftColor: r.parallel ? c.accent : c.line,
                borderLeftWidth: 2,
                marginLeft: 5,
                paddingLeft: 12,
                paddingBottom: 9,
              }}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: open }}
                onPress={() => select(open ? -1 : i)}
                style={{ backgroundColor: c.paper, borderRadius: 12, padding: 14, gap: 6 }}
              >
                <Text style={{ color: c.green, fontSize: 13 }}>
                  {r.range} 年　{r.parallel ? '并立' : i === 11 || i === 13 ? '复位' : ''}
                </Text>
                <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                  <Text style={[s.heading, { color: c.ink, flex: 1 }]}>
                    {r.title}　{r.title.includes(r.name) ? '' : r.name}
                  </Text>
                  <Text style={{ color: c.green, fontSize: 18 }}>{open ? '−' : '＋'}</Text>
                </View>
                <Text style={{ color: c.muted, fontSize: 13, lineHeight: 21 }}>{r.family}</Text>
              </Pressable>
              {open && (
                <View style={{ padding: 12, gap: 7 }}>
                  <Text style={{ color: c.accent, lineHeight: 22 }}>年号 · {r.years}</Text>
                  <Text style={[s.body, { color: c.ink }]}>
                    {r.entry}
                    {r.legacy}
                  </Text>
                  <Link
                    style={{ color: c.green, lineHeight: 44, fontWeight: '600' }}
                    href={toItem('person-' + r.id)}
                  >
                    查看生平与亲属关系　›
                  </Link>
                  <EventRow slug={r.event} />
                </View>
              )}
            </View>
          </View>
        );
      })}
      <Text style={[s.body, { color: c.muted }]}>
        唐昭宗曾于900年末遭幽禁，宦官拥立太子李裕，次年昭宗复位。此处按通行帝系附记，不另计一朝。各地割据政权另见相关事件。
      </Text>
      <Source id="st-t184" />
      <Source id="st-x0" />
    </>
  );
}
function Source({ id }: { id: string }) {
  const c = useColors();
  const ref = HISTORY_SOURCES.find((x) => x.id === id);
  return ref ? (
    <Link style={{ color: c.green, lineHeight: 22, paddingVertical: 11 }} href={ref.url as Href}>
      {ref.publisher} · {ref.title} ↗
    </Link>
  ) : null;
}
function EventRow({ slug, prefix, reason }: { slug: string; prefix?: string; reason?: string }) {
  const c = useColors(),
    event = getEvent(slug);
  return (
    <Link asChild href={toItem(event.id)}>
      <Pressable style={{ borderTopWidth: 1, borderColor: c.line, paddingVertical: 12, gap: 5 }}>
        <Text style={{ fontSize: 12, color: c.accent }}>
          {prefix ? prefix + '　·　' : ''}
          {event.date}
        </Text>
        <Text style={{ fontSize: 16, lineHeight: 23, fontWeight: '600', color: c.green }}>
          {event.title}　›
        </Text>
        {!!reason && <Text style={[s.body, { color: c.muted }]}>{reason}</Text>}
      </Pressable>
    </Link>
  );
}
function Glossary({ slug }: { slug?: string }) {
  const c = useColors();
  const [query, setQuery] = useState('');
  const [selected, set] = useState('');
  const list = terms.filter((t) =>
    slug
      ? t.keys.includes(slug)
      : normalizeSearch(t.name + t.body + t.group).includes(normalizeSearch(query)),
  );
  if (slug && !list.length) return null;
  return (
    <>
      {slug ? (
        <SectionHeading title="读懂制度" note="点名词展开" />
      ) : (
        <SearchField
          placeholder="查制度、职官、赋役"
          value={query}
          onChangeText={setQuery}
          onClear={() => setQuery('')}
        />
      )}
      {!list.length && (
        <Text style={[s.note, { color: c.muted }]}>暂未收录这个词，可以试试“租庸调”或“节度使”。</Text>
      )}
      {list.map((t) => (
        <View key={t.name} style={{ marginTop: 8, borderRadius: 12, backgroundColor: c.paper }}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: selected === t.name }}
            onPress={() => set(selected === t.name ? '' : t.name)}
            style={{ flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 }}
          >
            <Text style={{ fontSize: 12, color: c.accent }}>{t.group}</Text>
            <Text style={[s.heading, { flex: 1, color: c.ink }]}>{t.name}</Text>
            <Text style={{ color: c.green, fontSize: 18 }}>{selected === t.name ? '−' : '＋'}</Text>
          </Pressable>
          {selected === t.name && (
            <View style={{ paddingHorizontal: 14, paddingBottom: 6 }}>
              <Text selectable style={[s.body, { color: c.ink }]}>
                {t.body}
              </Text>
              <Source id={t.source} />
              {t.keys
                .filter((k) => k !== slug)
                .map((k) => (
                  <EventRow key={k} slug={k} />
                ))}
            </View>
          )}
        </View>
      ))}
    </>
  );
}
export function TangContext({ id }: { id: string }) {
  const c = useColors(),
    key = id.slice(6);
  const section = sections.find((s) => s.keys.includes(key));
  if (!section) return null;
  const related = storyLinks.filter((x) => x.from === key || x.to === key);
  return (
    <>
      <Glossary slug={key} />
      <SectionHeading title="前因与后续" note="对读仅作比较" />
      {related.map((r) => (
        <EventRow
          key={r.from + r.to}
          slug={r.from === key ? r.to : r.from}
          reason={r.reason}
          prefix={r.compare ? '对读' : r.from === key ? '后续' : '前因'}
        />
      ))}
      <Link
        href={{ pathname: '/unit', params: { topic: 'tang', chapter: section.keys[0] } }}
        style={{ color: c.accent, fontWeight: '700', paddingVertical: 14, lineHeight: 23 }}
      >
        回到第 {sections.indexOf(section) + 1} 节 · {section.title}　›
      </Link>
    </>
  );
}
function People() {
  const c = useColors(),
    [query, search] = useState(''),
    [current, set] = useState('li-shimin');
  const person = getPerson(current);
  const neighbors = unit.ties.flatMap(([a, b]) => (current === a ? [b] : current === b ? [a] : []));
  const list = members.filter((p) =>
    normalizeSearch([p.name, ...(p.aliases ?? []), p.role].join(' ')).includes(normalizeSearch(query)),
  );
  return (
    <>
      <SearchField
        value={query}
        placeholder={'查 ' + members.length + ' 位人物及别名'}
        onChangeText={search}
        onClear={() => search('')}
      />
      {query ? (
        <>
          {!list.length && <Text style={[s.note, { color: c.muted }]}>没有匹配的人物，请换个名字试试。</Text>}
          {list.map((p) => (
            <Pressable
              key={p.id}
              accessibilityRole="button"
              onPress={() => {
                set(p.id.slice(7));
                search('');
              }}
              style={{ padding: 14, borderBottomWidth: 1, borderColor: c.line }}
            >
              <Text style={{ color: c.ink, fontWeight: '600' }}>
                {p.name}　·　{p.role}　›
              </Text>
            </Pressable>
          ))}
        </>
      ) : (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 15 }}>
            {unit.leaders.map((id) => (
              <Pill key={id} label={getPerson(id).name} active={current === id} onPress={() => set(id)} />
            ))}
          </ScrollView>
          <Link href={toItem(person.id)} asChild>
            <Pressable
              style={{ marginTop: 9, padding: 15, backgroundColor: c.paper, borderRadius: 12, gap: 6 }}
            >
              <Text style={[s.heading, { color: c.accent }]}>{person.name}　·　生平与事件　›</Text>
              <Text style={[s.body, { color: c.muted }]}>{person.summary}</Text>
            </Pressable>
          </Link>
          {neighbors.length ? (
            <>
              <Text style={[s.note, { color: c.muted }]}>切换关系中心，沿亲属、政务和交往继续追读。</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {neighbors.map((id) => (
                  <Pill key={id} label={getPerson(id).name} active={false} onPress={() => set(id)} />
                ))}
              </View>
              <RelationshipTree key={current} subject={person.id} ties={unit.ties} />
            </>
          ) : (
            <Text style={[s.note, { color: c.muted }]}>现有史料不足以确定更多人物关系。</Text>
          )}
        </>
      )}
    </>
  );
}
export function SuiTangGuide({ chapter }: { chapter?: string }) {
  const c = useColors(),
    app = useApp(),
    [panel, set] = useState(0);
  const scroller = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const last = app.recentItems.find((id) => unit.eventIds.includes(id));
  const focus = chapter;
  const count = unit.eventIds.filter((id) => app.recentItems.includes(id)).length;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.background }}>
      <Bar title={unit.title} />
      <ScrollView
        ref={scroller}
        stickyHeaderIndices={[1]}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 64 }}
      >
        <View style={{ paddingHorizontal: 16, paddingTop: 14 }}>
          <View
            style={{
              height: 185,
              overflow: 'hidden',
              borderRadius: 16,
              backgroundColor: '#19292B',
              justifyContent: 'flex-end',
              padding: 15,
            }}
          >
            <UnitArt unit={unit} />
            <Text style={{ color: '#F8D3A0', fontSize: 12, letterSpacing: 1 }}>
              581 — 907 年　／　隋 · 唐 · 武周
            </Text>
            <Text
              style={{ fontFamily: serif, color: '#FFF7DF', fontSize: 19, fontWeight: '700', marginTop: 5 }}
            >
              从统一到分裂，转折在哪？
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Link
              dismissTo
              href="/topics"
              style={{ fontWeight: '600', fontSize: 13, color: c.accent, lineHeight: 46 }}
            >
              全部专题　›
            </Link>
            <Text style={{ color: c.muted, fontSize: 12 }}>
              已看 {count}/{unit.eventIds.length}
            </Text>
            <Link href={review()} style={{ fontWeight: '600', color: c.green, fontSize: 13, lineHeight: 46 }}>
              复习 · {quiz.length}题　›
            </Link>
          </View>
        </View>
        <View
          style={{
            flexDirection: 'row',
            backgroundColor: c.background,
            borderBottomWidth: 1,
            borderBottomColor: c.line,
            paddingHorizontal: 12,
          }}
        >
          {tabs.map((t, i) => (
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: i === panel }}
              key={t}
              onPress={() => {
                if (panel !== i) {
                  set(i);
                  scroller.current?.scrollTo({ y: 0, animated: false });
                }
              }}
              style={{
                alignItems: 'center',
                justifyContent: 'center',
                flex: 1,
                height: 47,
                borderBottomColor: i === panel ? c.accent : 'transparent',
                borderBottomWidth: 3,
              }}
            >
              <Text
                style={{
                  color: i === panel ? c.accent : c.muted,
                  fontSize: 16,
                  fontWeight: i === panel ? '700' : '500',
                }}
              >
                {t}
              </Text>
            </Pressable>
          ))}
        </View>
        <View style={{ padding: 16 }}>
          {panel === 0 && (
            <>
              <Text style={[s.body, { color: c.ink }]}>
                隋以关中为根基，开通南北水路，却在频繁征发中失去人心。唐继承两京和律令，安史之乱后，朝廷越来越依靠地方军镇与江淮财赋。沿着都城、税收和兵权三条线，读懂这三百多年。
              </Text>
              {last && (
                <Link
                  href={toItem(last)}
                  style={{ color: c.green, fontWeight: '600', lineHeight: 22, paddingTop: 12 }}
                >
                  接着读 · {getEvent(last.slice(6)).title}　›
                </Link>
              )}
              <SectionHeading title="十二阶段" note="点开查看事件" />
              <StageList key={focus ?? 'start'} start={focus} />
              <SectionHeading title="时代交接" />
              <Link
                href={{ pathname: '/unit', params: { topic: 'song' } }}
                push
                style={{ color: c.green, fontWeight: '700', lineHeight: 46 }}
              >
                下一专题 · 五代与宋辽夏金　→
              </Link>
              <Text style={[s.note, { color: c.muted }]}>
                封面为意境插画。各事件附资料出处，日期以事件起点归段，跨期事件可与前后段合读。
              </Text>
            </>
          )}
          {panel === 1 && <RoyalList />}
          {panel === 2 && <People />}
          {panel === 3 && <Glossary />}
          {panel === 4 && (
            <>
              <PlaceMap unit={unit} />
              <SectionHeading title="循地名看变迁" />
              {unit.places.map(([label, , , key]) => (
                <EventRow key={label} prefix={label} slug={key} />
              ))}
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  heading: { fontFamily: serif, fontSize: 17, lineHeight: 24, fontWeight: '700' },
  note: { fontSize: 13, lineHeight: 22, marginVertical: 12 },
  body: { fontSize: 15, lineHeight: 25 },
  row: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 12 },
});
