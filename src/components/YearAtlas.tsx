import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { mapsAt, mapYears, mapFocus } from '../data/yearAtlas';
import { yearLabel } from '../data/historyAxis';
import { UNITS } from '../data/units';
import { OriginalFold } from './OriginalFold';
import { Pill, useColors } from './AppUI';
import { TopicAtlas } from './TopicAtlas';

export function YearAtlas({ year, onYear }: { year: number; onYear: (year: number) => void }) {
  const c = useColors();
  const [choice, setChoice] = useState<{ year: number; index: number }>();
  const maps = mapsAt(year);
  const current = maps[choice?.year === year ? choice.index : 0];
  const unit = UNITS.find(u => u.id === current?.topic);
  const earlier = mapYears.filter(y => y < year).slice(-2);
  const later = mapYears.filter(y => y > year).slice(0, 2);
  return <OriginalFold title={'联动地图 · ' + (maps.length ? maps.length + ' 幅' : '附近年份')}>
    <View style={{ gap: 9 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {[...earlier, year, ...later].map(y => <Pill key={y} label={yearLabel(y)} active={y === year} onPress={() => onYear(y)}/>)}
      </ScrollView>
      {current && unit ? <>
        <Text style={{ color: c.muted, lineHeight: 21 }}>时间轴选中 {yearLabel(year)}。图中地名按图幅所示阶段标注，跨年图包含其他年份的史事。</Text>
        {maps.length > 1 && <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {maps.map(({ frame, topic }, index) => <Pill key={topic + frame.date + frame.title} label={frame.title}
            active={maps[index] === current} onPress={() => setChoice({ year, index })}/>)}
        </View>}
        <TopicAtlas key={current.topic + current.frame.date + current.frame.title + year} unit={unit}
          preview={current.frame} anchor={current.frame.spots[mapFocus(current.frame, year)][1]}/>
      </> : <Text style={{ color: c.muted, lineHeight: 22 }}>这一年暂无对应图幅。选择附近的年份后，时间轴和地图会一起切换。</Text>}
    </View>
  </OriginalFold>;
}
