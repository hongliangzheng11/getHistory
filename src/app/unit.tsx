import { Redirect, useLocalSearchParams } from 'expo-router';
import { SuiTangGuide } from '../components/SuiTang';
import { TopicGuide } from '../components/TopicGuide';
import { UNITS } from '../data/units';
export default function UnitScreen() {
  const {
    topic = 'chu',
    chapter,
    year,
    anchor,
    royal,
    view,
  } = useLocalSearchParams<{
    topic?: string;
    chapter?: string;
    year?: string;
    anchor?: string;
    royal?: string;
    view?: string;
  }>();
  if (topic === 'tang')
    return (
      <SuiTangGuide
        key={[chapter, year, anchor, royal, view].join('/')}
        chapter={chapter}
        year={year}
        anchor={anchor}
        royal={royal}
        view={view}
      />
    );
  const unit = UNITS.find((u) => u.id === topic);
  return unit ? (
    <TopicGuide
      key={[topic, view, anchor, royal].join('/')}
      unit={unit}
      view={view}
      anchor={anchor}
      royal={royal}
    />
  ) : (
    <Redirect href="/topics" />
  );
}
