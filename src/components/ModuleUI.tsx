import { Image, Pressable, Text, View, type ImageStyle } from 'react-native';
import { useApp } from '../context/AppContext';
import { useColors } from './AppUI';
import { Icon, serif } from './Ink';

// Decorative illustrations from the supplied mobile designs, bundled for offline use.
export const art = {
  book: require('../../assets/images/guanshi/book.webp'),
  fan: require('../../assets/images/guanshi/fan.webp'),
  gateway: require('../../assets/images/guanshi/gateway.webp'),
  calendar: require('../../assets/images/guanshi/calendar.webp'),
  avatar: require('../../assets/images/guanshi/avatar.webp'),
  map: require('../../assets/images/guanshi/map.webp'),
  eras: require('../../assets/images/guanshi/eras.webp'),
};

// 专题封面是装饰性插画。春秋、隋唐来自原设计稿，其余为 AI 绘制的历史意象。
// 使用静态资源引用，供原生端与网页版离线加载。
export const topicCovers: Record<string, number> = {
  origins: require('../../assets/images/guanshi/topics/origins.webp'),
  spring: require('../../assets/images/guanshi/spring.webp'),
  states: require('../../assets/images/guanshi/topics/states.webp'),
  chu: require('../../assets/images/guanshi/topics/chu.webp'),
  han: require('../../assets/images/guanshi/topics/han.webp'),
  three: require('../../assets/images/guanshi/topics/three.webp'),
  division: require('../../assets/images/guanshi/topics/division.webp'),
  tang: require('../../assets/images/guanshi/tang.webp'),
  song: require('../../assets/images/guanshi/topics/song.webp'),
  empire: require('../../assets/images/guanshi/topics/empire.webp'),
  qing: require('../../assets/images/guanshi/topics/qing.webp'),
  modern: require('../../assets/images/guanshi/topics/modern.webp'),
};

// 各时期的 AI 水墨插画，供时间线卡片离线展示。
export const periodCovers: Record<string, number> = {
  'legend': require('../../assets/images/guanshi/timeline/legend.webp'),
  'xia': require('../../assets/images/guanshi/timeline/xia.webp'),
  'shang': require('../../assets/images/guanshi/timeline/shang.webp'),
  'western-zhou': require('../../assets/images/guanshi/timeline/western-zhou.webp'),
  'spring-autumn': require('../../assets/images/guanshi/timeline/spring-autumn.webp'),
  'warring-states': require('../../assets/images/guanshi/timeline/warring-states.webp'),
  'qin': require('../../assets/images/guanshi/timeline/qin.webp'),
  'chu-han': require('../../assets/images/guanshi/timeline/chu-han.webp'),
  'western-han': require('../../assets/images/guanshi/timeline/western-han.webp'),
  'han-after-shiji': require('../../assets/images/guanshi/timeline/han-after-shiji.webp'),
  'three-kingdoms': require('../../assets/images/guanshi/timeline/three-kingdoms.webp'),
  'jin-sixteen': require('../../assets/images/guanshi/timeline/jin-sixteen.webp'),
  'north-south': require('../../assets/images/guanshi/timeline/north-south.webp'),
  'sui-tang': require('../../assets/images/guanshi/timeline/sui-tang.webp'),
  'five-dynasties': require('../../assets/images/guanshi/timeline/five-dynasties.webp'),
  'song-liao-xia-jin': require('../../assets/images/guanshi/timeline/song-liao-xia-jin.webp'),
  'yuan-ming-qing': require('../../assets/images/guanshi/timeline/yuan-ming-qing.webp'),
  'late-qing': require('../../assets/images/guanshi/timeline/late-qing.webp'),
  'republic': require('../../assets/images/guanshi/timeline/republic.webp'),
};

export function Artwork({ source, style, cover=false }: { source: number; style: ImageStyle; cover?:boolean }) {
  const { darkMode } = useApp();
  return <Image source={source} accessible={false} resizeMode={cover ? "cover" : "contain"} style={[style, { opacity: darkMode ? 0.72 : 1 }]}/>;
}

export function Meter({ value, total }: { value: number; total: number }) {
  const c = useColors();
  return <View style={{ flex: 1, height: 5, borderRadius: 5, backgroundColor: c.accentSoft }}>
    <View style={{ height: 5, borderRadius: 5, backgroundColor: c.accent, width: (total ? Math.min(value / total, 1) * 100 : 0) + '%' }}/>
  </View>;
}

export function Shortcuts({ items }: { items: { label: string; icon?: string; image?: number; active?: boolean; action: () => void }[] }) {
  const c = useColors();
  return <View style={{ flexDirection: 'row', gap: 3, marginTop: 12 }}>
    {items.map(item => <Pressable key={item.label} accessibilityRole="button" accessibilityState={item.active === undefined ? undefined : {expanded: item.active}} onPress={item.action}
      style={({pressed}) => ({ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 7,
        backgroundColor: item.active ? c.accentSoft : c.paper, borderRadius: 8, borderWidth: 1,
        borderColor: item.active ? c.accent : c.line, paddingVertical: 8, minHeight: 62, opacity: pressed ? 0.7 : 1 })}>
      {item.image ? <Artwork source={item.image} style={{width:38,height:38,borderRadius:8}}/> :
        <Icon name={item.icon ?? "index"} color={item.active ? c.accent : c.green} size={20}/>}
      <Text style={{ color: item.active ? c.accent : c.ink, fontSize: 12, textAlign: 'center' }}>{item.label}</Text>
      {item.active && <Text style={{position:'absolute',bottom:-9,color:c.accent,fontSize:10}}>▾</Text>}
    </Pressable>)}
  </View>;
}

export function ModuleTitle({ title }: { title: string }) {
  return <Text style={{ fontFamily: serif, fontWeight: '700', color: useColors().ink, fontSize: 21, lineHeight: 29 }}>{title}</Text>;
}
