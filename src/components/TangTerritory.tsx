import { mapLabels, circuitGlossary } from '../data/suitang/mapLabels';
import { Link, type Href } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import {
  useWindowDimensions,
  View,
  Text,
  Pressable,
  StyleSheet,
  Image,
  PanResponder,
  Platform,
  type ImageSourcePropType,
} from 'react-native';
import { useColors } from './AppUI';
import { serif } from './Ink';
import { plates, plateUrl, plateLicense } from '../data/suitang/territories';
import { findLibraryItem, type Event } from '../data/shiji';

const originals: Record<string, ImageSourcePropType> = {
  '610': require('../../assets/suitang/atlas/sui610.png'),
  taizong: require('../../assets/suitang/atlas/taizong.png'),
  '660': require('../../assets/suitang/atlas/tang660.png'),
  '742': require('../../assets/suitang/atlas/tang742.png'),
  '745': require('../../assets/suitang/atlas/frontier745.png'),
  '820': require('../../assets/suitang/atlas/fanzhen820.png'),
  late: require('../../assets/suitang/atlas/late-tang.jpg'),
};
const home = { x: 0.5, y: 0.5, z: 1 };
const overviewLabels: Record<string, string[]> = {
  '610': ['大兴', '东都洛阳', '江都', '武威', '敦煌', '高昌', '龟兹', '高句丽'],
  '820': ['卢龙', '成德〔补注〕', '魏博', '河东', '淮南', '长安', '洛阳', '成都', '广州'],
};
const clamp = (n: number, edge: number) => Math.max(edge, Math.min(1 - edge, n));
type ReadProps = { onLocate: (y: number) => void };
export function TangTerritory({ year, onLocate }: { year?: string } & ReadProps) {
  const c = useColors();
  const offset = useRef(0);
  const [id, choose] = useState(year ?? '610');
  const plate = plates.find((p) => p.id === id) ?? plates[0];
  return (
    <View style={{ gap: 12 }}>
      <View style={s.wrap}>
        {plates.map((p) => (
          <Pressable
            key={p.id}
            accessibilityRole="button"
            accessibilityLabel={p.period + ' ' + p.label}
            accessibilityState={{ selected: p === plate }}
            onPress={() => choose(p.id)}
            style={{
              flexGrow: 1,
              minWidth: '23%',
              minHeight: 52,
              paddingHorizontal: 5,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 11,
              backgroundColor: p === plate ? c.green : c.paper,
            }}
          >
            <Text style={{ fontWeight: '700', color: p === plate ? c.background : c.ink, fontSize: 13 }}>
              {p.period}
            </Text>
            <Text style={{ color: p === plate ? c.background : c.muted, fontSize: 12, marginTop: 2 }}>
              {p.label}
            </Text>
          </Pressable>
        ))}
      </View>
      <View
        onLayout={(e) => {
          offset.current = e.nativeEvent.layout.y;
        }}
      >
        <MapReader key={plate.id} plate={plate} onLocate={(y) => onLocate(offset.current + y)} />
      </View>
    </View>
  );
}
function MapReader({ plate: p, onLocate }: { plate: (typeof plates)[number] } & ReadProps) {
  const c = useColors();
  const canvasOffset = useRef(0);
  const window = useWindowDimensions();
  const [point, select] = useState(-1);
  const [chinese, setChinese] = useState(true);
  const [glossary, showGlossary] = useState(false);
  const translations = mapLabels[p.id] ?? [];
  const [camera, set] = useState<typeof home & { origin?: { x: number; y: number } }>(home);
  const [width, measure] = useState(0);
  // Store the centre as fractions of the original plate. Resizing thus keeps the focus.
  const aspect = p.width / p.height;
  const height = width / aspect;
  const [x, y] = [clamp(camera.x, 0.5 / camera.z), clamp(camera.y, 0.5 / camera.z)];
  // Gesture deltas are cumulative. Freeze the visible centre once per gesture.
  const drag = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => camera.z > 1,
        onMoveShouldSetPanResponder: () => camera.z > 1,
        onPanResponderGrant: () => {
          set((prev) => ({
            ...prev,
            origin: { x: clamp(prev.x, 0.5 / prev.z), y: clamp(prev.y, 0.5 / prev.z) },
          }));
        },
        onPanResponderMove: (_, { dx, dy }) => {
          if (!width || !height) return;
          set((prev) =>
            prev.origin
              ? {
                  ...prev,
                  x: prev.origin.x - dx / (width * prev.z),
                  y: prev.origin.y - dy / (height * prev.z),
                }
              : prev,
          );
        },
        onPanResponderTerminationRequest: () => false,
      }),
    [camera.z, height, width, set],
  );
  function zoom(delta: number) {
    const z = Math.min(6, Math.max(1, camera.z + delta));
    set(z === 1 ? home : { x, y, z });
    if (z > 1) onLocate(canvasOffset.current);
  }
  function reset() {
    set(home);
    select(-1);
  }
  const focus = p.points[point];
  const targets = focus
    ? p.id === '820' && point === 0
      ? [
          [55.5, 12.9],
          [50.4, 20.05],
          [55.1, 26.05],
        ]
      : [[focus[1], focus[2]]]
    : [];
  const event = focus ? (findLibraryItem('event-' + focus[4]) as Event) : null;
  return (
    <View style={{ gap: 10 }}>
      <Text style={[s.title, { color: c.ink }]}>{p.title}</Text>
      <View style={s.wrap}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: chinese }}
          onPress={() => setChinese(!chinese)}
          style={[s.zoom, { minWidth: 110, backgroundColor: c.paper, borderRadius: 9 }]}
        >
          <Text style={{ color: c.green, fontWeight: '600' }}>
            {chinese ? '中文标注已开启' : '显示中文标注'}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: glossary }}
          onPress={() => showGlossary(!glossary)}
          style={[s.zoom, { minWidth: 110, backgroundColor: c.paper, borderRadius: 9 }]}
        >
          <Text style={{ color: c.green, fontWeight: '600' }}>
            {glossary ? '收起地名对照' : '地名中外文对照'}
          </Text>
        </Pressable>
      </View>
      {p.id === '660' && (
        <Text style={[s.small, { color: c.accent, fontWeight: '600' }]}>
          原图年代有误。安东都护府始设于668年，北庭都护府始设于702年。点下方地名核对。
        </Text>
      )}
      {p.id === 'late' && (
        <Text style={[s.small, { color: c.accent, fontWeight: '600' }]}>
          跨年示意图，图中人物并非同时在位。
        </Text>
      )}
      <View
        onLayout={(e) => {
          canvasOffset.current = e.nativeEvent.layout.y;
        }}
        style={{
          overflow: 'hidden',
          borderRadius: 14,
          backgroundColor: c.paper,
          borderWidth: 1,
          borderColor: c.line,
        }}
      >
        <View
          {...drag.panHandlers}
          onLayout={(e) => measure(e.nativeEvent.layout.width)}
          style={{
            width: '100%',
            alignSelf: 'center',
            maxWidth: Math.max(180, (window.height - 268) * aspect),
            overflow: 'hidden',
            aspectRatio: aspect,
            // Web uses the CSS touch-action property; native uses PanResponder.
            ...(Platform.OS === 'web' ? { touchAction: camera.z > 1 ? 'none' : 'auto' } : {}),
          }}
        >
          {width > 0 && (
            <Image
              pointerEvents="none"
              source={originals[p.id]}
              accessibilityLabel={p.title}
              resizeMode="contain"
              style={{
                position: 'absolute',
                width: width * camera.z,
                height: height * camera.z,
                left: width * (0.5 - camera.z * x),
                top: height * (0.5 - camera.z * y),
              }}
            />
          )}
          {chinese &&
            translations
              .filter(
                ([name], i) =>
                  camera.z > 1 ||
                  (overviewLabels[p.id]?.includes(name) ??
                    i < (p.id === '742' ? 13 : p.id === '745' ? 10 : 7)),
              )
              .map(([name, , u, v]) => (
                <View
                  pointerEvents="none"
                  key={name}
                  style={{
                    position: 'absolute',
                    left: width * (0.5 + (u / 100 - x) * camera.z),
                    top: height * (0.5 + (v / 100 - y) * camera.z),
                    transform: [{ translateX: -19 }, { translateY: -8 }],
                    backgroundColor: '#FFF8EDEB',
                    borderRadius: 3,
                    paddingHorizontal: 3,
                    paddingVertical: 1,
                  }}
                >
                  <Text style={{ color: '#693723', fontSize: camera.z > 1 ? 12 : 10, fontWeight: '700' }}>
                    {name.replace(/〔补注〕/g, '')}
                  </Text>
                </View>
              ))}
          {camera.z > 1 &&
            targets.map(([u, v], i) => {
              const r = targets.length > 1 ? 20 : 32;
              return (
                <View
                  key={i}
                  pointerEvents="none"
                  style={{
                    position: 'absolute',
                    left: width * (0.5 + (u / 100 - x) * camera.z) - r,
                    top: height * (0.5 + (v / 100 - y) * camera.z) - r,
                    width: r * 2,
                    height: r * 2,
                    borderRadius: r,
                    borderWidth: 2,
                    borderColor: '#9B3729BC',
                  }}
                >
                  {targets.length > 1 && !chinese && (
                    <Text
                      style={{
                        position: 'absolute',
                        right: r * 2 - 2,
                        top: r - 13,
                        width: 40,
                        textAlign: 'center',
                        lineHeight: 22,
                        fontSize: 13,
                        fontWeight: '700',
                        backgroundColor: '#913829',
                        color: '#FFF9EC',
                        borderRadius: 5,
                      }}
                    >
                      {['卢龙', '成德', '魏博'][i]}
                    </Text>
                  )}
                </View>
              );
            })}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="缩小疆域图"
            disabled={camera.z <= 1}
            onPress={() => zoom(-1)}
            style={[s.zoom, { opacity: camera.z <= 1 ? 0.35 : 1 }]}
          >
            <Text style={{ fontSize: 21, color: c.green }}>−</Text>
          </Pressable>
          <Text style={{ color: c.ink, fontWeight: '600' }}>{camera.z}×</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="放大疆域图"
            disabled={camera.z >= 6}
            onPress={() => zoom(1)}
            style={[s.zoom, { opacity: camera.z >= 6 ? 0.35 : 1 }]}
          >
            <Text style={{ fontSize: 21, color: c.green }}>＋</Text>
          </Pressable>
          <Text style={{ flex: 1, textAlign: 'center', color: c.muted, fontSize: 11 }}>
            {camera.z > 1 ? '拖动看细节' : '下方可定位'}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={reset}
            style={{ paddingVertical: 14, paddingHorizontal: 8 }}
          >
            <Text style={{ color: c.green, fontWeight: 'bold' }}>全图</Text>
          </Pressable>
        </View>
      </View>
      <Text style={{ color: c.muted, fontSize: 12, lineHeight: 20 }}>
        中文层标出重点地名，放大后显示更多。原图和署名保留，全部对照可在下方展开。
      </Text>
      {glossary && (
        <View style={{ backgroundColor: c.paper, borderRadius: 12, padding: 12, gap: 4 }}>
          <Text style={{ color: c.ink, fontWeight: '700', marginBottom: 5 }}>点中文名称定位</Text>
          {translations.map(([name, original, u, v]) => (
            <Pressable
              key={name}
              accessibilityRole="button"
              accessibilityLabel={'查找' + name}
              onPress={() => {
                select(-1);
                setChinese(true);
                set({ x: u / 100, y: v / 100, z: 3 });
                onLocate(canvasOffset.current);
              }}
              style={{
                minHeight: 44,
                borderBottomWidth: 1,
                borderColor: c.line,
                justifyContent: 'center',
                paddingVertical: 7,
              }}
            >
              <Text style={{ color: c.green, fontWeight: '700' }}>{name}　›</Text>
              <Text style={{ color: c.muted, fontSize: 12, lineHeight: 20 }}>{original}</Text>
            </Pressable>
          ))}
          {p.id === '660' &&
            circuitGlossary.map(([a, b]) => (
              <Text key={a} style={{ color: c.muted, lineHeight: 24 }}>
                {a} → {b}
              </Text>
            ))}
        </View>
      )}
      <View style={s.wrap}>
        {p.points.map(([name, u, v], i) => (
          <Pressable
            key={name}
            accessibilityRole="button"
            accessibilityLabel={'定位' + name}
            accessibilityState={{ selected: point === i }}
            onPress={() => {
              select(i);
              onLocate(canvasOffset.current);
              set({ x: u / 100, y: v / 100, z: p.width < 800 ? 2 : 3 });
            }}
            style={{
              flex: 1,
              paddingVertical: 12,
              backgroundColor: point === i ? c.green : c.greenSoft,
              alignItems: 'center',
              borderRadius: 10,
            }}
          >
            <Text
              style={{
                color: point === i ? c.background : c.green,
                fontWeight: '600',
                fontSize: 13,
                lineHeight: 20,
              }}
            >
              {name}
            </Text>
          </Pressable>
        ))}
      </View>
      <View style={{ backgroundColor: c.paper, borderRadius: 14, padding: 14, gap: 7 }}>
        <Text style={{ color: c.accent, fontWeight: '700' }}>{focus ? focus[0] : '读图提示'}</Text>
        <Text selectable style={[s.body, { color: c.ink }]}>
          {focus ? focus[3] : p.guide}
        </Text>
        {event && (
          <Link
            href={{ pathname: '/detail/[id]', params: { id: event.id } }}
            style={[s.link, { color: c.green }]}
          >
            {event.date}　{event.title}　›
          </Link>
        )}
      </View>
      <Text style={[s.body, { color: c.ink }]}>{p.change}</Text>
      {['745', '820', 'late'].includes(p.id) && (
        <Link
          push
          href={{
            pathname: '/unit',
            params: {
              topic: 'tang',
              view: 'commands',
              year: p.id === 'late' ? '904' : p.id === '820' ? '820' : '763',
            },
          }}
          style={[s.link, { color: c.accent }]}
        >
          对照藩镇与朝廷的关系　›
        </Link>
      )}
      <Text style={[s.small, { color: c.muted }]}>
        现代历史地图 · {p.author}{' '}
        制图。各图时代、比例与制图口径不同，边线为制图者复原。点击原图可核对图例与版本。
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
        <Link style={[s.link, { color: c.green }]} href={plateUrl(p) as Href}>
          维基共享资源原图 ↗
        </Link>
        <Link style={[s.link, { color: c.green }]} href={plateLicense(p) as Href}>
          CC {p.license.replace('/', ' ').toUpperCase()} ↗
        </Link>
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  zoom: { width: 44, height: 46, alignItems: 'center', justifyContent: 'center' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  title: { fontFamily: serif, fontSize: 19, lineHeight: 27, fontWeight: '700' },
  body: { lineHeight: 25, fontSize: 15 },
  small: { fontSize: 12, lineHeight: 20 },
  link: { fontSize: 14, lineHeight: 21, paddingVertical: 12, fontWeight: '600' },
});
