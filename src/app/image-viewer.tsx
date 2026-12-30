import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { Image, PixelRatio, Platform, Pressable, StyleSheet, Text, View, type GestureResponderEvent, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppRouter } from '../navigation';
import { personPortraits } from '../data/personPortraitManifest';
import { portraitKindLabels } from '../components/PersonPortrait';
import { tangPlates } from '../components/TangGallery';
import { hongmenFigure } from '../components/HongmenFigure';
import type { ReadingImage } from '../components/ReadingFigure';

const reset = { scale: 1, x: 0, y: 0 };
type Point = { x: number; y: number };
type Gesture = {
  start: Point;
  last: Point;
  distance: number;
  transform: typeof reset;
  moved: boolean;
};
const clip = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

function contact(e: GestureResponderEvent) {
  const [a = e.nativeEvent, b] = e.nativeEvent.touches ?? [];
  return b ? {
    point: { x: (a.pageX + b.pageX) / 2, y: (a.pageY + b.pageY) / 2 },
    distance: Math.max(1, Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY)),
  } : { point: { x: a.pageX, y: a.pageY }, distance: 0 };
}

function findImage(id: string): ReadingImage | undefined {
  if (id === 'hongmen-sequence') return hongmenFigure;
  if (id.startsWith('tang-')) return tangPlates.find(plate => plate.id === id);
  const portrait = personPortraits[id];
  if (portrait && Object.hasOwn(personPortraits, id)) return { ...portrait, kind: portraitKindLabels[portrait.kind] };
}

function Viewer({ figure }: { figure: ReadingImage }) {
  const { back } = useAppRouter();
  const close = useRef<React.ComponentRef<typeof Pressable>>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [transform, setTransform] = useState(reset);
  const current = useRef(reset);
  const gesture = useRef<Gesture | undefined>(undefined);
  const lastTap = useRef(0);
  const [attempt, retry] = useState(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const { width: sourceWidth, height: sourceHeight } = figure;
  const fit = Math.min(size.width / sourceWidth, size.height / sourceHeight);
  const width = sourceWidth * fit;
  const height = sourceHeight * fit;
  const maxScale = clip(1 / Math.max(fit * PixelRatio.get(), 0.01), 1.5, 3);

  const apply = useCallback((scale: number, x: number, y: number) => {
    const horizontalBound = Math.max(0, (width * scale - size.width) / 2);
    const verticalBound = Math.max(0, (height * scale - size.height) / 2);
    const next = { scale, x: clip(x, -horizontalBound, horizontalBound), y: clip(y, -verticalBound, verticalBound) };
    current.current = next;
    setTransform(next);
  }, [width, height, size.width, size.height]);
  useEffect(() => {
    gesture.current = undefined;
    const now = current.current;
    apply(Math.min(now.scale, maxScale), now.x, now.y);
  }, [apply, maxScale]);

  function zoom(target: number) {
    const now = current.current;
    const scale = clip(target, 1, maxScale);
    apply(scale, now.x * scale / now.scale, now.y * scale / now.scale);
  }

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const frame = requestAnimationFrame(() => close.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') { e.preventDefault(); back(); return; }
      const offset: Record<string, Point> = {
        ArrowLeft: { x: 40, y: 0 }, ArrowRight: { x: -40, y: 0 },
        ArrowUp: { x: 0, y: 40 }, ArrowDown: { x: 0, y: -40 },
      };
      const delta = offset[e.key];
      if (!delta) return;
      e.preventDefault();
      const now = current.current;
      apply(now.scale, now.x + delta.x, now.y + delta.y);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [apply, back]);

  function startGesture(e: GestureResponderEvent) {
    const { point, distance } = contact(e);
    gesture.current = { start: point, last: point, distance, transform: current.current, moved: distance > 0 };
  }
  function moveGesture(e: GestureResponderEvent) {
    const session = gesture.current;
    if (!session) return;
    const { point, distance } = contact(e);
    if (!!distance !== !!session.distance) {
      startGesture(e);
      gesture.current!.moved = true;
      return;
    }
    if (Math.hypot(point.x - session.start.x, point.y - session.start.y) > 6) session.moved = true;
    if (distance) {
      const scale = clip(session.transform.scale * distance / session.distance, 1, maxScale);
      apply(scale, session.transform.x + point.x - session.start.x, session.transform.y + point.y - session.start.y);
    } else if (session.moved) {
      const now = current.current;
      if (now.scale > 1) apply(now.scale, now.x + point.x - session.last.x, now.y + point.y - session.last.y);
    } else return;
    session.last = point;
  }
  function finishGesture() {
    const session = gesture.current;
    gesture.current = undefined;
    if (!session || session.moved) { lastTap.current = 0; return; }
    const time = Date.now();
    if (time - lastTap.current < 300) {
      zoom(current.current.scale > 1 ? 1 : 2);
      lastTap.current = 0;
    } else lastTap.current = time;
  }

  const percent = Math.round(transform.scale * 100);
  return <SafeAreaView testID="image-viewer" style={styles.screen}>
    <View style={styles.top}>
      <Text accessibilityRole="header" style={[styles.ink, { flex: 1, fontSize: 17, fontWeight: '700' }]}>{figure.title}</Text>
      <Pressable ref={close} accessibilityRole="button" accessibilityLabel="关闭全图" onPress={back} style={styles.button}>
        <Text style={styles.ink}>关闭</Text>
      </Pressable>
    </View>
    <View testID="image-viewport" style={[styles.viewport, Platform.OS === 'web' && ({ touchAction: 'none' } as ViewStyle)]}
      onLayout={({ nativeEvent: { layout } }) => setSize({ width: layout.width, height: layout.height })}
      onStartShouldSetResponder={() => status === 'ready'} onResponderGrant={startGesture}
      onResponderMove={moveGesture} onResponderRelease={finishGesture}
      onResponderTerminate={() => { gesture.current = undefined; }} >
      <Image key={attempt} testID="viewer-full-image" source={figure.image} accessibilityLabel={figure.description ?? figure.title} resizeMode="contain"
        style={{ width, height, transform: [{ translateX: transform.x }, { translateY: transform.y }, { scale: transform.scale }] }}
        onLoad={() => setStatus('ready')} onError={() => setStatus('error')} />
      {status !== 'ready' && <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', backgroundColor: '#26231E' }]}>
        <Text style={styles.ink}>{status === 'loading' ? '图片加载中…' : '图片暂未显示'}</Text>
        {status === 'error' && <Pressable accessibilityRole="button" style={styles.button} onPress={() => { setStatus('loading'); retry(attempt + 1); }}>
          <Text style={styles.ink}>重试</Text>
        </Pressable>}
      </View>}
    </View>
    <View style={styles.footer}>
      <View style={styles.controls}>
        <ViewerButton label="缩小" text="−" disabled={status !== 'ready' || transform.scale <= 1} onPress={() => zoom(transform.scale / 1.3)} />
        <Text testID="image-zoom" style={[styles.ink, { minWidth: 46, textAlign: 'center' }]}>{percent}%</Text>
        <ViewerButton label="放大" text="＋" disabled={status !== 'ready' || transform.scale >= maxScale} onPress={() => zoom(transform.scale * 1.3)} />
        <ViewerButton label="适合屏幕" text="适合屏幕" onPress={() => apply(1, 0, 0)} />
      </View>
      <Text style={{ color: '#DBCEB5', textAlign: 'center', fontSize: 12 }}>{figure.kind}</Text>
    </View>
  </SafeAreaView>;
}

function ViewerButton({ label, text, disabled = false, onPress }: { label: string; text: string; disabled?: boolean; onPress: () => void }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
    style={[styles.button, { borderWidth: 1, borderColor: '#7D6F59', opacity: disabled ? 0.45 : 1 }]}>
    <Text style={styles.ink}>{text}</Text>
  </Pressable>;
}

export default function ImageViewer() {
  const { image } = useLocalSearchParams<{ image: string }>();
  const figure = findImage(image ?? '');
  const { back } = useAppRouter();
  if (figure) return <Viewer key={image} figure={figure} />;
  return <SafeAreaView style={[styles.screen, { justifyContent: 'center', alignItems: 'center' }]}>
    <Text style={styles.ink}>图片未收录</Text>
    <ViewerButton label="返回" text="返回" onPress={back} />
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#26231E' },
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 12 },
  viewport: { flex: 1, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  footer: { paddingHorizontal: 10, paddingTop: 8, paddingBottom: 12, gap: 7 },
  controls: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  button: { minWidth: 44, minHeight: 44, paddingHorizontal: 10, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  ink: { color: '#FAF7EE', fontWeight: '600' },
});

