import { EvidenceDetails } from './EvidenceDetails';
import { OriginalFold } from './OriginalFold';
import { auditCaution, readerSourceTitle } from '../data/contentAudit';
import { PersonAvatar } from './PersonPortrait';
import { AppLink as Link } from '../navigation';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { findLibraryItem, nameOf } from '../data/shiji';
import { SectionHeading, useColors } from './AppUI';
import { serif } from './Ink';

import { allTies, type Tie, type Unit } from '../data/units';

import { auditedPersonRelationRows, sharedEvents } from "../data/personRelations";

export function RelationshipTree({ subject, ties }: { subject: string; ties?: Tie[] }) {
  const c = useColors();
  const root = findLibraryItem(subject);
  const isGuide = !!ties && ties !== allTies;
  const branches = auditedPersonRelationRows(subject, isGuide ? ties : undefined);
  const relatedEvents = isGuide ? [] : sharedEvents(subject);
  const [selected, select] = useState<string>('全部');
  const [expanded, expand] = useState(false);
  const [contextOpen, setContextOpen] = useState(false);
  if (!root) return null;
  const groups = Array.from(new Set(branches.map(row => row.category)));
  const filtered = branches.filter(row => selected === '全部' || row.category === selected);
  const visible = expanded ? filtered : filtered.slice(0, 6);
  const tones = [c.green, c.accent, c.gold, c.ink];
  const toggle = (name: string) => { select(name); expand(false); };
  return (
    <View testID="relationship-module" style={{ marginBottom: 12 }}>
      <SectionHeading title="人物关系" note={branches.length ? branches.length + ' 位相关人物' : '暂无直接关系资料'} />
      <View style={[s.tree, { backgroundColor: c.paper, borderColor: c.line }]}>
        {isGuide ? (
          <Link asChild href={{ pathname: '/detail/[id]', params: { id: subject } }}>
            <Pressable style={StyleSheet.flatten([s.parent, { backgroundColor: c.greenSoft }])}>
              {root.type === 'person' && <PersonAvatar person={root} size="relation" label />}
              <Text style={{ color: c.green, fontFamily: serif, fontWeight: '700', fontSize: 18 }}>{nameOf(root)} ›</Text>
            </Pressable>
          </Link>
        ) : (
          <View style={[s.parent, { backgroundColor: c.greenSoft }]}>
            {root.type === 'person' && <PersonAvatar person={root} size="relation" label />}
            <Text style={{ color: c.green, fontFamily: serif, fontWeight: '700', fontSize: 18 }}>{nameOf(root)}</Text>
          </View>
        )}
        {!branches.length && <Text style={{ color: c.muted, lineHeight: 20 }}>暂无可确认的直接关系，不将同一时期或同一事件视为私人关系。</Text>}
        {branches.length > 5 && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {['全部', ...groups].map(name => (
              <Pressable key={name} accessibilityRole="button" accessibilityState={{ selected: selected === name }} onPress={() => toggle(name)}
                style={[s.filter, { backgroundColor: selected === name ? c.greenSoft : c.paperAlt, borderColor: selected === name ? c.green : c.line }]}>
                <Text style={{ color: selected === name ? c.green : c.muted, fontSize: 12 }}>{name}</Text>
              </Pressable>
            ))}
          </View>
        )}
        <View style={{ gap: 8, alignSelf: 'stretch' }}>
          {visible.map(row => {
            const person = findLibraryItem(row.id);
            const color = tones[Math.max(0, groups.indexOf(row.category)) % tones.length];
            if (!person) return null;
            return (
              <Link href={{ pathname: '/detail/[id]', params: { id: row.id } }} key={row.id} asChild>
                <Pressable testID="relationship-node" style={StyleSheet.flatten([s.branch, { borderColor: c.line }])}>
                  {person.type === 'person' ? <PersonAvatar person={person} size="relation" label /> : <View style={{ width: 12, height: 2, backgroundColor: color, borderRadius: 1 }} />}
                  <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
                    <Text style={{ color, fontSize: 12, fontWeight: '700' }}>{row.category}</Text>
                    <Text style={{ color: c.accent, fontWeight: '700', fontSize: 15 }}>{nameOf(person)} ›</Text>
                    <Text style={{ color: c.ink, fontSize: 13, lineHeight: 20 }}>{row.label}</Text>
                    <EvidenceDetails evidence={row.evidence} compact />
                  </View>
                </Pressable>
              </Link>
            );
          })}
        </View>
        {filtered.length > 6 && <Pressable accessibilityRole="button" onPress={() => expand(!expanded)} style={{ padding: 8, minHeight: 44, alignItems: 'center' }}>
          <Text style={{ color: c.green, fontWeight: '700' }}>{expanded ? '收起关系' : '查看更多关系（' + (filtered.length - 6) + '）'}</Text>
        </Pressable>}
        {!isGuide && !!branches.length && <Link href={{ pathname: '/relations', params: { id: subject } }}
          style={{ color: c.green, paddingVertical: 12, fontWeight: '700' }}>按人物查看关系变化　›</Link>}
        {visible.some(row=>row.audit) && <OriginalFold title="关系来龙去脉">
          {visible.filter(row=>row.audit).map(row=>{const audit=row.audit!,person=findLibraryItem(row.id);return <View key={row.id} testID="relation-audit-detail" style={{gap:5,borderTopWidth:1,borderColor:c.line,paddingVertical:8}}>
            <Text style={{color:c.ink,fontWeight:'700',fontSize:14}}>{person&&nameOf(person)} · {row.label}</Text>
            <Text style={{color:c.ink,lineHeight:21,fontSize:13}}>{audit.claim}</Text>
            {auditCaution(audit.disposition)&&<Text style={{color:c.muted,lineHeight:21,fontSize:13}}>{auditCaution(audit.disposition)}：{audit.readerNote??audit.reason}</Text>}
            {[audit.context,audit.change,audit.impact].filter(text=>text&&text!==audit.claim).map((text,i)=><Text key={i} style={{color:c.ink,lineHeight:21,fontSize:13}}>{text}</Text>)}
            {audit.sources.map((source,i)=><Text key={source.url+':'+i} style={{color:c.muted,lineHeight:20,fontSize:12}}>{readerSourceTitle(source.title)} · {source.locator}</Text>)}
          </View>;})}
        </OriginalFold>}
        {!!relatedEvents.length && <View style={{ borderTopWidth: 1, borderColor: c.line, paddingTop: 10, gap: 8 }}>
          <Pressable accessibilityRole="button" accessibilityState={{ expanded: contextOpen }} onPress={() => setContextOpen(!contextOpen)} style={{ minHeight: 44, justifyContent: 'center' }}>
            <Text style={{ color: c.green, fontWeight: '700' }}>{contextOpen ? '收起' : '查看'}同一事件人物线索（{relatedEvents.length}）</Text>
            <Text style={{ color: c.muted, fontSize: 11 }}>同见于一条事件不等于认识、结盟或有直接关系。</Text>
          </Pressable>
          {contextOpen && relatedEvents.map(event => (
            <View key={event.eventId} style={{ gap: 5 }}>
              <Link href={{ pathname: '/detail/[id]', params: { id: event.eventId } }} style={{ color: c.green, fontWeight: '700' }}>{event.title} ›</Link>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {event.people.map(id => {
                  const item = findLibraryItem(id);
                  return item && <Link key={id} href={{ pathname: '/detail/[id]', params: { id } }} asChild>
                    <Pressable style={StyleSheet.flatten([s.filter, { borderColor: c.line, backgroundColor: c.paperAlt }])}><Text style={{ color: c.accent }}>{nameOf(item)} ›</Text></Pressable>
                  </Link>;
                })}
              </View>
            </View>
          ))}
        </View>}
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
    </View>
  );
}
const s = StyleSheet.create({
  tree: { gap: 10, borderWidth: 1, borderRadius: 14, padding: 13, overflow: 'hidden' },
  parent: { borderRadius: 9, padding: 12, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', minHeight: 44, maxWidth: '100%' },
  branch: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 9, padding: 10, minHeight: 49 },
  filter: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 6, minHeight: 44, minWidth: 44, justifyContent: 'center' },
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
