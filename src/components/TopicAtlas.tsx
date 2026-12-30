import { useMemo, useState } from 'react';
import { AppLink as Link } from '../navigation';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Path, Line, Circle, Text as Label } from 'react-native-svg';
import { type Unit } from '../data/units';
import { topicCoordinates, topicFrames, type TopicFrame } from '../data/topics/atlas';
import { maritimeCoasts } from '../data/topics/maritimeGeography';
import { coasts, rivers } from '../data/topics/geography';
import { findLibraryItem } from '../data/shiji';
import { expansionMapPhase } from '../data/eraExpansionMaps';
import { statesFrames } from '../data/ancientAtlas';
import { statesExpansionFrames } from '../data/zhouStatesAtlas';
import { atlasSelection } from '../data/topics/atlasSelection';
import { useColors } from './AppUI';

export function TopicAtlas({ unit, anchor, preview, exercise }: {
  unit: Unit; anchor?: string; preview?: TopicFrame;
  exercise?: { labels: string[]; selected?: number; choose: (i: number) => void };
}) {
  const c = useColors();
  const wide = useWindowDimensions().width >= 960 && !exercise && !preview;
  const frames = useMemo(() => preview ? [preview] : topicFrames[unit.id], [preview, unit.id]);
  const anchoredEvent = anchor ? findLibraryItem('event-' + anchor) : undefined;
  const initial = atlasSelection(unit.id, frames, anchor, anchoredEvent?.type === 'event' ? anchoredEvent.date : undefined);
  const [date, choose] = useState(initial.index);
  const [pin, select] = useState(initial.pin);
  const selected = exercise ? exercise.selected ?? -1 : pin;
  const [showBackground, setShowBackground] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [canvasWidth, setCanvasWidth] = useState(280);
  const frame = frames[date],
    coordinates = topicCoordinates[unit.id],
    [place, slug, context] = frame.spots[Math.max(0, selected)];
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
    if (!frames[index]) return;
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
  // Convert fixed-size controls to SVG coordinates so zoom and labels have separate touch areas.
  const pixel = 340 / canvasWidth;
  const halfWidth = 33 * pixel, halfHeight = 22 * pixel;
  const minX = halfWidth + 2, maxX = 340 - minX;
  const minY = halfHeight + 2, maxY = 280 - minY;
  const gapX = halfWidth * 2 + 3, gapY = halfHeight * 2 + 3;
  const zoomLeft = 340 - 151 * pixel, zoomTop = 280 - 56 * pixel;
  const clearOfZoom = ([x, y]: number[]) => exercise || x + halfWidth <= zoomLeft || y + halfHeight <= zoomTop;
  const gridAxis = (min: number, max: number, gap: number) => {
    const steps = Math.floor((max - min) / gap);
    return steps > 0 ? Array.from({ length: steps + 1 }, (_, i) => min + (max - min) * i / steps) : [(min + max) / 2];
  };
  const slots = gridAxis(minX, maxX, gapX).flatMap(x => gridAxis(minY, maxY, gapY).map(y => [x, y])).filter(clearOfZoom);
  const markers = frame.spots.map(([name, event]) => {
    const [x, y] = geometry.project(coordinates[name]);
    return {x: (x - origin[0]) * zoom, y: (y - origin[1]) * zoom, name, event};
  });
  const offsets = [[0,-23],[0,25],[42,-14],[-42,-14],[45,29],[-45,29],[0,-52],[0,54]];
  const nearest = (slots: number[][], x: number, y: number) =>
    [...slots].sort(([a,b], [c,d]) => Math.hypot(a-x,b-y) - Math.hypot(c-x,d-y));
  let pins: (typeof markers[number] & { tx: number; ty: number })[] = [];
  for (const marker of markers) {
    const {x, y} = marker;
    const nearby = offsets.map(([dx, dy]) => [Math.max(minX, Math.min(maxX, x+dx)), Math.max(minY, Math.min(maxY, y+dy))]);
    const slot = nearest([...nearby.filter(clearOfZoom), ...slots], x, y).find(([tx,ty]) =>
      !pins.some(pin => Math.abs(pin.tx-tx) < gapX && Math.abs(pin.ty-ty) < gapY));
    if (slot) {
      pins.push({...marker, tx:slot[0], ty:slot[1]});
    } else {
      // Close groups can exhaust free positions after a near-marker placement. Re-lay out on the grid.
      const remaining = [...slots];
      pins = [];
      for (const point of markers) {
        const slot = nearest(remaining,point.x,point.y)[0];
        if (slot) remaining.splice(remaining.indexOf(slot),1);
        const [tx, ty] = slot ?? [minX,minY];
        pins.push({...point, tx, ty});
      }
      break;
    }
  }
  const item = findLibraryItem('event-' + slug),
    note = context ?? unit.places.find((p) => p[0] === place)?.[4] ?? '';
  const primary = atlasSelection(unit.id, frames, slug, item?.type === 'event' ? item.date : undefined);
  return (
    <View style={{ gap: 12 }}>
      {!exercise && <Text style={{ color: c.ink, fontSize: preview ? 17 : 21, fontWeight: '700' }}>{preview ? preview.date + ' · ' + preview.title : '中文事件地名图'}</Text>}
      {!preview && !!anchor && (!initial.found || !initial.contemporary) && (
        <Text style={{ color: c.accent, lineHeight: 22 }}>当前专题暂无对应年代主图；以下地图供背景参照。</Text>
      )}
      {!preview && regional && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{flexGrow:0}} contentContainerStyle={{gap:6}}>
          {(tang ? ['开皇','大业','武德','贞观','高宗武周','复唐开元','天宝','安史之乱','军镇财赋','永贞元和','晚唐朝局','唐末易代'] : states ? ['早期变法', '列国外交', '秦统一'] : han ? ['汉初', '武帝与昭宣', '新朝与东汉'] : chu ? ['反秦灭秦','分封东进','相持决胜'] : division ? ['西晋', '东晋十六国', '南北朝'] : song ? ['五代十国', '北宋', '宋金与元'] : empire ? ['元与明初', '明代', '明清易代', '清前期'] : qing ? ['内外战争', '洋务与甲午', '清末变革'] : modern ? ['民初与北伐', '抗战时期', '战后政局'] : ['东汉末', '三国', '西晋']).map((label, i) => (
            <Pressable
              key={label}
              accessibilityRole="button"
              accessibilityLabel={'地图分期 ' + label}
              accessibilityState={{ selected: phase === i }}
              onPress={() => selectFrame(frames.findIndex(f => phaseOf(f.date) === i))}
              style={{ paddingHorizontal:10, minHeight: 44, alignItems: 'center', justifyContent: 'center',
                backgroundColor: phase === i ? c.green : c.paper, borderRadius: 9 }}
            >
              <Text style={{ color: phase === i ? c.background : c.green, fontWeight: '700' }}>{label}</Text>
            </Pressable>
          ))}
        </ScrollView>
      )}
      <View style={{flexDirection:wide?"row":"column",gap:12}}>
      <View style={{flex:wide?1:undefined,maxWidth:wide?590:undefined,minWidth:0,gap:8}}>
      <View style={{ backgroundColor: c.paper, borderRadius: 14, overflow: 'hidden' }}>
        <View onLayout={event=>{const width=event.nativeEvent.layout.width;if(width>0)setCanvasWidth(width);}} style={{ aspectRatio: 340 / 280, overflow: 'hidden', backgroundColor: '#EEE7D5' }}>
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
            <Label x={14} y={267} fontSize={10} fill="#77715F">
              现代地理定位 · 未绘古代疆界
            </Label>
          </Svg>
          {pins.map((p, i) => (
            <Pressable
              key={p.name}
              accessibilityRole="button"
              accessibilityLabel={'地图地点 ' + (exercise?.labels[i] ?? p.name)}
              accessibilityState={{ selected: selected === i }}
              onPress={() => exercise ? exercise.choose(i) : select(i)}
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
                {exercise?.labels[i] ?? p.name.replace(/(?:传统地望|地望|区域|一带)?参照$/, '')}
              </Text>
            </Pressable>
          ))}
        </View>
        {!exercise && <View style={{ position:'absolute',right:6,bottom:6,flexDirection:'row',alignItems:'center',backgroundColor:c.paper,borderRadius:8,borderWidth:1,borderColor:c.line }}>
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
          <Pressable
            accessibilityRole="button"
            onPress={() => setZoom(1)}
            style={{ minHeight: 44, justifyContent: 'center' }}
          >
            <Text style={{ color: c.green, fontWeight: '700' }}>全图</Text>
          </Pressable>
        </View>}
      </View>
      {!preview && <ScrollView horizontal key={phase} showsHorizontalScrollIndicator={false} style={{flexGrow:0}} contentContainerStyle={{gap:6}}>
        {frames.map((f, i) => (!regional || phaseOf(f.date) === phase) && (
          <Pressable
            key={f.date}
            accessibilityRole="button"
            accessibilityLabel={f.date + ' ' + f.title}
            accessibilityState={{ selected: date === i }}
            onPress={() => selectFrame(i)}
            style={{
              minWidth: 96,
              maxWidth: 154,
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
      </ScrollView>}
      </View>
      {!exercise && <View style={{flex:wide?1:undefined,gap:8,minWidth:0}}>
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
      <Text style={{ fontSize: 11, color: c.muted, lineHeight: 19 }}>
        海岸与部分河流采用 Natural Earth
        公有领域数据，表示现代地理参照。未将现代黄河下游河道当作古河道；古地名均为近似定位。
      </Text>
      </View>}
      </View>
    </View>
  );
}
