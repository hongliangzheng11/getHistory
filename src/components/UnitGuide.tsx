import { Link } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { findLibraryItem, nameOf } from '../data/shiji';
import { SectionHeading, useColors } from './AppUI';
import { serif } from './Ink';

import { allTies, type Tie, type Unit } from '../data/units';

export function RelationshipTree({ subject, ties = allTies }: { subject: string; ties?: Tie[] }) {
  const c = useColors();
  const root = findLibraryItem(subject);
  const key = subject.replace(/^person-/, '');
  const isGuide = ties !== allTies;
  const branches = ties.flatMap(([a, b, from, to]) => (a === key ? [[b, from]] : b === key ? [[a, to]] : []));
  if (!root || !branches.length) return null;
  return (
    <View>
      <SectionHeading title="人物关系" note="点姓名看生平" />
      <View style={[s.tree, { backgroundColor: c.paper, borderColor: c.line }]}>
        {isGuide ? (
          <Link asChild href={{ pathname: '/detail/[id]', params: { id: subject } }}>
            <Pressable
              style={StyleSheet.flatten([
                s.parent,
                { backgroundColor: c.greenSoft, minHeight: 44, justifyContent: 'center' },
              ])}
            >
              <Text
                style={{
                  color: c.green,
                  fontWeight: '700',
                  fontFamily: serif,
                  fontSize: nameOf(root).length > 4 ? 14 : 17,
                }}
              >
                {nameOf(root)}
              </Text>
            </Pressable>
          </Link>
        ) : (
          <View style={[s.parent, { backgroundColor: c.greenSoft }]}>
            <Text style={{ color: c.green, fontWeight: '700', fontFamily: serif, fontSize: 18 }}>
              {nameOf(root)}
            </Text>
          </View>
        )}
        <View style={{ flex: 1 }}>
          {branches.map(([id, relation], i) => {
            const person = findLibraryItem('person-' + id);
            return (
              person && (
                <Link href={{ pathname: '/detail/[id]', params: { id: person.id } }} key={id} asChild>
                  <Pressable style={s.branch}>
                    <View style={{ width: 15, alignSelf: 'stretch' }}>
                      <View
                        style={{
                          height: '50%',
                          borderLeftWidth: i ? 1 : 0,
                          borderBottomWidth: 1,
                          borderColor: c.line,
                        }}
                      />
                      <View
                        style={{
                          height: '50%',
                          borderLeftWidth: i < branches.length - 1 ? 1 : 0,
                          borderColor: c.line,
                        }}
                      />
                    </View>
                    <Text style={[s.relation, { color: c.muted }]}>{relation}</Text>
                    <Text style={{ color: c.accent, fontWeight: '600', maxWidth: 84 }}>
                      {nameOf(person)} ›
                    </Text>
                  </Pressable>
                </Link>
              )
            );
          })}
        </View>
      </View>
    </View>
  );
}

export function PlaceMap({ unit }: { unit: Unit }) {
  const { places } = unit;
  const chu = unit.id === 'chu';
  const c = useColors();
  const [selected, set] = useState(0);
  const [place, , , id, note] = places[selected];
  const event = findLibraryItem('event-' + id);
  return (
    <View>
      <SectionHeading title={chu ? '楚汉地名图' : '地名图'} note="点选地点查看事件" />
      <View style={[s.map, { backgroundColor: c.greenSoft }]}>
        <Svg
          style={StyleSheet.absoluteFill}
          width="100%"
          height="100%"
          viewBox="0 0 320 210"
          preserveAspectRatio="none"
        >
          {[30, 75, 120, 165].map((y) => (
            <Path key={y} d={'M0 ' + y + 'h320'} stroke={c.green} strokeDasharray="2 5" opacity=".25" />
          ))}
          {[30, 75, 120, 165, 210, 255, 300].map((x) => (
            <Path key={x} d={'M' + x + ' 0v210'} stroke={c.green} strokeDasharray="2 5" opacity=".25" />
          ))}
          {chu && (
            <>
              <Path
                d="M0 130L17 109 26 115 37 105 47 116 54 111 71 123 94 117 105 123 111 119 139 127 112 132 76 131 52 135 28 126 0 144Z"
                fill={c.green}
                opacity=".25"
              />
              <Path
                d="M102 0l11 20 10-4 12 14 12 2 14 16 13-3 11 17-2-28-20-11-6-13-11 2-6-12"
                fill={c.green}
                opacity=".18"
              />
            </>
          )}
        </Svg>
        <Text style={{ position: 'absolute', left: 14, top: 11, color: c.green, fontSize: 12 }}>↑ 北</Text>
        {chu && (
          <Text
            style={{
              position: 'absolute',
              left: '18%',
              top: '65%',
              color: c.green,
              fontSize: 11,
              letterSpacing: 7,
            }}
          >
            秦岭
          </Text>
        )}
        {places.map(([label, x, y], i) => (
          <Pressable
            key={label}
            accessibilityRole="button"
            accessibilityState={{ selected: i === selected }}
            onPress={() => set(i)}
            style={[s.pin, { left: (x + '%') as `${number}%`, top: (y + '%') as `${number}%` }]}
          >
            <Text
              style={[
                s.location,
                {
                  color: i === selected ? c.paper : c.ink,
                  backgroundColor: i === selected ? c.accent : c.paper,
                },
              ]}
            >
              {label}
            </Text>
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: c.accent, marginTop: 3 }} />
          </Pressable>
        ))}
      </View>
      <Text style={{ fontSize: 11, color: c.muted, marginTop: 7 }}>
        按大致方位示意，距离不等比，未绘疆界。
      </Text>
      {event && (
        <Link key={id} asChild href={{ pathname: '/detail/[id]', params: { id: event.id } }}>
          <Pressable style={StyleSheet.flatten([s.place, { backgroundColor: c.paper }])}>
            <Text style={{ fontWeight: '700', color: c.accent }}>
              {place}　·　{nameOf(event)}　→
            </Text>
            <Text style={{ lineHeight: 23, color: c.ink }}>{note}</Text>
          </Pressable>
        </Link>
      )}
      {id === 'gaixia' && (
        <Link
          style={{ color: c.green, lineHeight: 40 }}
          href="https://www.guzhen.gov.cn/zjgz/gzgk/gjjs/gxyz/"
        >
          地名参考 · 固镇县垓下遗址 ↗
        </Link>
      )}
    </View>
  );
}
const s = StyleSheet.create({
  tree: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 14, padding: 13 },
  parent: { borderRadius: 9, padding: 9, maxWidth: 91 },
  branch: { flexDirection: 'row', alignItems: 'center', minHeight: 49 },
  relation: { fontSize: 12, padding: 6, lineHeight: 18, flex: 1 },
  map: { height: 236, borderRadius: 16, overflow: 'hidden' },
  pin: {
    position: 'absolute',
    width: 62,
    height: 46,
    marginLeft: -31,
    marginTop: -23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  location: {
    fontSize: 13,
    paddingVertical: 5,
    paddingHorizontal: 5,
    borderRadius: 7,
    overflow: 'hidden',
    fontWeight: '600',
  },
  place: { padding: 16, borderRadius: 14, marginTop: 12, gap: 8 },
});
