import { useLayoutEffect, useState } from 'react';
import { PanResponder, Platform, Pressable, ScrollView, Text, View, type GestureResponderEvent, type ViewStyle } from 'react-native';
import { axisWindow, calendarYear, coordinate, firstYear, lastYear, regimeBands, yearLabel } from '../data/historyAxis';
import { useColors } from './AppUI';

function separation(event: GestureResponderEvent) {
  const [a, b] = event.nativeEvent.touches;
  return a && b ? Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY) : 0;
}

type Props = { year: number; level: number; onChange: (year: number, level: number) => void };

export function HistoryRuler({ year, level, onChange }: Props) {
  const c = useColors();
  const [width, setWidth] = useState(300);
  const window = axisWindow(year, level);
  const { start, end, ticks, span, center, visible } = window;
  const x = (point: number) => (point - start) * width / span;
  const [gesture] = useState(() => {
    let latest = { center, level, span, start, width, onChange };
    let state = { point: center, distance: 0, level, span, dragged: false, pinched: false };
    const select = (point: number, scale = state.level) => {
      latest.onChange(calendarYear(Math.min(coordinate(lastYear), Math.max(firstYear, Math.round(point)))), scale);
    };
    const responder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderGrant: event => {
      const current = latest;
      state = { point: current.center, distance: separation(event), level: current.level, span: current.span, dragged: false, pinched: false };
    },
    onPanResponderMove: (event, gesture) => {
      const distance = separation(event);
      if (distance) {
        state.pinched = true;
        if (!state.distance) state.distance = distance;
        const factor = distance / state.distance;
        const change = factor > 1.35 ? 1 : factor < 0.74 ? -1 : 0;
        const next = Math.max(0, Math.min(2, state.level + change));
        if (next !== state.level) {
          state.distance = distance;
          state.level = next;
          select(state.point, next);
        }
      } else if (!state.pinched && (state.dragged || Math.abs(gesture.dx) > 4)) {
        state.dragged = true;
        select(state.point - gesture.dx * state.span / latest.width, state.level);
      }
    },
    onPanResponderRelease: event => {
      if (!state.dragged && !state.pinched) {
        select(latest.start + event.nativeEvent.locationX * state.span / latest.width);
      }
    },
    });
    return { responder, update: (value: typeof latest) => { latest = value; } };
  });
  useLayoutEffect(() => {
    gesture.update({ center, level, span, start, width, onChange });
  }, [gesture, center, level, span, start, width, onChange]);
  const bands = regimeBands.filter(b => b.start <= end && b.end >= start);
  const lanes: number[] = [];
  const bars = bands.map(b => {
    const left = Math.max(0, x(b.start));
    const right = Math.min(width, x(b.end));
    const lane = lanes.findIndex(last => last + 2 <= left);
    const index = lane < 0 ? lanes.length : lane;
    lanes[index] = right;
    return { ...b, left, size: Math.max(2, right - left), index };
  });
  const eventLanes: number[] = [];
  const marks = level === 0 ? [] : visible.map(({ row, start: a, end: b }) => {
    const left = Math.max(0, x(a));
    const size = Math.min(width, x(b)) - left;
    const lane = eventLanes.findIndex(last => last + 8 <= left);
    const index = lane < 0 ? eventLanes.length : lane;
    eventLanes[index] = left + size;
    return { row, left, size, index };
  });
  const height = level === 0 ? 44 : 44 + lanes.length * 24 + eventLanes.length * 12;
  const touchStyle = Platform.OS === 'web' ? { touchAction: 'none' } as ViewStyle : {};
  const eras = [["先秦",-3300],["秦汉",-221],["魏晋",220],["隋唐",581],["宋元",960],["明清",1368],["近代",1840]] as const;
  return <View>
    {level === 0 && <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{flexGrow:1}} aria-label="历史分期">
      {eras.map(([label, from], index) => {
        const active = year >= from && year < (eras[index+1]?.[1] ?? Infinity);
        return <Pressable key={label} accessibilityRole="button" accessibilityState={{selected:active}} onPress={()=>onChange(from,1)}
          style={{flex:1, minWidth:38,minHeight:44,justifyContent:"center",alignItems:"center",borderBottomWidth:2,borderColor:active?c.accent:c.line,backgroundColor:active?c.accentSoft:c.paper}}>
          <Text style={{color:active?c.accent:c.green,fontWeight:"700",fontSize:12}}>{label}</Text>
        </Pressable>;
      })}
    </ScrollView>}
    <View testID="history-ruler" {...gesture.responder.panHandlers}
    onLayout={event => setWidth(event.nativeEvent.layout.width)}
    style={[{ height, overflow: 'hidden', marginHorizontal: 2 }, touchStyle]}>
    <View pointerEvents="none" style={{ flex: 1 }}>
      {ticks.map(tick => {
        const left = x(tick > 0 ? coordinate(tick) : tick);
        const label = tick === 0 ? '1年' : yearLabel(tick);
        return <View key={tick} style={{ position: 'absolute', left, top: 0, bottom: 0 }}>
          {left >= 23 && left <= width - 23 && (level !== 0 || tick % 1000 === 0) && <Text style={{ color: c.muted, fontSize: 10, width: 50, marginLeft: -25, textAlign: 'center' }}>{label}</Text>}
          <View style={{ position: 'absolute', top: 18, bottom: 0, width: 1, backgroundColor: c.line }}/>
        </View>;
      })}
      {level !== 0 && bars.map(b => <View key={b.name + b.range} style={{
        position: 'absolute', top: 22 + b.index * 24, left: b.left, width: b.size, height: 20,
        backgroundColor: b.start <= center && center <= b.end ? c.green : b.uncertain ? c.paperAlt : c.greenSoft, borderColor: c.green,
        borderWidth: b.uncertain ? 1 : 0, borderStyle: b.uncertain ? 'dashed' : 'solid', borderRadius: 3,
      }}>
        {b.size > b.name.length * 11 + 5 && <Text numberOfLines={1} style={{ fontSize: 11, lineHeight: 19, textAlign: 'center', color: b.start <= center && center <= b.end ? c.background : c.green }}>{b.name}</Text>}
      </View>)}
      <View style={{ position: 'absolute', bottom: 19, height: 1, backgroundColor: c.muted, width }}/>
      {marks.map(({ row, left, size, index }) => {
        const uncertain = row.time.precision === 'approximate';
        return <View key={row.id} style={{ position: 'absolute', left: left - 3, bottom: 16 + index * 12, width: Math.max(7, size + 6), height: 7,
          borderRadius: 4, borderWidth: 1, borderColor: c.accent, borderStyle: uncertain ? 'dashed' : 'solid',
          backgroundColor: uncertain ? c.paper : row.level === 'major' ? c.accent : c.paper }}/>
      })}
      <View style={{ position: 'absolute', left: x(center) - 1, top: 16, bottom: 4, width: 2, backgroundColor: c.accent }}/>
    </View>
    </View>
  </View>;
}
