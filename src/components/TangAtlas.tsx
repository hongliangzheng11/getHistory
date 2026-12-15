import { Link, type Href } from 'expo-router';
import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Svg, { Path, Circle, Line, Polygon, Text as Label } from 'react-native-svg';
import { cities, frames, project, powers } from '../data/suitang/atlas';
import { sea, rivers } from '../data/suitang/water';
import { HISTORY_SOURCES } from '../data/history';
import { findLibraryItem, type Event } from '../data/shiji';
import { useColors } from './AppUI';
import { serif } from './Ink';

const colors = ['#94412B', '#265A51', '#654A86'];
function routePath(stops: string[], i: number) {
  const points = stops.map(project);
  return <RouteArrows key={i} points={points} color={colors[i]} />;
}
function RouteArrows({ points, color }: { points: number[][]; color: string }) {
  return (
    <>
      <Path
        d={'M' + points.map((p) => p.join(' ')).join('L')}
        stroke={color}
        strokeWidth={2.1}
        fill="none"
        strokeDasharray="5 3"
      />
      {points.slice(1).map(([x, y], i) => {
        const [a, b] = points[i];
        if (Math.hypot(x - a, y - b) < 14) return null;
        const angle = (Math.atan2(y - b, x - a) * 180) / Math.PI;
        return (
          <Polygon
            key={i}
            points="-5,-4 5,0 -5,4"
            fill={color}
            transform={
              'translate(' + (a + (x - a) * 0.59) + ' ' + (b + (y - b) * 0.59) + ') rotate(' + angle + ')'
            }
          />
        );
      })}
    </>
  );
}
export function TangAtlas({ year, anchor }: { year?: string; anchor?: string }) {
  const c = useColors();
  const [date, select] = useState(() => frames.find((f) => String(f.year) === year) ?? frames[0]);
  const [active, choose] = useState(() =>
    Math.max(
      0,
      date.pins.findIndex((p) => p[3] === anchor),
    ),
  );
  const [annotate, setAnnotate] = useState(true);
  const [city, , , slug, note] = date.pins[active];
  const item = findLibraryItem('event-' + slug) as Event;
  const src = HISTORY_SOURCES.find((s) => s.id === date.source)!;
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={[s.title, { color: c.ink }]}>山河与时局</Text>
        <Pressable
          onPress={() => setAnnotate(!annotate)}
          accessibilityRole="button"
          accessibilityState={{ selected: annotate }}
          style={{ paddingVertical: 12 }}
        >
          <Text style={{ fontWeight: '600', color: c.green }}>{annotate ? '隐藏注记' : '显示注记'}</Text>
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row', gap: 5, flexWrap: 'wrap' }}>
        {frames.map((f) => (
          <Pressable
            key={f.year}
            accessibilityRole="button"
            accessibilityLabel={f.year + '年 ' + f.title}
            accessibilityState={{ selected: f === date }}
            onPress={() => {
              select(f);
              choose(0);
            }}
            style={{
              minWidth: '17%',
              flexGrow: 1,
              minHeight: 42,
              justifyContent: 'center',
              alignItems: 'center',
              borderRadius: 10,
              backgroundColor: f === date ? c.green : c.paper,
            }}
          >
            <Text style={{ color: f === date ? c.background : c.ink, fontWeight: '600' }}>{f.year}</Text>
          </Pressable>
        ))}
      </View>
      <View style={{ borderRadius: 15, overflow: 'hidden', backgroundColor: c.paper }}>
        <Text style={[s.title, { color: c.ink, padding: 14 }]}>
          {date.year} 年　{date.title}
        </Text>
        <View
          style={{ aspectRatio: 340 / 282, width: '100%', backgroundColor: '#EDE6D3', overflow: 'hidden' }}
        >
          <Svg width="100%" height="100%" viewBox="0 0 340 282">
            <Path fill="#B3CDCA" d={sea} />
            <Path fill="none" strokeWidth={1.55} stroke="#80ACA9" strokeLinejoin="round" d={rivers} />
            <Path d="M24 12L18 31L24 27L30 31Z" fill="#485C52" />
            <Label x={18} y={46} fill="#485C52" fontSize={12}>
              北
            </Label>
            <Label x={46} y={128} fill="#447C7D" fontSize={11}>
              黄河
            </Label>
            <Label x={137} y={258} fill="#447C7D" fontSize={11}>
              长江
            </Label>
            <Label x={310} y={136} fill="#426968" fontSize={11}>
              黄
            </Label>
            <Label x={310} y={151} fill="#426968" fontSize={11}>
              海
            </Label>
            {date.routes.map(routePath)}
            {date.pins.map(([key, dx, dy], i) => {
              const [x, y] = project(key);
              return <SvgPin key={key} x={x} y={y} dx={dx} dy={dy} chosen={active === i} />;
            })}
          </Svg>
          {date.pins.map(([key, dx, dy], i) => {
            const [x, y] = project(key);
            return (
              <Pressable
                key={key}
                accessibilityRole="button"
                accessibilityLabel={key}
                accessibilityState={{ selected: active === i }}
                onPress={() => choose(i)}
                style={{
                  position: 'absolute',
                  width: 54,
                  height: 44,
                  marginLeft: -27,
                  marginTop: -22,
                  justifyContent: 'center',
                  alignItems: 'center',
                  left: (((x + dx) * 100) / 340 + '%') as `${number}%`,
                  top: (((y + dy) * 100) / 282 + '%') as `${number}%`,
                }}
              >
                <Text
                  maxFontSizeMultiplier={1.15}
                  style={{
                    overflow: 'hidden',
                    borderRadius: 7,
                    color: active === i ? '#FFF7E5' : '#233F38',
                    backgroundColor: active === i ? '#973E29' : '#FFF9EA',
                    fontSize: 13,
                    fontWeight: 'bold',
                    paddingVertical: 4,
                    paddingHorizontal: 5,
                    textAlign: 'center',
                    lineHeight: 17,
                  }}
                >
                  {key}
                  {annotate && (
                    <Text style={{ fontSize: 11, fontWeight: '400', lineHeight: 14 }}>
                      {'\n'}
                      {powers[date.year][key]}
                    </Text>
                  )}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <View style={{ padding: 14, gap: 6 }}>
          <Text style={{ color: c.accent, fontWeight: '700' }}>
            {city}　·　{cities[city][2]}
          </Text>
          <Text style={[s.body, { color: c.ink }]}>{note}</Text>
          <Link
            href={{ pathname: '/detail/[id]', params: { id: item.id } }}
            style={{ paddingVertical: 11, color: c.green, fontWeight: '600', lineHeight: 22 }}
          >
            {item.date}　{item.title}　›
          </Link>
        </View>
      </View>
      <Text style={[s.body, { color: c.ink }]}>{date.note}</Text>
      {date.routes.map((route, i) => (
        <Text key={i} style={{ color: c.muted, fontSize: 13 }}>
          {'路线 ' + (i + 1) + '　' + route.join(' → ')}
        </Text>
      ))}
      <Text style={{ fontSize: 12, lineHeight: 20, color: c.muted }}>
        点地名查看相关事件。注记为相关人物或事件线索。仅示局部城市和大致方向，虚线不表示实际道路或疆界。海岸与部分河流用现代地形定位，略去黄河多次改道的下游段。
      </Text>
      <Link href={src.url as Href} style={{ color: c.green, lineHeight: 24, paddingVertical: 9 }}>
        核对史料 · {src.title} ↗
      </Link>
      <Link
        href={'https://www.naturalearthdata.com/downloads/50m-physical-vectors/' as Href}
        style={{ color: c.green, paddingVertical: 9 }}
      >
        地理底图 · Natural Earth 1:50m ↗
      </Link>
    </View>
  );
}
function SvgPin({ x, y, dx, dy, chosen }: { x: number; y: number; dx: number; dy: number; chosen: boolean }) {
  const color = chosen ? '#973E29' : '#254939';
  return (
    <>
      <Line x1={x} y1={y} x2={x + dx} y2={y + dy} stroke={color} strokeWidth={1} />
      {chosen && <Circle cx={x} cy={y} r={10} fill={color} opacity={0.18} />}
      <Circle cx={x} cy={y} r={chosen ? 5 : 3.2} fill={color} stroke="#FFF7E5" strokeWidth={1.2} />
    </>
  );
}
const s = StyleSheet.create({
  title: { fontSize: 18, lineHeight: 26, fontFamily: serif, fontWeight: '700' },
  body: { fontSize: 15, lineHeight: 25 },
});
