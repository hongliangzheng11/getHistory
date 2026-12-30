import { useCallback, useRef, useState, type ReactNode } from 'react';
import { useFocusEffect } from 'expo-router';
import { Image, Platform, Pressable, StyleSheet, Text, View, type ImageSourcePropType, type ViewStyle } from 'react-native';
import { AppLink } from '../navigation';
import { useApp } from '../context/AppContext';
import { useColors } from './AppUI';

export type ReadingImage = {
  image: ImageSourcePropType;
  title: string;
  kind: string;
  description?: string;
  width: number;
  height: number;
};

export function ReadingFigure({ id, figure, frameStyle, imageTestID, labelTestID, children }: {
  id: string;
  figure: ReadingImage;
  frameStyle?: ViewStyle;
  imageTestID?: string;
  labelTestID?: string;
  children?: ReactNode;
}) {
  const c = useColors();
  const { fontScale } = useApp();
  const trigger = useRef<React.ComponentRef<typeof Pressable>>(null);
  const opened = useRef(false);
  const [attempt, retry] = useState(0);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  useFocusEffect(useCallback(() => {
    if (Platform.OS !== 'web' || !opened.current) return;
    opened.current = false;
    const frame = requestAnimationFrame(() => (trigger.current as unknown as HTMLElement | null)?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(frame);
  }, []));
  const preview = <View style={[{ width: '100%', aspectRatio: 16 / 9, backgroundColor: c.paperAlt, borderRadius: 10, overflow: 'hidden' }, frameStyle]}>
    <Image key={attempt} source={figure.image} resizeMode="contain" testID={imageTestID}
      accessibilityLabel={figure.description ?? figure.title} style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]}
      onLoad={() => setState('ready')} onError={() => setState('error')} />
    {state !== 'ready' && <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', padding: 10, backgroundColor: c.paperAlt }]}>
      <Text style={{ color: c.muted, textAlign: 'center' }}>{state === 'loading' ? '图片加载中…' : '图片暂未显示'}</Text>
    </View>}
  </View>;
  return <View style={{ padding: 12, gap: 7, borderRadius: 12, borderWidth: 1, borderColor: c.line, backgroundColor: c.paper }}>
    {state === 'error' ? <>
      {preview}
      <Pressable accessibilityRole="button" onPress={() => { setState('loading'); retry(attempt + 1); }} style={styles.action}>
        <Text style={{ color: c.accent, fontWeight: '700' }}>重试</Text>
      </Pressable>
    </> : <AppLink href={{ pathname: '/image-viewer', params: { image: id } }} onPress={() => { opened.current = true; }} asChild>
      <Pressable ref={trigger} testID={'reading-image-open-' + id} accessibilityRole="link" accessibilityLabel={'查看全图 · ' + figure.title} style={{ alignItems: 'center' }}>
        {preview}
        <View style={styles.action}><Text style={{ color: c.accent, fontWeight: '700' }}>查看全图 ↗</Text></View>
      </Pressable>
    </AppLink>}
    <Text testID={labelTestID} style={{ color: c.accent, fontSize: 13 * fontScale, lineHeight: 21 * fontScale, fontWeight: '700' }}>
      {figure.kind}<Text style={{ color: c.ink }}> · {figure.title}</Text>
    </Text>
    {!!figure.description && <Text style={{ color: c.muted, fontSize: 13 * fontScale, lineHeight: 21 * fontScale }}>{figure.description}</Text>}
    {children}
  </View>;
}

const styles = StyleSheet.create({
  action: { minHeight: 44, minWidth: 44, justifyContent: 'center', paddingHorizontal: 8 },
});

