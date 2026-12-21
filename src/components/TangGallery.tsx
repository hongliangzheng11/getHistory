import { Link, type Href } from 'expo-router';
import { useState } from 'react';
import { Image, Text, View, Pressable, StyleSheet } from 'react-native';
import { useColors, Pill } from './AppUI';
import { serif } from './Ink';
import { findLibraryItem, type Event } from '../data/shiji';
const plates = [
  {
    title: '宫门前的清晨',
    kind: '历史场景',
    image: require('../../assets/suitang/gate.png'),
    note: '据建成、元吉入宫的记载想象。人物外貌、城门形制和天气为艺术处理。',
    credit: 'AI 艺术插图',
    events: ['xuanwu'],
    people: ['li-shimin', 'li-jiancheng', 'li-yuanji'],
  },
  {
    title: '含元殿与两翼楼阁',
    kind: '建筑复原示意',
    image: require('../../assets/suitang/hall.png'),
    note: '唐大明宫含元殿建成于663年。观察高台、正殿和两侧楼阁的布局。图中尺度、色彩和登殿方式仅作示意。',
    credit: 'AI 艺术复原 · 含元殿遗址资料',
    url: 'https://www.mct.gov.cn/whzx/whyw/201112/t20111201_707767.htm',
    events: ['kaiyuan', 'two-saints'],
    people: ['li-zhi', 'li-longji'],
  },
  {
    title: '唐三彩马',
    kind: '文物实拍',
    image: require('../../assets/suitang/met-42189.jpg'),
    note: '7世纪末至8世纪上半叶，施三彩釉及彩绘的陶马。留意鞍具和鬃毛，想想陶工怎样表现一匹备好鞍的马。',
    credit: '大都会艺术博物馆 · 公共领域',
    url: 'https://www.metmuseum.org/art/collection/search/42189',
    events: ['kaiyuan', 'frontier'],
    people: [],
  },
  {
    title: '海兽葡萄镜',
    kind: '文物实拍',
    image: require('../../assets/suitang/met-49587.jpg'),
    note: '8世纪，青铜。照片展示镜背，中央的钮、四周的兽纹和葡萄藤蔓层层相扣。仅供了解时代风物，未指认镜主。',
    credit: '大都会艺术博物馆 · 公共领域',
    url: 'https://www.metmuseum.org/art/collection/search/49587',
    events: ['guifei'],
    people: ['yang-yuhuan'],
  },
  {
    title: '洛阳相逢',
    kind: '历史场景',
    image: require('../../assets/suitang/poets.png'),
    note: '以744年李白、杜甫在洛阳相识为题。柳树、卷轴和交谈场面为画面想象，两人的面貌没有据此考定。',
    credit: 'AI 艺术插图',
    events: ['poets'],
    people: ['li-bai', 'du-fu'],
  },
  {
    title: '唐蕃会盟碑',
    kind: '文物实拍',
    image: require('../../assets/suitang/tang-tibetan-stele.jpg'),
    note: '拉萨大昭寺前的会盟碑正面，823年立。碑文以藏、汉文字记载盟约，照片摄于2006年。',
    credit: 'Inhorw · Wikimedia Commons',
    url: 'https://commons.wikimedia.org/wiki/File:Tang-Tibetan_alliance_stele.jpg',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    events: ['treaty'],
    people: ['ralpacan', 'liu-yuanding'],
  },
  {
    title: '张议潮出行图局部',
    kind: '文物实拍',
    image: require('../../assets/suitang/zhang-yichao-mural.jpg'),
    note: '敦煌莫高窟第156窟晚唐壁画，描绘归义军首领张议潮的出行仪仗。细看旗帜、骑兵与乐队，这是纪功画的历史表现。',
    credit: '莫高窟壁画 · 公共领域',
    url: 'https://commons.wikimedia.org/wiki/File:Dunhuang_Zhang_Yichao_army.jpg',
    events: ['guiyi'],
    people: ['zhang-yichao'],
  },
  {
    title: '咸通九年金刚经卷首',
    kind: '文物实拍',
    image: require('../../assets/suitang/diamond-sutra.jpg'),
    note: '868年印本的卷首说法图与部分经文，英国图书馆馆藏号 Or.8210/P.2。纪年与施印者姓名见下一图的卷末题记。',
    credit: '英国图书馆 · CC0 1.0',
    url: 'https://commons.wikimedia.org/wiki/File:Diamond_Sutra_of_868_AD_-_The_Diamond_Sutra_(868),_frontispiece_and_text_-_BL_Or._8210-P.2.jpg',
    events: ['diamond'],
    people: ['wang-jie'],
  },
  {
    title: '金刚经卷末纪年题记',
    kind: '文物实拍',
    image: require('../../assets/suitang/diamond-colophon.jpg'),
    note: '卷末右侧印经区的最后一列记载咸通九年四月十五日、王玠为父母施印。此唐历日期对应868年5月11日。',
    credit: '国际敦煌项目 · 摄影作者不详',
    url: 'https://commons.wikimedia.org/wiki/File:Colophon_(end_note)_to_the_printed_copy_of_the_Diamond_Sutra,_(_Dunhuang).jpg',
    license: 'CC BY 2.5',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.5/',
    events: ['diamond'],
    people: ['wang-jie'],
  },
];
export const cover = plates[1].image;
export function TangGallery({ itemId }: { itemId?: string }) {
  const c = useColors(),
    [filter, set] = useState('全部');
  const list = plates.filter((p) =>
    itemId
      ? itemId.startsWith('event-')
        ? p.events.includes(itemId.slice(6))
        : p.people.includes(itemId.slice(7))
      : filter === '全部' || filter === p.kind,
  );
  if (!list.length) return null;
  return (
    <View style={{ gap: 14, marginTop: itemId ? 15 : 0 }}>
      {!itemId && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {['全部', '文物实拍', '建筑复原示意', '历史场景'].map((k) => (
            <Pill key={k} label={k} active={filter === k} onPress={() => set(k)} />
          ))}
        </View>
      )}
      {list.map((plate) => (
        <Plate key={plate.title} plate={plate} related={!itemId} />
      ))}
      {!itemId && (
        <Text style={{ fontSize: 12, lineHeight: 20, color: c.muted }}>
          文物图片可点出处查看馆藏信息。艺术插图和复原示意仅供辅助理解。
        </Text>
      )}
    </View>
  );
}
function Plate({ plate: p, related }: { plate: (typeof plates)[number]; related: boolean }) {
  const c = useColors();
  const [zoom, toggle] = useState(false);
  const artifact = p.kind === '文物实拍';
  const event = findLibraryItem('event-' + p.events[0]) as Event;
  return (
    <View style={{ backgroundColor: c.paper, borderRadius: 14, overflow: 'hidden' }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={(zoom ? '还原' : '放大') + p.title}
        accessibilityState={{ expanded: zoom }}
        onPress={() => toggle(!zoom)}
      >
        <View
          style={{
            width: '100%',
            backgroundColor: artifact ? '#E8E1D3' : '#342F28',
            aspectRatio: artifact ? (zoom ? 0.75 : 1.55) : zoom ? 1.1 : 16 / 9,
          }}
        >
          <Image
            accessibilityLabel={p.title}
            source={p.image}
            resizeMode={zoom && !artifact ? 'cover' : 'contain'}
            style={{ width: '100%', height: '100%' }}
          />
        </View>
        <Text
          style={{
            position: 'absolute',
            right: 8,
            bottom: 8,
            color: '#FFF9E9',
            backgroundColor: '#161E21C9',
            paddingVertical: 5,
            paddingHorizontal: 9,
            fontSize: 11,
            borderRadius: 8,
          }}
        >
          {zoom ? '还原' : artifact ? '放大' : '看局部'}
        </Text>
      </Pressable>
      <View style={{ padding: 13, gap: 7 }}>
        <Text style={{ color: artifact ? c.green : c.accent, fontSize: 12, fontWeight: '600' }}>
          {p.kind}
        </Text>
        <Text style={{ fontSize: 18, fontFamily: serif, color: c.ink, fontWeight: '700' }}>{p.title}</Text>
        <Text style={{ color: c.muted, lineHeight: 21, fontSize: 13 }}>{p.note}</Text>
        {p.url ? (
          <Link href={p.url as Href} style={[styles.link, { color: c.green }]}>
            {p.credit} ↗
          </Link>
        ) : (
          <Text style={{ color: c.muted, fontSize: 12 }}>{p.credit}</Text>
        )}
        {p.licenseUrl && (
          <Link href={p.licenseUrl as Href} style={[styles.link, { color: c.green }]}>
            {p.license} · 原图未改动
          </Link>
        )}
        {related && (
          <Link
            href={{ pathname: '/detail/[id]', params: { id: event.id } }}
            style={[styles.link, { borderTopWidth: 1, borderColor: c.line, color: c.accent, fontSize: 14 }]}
          >
            读史事 · {event.title}　›
          </Link>
        )}
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  link: { fontSize: 13, lineHeight: 22, paddingVertical: 10, fontWeight: '600' },
});
