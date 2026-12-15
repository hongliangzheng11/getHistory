import { Link, type Href } from 'expo-router';
import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Svg, { Path, Text as Label } from 'react-native-svg';
import { areas, eras, categories, chronicle } from '../data/suitang/commands';
import { useColors } from './AppUI';
import { serif } from './Ink';
import { findLibraryItem, type Event } from '../data/shiji';

// Regional view centred on the North China Plain. The coastline is simplified
// from Natural Earth 1:50m. Fixed areas allow comparison without implying survey lines.
const sea =
  'M287 331L308 316L282 293L268 290L283 287L306 297L300 284L284 267L269 220L243 206L255 182L266 166L279 164L283 150L319 143L326 133L294 121L281 113L249 134L236 130L238 114L232 104L207 99L201 89L212 71L236 73L252 51L272 42L286 28L306 23L319 32L300 52L294 66L307 66L290 84L311 77L344 57V331Z';
export function TangCommands({ year, onCompare }: { year?: string; onCompare: () => void }) {
  const c = useColors();
  const initial = eras.findIndex((e) => String(e.year) === year);
  const [step, change] = useState(initial >= 0 ? initial : 3);
  const [region, locate] = useState(eras[step].focus);
  const [track, lock] = useState(false);
  const current = eras[step];
  const area = areas[region];
  const [status, mark, detail, slug] = current.entries[region];
  const event = findLibraryItem('event-' + slug) as Event;
  const previous = eras[step - 1];
  const changed = current.entries
    .map((entry, i) =>
      previous && entry[0] !== previous.entries[i][0] && entry[0] !== 3 && previous.entries[i][0] !== 3
        ? areas[i].name
        : null,
    )
    .filter(Boolean);
  function jump(i: number, stay = track) {
    change(i);
    if (!stay) locate(eras[i].focus);
  }
  return (
    <View style={{ gap: 11 }}>
      <View style={s.row}>
        {eras.map((e, i) => (
          <Pressable
            key={e.year}
            accessibilityRole="button"
            accessibilityLabel={e.year + '年 ' + e.title}
            accessibilityState={{ selected: i === step }}
            onPress={() => jump(i)}
            style={{
              flex: 1,
              minHeight: 44,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 10,
              backgroundColor: step === i ? c.green : c.paper,
            }}
          >
            <Text style={{ fontSize: 13, fontWeight: '700', color: step === i ? c.background : c.ink }}>
              {e.year}
            </Text>
          </Pressable>
        ))}
      </View>
      <Text style={[s.heading, { color: c.ink }]}>
        {current.year} 年　{current.title}
      </Text>
      <View style={{ borderRadius: 14, overflow: 'hidden', backgroundColor: c.paper }}>
        <View style={{ backgroundColor: '#f2ebd9', width: '100%', aspectRatio: 344 / 319 }}>
          <Svg width="100%" height="100%" viewBox="0 0 344 319">
            <Path fill="#b9d6d5" d={sea} />
            <Path d="M18 11L12 29L18 25L24 29Z" fill="#536457" />
            <Label x={12} y={43} fontSize={12} fill="#536457">
              北
            </Label>
            <Label x={252} y={96} fontSize={12} fill="#426968">
              渤 海
            </Label>
            <Label x={297} y={222} fontSize={12} fill="#426968">
              黄 海
            </Label>
            {areas.map((a, i) => {
              const type = categories[current.entries[i][0]];
              return (
                <Path
                  key={a.name}
                  d={a.path}
                  fill={type.fill}
                  stroke={i === region ? '#45322a' : '#aa997c'}
                  strokeLinejoin="round"
                  strokeWidth={i === region ? 2.4 : 0.85}
                  strokeDasharray={i === region ? undefined : '4 2'}
                />
              );
            })}
            {step >= 3 && (
              <Path
                d="M205 134L216 163L185 195 M216 163L253 174"
                fill="none"
                stroke="#6D809C"
                strokeWidth={1.4}
                strokeDasharray="4 2"
              />
            )}
            <Label x={223} y={297} fill="#6e6149" fontSize={11}>
              势力示意 · 局部
            </Label>
          </Svg>
          {areas.map((a, i) => {
            const [state, leader] = current.entries[i],
              active = i === region;
            return (
              <Pressable
                key={a.name}
                accessibilityRole="button"
                accessibilityLabel={a.name + ' ' + categories[state].name + ' ' + leader}
                accessibilityState={{ selected: active }}
                onPress={() => {
                  locate(i);
                  lock(true);
                }}
                style={{
                  position: 'absolute',
                  left: ((a.x / 344) * 100 + '%') as `${number}%`,
                  top: ((a.y / 319) * 100 + '%') as `${number}%`,
                  width: 60,
                  height: 44,
                  marginLeft: -30,
                  marginTop: -22,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <View
                  style={{
                    borderRadius: 7,
                    backgroundColor: active ? '#39362d' : '#fffaf0eb',
                    paddingHorizontal: 6,
                    paddingVertical: 3,
                    alignItems: 'center',
                  }}
                >
                  <Text
                    maxFontSizeMultiplier={1.08}
                    style={{
                      fontSize: 13,
                      lineHeight: 17,
                      color: active ? '#fffaf0' : categories[state].ink,
                      fontWeight: '700',
                    }}
                  >
                    {a.name}
                  </Text>
                  {!!leader && (
                    <Text
                      maxFontSizeMultiplier={1.08}
                      style={{ fontSize: 11, lineHeight: 15, color: active ? '#f3dbaf' : '#574933' }}
                    >
                      {leader}
                    </Text>
                  )}
                </View>
              </Pressable>
            );
          })}
        </View>
        <View style={{ flexDirection: 'row', gap: 10, padding: 11, flexWrap: 'wrap' }}>
          {categories.map((type, i) =>
            i === 4 && current.year !== 904 ? null : (
              <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <View style={{ width: 11, height: 11, borderRadius: 3, backgroundColor: type.fill }} />
                <Text style={{ color: c.muted, fontSize: 11 }}>{type.name}</Text>
              </View>
            ),
          )}
        </View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ color: c.muted, fontSize: 12 }}>色块示意势力重心，非精确镇界</Text>
        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: track }}
          onPress={() => lock(!track)}
          style={{
            paddingVertical: 13,
            paddingHorizontal: 8,
            borderRadius: 10,
            backgroundColor: track ? c.green : c.greenSoft,
          }}
        >
          <Text style={{ fontWeight: '600', fontSize: 12, color: track ? c.background : c.green }}>
            {track ? '✓ 追踪' : '追踪'}
            {area.name}
          </Text>
        </Pressable>
      </View>
      <View style={{ backgroundColor: c.paper, gap: 7, borderRadius: 15, padding: 14 }}>
        <Text style={{ fontSize: 13, fontWeight: '600', color: c.accent }}>
          {area.name}　·　{categories[status].name}
          {mark ? '　·　' + mark : ''}
        </Text>
        <Text style={{ fontSize: 13, color: c.muted }}>{area.seat}</Text>
        <Text selectable style={[s.body, { color: c.ink }]}>
          {detail}
        </Text>
        {status !== 3 && (
          <Link
            style={[s.link, { color: c.green }]}
            href={{ pathname: '/detail/[id]', params: { id: event.id } }}
          >
            关联阅读 · {event.title}　›
          </Link>
        )}
      </View>
      <Text style={[s.heading, { color: c.ink }]}>{area.name}的变迁</Text>
      <Text style={{ fontSize: 13, lineHeight: 21, color: c.muted }}>
        点地图可固定一地，再点年份对照。关闭追踪后，换年时会转到当年重点。
      </Text>
      {eras.map((e, i) => {
        const [state, who] = e.entries[region];
        if (state === 3) return null;
        return (
          <Pressable
            key={e.year}
            accessibilityRole="button"
            accessibilityLabel={area.name + '沿革 ' + e.year}
            onPress={() => {
              lock(true);
              jump(i, true);
              onCompare();
            }}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              paddingHorizontal: 12,
              borderRadius: 10,
              minHeight: 46,
              backgroundColor: i === step ? c.greenSoft : c.paper,
            }}
          >
            <View
              style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: categories[state].fill }}
            />
            <Text style={{ color: c.ink, fontWeight: '600' }}>{e.year}</Text>
            <Text style={{ flex: 1, color: c.ink }}>{who}</Text>
            <Text style={{ fontSize: 12, color: c.muted }}>
              {categories[state].name}　{i === step ? '●' : '›'}
            </Text>
          </Pressable>
        );
      })}
      <Text style={[s.heading, { color: c.ink }]}>{current.year} 年全局</Text>
      {changed.length > 0 && (
        <Text style={{ color: c.accent, fontSize: 13, lineHeight: 22 }}>
          对照{previous.year}年，{changed.join('、')}的类别有变化。
        </Text>
      )}
      <Text selectable style={[s.body, { color: c.ink }]}>
        {current.summary}
      </Text>
      <Text style={{ fontSize: 13, color: c.muted, lineHeight: 22 }}>
        以主帅任用与军政自主程度为线索。“地方自掌”也可能获唐廷授官。“分镇治理”指原辖地已拆分。地名沿用常见称谓，分区便于跨年对读，未标示的区域不作推断。
      </Text>
      <View style={{ gap: 6, flexDirection: 'row', flexWrap: 'wrap' }}>
        {current.volumes.map((v) => (
          <Link key={v} style={[s.link, { color: c.green }]} href={chronicle(v) as Href}>
            《资治通鉴》卷{v} ↗
          </Link>
        ))}
      </View>
      <Link style={[s.link, { color: c.green }]} href={'https://zh.wikisource.org/wiki/新唐書/卷066' as Href}>
        《新唐书》方镇表二 · 对照河朔诸镇 ↗
      </Link>
      <Link
        push
        style={[s.link, { color: c.accent }]}
        href={{
          pathname: '/unit',
          params: { topic: 'tang', view: 'territory', year: step === 5 ? 'late' : '820' },
        }}
      >
        查看{step === 5 ? '唐末群雄' : '820年方镇'}全图　›
      </Link>
    </View>
  );
}
const s = StyleSheet.create({
  row: { flexDirection: 'row', gap: 4 },
  heading: { fontFamily: serif, fontSize: 18, fontWeight: '700', lineHeight: 26 },
  body: { fontSize: 15, lineHeight: 25 },
  link: { fontWeight: '600', paddingVertical: 12, fontSize: 14, lineHeight: 22 },
});
