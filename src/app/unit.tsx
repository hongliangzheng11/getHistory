import { SuiTangGuide } from '../components/SuiTang';
import { Redirect, Link, useLocalSearchParams, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Pill, SectionHeading, useColors } from '../components/AppUI';
import { serif } from '../components/Ink';
import { Bar, Connections } from '../components/Reading';
import { PlaceMap, RelationshipTree } from '../components/UnitGuide';
import { useApp } from '../context/AppContext';
import { findLibraryItem } from '../data/shiji';

import { UnitArt } from '../components/UnitArt';
import { UNITS, unitHref } from '../data/units';
import { HISTORY_SOURCES } from '../data/history';

export default function UnitScreen() {
  const { topic = 'chu', chapter } = useLocalSearchParams<{ topic?: string; chapter?: string }>();
  if (topic === 'tang') return <SuiTangGuide key={chapter ?? 'all'} chapter={chapter} />;
  const unit = UNITS.find((u) => u.id === topic);
  return unit ? <Guide key={unit.id} unit={unit} /> : <Redirect href="/topics" />;
}
function Guide({ unit }: { unit: (typeof UNITS)[number] }) {
  const { leaders: topics, eventIds: unitIds, stages } = unit;
  const { width } = useWindowDimensions();
  const next = UNITS[UNITS.indexOf(unit) + 1];
  const refs = new Set(
    unitIds.flatMap((id) => {
      const item = findLibraryItem(id);
      return item?.type === 'event' ? (item.sourceIds ?? []) : [];
    }),
  );
  const sources = HISTORY_SOURCES.filter((s) => refs.has(s.id))
    .sort((a, b) => Number(b.id.startsWith('unit-')) - Number(a.id.startsWith('unit-')))
    .slice(0, 4);
  const c = useColors();
  const { recentItems } = useApp();
  const [subject, set] = useState(topics[0]);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.background }}>
      <Bar title={unit.title} />
      <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 64 }}>
        <View
          style={{
            minHeight: 190,
            backgroundColor: '#203132',
            borderRadius: 16,
            overflow: 'hidden',
            justifyContent: 'flex-end',
            padding: 17,
          }}
        >
          <UnitArt unit={unit} />
          <Text style={{ color: '#F1D7AC', letterSpacing: 1, fontSize: 12 }}>{unit.range}</Text>
          <Text
            style={{
              color: '#FFF6DF',
              marginTop: 6,
              fontSize: Math.max(18, Math.min(22, Math.floor((width - 88) / unit.question.length))),
              fontWeight: '700',
              fontFamily: serif,
            }}
          >
            {unit.question}
          </Text>
        </View>
        <Text style={{ fontSize: 12, color: c.muted, lineHeight: 21, marginTop: 7 }}>
          {unit.id === 'chu' ? '楚汉军帐示意' : '意境插画'}　·　已浏览{' '}
          {unitIds.filter((id) => recentItems.includes(id)).length} / {unitIds.length} 个事件
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link dismissTo href="/topics" style={{ color: c.accent, fontWeight: '700', lineHeight: 44 }}>
            全部专题　›
          </Link>
          <Link
            href={{ pathname: '/review', params: { topic: unit.id } }}
            style={{ color: c.green, lineHeight: 44, fontWeight: '600' }}
          >
            专题复习　→
          </Link>
        </View>
        <PlaceMap unit={unit} />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginTop: 23, marginBottom: -12 }}
        >
          {topics.map((t) => {
            const p = findLibraryItem('person-' + t);
            return (
              p?.type === 'person' && (
                <Pill key={t} label={p.name} active={t === subject} onPress={() => set(t)} />
              )
            );
          })}
        </ScrollView>
        <RelationshipTree ties={unit.ties} subject={'person-' + subject} />
        {stages.map((stage, i) => (
          <View key={stage.title}>
            <SectionHeading title={'0' + (i + 1) + '　' + stage.title} note={stage.keys.length + ' 个事件'} />
            <Text style={{ fontSize: 14, color: c.muted, lineHeight: 23, marginBottom: 13 }}>
              {stage.note}
            </Text>
            <View style={{ backgroundColor: c.paper, borderRadius: 13, paddingHorizontal: 15 }}>
              {stage.keys.map((key, j) => {
                const e = findLibraryItem('event-' + key);
                return (
                  e?.type === 'event' && (
                    <Link key={key} asChild href={{ pathname: '/detail/[id]', params: { id: e.id } }}>
                      <Pressable
                        style={{
                          paddingVertical: 14,
                          borderTopWidth: j ? 1 : 0,
                          borderColor: c.line,
                          gap: 6,
                        }}
                      >
                        <Text style={{ color: c.green, fontSize: 12 }}>
                          {e.date}
                          {recentItems.includes(e.id) ? '　·　已浏览' : ''}
                        </Text>
                        <Text style={{ color: c.ink, fontWeight: '600', fontSize: 16, lineHeight: 23 }}>
                          {e.title}　›
                        </Text>
                      </Pressable>
                    </Link>
                  )
                );
              })}
            </View>
          </View>
        ))}
        {!!unit.chapters.length && <Connections title="对读《史记》" ids={unit.chapters} />}
        {!!sources.length && (
          <>
            <SectionHeading title="延伸阅读" note="各事件另附出处" />
            {sources.map((s) => (
              <Link
                key={s.id}
                href={s.url as Href}
                style={{ color: c.green, lineHeight: 23, paddingVertical: 10 }}
              >
                {s.title}　↗
              </Link>
            ))}
          </>
        )}
        <Link href={{ pathname: '/review', params: { topic: unit.id } }} asChild>
          <Pressable
            style={{
              marginTop: 20,
              padding: 16,
              alignItems: 'center',
              backgroundColor: c.ink,
              borderRadius: 12,
            }}
          >
            <Text style={{ color: c.paper, fontWeight: '700' }}>开始专题复习　→</Text>
          </Pressable>
        </Link>
        {next && (
          <Link
            push
            href={unitHref(next.id)}
            style={{ textAlign: 'center', color: c.accent, lineHeight: 48 }}
          >
            下一专题　{next.title}　→
          </Link>
        )}
        <Link dismissTo href="/topics" style={{ textAlign: 'center', color: c.green, lineHeight: 46 }}>
          返回全部专题
        </Link>
      </ScrollView>
    </SafeAreaView>
  );
}
