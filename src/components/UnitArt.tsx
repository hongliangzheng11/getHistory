import { useId } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import type { Unit } from '../data/units';
import { Landscape } from './Ink';

// Decorative silhouettes, independent of the geographic diagrams.
export function UnitArt({ unit, small = false }: { unit: Unit; small?: boolean }) {
  const gradientId = 'wash-' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  if (unit.art === 'camp') return <Landscape />;
  const ink = '#19292B',
    gold = '#F9D49C';
  const horizon = unit.art === 'boat';
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox={small ? '0 0 360 120' : '0 0 360 190'}
      style={StyleSheet.absoluteFill}
      preserveAspectRatio="xMidYMid slice"
    >
      <Defs>
        <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={unit.tone} />
          <Stop offset=".43" stopColor={unit.tone} stopOpacity=".63" />
          <Stop offset="1" stopColor={ink} />
        </LinearGradient>
      </Defs>
      <Rect width={360} height={190} fill="#E8CDA8" />
      <Rect width={360} height={190} fill={'url(#' + gradientId + ')'} />
      <Circle cx={unit.art === 'mountain' ? 249 : 198} cy={49} r={27} fill={gold} opacity=".94" />
      <Path
        d="M80 49h137l-44-3-14-4-13 2-11-5-14 4Zm100 13h125l-32-4-19-5-29 7Z"
        fill="#FFE7C4"
        opacity=".39"
      />
      <Path
        d="M0 40l25-6 9 6 7-1 12 12 19 7 14-4 6 4 11-1 19 10 19-11 7 1 6-4 16 10 7-2 15 9 12 1 14 7 15-1 20-12 7 2 14-12 4 1 10-9 13 9 22-18 10 3 12-10 15 9v81H0Z"
        fill={ink}
        opacity=".3"
      />
      <Path
        d="M0 49L28 63 45 57 75 78 98 84 119 79 140 89 171 92 188 88 214 91 248 79 260 84 275 71 287 74 325 56 333 60 360 45V106H0Z"
        fill={ink}
        opacity=".55"
      />
      <Path d="M0 78Q64 82 119 101L196 110 289 99 360 75V190H0Z" fill={ink} opacity=".88" />
      {unit.art === 'gate' && (
        <G fill={ink}>
          <Path d="M182 107v-9l46-8V79h66v12l66-5v30Z" />
          {[0, 15].map((i) => (
            <G key={i} transform={'translate(261 ' + (39 + i) + ') scale(' + (i ? 1 : 0.8) + ')'}>
              <Path d="M-51 11Q-22 10-14-5L-14-9 -12-6H12L14-9 14-5Q22 10 51 11L46 15H-46ZM-32 16H32V29H-32Z" />
              {[-24, -12, 0, 12, 24].map((x) => (
                <Rect key={x} x={x - 2} y={16} width={4} height={10} fill={unit.tone} />
              ))}
            </G>
          ))}
          <Path d="M253 100v-9a8 8 0 0 1 16 0v9" fill={unit.tone} />
        </G>
      )}
      {horizon && (
        <G>
          <Path d="M0 93Q145 102 360 89V114H0Z" fill={unit.tone} />
          {[0, 1, 2, 3].map((i) => (
            <Path
              key={i}
              d={'M' + (150 + i * 11) + ' ' + (96 + i * 4) + 'h' + (102 - i * 18)}
              stroke={gold}
              opacity=".5"
            />
          ))}
          {[1, 0.45].map((scale, i) => (
            <G
              key={i}
              transform={'translate(' + (i ? 139 : 266) + ' ' + (i ? 93 : 99) + ') scale(' + scale + ')'}
              fill={ink}
            >
              <Path d="M-51-16Q-20-7 47-13L37-2H-39ZM-10-81h2v74h-2ZM19-66h2v57h-2ZM-12-76Q-42-46-33-22L-6-19ZM17-61Q-3-45 1-21L25-19Z" />
              <Path d="M-24-58l14 2M-30-46l21 2M-33-34l25 2M9-48l10 1M4-36l17 2" stroke={unit.tone} />
            </G>
          ))}
        </G>
      )}
      {unit.art === 'city' && (
        <G fill={ink}>
          <Path d="M112 111V94H140V78H172V92H206V64H235V49H245V34H257V49H266V68H294V79H310V60H334V82H360V115Z" />
          {[212, 223, 240, 250, 261, 277, 288, 316, 326].map((x) => (
            <Path key={x} d={'M' + x + ' 85v4m0-12v4'} stroke={gold} />
          ))}
        </G>
      )}
      {unit.art === 'mountain' && (
        <G fill={ink}>
          <Path d="M140 114L206 94 222 88 233 89 248 77 266 80 288 62 294 65 313 46 323 53 336 45 360 70V121Z" />
          {[256, 287, 308, 343].map((x, i) => (
            <Path
              key={x}
              transform={'translate(' + x + ' ' + [79, 66, 55, 54][i] + ')'}
              d="M0-23L-6-12H-3L-10-6H-4L-11 0H-1V9H1V0H11L5-6H10L3-13H6Z"
            />
          ))}
        </G>
      )}
      <Path
        d="M62 31q7-1 9 4 4-7 11-6M91 24q5 0 7 4 3-5 8-5M87 42q4-1 6 2 2-4 6-4"
        stroke={ink}
        strokeWidth={1.4}
        fill="none"
      />
      {!small && <Rect y="109" width={360} height={81} fill={ink} opacity=".42" />}
    </Svg>
  );
}
