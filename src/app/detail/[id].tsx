import { darkColors } from '../../theme';
import { allEraMapFrames } from '../../data/eraExpansionMaps';
import { lateTangFrames } from '../../data/suitang/lateAtlas';
import { warTangFrames } from '../../data/suitang/warAtlas';
import { midTangFrames } from '../../data/suitang/midAtlas';
import { earlyTangFrames } from '../../data/suitang/earlyAtlas';
import { OriginalFold } from '../../components/OriginalFold';
import { hasPersonPortrait, PersonAvatar, PersonPortraitPanel } from '../../components/PersonPortrait';
import { PersonDossierOverview, PersonLifeTimeline, PersonReadSources } from '../../components/PersonReading';
import { EventNotebook, NoteEditor } from '../../components/PersonalNotes';
import { EventArticle } from '../../components/EventArticle';
import { ArticleSources } from '../../components/ArticleSources';
import { eventArticles } from '../../data/eventArticles';
import { Journeys, LongBiography, SpringContext, SpringExcerptMatch } from '../../components/Spring';
import { visibleReadingNote } from '../../data/readingVisibility';
import { springById } from '../../data/spring';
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
import { useLocalSearchParams } from 'expo-router';
import { AppLink as Link } from '../../navigation';
import React, { useEffect, useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ReadingThemeProvider, SectionHeading, Tag, useColors } from '../../components/AppUI';
import { ChapterReader, type ReaderTarget } from '../../components/ChapterReader';
import { PaperTexture } from '../../components/PaperArt';
import { serif } from '../../components/Ink';
import { Bar, Connections, Translation } from '../../components/Reading';
import { useApp } from '../../context/AppContext';
import { reviewEntry } from '../../context/learning';
import { masteryQuestionIds } from '../../context/progress';
import { findLibraryItem, nameOf, relatedPassages, type Event, type Person } from '../../data/shiji';
import { RelationshipTree } from '../../components/UnitGuide';

import type { EventTarget } from '../../data/search';

function Profile({ item, target }: { item: Person | Event; target: EventTarget }) {
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const c = useColors();
  const { fontScale } = useApp();
  const person = item.type === 'person' ? item : null;
  const event = item.type === 'event' ? item : null;
  const key = event?.id.slice(6) ?? '';
  const year = mapForEvent[key];
  const earlyMap = earlyTangFrames.some(frame => frame.spots.some(([, slug]) => slug === key));
  const midMap = midTangFrames.some(frame => frame.spots.some(([, slug]) => slug === key));
  const warMap = warTangFrames.some(frame => frame.spots.some(([, slug]) => slug === key));
  const lateMap = lateTangFrames.some(frame => frame.spots.some(([, slug]) => slug === key));
  const study = topicStudies[key];
  const deep = essays[key] ?? study;
  const royal = person?.id.slice(7);
  const evidence = relatedPassages(item.id);
  const body = { fontSize: 16 * fontScale, lineHeight: 29 * fontScale, color: c.ink };
  const practice = reviewEntry(item.id);
  const units = UNITS.filter(
    (u) => u.eventIds.includes(item.id) || person?.eventIds.some((e) => u.eventIds.includes(e)),
  );

  const header = (<>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9, flexWrap: 'wrap' }}>
        <Tag tone="accent">{person?.role ?? '事件'}</Tag>
        <Text style={[s.note, { color: c.accent, flexShrink: 1 }]}>
          {item.era}
          {event ? '　·　' + event.date : ''}
        </Text>
      </View>
      <Text accessibilityRole="header" style={[s.title, { color: c.ink }]}>{nameOf(item)}</Text>
      {person && (person.courtesy || !!person.aliases?.length) && (
        <Text style={[s.note, { color: c.green, marginBottom: 10 }]}>
          {[...new Set([person.courtesy, ...(person.aliases ?? [])].filter(Boolean))].join('　·　')}
        </Text>
      )}
  </>);
  const article = event && eventArticles[key];
  return (
    <ScrollView ref={scroll} contentContainerStyle={s.content}>
      {person && !hasPersonPortrait(person.id) ? (
        <View testID="person-compact-header" style={{flexDirection:'row',alignItems:'center',gap:12,marginBottom:10}}>
          <PersonAvatar person={person} size="compactDetail" label />
          <View style={{flex:1,minWidth:0}}>{header}</View>
        </View>
      ) : header}
      {event && target.excerpt && <SpringExcerptMatch item={event} target={target} />}
      {!article && !springById.has(item.id) && <Text style={[body, { color: c.ink, marginBottom: 14 }]}>{item.summary}</Text>}
      {person && hasPersonPortrait(person.id) && <PersonPortraitPanel person={person} />}
      {person && <PersonDossierOverview person={person} />}
      {!article && <TangGallery itemId={item.id} />}
      {article && <EventArticle key={key} eventId={key} target={target}
        scrollTo={y => scroll.current?.scrollTo({ y, animated: false })} />}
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
      {(earlyMap || midMap || warMap || lateMap) && (
        <Link push href={{ pathname: '/unit', params: { topic: 'tang', view: 'early-map', anchor: key } }}
          style={{ color: c.green, paddingVertical: 14, fontWeight: '600' }}>
          {lateMap ? '查看中晚唐地名图' : warMap ? '查看安史至中唐地名图' : midMap ? '查看高宗至天宝地名图' : '查看隋唐早期地名图'}　›
        </Link>
      )}
      {year && !earlyMap && !midMap && (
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
      {event &&
        units
          .filter(
            (u) => (u.id !== 'tang' || allEraMapFrames.some(m=>m.topic==='tang'&&m.frame.spots.some(([,slug])=>slug===key))) && topicFrames[u.id]?.some((f) => f.spots.some(([, e]) => e === key)),
          )
          .map((u) => (
            <Link
              key={'map-' + u.id}
              push
              href={{ pathname: '/unit', params: { topic: u.id, view: u.id==='tang'?'early-map':'map', anchor: key } }}
              style={{ color: c.green, fontWeight: '600', paddingVertical: 14 }}
            >
              在{u.title}地名图中查看　›
            </Link>
          ))}
      {event && !eventArticles[key] && (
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
          {person.id === 'person-jinwen' ? (
            <LongBiography person={person} />
          ) : (
            <>
              {!!person.biography.length && <SectionHeading title="生平线索" />}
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
            </>
          )}
          <Link href={{ pathname: '/relations', params: { id: person.id } }}
            style={{ color: c.green, paddingVertical: 14, fontWeight: '700' }}>查看人物关系网　›</Link>
          <PersonLifeTimeline person={person} />
          <RelationshipTree subject={person.id} />
        </>
      )}
      {event && <EventNotebook key={event.id} id={event.id}/>}
      {person && <NoteEditor key={person.id} noteKey={person.id}/>}
      {event && <ArticleSources event={event} />}
      {event && <SpringContext item={event} target={target} />}
      {person && person.eventIds.some(id=>springById.has(id)) && <Journeys name={person.name} />}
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
      {!!visibleReadingNote(item) && (
        <Text style={[s.note, { color: c.muted, marginTop: 14 }]}>{item.readingNote}</Text>
      )}
      {!!event?.dateConfidence && (
        <Text style={[s.note, { color: c.muted, marginTop: 14 }]}>{event.dateConfidence}</Text>
      )}
      {event?.laterEraId === 'sui-tang' && <TangContext id={event.id} />}
      {units.map((u) => (
        <Link key={u.id} asChild href={unitHref(u.id)}>
          <Pressable style={StyleSheet.flatten([s.action, { backgroundColor: c.greenSoft }])}>
            <Text style={{ color: c.green, fontWeight: '600' }}>{u.title}　·　进入专题　→</Text>
          </Pressable>
        </Link>
      ))}
      {event && <Connections title="相关人物" ids={event.personIds} preserveProfile />}
      {person && <PersonReadSources person={person} />}
      {!person && !!item.chapterIds.length && !springById.has(item.id) && (
        <OriginalFold title="《史记》古文 · 相关篇目">
          <Connections ids={item.chapterIds} />
        </OriginalFold>
      )}
      {!!evidence.length && (
        <>
          <SectionHeading title="白话释义" note={evidence.length + ' 处选段'} />
          {evidence.map(({ chapter, passage, index }, order) => evidence.length > 2 && order > 0 ? (
            <Link
              key={chapter.id + ':' + index}
              href={{ pathname: '/detail/[id]', params: { id: chapter.id, translation: String(index) } }}
              asChild
            >
              <Pressable style={StyleSheet.flatten([s.action, { backgroundColor: c.paper }])}>
                <Text style={{ color: c.green, lineHeight: 23, fontSize: 15 * fontScale }}>卷 {chapter.number} · {passage.heading}　›</Text>
              </Pressable>
            </Link>
          ) : (
            <Translation key={chapter.id + ':' + index} passage={passage} chapter={chapter} />
          ))}
        </>
      )}
      {practice.count > 0 ? (
        <Link
          asChild
          href={{ pathname: '/review', params: { relatedId: item.id, ...(practice.topic ? { topic: practice.topic } : {}) } }}
        >
          <Pressable style={StyleSheet.flatten([s.action, { backgroundColor: c.ink }])}>
            <Text style={{ color: c.paper, fontWeight: '700' }}>{practice.scope === 'direct' ? '复习相关内容' : practice.scope === 'period' ? '查看本历史时期练习' : '查看本阶段练习'}　→</Text>
          </Pressable>
        </Link>
      ) : event ? (
        <Text style={{ color: c.muted, marginTop: 12 }}>本事件暂未收录相关练习，可以继续阅读。</Text>
      ) : null}
      {event && practice.count>0 && !masteryQuestionIds(event.id).length && <Text style={{color:c.muted,fontSize:12*fontScale,lineHeight:20*fontScale,marginTop:8}}>暂无本篇专项练习，可进行相关复习。</Text>}
    </ScrollView>
  );
}

export default function DetailScreen() {
  return <ReadingThemeProvider><DetailContent /></ReadingThemeProvider>;
}

function DetailContent() {
  const params = useLocalSearchParams<{ id: string } & ReaderTarget & EventTarget>();
  const item = findLibraryItem(params.id);
  const c = useColors();
  const { recordVisit } = useApp();
  useEffect(() => {
    if (item) recordVisit(item.id);
  }, [item, recordVisit]);
  return (
    <SafeAreaView style={{ flex: 1, width:"100%", maxWidth:item?.type==="chapter"?1200:480, alignSelf:"center", backgroundColor: c.background }}>
      <PaperTexture dark={c.background === darkColors.background}/>
      <Bar title={item?.type === 'chapter' ? item.title + ' · 卷 ' + item.number : item ? undefined : '条目未收录'} id={item?.id} compact={item?.type==='chapter'}/>
      {!item ? (
        <Link style={StyleSheet.flatten([s.content, { color: c.accent }])} href="/">
          返回时间线
        </Link>
      ) : item.type === 'chapter' ? (
        <ChapterReader key={JSON.stringify(params)} chapter={item} target={params} />
      ) : (
        <Profile key={JSON.stringify(params)} item={item} target={params} />
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  content: { padding: 16, paddingBottom: 54 },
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
  action: { padding: 15, borderRadius: 12, marginTop: 18, alignItems: 'center' },
});
