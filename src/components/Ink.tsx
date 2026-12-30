import Svg, { Path } from 'react-native-svg';
import { Image, Platform, StyleSheet } from 'react-native';

export const serif = Platform.select({
  web: '"Songti SC", "STSong", "SimSun", "Noto Serif CJK SC", serif',
  ios: 'Songti SC',
  android: 'serif',
});

const strokes = {
  index: 'M2 8L12 2 22 8z M4 10h16 M5 10v9 M10 10v9 M14 10v9 M19 10v9 M3 19h18 M2 22h20',
  people: 'M12 3a9 9 0 1 0 .01 0 M17 7l-3 7-7 3 3-7z M12 12h.01',
  gear: 'M10 2h4l1 3 2 1 3-1 2 4-2 2v2l2 2-2 4-3-1-2 1-1 3h-4l-1-3-2-1-3 1-2-4 2-2v-2L2 9l2-4 3 1 2-1z M12 8a4 4 0 1 0 .01 0',
  star: 'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z',
  note: 'M14 21H3V3h15v6 M7 8h7 M7 12h5 M12 18l8-8 2 2-8 8-3 1z',
  network: 'M5 3a2 2 0 1 0 .01 0 M19 3a2 2 0 1 0 .01 0 M5 17a2 2 0 1 0 .01 0 M19 17a2 2 0 1 0 .01 0 M7 7l10 10 M7 17L17 7',
  chapters: 'M12 6Q7 2 2 4v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15',
  plan: 'M7 3h10v18H5V5a2 2 0 0 1 2-2 M8 7h6 M8 11h6 M8 15h3 M17 3l3 2v16h-3',
  chart: 'M4 20h17 M6 17V9h3v8 M11 17V5h3v12 M16 17v-6h3v6',
  assessment: 'M7 4h10v3H7z M6 5H4v16h16V5h-2 M8 11h8 M8 15h8 M8 18h5',
  map: 'M2 6l6-3 8 3 6-3v15l-6 3-8-3-6 3z M8 3v15 M16 6v15',
  clock: 'M12 2a10 10 0 1 0 .01 0 M12 6v6l4 3',
  check: 'M5 12l4 4 10-10',
  practice: 'M3 11a9 9 0 0 1 16-5l2 3 M21 3v6h-6 M21 13a9 9 0 0 1-16 5l-2-3 M3 21v-6h6',
  me: 'M12 12a4.6 4.6 0 1 1 .01 0 M4 21v-1c0-7.8 16-7.8 16 0v1',
  search: 'M10.4 18a7.6 7.6 0 1 1 .01 0 M16 16l5.5 5.5',
  back: 'M15 5l-7 7 7 7',
  down: 'M5 9l7 7 7-7',
  up: 'M5 15l7-7 7 7',
  arrow: 'M4 12h16 M14 6l6 6-6 6',
  bookmark: 'M5 4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v18l-7-5-7 5z',
};
export function Icon({
  name,
  color,
  size = 22,
  filled = false,
}: {
  name: string;
  color: string;
  size?: number;
  filled?: boolean;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d={strokes[name as keyof typeof strokes] ?? strokes.index}
        stroke={color}
        strokeWidth={1.65}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill={filled ? color : 'none'}
      />
    </Svg>
  );
}

// Existing project art, a visual interpretation of the Chu-Han period.
export function Landscape() {
  return (
    <Image
      source={require('../../assets/images/hongmen-banquet-v2.png')}
      resizeMode="cover"
      style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]}
    />
  );
}
