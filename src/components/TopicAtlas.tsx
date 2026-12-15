import { useMemo, useState } from 'react';
import { Link } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import Svg, { Path, Line, Circle, Text as Label } from 'react-native-svg';
import { type Unit } from '../data/units';
import { topicCoordinates, topicFrames } from '../data/topics/atlas';
import { coasts, rivers } from '../data/topics/geography';
import { findLibraryItem } from '../data/shiji';
import { useColors } from './AppUI';

export function TopicAtlas({ unit, anchor }: { unit: Unit; anchor?: string }) {
  const c = useColors(),
    frames = topicFrames[unit.id];
  const [date, choose] = useState(() =>
    Math.max(
      0,
      frames.findIndex((f) => f.spots.some(([, e]) => e === anchor)),
    ),
  );
  const [selected, select] = useState(() =>
    Math.max(
      0,
      frames[date].spots.findIndex(([, e]) => e === anchor),
    ),
  );
  const [zoom, setZoom] = useState(1);
  const frame = frames[date],
    coordinates = topicCoordinates[unit.id],
    [place, slug] = frame.spots[selected];
  const geometry = useMemo(() => {
    const points = Object.values(coordinates),
      xs = points.map((p) => p[0]),
      ys = points.map((p) => p[1]);
    const center = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
    const k = Math.cos((center[1] * Math.PI) / 180),
      spanX = Math.max(4, (Math.max(...xs) - Math.min(...xs)) * k),
      spanY = Math.max(4, Math.max(...ys) - Math.min(...ys));
    const scale = Math.min(270 / spanX, 210 / spanY);
    const project = ([x, y]: number[]) => [170 + (x - center[0]) * k * scale, 140 - (y - center[1]) * scale];
    const path = (lines: number[][][]) =>
      lines
        .filter((l) =>
          l.some((p) => {
            const [x, y] = project(p);
            return x > -50 && x < 390 && y > -50 && y < 330;
          }),
        )
        .map(
          (l) =>
            'M' +
            l
              .map((p) =>
                project(p)
                  .map((n) => n.toFixed(1))
                  .join(' '),
              )
              .join('L'),
        )
        .join('');
    return { project, coast: path(coasts), water: path(rivers) };
  }, [coordinates]);
  const focus = geometry.project(coordinates[place]),
    w = 340 / zoom,
    h = 280 / zoom;
  const origin =
    zoom === 1
      ? [0, 0]
      : [Math.max(0, Math.min(340 - w, focus[0] - w / 2)), Math.max(0, Math.min(280 - h, focus[1] - h / 2))];
  const pins: { x: number; y: number; tx: number; ty: number; name: string; event: string }[] = [];
  for (const [name, event] of frame.spots) {
    const p = geometry.project(coordinates[name]),
      x = (p[0] - origin[0]) * zoom,
      y = (p[1] - origin[1]) * zoom;
    const options = [
      [0, -23],
      [0, 25],
      [42, -14],
      [-42, -14],
      [45, 29],
      [-45, 29],
      [0, -52],
      [0, 54],
    ];
    const [dx, dy] = options.find(([a, b]) => {
      const tx = x + a,
        ty = y + b;
      return (
        tx > 28 &&
        tx < 312 &&
        ty > 20 &&
        ty < 260 &&
        !pins.some((q) => Math.abs(q.tx - tx) < 66 && Math.abs(q.ty - ty) < 39)
      );
    }) ?? [0, -23];
    pins.push({ x, y, tx: x + dx, ty: y + dy, name, event });
  }
  const item = findLibraryItem('event-' + slug),
    note = unit.places.find((p) => p[0] === place)?.[4];
  return (
    <View style={{ gap: 12 }}>
      <Text style={{ color: c.ink, fontSize: 21, fontWeight: '700' }}>中文事件地名图</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {frames.map((f, i) => (
          <Pressable
            key={f.date}
            accessibilityRole="button"
            accessibilityLabel={f.date + ' ' + f.title}
            accessibilityState={{ selected: date === i }}
            onPress={() => {
              choose(i);
              select(0);
              setZoom(1);
            }}
            style={{
              flexGrow: 1,
              minWidth: '29%',
              minHeight: 56,
              justifyContent: 'center',
              borderRadius: 11,
              padding: 8,
              backgroundColor: date === i ? c.green : c.paper,
            }}
          >
            <Text style={{ color: date === i ? c.background : c.ink, fontWeight: '700', fontSize: 13 }}>
              {f.date}
            </Text>
            <Text style={{ color: date === i ? c.background : c.muted, lineHeight: 18, fontSize: 11 }}>
              {f.title}
            </Text>
          </Pressable>
        ))}
      </View>
      <View style={{ backgroundColor: c.paper, borderRadius: 14, overflow: 'hidden' }}>
        <View style={{ aspectRatio: 340 / 280, overflow: 'hidden', backgroundColor: '#EEE7D5' }}>
          <Svg width="100%" height="100%" viewBox="0 0 340 280">
            <Svg x={0} y={0} width={340} height={280} viewBox={origin.join(' ') + ' ' + w + ' ' + h}>
              <Path d={geometry.coast} stroke="#659DA1" strokeWidth={1.2 / zoom} fill="none" />
              <Path d={geometry.water} stroke="#91B2B2" strokeWidth={0.7 / zoom} fill="none" />
            </Svg>
            <Label x={18} y={26} fontSize={13} fill="#37544E">
              ↑ 北
            </Label>
            {zoom === 1 &&
              Object.entries(coordinates)
                .filter(([name]) => !frame.spots.some(([n]) => n === name))
                .map(([name, point]) => {
                  const [x, y] = geometry.project(point);
                  return (
                    <Svg key={name}>
                      <Circle cx={x} cy={y} r={2.4} fill="#898D7E" />
                      <Label x={x + 5} y={y - 6} fontSize={10} fill="#85846D">
                        {name}
                      </Label>
                    </Svg>
                  );
                })}
            {pins.map((p, i) => (
              <Svg key={p.name}>
                <Line
                  x1={p.x}
                  y1={p.y}
                  x2={p.tx}
                  y2={p.ty}
                  stroke={i === selected ? '#A0442B' : '#62776A'}
                  strokeWidth={1}
                />
                <Circle cx={p.x} cy={p.y} r={4} fill={i === selected ? '#A0442B' : '#45675B'} />
              </Svg>
            ))}
            <Label x={165} y={267} fontSize={10} fill="#77715F">
              现代地理定位 · 未绘古代疆界
            </Label>
          </Svg>
          {pins.map((p, i) => (
            <Pressable
              key={p.name}
              accessibilityRole="button"
              accessibilityLabel={'地图地点 ' + p.name}
              accessibilityState={{ selected: selected === i }}
              onPress={() => select(i)}
              style={{
                position: 'absolute',
                left: ((p.tx / 340) * 100 + '%') as `${number}%`,
                top: ((p.ty / 280) * 100 + '%') as `${number}%`,
                width: 66,
                height: 44,
                transform: [{ translateX: -33 }, { translateY: -22 }],
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text
                style={{
                  color: selected === i ? '#FFF8E8' : '#29453C',
                  fontSize: 13,
                  fontWeight: '700',
                  backgroundColor: selected === i ? '#9B422E' : '#FFFAEF',
                  borderRadius: 6,
                  padding: 5,
                  overflow: 'hidden',
                }}
              >
                {p.name}
              </Text>
            </Pressable>
          ))}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="缩小地名图"
            disabled={zoom === 1}
            onPress={() => setZoom(zoom - 1)}
            style={{ minWidth: 44, minHeight: 44, justifyContent: 'center', alignItems: 'center' }}
          >
            <Text style={{ color: c.green, fontSize: 24, opacity: zoom === 1 ? 0.3 : 1 }}>−</Text>
          </Pressable>
          <Text style={{ color: c.ink }}>{zoom}×</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="放大地名图"
            disabled={zoom === 3}
            onPress={() => setZoom(zoom + 1)}
            style={{ minWidth: 44, minHeight: 44, justifyContent: 'center', alignItems: 'center' }}
          >
            <Text style={{ color: c.green, fontSize: 22 }}>＋</Text>
          </Pressable>
          <Text style={{ color: c.muted, fontSize: 11, flex: 1 }}>围绕所选地点放大</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => setZoom(1)}
            style={{ minHeight: 44, justifyContent: 'center' }}
          >
            <Text style={{ color: c.green, fontWeight: '700' }}>全图</Text>
          </Pressable>
        </View>
      </View>
      <Text style={{ color: c.muted, lineHeight: 22, fontSize: 13 }}>{frame.note}</Text>
      <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
        {frame.spots.map(([n], i) => (
          <Pressable
            key={n}
            accessibilityRole="button"
            accessibilityLabel={'选择地点 ' + n}
            accessibilityState={{ selected: selected === i }}
            onPress={() => select(i)}
            style={{
              padding: 11,
              minHeight: 44,
              backgroundColor: selected === i ? c.green : c.paper,
              borderRadius: 9,
            }}
          >
            <Text style={{ color: selected === i ? c.background : c.ink }}>{n}</Text>
          </Pressable>
        ))}
      </View>
      <View style={{ padding: 15, borderRadius: 12, backgroundColor: c.paper, gap: 8 }}>
        <Text style={{ color: c.accent, fontSize: 17, fontWeight: '700' }}>{place}</Text>
        <Text style={{ color: c.ink, lineHeight: 25 }}>{note}</Text>
        {item?.type === 'event' && (
          <Link
            href={{ pathname: '/detail/[id]', params: { id: item.id } }}
            style={{ color: c.green, lineHeight: 24, paddingVertical: 10, fontWeight: '600' }}
          >
            {item.date}　{item.title}　›
          </Link>
        )}
      </View>
      <Text style={{ fontSize: 11, color: c.muted, lineHeight: 19 }}>
        海岸与部分河流采用 Natural Earth
        公有领域数据，表示现代地理参照。未将现代黄河下游河道当作古河道；古地名均为近似定位。
      </Text>
    </View>
  );
}
