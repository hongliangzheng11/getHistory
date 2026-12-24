import { useMemo, useState } from 'react';
import { AppLink as Link } from '../navigation';
import { Pressable, Text, View } from 'react-native';
import Svg, { Path, Line, Circle, Text as Label } from 'react-native-svg';
import { type Unit } from '../data/units';
import { topicCoordinates, topicFrames } from '../data/topics/atlas';
import { maritimeCoasts } from '../data/topics/maritimeGeography';
import { coasts, rivers } from '../data/topics/geography';
import { findLibraryItem } from '../data/shiji';
import { expansionMapPhase } from '../data/eraExpansionMaps';
import { statesFrames } from '../data/ancientAtlas';
import { statesExpansionFrames } from '../data/zhouStatesAtlas';
import { atlasSelection } from '../data/topics/atlasSelection';
import { useColors } from './AppUI';

export function TopicAtlas({ unit, anchor }: { unit: Unit; anchor?: string }) {
  const c = useColors(),
    frames = topicFrames[unit.id];
  const anchoredEvent = anchor ? findLibraryItem('event-' + anchor) : undefined;
  const initial = atlasSelection(unit.id, frames, anchor, anchoredEvent?.type === 'event' ? anchoredEvent.date : undefined);
  const [date, choose] = useState(initial.index);
  const [selected, select] = useState(initial.pin);
  const [showBackground, setShowBackground] = useState(false);
  const [zoom, setZoom] = useState(1);
  const frame = frames[date],
    coordinates = topicCoordinates[unit.id],
    [place, slug, context] = frame.spots[selected];
  // In a regional sequence, fit the active places instead of crowding nearby cities on a country-wide map.
  const division = unit.id === 'division';
  const song = unit.id === 'song';
  const empire = unit.id === 'empire';
  const qing = unit.id === 'qing';
  const modern = unit.id === 'modern';
  const states = unit.id === 'states';
  const han = unit.id === 'han';
  const chu = unit.id === 'chu';
  const tang = unit.id === 'tang';
  const regional = tang || states || han || chu || unit.id === 'three' || division || song || empire || qing || modern;
  const phaseOf = (year: string) => {
    const addition=expansionMapPhase(unit.id,year);
    if(addition!==undefined)return addition;
    if (states || han || chu) {
      if(states){
        const extra=statesExpansionFrames.find(item=>item.frame.date===year);
        if(extra) return extra.phase;
        const oldIndex=statesFrames.findIndex(frame=>frame.date===year);
        return oldIndex<6?0:oldIndex<12?1:2;
      }
      const index = frames.findIndex(frame => frame.date === year);
      if (chu) return index < 5 ? 0 : index < 9 ? 1 : 2;
      return index < 4 ? 0 : index < 12 ? 1 : 2;
    }
    const start = Number.parseInt(year, 10);
    if (tang) return start < 604 ? 0 : start < 618 ? 1 : start < 627 ? 2 : start < 649 ? 3 : start < 705 ? 4 : start < 742 ? 5 : start < 755 ? 6 : start < 763 ? 7 : start < 805 ? 8 : start < 820 ? 9 : start < 859 ? 10 : 11;
    if (modern) return start < 1931 ? 0 : start < 1945 ? 1 : 2;
    if (qing) return start < 1861 ? 0 : start < 1900 ? 1 : 2;
    if (empire) return start < 1405 ? 0 : start < 1616 ? 1 : start < 1685 ? 2 : 3;
    const [first, second] = division ? [311, 420] : song ? [963, 1115] : [220, 265];
    return start < first ? 0 : start < second ? 1 : 2;
  };
  const phase = phaseOf(frame.date);
  function selectFrame(index: number) {
    choose(index);
    select(Math.max(0, frames[index].spots.findIndex(([name]) => name === place)));
    setZoom(1);
  }
  const geometry = useMemo(() => {
    const points = frame.spots.map(([name]) => coordinates[name]),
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
    const maritime = points.some(([longitude, latitude]) => longitude < 65 || latitude < 15);
    return { project, coast: path(maritime ? [...coasts, ...maritimeCoasts] : coasts), water: path(rivers) };
  }, [coordinates, frame]);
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
    // Keep touch targets on-screen and apart, including closely spaced river ports.
    const candidates = options.map(([dx, dy]) => [
      Math.max(36, Math.min(304, x + dx)),
      Math.max(27, Math.min(246, y + dy)),
    ]);
    for (const tx of [42, 124, 216, 298]) {
      for (const ty of [48, 100, 152, 204, 246]) candidates.push([tx, ty]);
    }
    candidates.sort(([a, b], [c, d]) =>
      Math.hypot(a - x, b - y) - Math.hypot(c - x, d - y),
    );
    const [tx, ty] = candidates.find(([a, b]) =>
      !pins.some(q => Math.abs(q.tx - a) < 80 && Math.abs(q.ty - b) < 54),
    ) ?? candidates[0];
    pins.push({ x, y, tx, ty, name, event });
  }
  const item = findLibraryItem('event-' + slug),
    note = context ?? unit.places.find((p) => p[0] === place)?.[4] ?? '';
  const primary = atlasSelection(unit.id, frames, slug, item?.type === 'event' ? item.date : undefined);
  return (
    <View style={{ gap: 12 }}>
      <Text style={{ color: c.ink, fontSize: 21, fontWeight: '700' }}>中文事件地名图</Text>
      {!!anchor && (!initial.found || !initial.contemporary) && (
        <Text style={{ color: c.accent, lineHeight: 22 }}>当前专题暂无对应年代主图；以下地图供背景参照。</Text>
      )}
      {regional && (
        <View style={{ flexDirection: 'row', flexWrap: tang ? 'wrap' : 'nowrap', gap: 6 }}>
          {(tang ? ['开皇','大业','武德','贞观','高宗武周','复唐开元','天宝','安史之乱','军镇财赋','永贞元和','晚唐朝局','唐末易代'] : states ? ['早期变法', '列国外交', '秦统一'] : han ? ['汉初', '武帝与昭宣', '新朝与东汉'] : chu ? ['反秦灭秦','分封东进','相持决胜'] : division ? ['西晋', '东晋十六国', '南北朝'] : song ? ['五代十国', '北宋', '宋金与元'] : empire ? ['元与明初', '明代', '明清易代', '清前期'] : qing ? ['内外战争', '洋务与甲午', '清末变革'] : modern ? ['民初与北伐', '抗战时期', '战后政局'] : ['东汉末', '三国', '西晋']).map((label, i) => (
            <Pressable
              key={label}
              accessibilityRole="button"
              accessibilityLabel={'地图分期 ' + label}
              accessibilityState={{ selected: phase === i }}
              onPress={() => selectFrame(frames.findIndex(f => phaseOf(f.date) === i))}
              style={{ flex: 1, flexBasis: tang ? '30%' : 0, minHeight: 44, alignItems: 'center', justifyContent: 'center',
                backgroundColor: phase === i ? c.green : c.paper, borderRadius: 9 }}
            >
              <Text style={{ color: phase === i ? c.background : c.green, fontWeight: '700' }}>{label}</Text>
            </Pressable>
          ))}
        </View>
      )}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {frames.map((f, i) => (!regional || phaseOf(f.date) === phase) && (
          <Pressable
            key={f.date}
            accessibilityRole="button"
            accessibilityLabel={f.date + ' ' + f.title}
            accessibilityState={{ selected: date === i }}
            onPress={() => selectFrame(i)}
            style={{
              flexGrow: 1,
              minWidth: '29%',
              flexBasis: '29%',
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
            {showBackground && zoom === 1 &&
              Object.entries(coordinates)
                .filter(([name]) => !frame.spots.some(([n]) => n === name))
                .map(([name, point]) => {
                  const [x, y] = geometry.project(point);
                  return (
                    <Svg key={name}>
                      <Circle cx={x} cy={y} r={2.4} fill="#898D7E" />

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
                  fontSize: 12,
                  lineHeight: 16,
                  textAlign: 'center',
                  fontWeight: '700',
                  backgroundColor: selected === i ? '#9B422E' : '#FFFAEF',
                  borderRadius: 6,
                  padding: 5,
                  overflow: 'hidden',
                }}
              >
                {p.name.replace(/(?:传统地望|地望|区域|一带)?参照$/, '')}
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
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: showBackground }} onPress={() => setShowBackground(v => !v)} style={{ minHeight: 44, justifyContent: 'center' }}>
        <Text style={{ color: c.green }}>{showBackground ? '隐藏其他地理参照点' : '显示其他地理参照点'} · 灰点仅供方位对照</Text>
      </Pressable>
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
        {primary.index !== date && <Pressable accessibilityRole="button" onPress={() => { selectFrame(primary.index); select(primary.pin); }}><Text style={{ color: c.muted, lineHeight: 23 }}>背景参照 · 前往该事件主图 {frames[primary.index].date}　›</Text></Pressable>}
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
