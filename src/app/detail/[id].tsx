import { topicStudies } from '../../data/topics/studies';
import { topicTerms } from '../../data/topics/terms';
import { topicFrames } from '../../data/topics/atlas';
import { territoryLinks } from '../../data/suitang/territories';
import { commandLinks } from '../../data/suitang/commands';
import { TangGallery } from '../../components/TangGallery';
import { essays } from '../../data/suitang/depth';
import { mapForEvent } from '../../data/suitang/atlas';
import { names } from '../../data/suitang/family';
import { TangContext } from '../../components/SuiTang';
import { UNITS, unitHref } from '../../data/units';
import { Link, useLocalSearchParams, type Href } from 'expo-router';
import React, { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SectionHeading, Tag, useColors } from '../../components/AppUI';
import { ChapterReader, type ReaderTarget } from '../../components/ChapterReader';
import { serif } from '../../components/Ink';
import { Bar, Connections, Translation } from '../../components/Reading';
import { useApp } from '../../context/AppContext';
import { HISTORY_SOURCES } from '../../data/history';
import { QUIZ_QUESTIONS } from '../../data/quiz';
import { findLibraryItem, nameOf, relatedPassages, type Event, type Person } from '../../data/shiji';
import { RelationshipTree } from '../../components/UnitGuide';

function Profile({ item }: { item: Person | Event }) {
  const c = useColors();
  const { fontScale } = useApp();
  const person = item.type === 'person' ? item : null;
  const event = item.type === 'event' ? item : null;
  const key = event?.id.slice(6) ?? '';
  const year = mapForEvent[key];
  const study = topicStudies[key];
  const deep = essays[key] ?? study;
  const royal = person?.id.slice(7);
  const evidence = relatedPassages(item.id);
  const body = { fontSize: 16 * fontScale, lineHeight: 29 * fontScale, color: c.ink };
  const sources = HISTORY_SOURCES.filter((src) => item.sourceIds?.includes(src.id));
  const canReview = QUIZ_QUESTIONS.some((q) => q.topics.includes(item.id) || q.relatedId === item.id);
  const units = UNITS.filter(
    (u) => u.eventIds.includes(item.id) || person?.eventIds.some((e) => u.eventIds.includes(e)),
  );
  const reviewTopic = QUIZ_QUESTIONS.find((q) => q.relatedId === item.id || q.topics.includes(item.id))?.unit;
  return (
    <ScrollView contentContainerStyle={s.content}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9, flexWrap: 'wrap' }}>
        <Tag tone="accent">{person?.role ?? '事件'}</Tag>
        <Text style={[s.note, { color: c.accent, flexShrink: 1 }]}>
          {item.era}
          {event ? '　·　' + event.date : ''}
        </Text>
      </View>
      <Text style={[s.title, { color: c.ink }]}>{nameOf(item)}</Text>
      {person && (person.courtesy || !!person.aliases?.length) && (
        <Text style={[s.note, { color: c.green, marginBottom: 10 }]}>
          {[...new Set([person.courtesy, ...(person.aliases ?? [])].filter(Boolean))].join('　·　')}
        </Text>
      )}
      <Text style={[body, { color: c.muted }]}>{item.summary}</Text>
      {territoryLinks[key] && (
        <Link
          push
          href={{
            pathname: '/unit',
            params: { topic: 'tang', view: 'territory', year: territoryLinks[key] },
          }}
          style={{ color: c.green, paddingVertical: 14, fontWeight: '600' }}
        >
          对照隋唐疆域图　›
        </Link>
      )}
      {commandLinks[key] && (
        <Link
          push
          href={{
            pathname: '/unit',
            params: { topic: 'tang', view: 'commands', year: String(commandLinks[key]) },
          }}
          style={{ color: c.green, paddingVertical: 14, fontWeight: '600' }}
        >
          查看 {commandLinks[key]} 年藩镇变迁　›
        </Link>
      )}
      {year && (
        <Link
          href={{ pathname: '/unit', params: { topic: 'tang', year: String(year), anchor: key } }}
          push
          style={{ color: c.green, paddingVertical: 14, fontWeight: '600' }}
        >
          查看 {year} 年地图　›
        </Link>
      )}
      {royal && names[royal] && (
        <Link
          href={{ pathname: '/unit', params: { topic: 'tang', royal } }}
          push
          style={{ color: c.green, fontWeight: '600', paddingVertical: 14 }}
        >
          李唐家谱 · {names[royal]}　›
        </Link>
      )}
      <TangGallery itemId={item.id} />
      {event &&
        units
          .filter(
            (u) => u.id !== 'tang' && topicFrames[u.id]?.some((f) => f.spots.some(([, e]) => e === key)),
          )
          .map((u) => (
            <Link
              key={'map-' + u.id}
              push
              href={{ pathname: '/unit', params: { topic: u.id, view: 'map', anchor: key } }}
              style={{ color: c.green, fontWeight: '600', paddingVertical: 14 }}
            >
              在{u.title}地名图中查看　›
            </Link>
          ))}
      {event && (
        <>
          <SectionHeading title="发生背景" />
          <Text selectable style={body}>
            {event.background}
          </Text>
          <SectionHeading title="事件经过" />
          {event.course?.map((line, i) => (
            <View style={[s.step, { borderColor: c.line }]} key={i}>
              <Text style={{ color: c.accent, fontWeight: '600', marginTop: 5 }}>0{i + 1}</Text>
              <Text selectable style={[body, { flex: 1 }]}>
                {line}
              </Text>
            </View>
          ))}
          {deep && (
            <View
              style={{ borderRadius: 12, padding: 15, marginTop: 12, backgroundColor: c.greenSoft, gap: 7 }}
            >
              <Text style={{ color: c.green, fontWeight: 'bold' }}>关键转折</Text>
              <Text selectable style={body}>
                {deep.turn}
              </Text>
            </View>
          )}
          <SectionHeading title="结果与影响" />
          <Text selectable style={body}>
            {event.outcome}
          </Text>
          {study && (
            <>
              <SectionHeading title="长期影响" />
              <Text selectable style={body}>
                {study.impact}
              </Text>
              <View
                style={{ padding: 15, backgroundColor: c.greenSoft, borderRadius: 12, marginTop: 14, gap: 7 }}
              >
                <Text style={{ color: c.green, fontWeight: '700' }}>带着问题重读</Text>
                <Text style={body}>{study.question}</Text>
              </View>
            </>
          )}
          {(key === 'huang-rise' || key === 'huang-capital') && (
            <Link
              href={{
                pathname: '/detail/[id]',
                params: { id: key === 'huang-rise' ? 'event-huang-capital' : 'event-huang-rise' },
              }}
              style={{ color: c.green, fontWeight: '600', paddingVertical: 14 }}
            >
              {key === 'huang-rise' ? '下篇 · 入长安与大齐兴亡　›' : '上篇 · 王仙芝、黄巢相继起事　›'}
            </Link>
          )}
        </>
      )}
      {person && (
        <>
          <SectionHeading title="生平线索" />
          {person.biography.map((line, i) => (
            <View key={i} style={[s.step, { borderColor: c.line }]}>
              <View style={[s.dot, { backgroundColor: c.accent }]} />
              <Text selectable style={[body, { flex: 1 }]}>
                {line.includes('｜') ? (
                  <>
                    <Text style={{ fontWeight: '700', color: c.green }}>
                      {line.split('｜')[0]}
                      {'\n'}
                    </Text>
                    {line.slice(line.indexOf('｜') + 1)}
                  </>
                ) : (
                  line
                )}
              </Text>
            </View>
          ))}
          <RelationshipTree subject={person.id} />
        </>
      )}
      {event &&
        Object.values(topicTerms)
          .flat()
          .filter((t) => 'event-' + t[2] === event.id)
          .map(([name, note]) => (
            <View
              key={name}
              style={{ padding: 15, backgroundColor: c.paper, borderRadius: 12, marginTop: 15, gap: 7 }}
            >
              <Text style={{ color: c.green, fontSize: 17, fontWeight: '700' }}>制度与名词 · {name}</Text>
              <Text selectable style={body}>
                {note}
              </Text>
            </View>
          ))}
      <View style={[s.noteBox, { backgroundColor: c.paperAlt }]}>
        <Text style={{ color: c.green, fontWeight: '700' }}>阅读提示</Text>
        {!!event?.dateConfidence && <Text style={[s.note, { color: c.ink }]}>{event.dateConfidence}</Text>}
        <Text style={[s.note, { color: c.muted }]}>{item.readingNote}</Text>
      </View>
      {event?.laterEraId === 'sui-tang' && <TangContext id={event.id} />}
      {units.map((u) => (
        <Link key={u.id} asChild href={unitHref(u.id)}>
          <Pressable style={StyleSheet.flatten([s.action, { backgroundColor: c.greenSoft }])}>
            <Text style={{ color: c.green, fontWeight: '600' }}>{u.title}　·　专题学习与资料对读　→</Text>
          </Pressable>
        </Link>
      ))}
      {event && <Connections title="相关人物" ids={event.personIds} />}
      {person && <Connections title="相关事件" ids={person.eventIds} />}
      <Connections title="相关篇目" ids={item.chapterIds} />
      {!!evidence.length && (
        <>
          <SectionHeading title="原文与白话" note={evidence.length + ' 处选段'} />
          {evidence.map(({ chapter, passage, index }) => (
            <Translation key={chapter.id + ':' + index} passage={passage} chapter={chapter} />
          ))}
        </>
      )}
      {canReview && (
        <Link
          asChild
          href={{ pathname: '/review', params: { relatedId: item.id, topic: reviewTopic ?? 'chu' } }}
        >
          <Pressable style={StyleSheet.flatten([s.action, { backgroundColor: c.ink }])}>
            <Text style={{ color: c.paper, fontWeight: '700' }}>复习相关内容　→</Text>
          </Pressable>
        </Link>
      )}
      {!!sources.length && (
        <>
          <SectionHeading title="参考资料" note="点击核对出处" />
          {sources.map((source) => (
            <Link key={source.id} href={source.url as Href} asChild>
              <Pressable style={StyleSheet.flatten([s.reference, { borderColor: c.line }])}>
                <Text style={{ fontWeight: '600', color: c.green, lineHeight: 23 }}>
                  {source.publisher}　·　{source.title} ↗
                </Text>
                <Text style={[s.note, { color: c.muted }]}>{source.note}</Text>
              </Pressable>
            </Link>
          ))}
        </>
      )}
    </ScrollView>
  );
}

export default function DetailScreen() {
  const params = useLocalSearchParams<{ id: string } & ReaderTarget>();
  const item = findLibraryItem(params.id);
  const c = useColors();
  const { recordVisit } = useApp();
  useEffect(() => {
    if (item) recordVisit(item.id);
  }, [item, recordVisit]);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.background }}>
      <Bar title={item ? nameOf(item) : '条目未收录'} id={item?.id} />
      {!item ? (
        <Link style={StyleSheet.flatten([s.content, { color: c.accent }])} href="/">
          返回时间线
        </Link>
      ) : item.type === 'chapter' ? (
        <ChapterReader key={JSON.stringify(params)} chapter={item} target={params} />
      ) : (
        <Profile key={item.id} item={item} />
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  content: { padding: 21, paddingBottom: 54 },
  title: {
    fontFamily: serif,
    fontSize: 27,
    fontWeight: '700',
    lineHeight: 39,
    marginTop: 12,
    marginBottom: 10,
  },
  note: { fontSize: 13, lineHeight: 23 },
  step: { flexDirection: 'row', gap: 13, borderLeftWidth: 1, paddingLeft: 13, paddingBottom: 13 },
  dot: { width: 7, height: 7, borderRadius: 4, marginLeft: -17, marginTop: 10 },
  noteBox: { gap: 6, padding: 14, borderRadius: 13, marginTop: 20 },
  reference: { borderBottomWidth: 1, paddingVertical: 13, gap: 5 },
  action: { padding: 15, borderRadius: 12, marginTop: 18, alignItems: 'center' },
});
