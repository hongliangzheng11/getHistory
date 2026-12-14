import Svg, { Path } from 'react-native-svg';
import { Image, Platform, StyleSheet } from 'react-native';

export const serif = Platform.select({
  web: '"Songti SC", "STSong", "SimSun", "Noto Serif CJK SC", serif',
  ios: 'Songti SC',
  android: 'serif',
});

const strokes = {
  index: 'M6 3v18 M11 5h10 M11 12h7 M11 19h10 M3 5h6 M3 12h6 M3 19h6',
  people:
    'M8 12a4 4 0 1 1 .01 0 M1.8 20v-1c0-6.5 12.5-6.5 12.5 0v1 M15 4a4 4 0 0 1 0 7.5 M17 14c3 .6 5 2.6 5 5v1',
  chapters: 'M12 6Q7 2 2 4v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15',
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
        strokeWidth={1.8}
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
