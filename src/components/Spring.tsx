import { OriginalFold } from './OriginalFold';
import { Connections, Mark } from './Reading';
import { springPersonChronology } from '../data/spring/personChronology';
import type { EventTarget } from '../data/search';
import { AppLink as Link } from '../navigation';
import { useState, type ReactNode } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { normalizeSearch } from '../data/normalize';
import { tableMatches } from '../data/tables';
import { findLibraryItem, nameOf, type Event, type Person } from '../data/shiji';
import { byYear, springById, springPerson, springSlug, springStages, volumeId } from '../data/spring';
import states from '../data/spring/states.json';
import stories from '../data/spring/stories.json';
import { SectionHeading, useColors } from './AppUI';
import { serif } from './Ink';

const stateName = (code: string) => (code === '周' ? '周王室' : code + '国');
const row = { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: 7 };
function Paper({ children }: { children: ReactNode }) {
  const c = useColors();
  return <View style={{ padding: 16, gap: 9, backgroundColor: c.paper, borderRadius: 14 }}>{children}</View>;
}
function Detail({ id, children, table, node, section, paragraph }: { id: string; children?: ReactNode; table?: string; node?: string; section?: string; paragraph?: string }) {
  const c = useColors(),
    item = findLibraryItem(id);
  if (!item) return null;
  return (
    <Link push href={{ pathname: '/detail/[id]', params: { id, ...(table ? { table } : {}), ...(node !== undefined ? { node } : {}), ...(section !== undefined ? { section, paragraph } : {}) } }} asChild>
      <Pressable style={{ minHeight: 44, justifyContent: 'center', paddingVertical: 7 }}>
        <Text style={{ color: c.green, fontWeight: '600', fontSize: 15, lineHeight: 24 }}>
          {children ?? nameOf(item)}　›
        </Text>
      </Pressable>
    </Link>
  );
}
function StateLinks({ codes }: { codes: string }) {
  const c = useColors();
  return (
    <View style={row}>
      {Array.from(codes).map((code) => (
        <Link
          key={code}
          push
          href={{ pathname: '/unit', params: { topic: 'spring', view: 'states', anchor: code } }}
          asChild
        >
          <Pressable
            style={{
              backgroundColor: c.greenSoft,
              borderRadius: 9,
              paddingHorizontal: 13,
              justifyContent: 'center',
              minHeight: 44,
            }}
          >
            <Text style={{ color: c.green, fontWeight: '600' }}>{stateName(code)} ›</Text>
          </Pressable>
        </Link>
      ))}
    </View>
  );
}
function Prose({ children }: { children: ReactNode }) {
  const c = useColors(),
    { fontScale } = useApp();
  return (
    <Text selectable style={{ color: c.ink, fontSize: 16 * fontScale, lineHeight: 28 * fontScale }}>
      {children}
    </Text>
  );
}
function Story({ story, linked = false }: { story: (typeof stories)[number]; linked?: boolean }) {
  const c = useColors();
  return (
    <Paper>
      <Text style={{ fontFamily: serif, fontSize: 20, fontWeight: '700', color: c.ink }}>{story.title}</Text>
      <Text style={{ fontSize: 13, color: c.accent, lineHeight: 21 }}>{story.source}</Text>
      <Prose>{story.body}</Prose>
      {linked && <Detail id={'event-' + springSlug(story.key)} />}
    </Paper>
  );
}
export function SpringStories() {
  const c = useColors(),
    [query, setQuery] = useState(''),
    [limit, setLimit] = useState(10);
  const hits = stories.filter((s) =>
    normalizeSearch(s.title + s.body + s.source).includes(normalizeSearch(query)),
  );
  return (
    <>
      <SectionHeading title="典故与出处" note={hits.length + ' 条'} />
      <TextInput
        accessibilityLabel="搜索典故"
        value={query}
        onChangeText={(s) => {
          setQuery(s);
          setLimit(10);
        }}
        placeholder="搜典故、人物或书名"
        placeholderTextColor={c.muted}
        style={{
          backgroundColor: c.paper,
          color: c.ink,
          paddingHorizontal: 14,
          minHeight: 48,
          fontSize: 16,
          borderRadius: 10,
        }}
      />
      <Text style={{ fontSize: 13, lineHeight: 22, color: c.muted }}>
        出处列出故事依据。成语的固定说法有时出现得更晚，点下方事件可看当时的处境。
      </Text>
      {!hits.length && <Prose>没有找到相关典故，试试人物名或书名。</Prose>}
      {hits.slice(0, limit).map((s) => (
        <Story key={s.title} story={s} linked />
      ))}
      {hits.length > limit && (
        <Pressable accessibilityRole="button" onPress={() => setLimit((n) => n + 10)}>
          <Text style={{ color: c.green, lineHeight: 48, textAlign: 'center' }}>
            再看 {Math.min(10, hits.length - limit)} 条　＋
          </Text>
        </Pressable>
      )}
    </>
  );
}
export function SpringStates({ anchor }: { anchor?: string }) {
  const [code, setCode] = useState(anchor),
    c = useColors();
  const state = states.find((s) => s.code === code) ?? states[0];
  const items = byYear.filter((e) => e.countries.includes(state.code));
  return (
    <>
      <SectionHeading title="王室与列国" note={states.length + ' 份档案'} />
      <View style={row}>
        {states.map((s) => {
          const selected = s === state;
          return (
            <Pressable
              key={s.code}
              accessibilityRole="button"
              accessibilityLabel={stateName(s.code)}
              accessibilityState={{ selected }}
              onPress={() => setCode(s.code)}
              style={{
                borderRadius: 10,
                width: 46,
                minHeight: 44,
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: selected ? c.green : c.paper,
              }}
            >
              <Text
                style={{
                  fontSize: 18,
                  fontFamily: serif,
                  fontWeight: '700',
                  color: selected ? c.background : c.ink,
                }}
              >
                {s.code}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Paper>
        <Text style={{ fontSize: 26, fontFamily: serif, fontWeight: '700', color: c.ink }}>
          {stateName(state.code)}
        </Text>
        <Text style={{ color: c.accent, lineHeight: 22, fontWeight: '600' }}>{state.capital}</Text>
        <Prose>{state.origin}</Prose>
        {[
          [state.code === '莒' ? '继承与外交' : '世系选读', state.lineage],
          ['权力与治理', state.rule],
          ['外交与兴衰', state.relations],
        ].map(([title, body]) => (
          <View key={title} style={{ gap: 5, paddingTop: 10, borderTopWidth: 1, borderColor: c.line }}>
            <Text style={{ color: c.green, fontSize: 14, fontWeight: '700' }}>{title}</Text>
            <Prose>{body}</Prose>
          </View>
        ))}
        <OriginalFold>
          <Connections ids={[volumeId(state.volume)]} />
        </OriginalFold>
      </Paper>
      <SectionHeading title="相关人物" />
      <View style={row}>
        {state.cast.map((name) => (
          <Detail key={name} id={'person-' + springPerson(name)} />
        ))}
      </View>
      <SectionHeading title="往来诸国" />
      <StateLinks codes={state.neighbors} />
      <SectionHeading title="大事纪年" note={items.length + ' 件'} />
      {items.map((e) => (
        <Paper key={e.id}>
          <Text style={{ color: c.accent, fontWeight: '700' }}>{e.date}</Text>
          <Detail id={e.id} />
          <Prose>{e.background}</Prose>
        </Paper>
      ))}
    </>
  );
}

const routes: Record<string, string[][]> = {
  晋文公: [
    ['蒲 → 狄', '避晋国内乱，在狄成家', 'di'],
    ['卫 · 五鹿 → 齐', '途中乞食，抵齐后安居', 'wulu'],
    ['曹 → 宋 → 郑', '不同的礼遇，日后影响晋国外交', 'cao'],
    ['楚 → 秦', '许下退避的诺言，又与秦联姻', 'chuqin'],
    ['渡河 → 晋', '秦送重耳归国', 'return'],
  ],
  孔子: [
    ['鲁 · 曲阜', '协助会盟，参与鲁政', 'jiagu'],
    ['卫 → 曹、宋 → 郑', '访卫灵公，过宋，在郑与弟子走散', 'story-confucius'],
    ['陈、蔡之间', '一度断粮，弟子问难', 'story-confucius'],
    ['卫 → 鲁', '应邀返鲁，晚年授徒', 'fanlu'],
  ],
  伍子胥: [
    ['楚 → 宋 → 郑', '追随出奔的太子建', 'wuXu'],
    ['郑 → 吴', '结交公子光', 'zhuan'],
    ['吴 → 郢', '随吴师进入楚都', 'boju'],
    ['回到吴国', '谏阻北上，与夫差失和', 'ailing'],
  ],
  范蠡: [
    ['越 · 会稽', '兵败受困，参与议和', 'kuaiji'],
    ['吴越之间', '辅佐越王灭吴', 'wu-yue'],
    ['齐 → 陶', '离开越国，转而经商', 'fanli'],
  ],
};
export function Journeys({ name }: { name?: string }) {
  const c = useColors(),
    [selected, setSelected] = useState('晋文公'),
    person = name ?? selected;
  if (!routes[person]) return null;
  return (
    <>
      <SectionHeading title="行迹图" note="关键经停地 · 省略往返" />
      {!name && (
        <View style={row}>
          {Object.keys(routes).map((n) => (
            <Pressable
              key={n}
              accessibilityRole="button"
              accessibilityState={{ selected: n === selected }}
              onPress={() => setSelected(n)}
              style={{
                padding: 12,
                minHeight: 44,
                backgroundColor: n === selected ? c.green : c.paper,
                borderRadius: 10,
              }}
            >
              <Text style={{ color: n === selected ? c.background : c.ink }}>{n}</Text>
            </Pressable>
          ))}
        </View>
      )}
      <Paper>
        {routes[person].map(([place, why, key], i) => (
          <View key={place} style={{ flexDirection: 'row', gap: 12 }}>
            <View style={{ alignItems: 'center' }}>
              <Text style={{ color: c.accent, fontWeight: '700', lineHeight: 24 }}>{'0' + (i + 1)}</Text>
              {i + 1 < routes[person].length && (
                <View style={{ backgroundColor: c.line, width: 2, flex: 1 }} />
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 17, color: c.ink, fontWeight: '700', lineHeight: 24 }}>{place}</Text>
              <Detail id={'event-' + springSlug(key)}>{why}</Detail>
            </View>
          </View>
        ))}
      </Paper>
    </>
  );
}
function SourceExcerpt({ entry }: { entry: (typeof byYear)[number] }) {
  const c = useColors();
  const source = entry.citation;
  if (!source) return null;
  const chapter = findLibraryItem(volumeId(source.volume));
  if (chapter?.type !== 'chapter') return null;
  const index = chapter.classicalBlocks.findIndex((b) => b.text.includes(source.phrase));
  if (index < 0) return null;
  const text = chapter.classicalBlocks[index].text;
  const offset = text.indexOf(source.phrase);
  const before = text.slice(0, offset);
  const start = Math.max(0, offset - 65, before.lastIndexOf('。') + 1);
  const end = Math.min(text.length, offset + 112);
  const stop = text.indexOf('。', offset + 40);
  const cut = stop >= 0 && stop < end ? stop + 1 : end;
  return (
    <>
      <SectionHeading title="原文节选" note={'卷 ' + source.volume} />
      <Paper>
        <Text style={{ fontWeight: '700', color: c.accent }}>《史记·{chapter.title}》</Text>
        <Prose>
          {start > 0 ? '…' : ''}
          {text.slice(start, cut)}
          {cut < text.length ? '…' : ''}
        </Prose>
        <Link
          push
          href={{
            pathname: '/detail/[id]',
            params: { id: chapter.id, block: String(index), q: source.phrase },
          }}
          style={{ color: c.green, lineHeight: 46, fontWeight: '600' }}
        >
          定位到这段原文　›
        </Link>
      </Paper>
    </>
  );
}
export function ChapterGuide({
  stage,
  expanded = false,
}: {
  stage: (typeof springStages)[number];
  expanded?: boolean;
}) {
  const c = useColors(),
    [open, setOpen] = useState(expanded);
  return (
    <View
      style={{
        gap: 9,
        paddingHorizontal: 15,
        paddingVertical: 8,
        backgroundColor: c.greenSoft,
        borderRadius: 10,
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen((v) => !v)}
        style={{ minHeight: 44, justifyContent: 'center' }}
      >
        <Text style={{ color: c.green, fontWeight: '700', fontSize: 15, lineHeight: 24 }}>
          导读 · {stage.heading}　{open ? '−' : '＋'}
        </Text>
      </Pressable>
      {open && stage.paragraphs.map((p) => <Prose key={p}>{p}</Prose>)}
    </View>
  );
}
function Chronicle({ entry }: { entry: (typeof byYear)[number] }) {
  const c = useColors();
  if (!/^前\d+年$/.test(entry.date)) return null;
  const volume = entry.year < 476 ? 15 : 14;
  const record = tableMatches(volume, entry.date)[0];
  if (!record) return null;
  const lines = record.fields
    .slice(1)
    .filter(([, v]) => v.length > 0 && !/^[零一二三四五六七八九十百元年]+$/.test(v));
  if (!lines.length) return null;
  return (
    <>
      <SectionHeading title="同年，别国在做什么" note={entry.date} />
      <Paper>
        <Text style={{ color: c.muted, lineHeight: 21, fontSize: 13 }}>
          《史记·{volume === 14 ? '十二诸侯年表' : '六国年表'}
          》原文节选。各栏开头多为在位年次，“我”指该栏所属国。年表与纪传有时记年不同。
        </Text>
        {lines.slice(0, 4).map(([n, v]) => (
          <View key={n} style={{ flexDirection: 'row', gap: 10 }}>
            <Text style={{ color: c.accent, lineHeight: 27, minWidth: 24, fontWeight: '700' }}>{n}</Text>
            <View style={{ flex: 1 }}>
              <Prose>{v}</Prose>
            </View>
          </View>
        ))}
        <Detail id={volumeId(volume)} table={entry.date}>
          查看这一年的完整年表
        </Detail>
      </Paper>
    </>
  );
}
export function SpringExcerptMatch({ item, target }: { item: Event; target: EventTarget }) {
  const c = useColors();
  const entry = springById.get(item.id);
  if (!entry?.excerpt || !target.excerpt) return null;
  return <Paper>
    <Text style={{ color: c.accent, fontWeight: '700' }}>{entry.reference} · 检索命中</Text>
    <OriginalFold title="《左传》原句" initiallyOpen={target.excerpt === 'original'}>
      <Prose><Mark text={entry.excerpt[0]} query={target.q} /></Prose>
    </OriginalFold>
    <Text style={{ color: c.green, fontWeight: '700' }}>白话释义</Text>
    <Prose><Mark text={entry.excerpt[1]} query={target.q} /></Prose>
  </Paper>;
}

export function SpringContext({ item, target }: { item: Event | Person; target?: EventTarget }) {
  const c = useColors(),
    { toggleRead, readItems } = useApp();
  if (item.type === 'person') {
    const works = springPersonChronology(item);
    if (!works.length) return null;
    return (
      <>
        <Journeys name={item.name} />
        <SectionHeading title={works.some(work => work.text) ? "事迹编年" : "相关事件"} note={works.length + ' 件'} />
        <Paper>
          {works.map(({ entry, text, date, node, section, paragraph }) => (
            <View key={entry.id}>
              <Detail id={entry.id} node={node === undefined ? undefined : String(node)}
                section={section === undefined ? undefined : String(section)}
                paragraph={paragraph === undefined ? undefined : String(paragraph)}>
                {entry.date} · {entry.title}
              </Detail>
              {text ? <><Text style={{ color: c.muted, fontSize: 12 }}>{date}</Text><Prose>{text}</Prose></> :
                <Text style={{ color: c.muted }}>相关史事 · 尚无可单独归于本人的行动记载。</Text>}
            </View>
          ))}
        </Paper>
      </>
    );
  }
  const entry = springById.get(item.id);
  if (!entry) return null;
  const stage = springStages.find((s) => s.keys.includes(springSlug(entry.key)))!;
  const idx = stage.keys.indexOf(springSlug(entry.key));
  const marked = readItems.includes(item.id);
  return (
    <View style={{ gap: 10 }}>
      <SectionHeading title="相关列国" />
      <StateLinks codes={entry.countries} />
      {stories
        .filter((s) => s.key === entry.key)
        .map((s) => (
          <Story key={s.title} story={s} />
        ))}
      {entry.excerpt && !target?.excerpt && (
        <Paper>
          <Text style={{ color: c.green, fontWeight: '700' }}>白话释义</Text>
          <Prose>{entry.excerpt[1]}</Prose>
        </Paper>
      )}
      <OriginalFold title={entry.excerpt ? '古文与相关篇目' : '《史记》古文'}>
        {entry.excerpt && !target?.excerpt && (
          <Paper>
            <Text style={{ color: c.accent, fontWeight: '700' }}>{entry.reference}</Text>
            <Prose>{entry.excerpt[0]}</Prose>
          </Paper>
        )}
        <SourceExcerpt entry={entry} />
        <Chronicle entry={entry} />
        <Connections ids={item.chapterIds} title="相关篇目" />
      </OriginalFold>
      <SectionHeading title={stage.title} note={idx + 1 + ' / ' + stage.keys.length} />
      <ChapterGuide stage={stage} />
      <Paper>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: marked }}
          onPress={() => toggleRead(item.id)}
          style={{
            minHeight: 46,
            borderRadius: 9,
            backgroundColor: marked ? c.greenSoft : c.green,
            justifyContent: 'center',
          }}
        >
          <Text style={{ textAlign: 'center', color: marked ? c.green : c.background, fontWeight: '700' }}>
            {marked ? '已读完 · 取消标记' : '标记读完'}
          </Text>
        </Pressable>
        {[idx - 1, idx + 1]
          .filter((i) => stage.keys[i])
          .map((i) => {
            const id = 'event-' + stage.keys[i];
            return (
              <Detail key={id} id={id}>
                {i < idx ? '上一篇' : '下一篇'} · {springById.get(id)?.title}
              </Detail>
            );
          })}
      </Paper>
    </View>
  );
}
const chaptersOfJin = ['liji', 'di', 'wulu', 'cao', 'cao', 'chuqin', 'return', 'xiang', 'jinwen', 'heyang'];
export function LongBiography({ person }: { person: Person }) {
  const c = useColors();
  const [opened, setOpened] = useState([0]);
  const total = person.biography.length;
  return (
    <View style={{ gap: 7, marginVertical: 12 }}>
      <SectionHeading title="重耳的一生" note={total + ' 节 · 约三千字'} />
      <Text style={{ color: c.muted, fontSize: 13, lineHeight: 22, marginBottom: 8 }}>
        点标题展开或收起，节末可查看相关事件。
      </Text>
      {person.biography.map((line, i) => {
        const [title, body] = line.split('｜');
        const active = opened.includes(i);
        const key = chaptersOfJin[i];
        return (
          <View key={title} style={{ borderRadius: 10, backgroundColor: c.paper }}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: active }}
              style={{
                minHeight: 53,
                paddingHorizontal: 13,
                paddingVertical: 12,
                flexDirection: 'row',
                gap: 12,
                alignItems: 'center',
              }}
              onPress={() =>
                setOpened((prev) => (prev.includes(i) ? prev.filter((n) => n !== i) : [...prev, i]))
              }
            >
              <Text style={{ color: c.accent, fontWeight: '600' }}>{String(i + 1).padStart(2, '0')}</Text>
              <Text
                style={{
                  flex: 1,
                  color: c.ink,
                  fontSize: 17,
                  lineHeight: 26,
                  fontFamily: serif,
                  fontWeight: '700',
                }}
              >
                {title}
              </Text>
              <Text style={{ color: c.green, fontSize: 18 }}>{active ? '−' : '＋'}</Text>
            </Pressable>
            {active && (
              <View style={{ gap: 14, paddingHorizontal: 14, paddingBottom: 12 }}>
                {body.split('\n\n').map((p, index) => (
                  <Prose key={index}>{p}</Prose>
                ))}
                <Detail id={'event-' + springSlug(key)}>
                  相关事件 · {springById.get('event-' + springSlug(key))?.title}
                </Detail>
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}
