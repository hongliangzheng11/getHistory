import { ProgressSummary, WeakArticleReview } from '../../components/LearningProgress';
import { PersonalArchive } from '../../components/PersonalNotes';
import { MyHistory, SavedHistory } from '../../components/MyHistory';
import { uniqueEventIds } from '../../context/progress';
import { useAppRouter as useRouter } from '../../navigation';
import React, { useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  AppScreen,
  Card,
  FavoriteButton,

  SectionHeading,
  useColors,
} from '../../components/AppUI';
import { OriginalFold } from '../../components/OriginalFold';
import { art, Artwork, ModuleTitle } from '../../components/ModuleUI';
import { Icon, serif } from '../../components/Ink';
import { useApp } from '../../context/AppContext';
import { ReviewCard } from '../../components/ReviewCard';
import { StorageNotice } from '../../context/StorageNotice';
import { LearningBackupCard } from '../../components/LearningBackupCard';
import { tableRowCount } from '../../data/tables';
import { eventArticles } from '../../data/eventArticles';
import { readingResume } from '../../data/readingResume';
import { CHAPTERS, findLibraryItem, type LibraryItem } from '../../data/shiji';

function readingItem(id: string) {
  const item = findLibraryItem(id);
  return item?.type === 'person' ? undefined : item;
}
const FILTERS = ['最近浏览', '在读', '已读'] as const;
type Filter = (typeof FILTERS)[number];
const PAGE_SIZE = 4;

function StudyList({
  items,
  empty,
  favorites = false,
  resume = false,
}: {
  items: LibraryItem[];
  empty: string;
  favorites?: boolean;
  resume?: boolean;
}) {
  const colors = useColors();
  const router = useRouter();
  const state = useApp();
  const { readItems, positions, adjustedPositions, toggleRead } = state;
  const [limit, setLimit] = useState(PAGE_SIZE);
  if (!items.length)
    return (
      <Card>
        <Text style={[s.empty, { color: colors.muted }]}>{empty}</Text>
      </Card>
    );

  return (
    <Card style={s.list}>
      {items.slice(0, limit).map((item, index) => {
        const title = item.type === 'person' ? item.name : item.title;
        const done = readItems.includes(item.id);
        const block = positions[item.id];
        const section = item.type === 'event' && block !== undefined
          ? eventArticles[item.id.slice(6)]?.sections[block] : undefined;
        const progress =
          item.type === 'chapter' && block !== undefined
            ? item.category === '表'
              ? '原表第 ' + (block + 1) + ' / ' + tableRowCount(Number(item.number)) + ' 行'
              : '第 ' +
                Math.min(block + 1, item.classicalBlocks.length) +
                ' / ' +
                item.classicalBlocks.length +
                ' 段'
            : adjustedPositions.includes(item.id) ? '原位置已失效 · 重新选择' : '曾浏览';
        const label =
          item.type === 'person'
            ? '人物 · ' + item.role
            : item.type === 'event'
              ? '事件 · ' + item.era + (done ? ' · 已读' : section && block !== undefined ? ' · 第 ' + (block + 1) + ' 节' : adjustedPositions.includes(item.id) ? ' · 内容已调整' : '')
              : '卷' + item.number + ' · ' + (done ? '已读' : progress);
        return (
          <View
            key={item.id}
            style={[
              s.item,
              { borderTopColor: colors.line, borderTopWidth: index ? StyleSheet.hairlineWidth : 0 },
            ]}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={title + '，' + label}
              onPress={() => router.push({ pathname: '/detail/[id]', params: resume ? readingResume(state, item.id).params : { id: item.id, ...(section && !done ? { section: String(block) } : {}) } })}
              style={s.itemLink}
            >
              <Text style={[s.caption, { color: colors.muted }]}>{label}</Text>
              <Text style={[s.name, { color: colors.ink }]}>{title}</Text>
              {section && !done && (
                <Text style={[s.caption, { color: colors.muted }]}>{section.title}</Text>
              )}
            </Pressable>
            {favorites ? (
              <FavoriteButton id={item.id} />
            ) : item.type !== 'person' ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={title + (done ? '，取消已读' : '，标为已读')}
                onPress={() => toggleRead(item.id)}
                style={s.action}
              >
                <Text style={[s.actionText, { color: done ? colors.muted : colors.green }]}>
                  {done ? '取消已读' : '标为已读'}
                </Text>
              </Pressable>
            ) : null}
          </View>
        );
      })}
      {items.length > PAGE_SIZE ? (
        <Pressable
          accessibilityRole="button"
          style={[s.more, { borderColor: colors.line }]}
          onPress={() => setLimit(limit < items.length ? limit + PAGE_SIZE : PAGE_SIZE)}
        >
          <Text style={[s.actionText, { color: colors.accent }]}>
            {limit < items.length ? '再看 ' + Math.min(items.length - limit, PAGE_SIZE) + ' 条' : '收起'}
          </Text>
        </Pressable>
      ) : null}
    </Card>
  );
}

export default function MeScreen() {
  const router = useRouter();
  const colors = useColors();
  const {
    favorites,
    readItems,
    recentItems,
    positions,
    adjustedPositions,
    clearRecent,
    fontScale,
    darkMode,
    setDarkMode,
    changeFontScale,
    storageError,
  } = useApp();
  const [settings, setSettings] = useState(false);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  function toggleSettings() {
    setSettings(value=>!value);
    scroll.current?.scrollTo({y:0,animated:true});
  }
  const [filter, setFilter] = useState<Filter>('最近浏览');
  const [confirmClear, setConfirmClear] = useState(false);
  const favoriteItems = favorites
    .slice()
    .reverse()
    .map(findLibraryItem)
    .filter((item) => item !== undefined);
  const history = recentItems.map(findLibraryItem).filter((item) => item !== undefined);
  const completed = readItems
    .slice()
    .reverse()
    .map(readingItem)
    .filter((item) => item !== undefined);
  const readVolumes = completed.filter(item => item.type === 'chapter').length;
  const reading = [...new Set([...recentItems, ...Object.keys(positions), ...adjustedPositions])]
    .filter((id) => (positions[id] !== undefined || adjustedPositions.includes(id)) && !readItems.includes(id))
    .map(readingItem)
    .filter((item) => item !== undefined);
  const list = { 最近浏览: history, 在读: reading, 已读: completed }[filter];
  const empty = {
    最近浏览: '打开人物、事件或篇目后，可以从这里返回。',
    在读: '切换事件小节或阅读古文后，可以在这里接着读。',
    已读: '手动标为已读的事件和篇目会收在这里。',
  }[filter];
  const stats = [
    { label: '在读', count: reading.length, tone: colors.accent },
    { label: '已读完', count: completed.length, tone: colors.accent },
    { label: '收藏', count: favoriteItems.length, tone: colors.accent },
  ];
  const settingsPanel = <Card style={s.list}>
        <View style={s.setting}>
          <View style={s.flex}>
            <Text style={[s.name, { color: colors.ink }]}>正文大小</Text>
            <Text style={[s.caption, { color: colors.muted }]}>{Math.round(fontScale * 100)}%</Text>
          </View>
          {[-0.06, 0.06].map((delta) => {
            const disabled = delta < 0 ? fontScale <= 0.9 : fontScale >= 1.24;
            return (
              <Pressable
                key={delta}
                accessibilityRole="button"
                accessibilityLabel={delta < 0 ? '缩小字号' : '放大字号'}
                disabled={disabled}
                onPress={() => changeFontScale(delta)}
                style={[s.fontButton, { borderColor: colors.line, opacity: disabled ? 0.45 : 1 }]}
              >
                <Text style={{ color: colors.ink }}>{delta < 0 ? 'A−' : 'A+'}</Text>
              </Pressable>
            );
          })}
        </View>
        <View style={[s.setting, { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line }]}>
          <Text style={[s.name, s.flex, { color: colors.ink }]}>夜间阅读</Text>
          <Pressable accessibilityRole="switch" accessibilityLabel="夜间阅读" accessibilityState={{checked:darkMode}} onPress={()=>setDarkMode(!darkMode)} style={{minHeight:44,minWidth:48,justifyContent:"center",alignItems:"center"}}><View style={{width:42,height:24,borderRadius:12,borderWidth:1,borderColor:darkMode?colors.green:colors.muted,backgroundColor:darkMode?colors.green:colors.paperAlt,justifyContent:"center",alignItems:darkMode?"flex-end":"flex-start",paddingHorizontal:2}}><View style={{width:18,height:18,borderRadius:9,backgroundColor:darkMode?colors.paper:colors.muted}}/></View></Pressable>
        </View>
      </Card>;
  return (
    <AppScreen scrollRef={scroll}>
      <View style={{flexDirection:'row',alignItems:'center',gap:12,marginBottom:16}}>
        <Artwork source={art.avatar} style={{width:58,height:58,borderRadius:29}}/>
        <View style={{flex:1,gap:4}}>
          <ModuleTitle title="观史者"/>
          <Text style={{color:colors.muted,fontSize:14}}>我的历史</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="阅读设置" onPress={toggleSettings}
          style={{width:44,height:44,alignItems:'center',justifyContent:'center'}}>
          <Icon name="gear" color={colors.accent} size={25}/>
        </Pressable>
      </View>
      <StorageNotice />
      {settings && <View style={{marginBottom:12}}>{settingsPanel}</View>}
      <Card style={s.statsCard}>
        <View style={s.row}>
          {stats.map((stat, i) => (
            <View
              key={stat.label}
              style={[
                s.stat,
                { borderLeftWidth: i ? StyleSheet.hairlineWidth : 0, borderLeftColor: colors.line },
              ]}
            >
              <Text style={[s.count, { color: stat.tone }]}>{stat.count}</Text>
              <Text style={[s.caption, { color: colors.muted }]}>{stat.label}</Text>
            </View>
          ))}
        </View>
      </Card>

      <MyHistory/>
      <OriginalFold icon="clock" title="最近浏览 / 在读 / 已读" fontScale={fontScale}>
      <SectionHeading title="阅读记录" note={list.length + ' 条'} />
      <View style={[s.tabs, { backgroundColor: colors.paperAlt }]}>
        {FILTERS.map((label) => (
          <Pressable
            key={label}
            accessibilityRole="tab"
            accessibilityState={{ selected: filter === label }}
            onPress={() => setFilter(label)}
            style={[s.tab, filter === label && { backgroundColor: colors.ink }]}
          >
            <Text style={[s.actionText, { color: filter === label ? colors.paper : colors.ink }]}>
              {label}
            </Text>
          </Pressable>
        ))}
      </View>
      {filter === '最近浏览' && history.length > 0 && (confirmClear ? <Card style={{ gap: 10 }}>
        <Text style={{ color: colors.ink, lineHeight: 24 }}>仅清除最近浏览。收藏、已读、阅读位置和答题记录会保留。</Text>
        <View style={{ flexDirection: 'row', gap: 20 }}>
          <Pressable accessibilityRole="button" onPress={() => setConfirmClear(false)} style={{ minHeight: 44, justifyContent: 'center' }}><Text style={{ color: colors.green }}>取消</Text></Pressable>
          <Pressable accessibilityRole="button" onPress={() => { clearRecent(); setConfirmClear(false); }} style={{ minHeight: 44, justifyContent: 'center' }}><Text style={{ color: colors.accent, fontWeight: '700' }}>确认清除</Text></Pressable>
        </View>
      </Card> : <Pressable accessibilityRole="button" onPress={() => setConfirmClear(true)} style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-end' }}><Text style={{ color: colors.accent }}>清除最近浏览</Text></Pressable>)}
      <StudyList key={filter} items={list} empty={empty} resume={filter === FILTERS[1]} />
      </OriginalFold>
      <OriginalFold icon="star" title="我的收藏与时间轴" fontScale={fontScale}>
      <SectionHeading title="我的收藏" note={favoriteItems.length + ' 条'} />
      <StudyList items={favoriteItems} favorites empty="轻点书签，把想再看的事件、人物和篇目留在这里。" />
      <SavedHistory/>
      </OriginalFold>
      <PersonalArchive/>
      <Card onPress={()=>router.push({pathname:'/review',params:{mode:'mistakes'}})} style={{marginVertical:8}}>
        <View style={{flexDirection:'row',alignItems:'center',gap:10}}>
          <Icon name="assessment" color={colors.accent}/>
          <Text style={{flex:1,color:colors.ink,fontFamily:serif,fontSize:16,fontWeight:'600'}}>错题本</Text>
          <Text style={{color:colors.muted}}>›</Text>
        </View>
      </Card>

      <Pressable accessibilityRole="button" onPress={toggleSettings}
        style={{backgroundColor:colors.paper,borderRadius:14,minHeight:54,paddingHorizontal:15,flexDirection:'row',alignItems:'center',gap:10}}>
        <Icon name="gear" color={colors.accent}/>
        <Text style={{flex:1,fontSize:16,fontFamily:serif,fontWeight:'600',color:colors.ink}}>字号与夜间模式</Text>
        <Icon name="up" color={colors.muted} size={16}/>
      </Pressable>
      <SectionHeading title="历史学习进度"/>
      <Card style={{gap:10}}>
        <Text style={[s.caption,{color:colors.muted}]}>《史记》已读 {readVolumes} / {CHAPTERS.length} 篇</Text>
        <ProgressSummary ids={uniqueEventIds} explain countNote="跨时期相同文章只计一次；同一史事的不同视角可分别学习。" />
      </Card>
      <WeakArticleReview/><ReviewCard/>
      {/* Temporarily hidden in normal app builds; opt in only for isolated development regressions. */}
      {__DEV__ && process.env.EXPO_PUBLIC_GUANSHI_TEST_BACKUP_UI === '1' && <LearningBackupCard />}
      {!storageError ? (
        <Text style={[s.localNote, { color: colors.muted }]}>{Platform.OS === 'android' ? '学习记录保存在本机，应用已关闭 Android 云备份与系统设备迁移。卸载或清除应用数据会丢失记录。' : Platform.OS === 'web' ? '学习记录保存在当前浏览器中，同源标签页共享。' : '学习记录保存在本机，系统备份设置可能影响换机恢复。'}</Text>
      ) : null}
      <SectionHeading title="关于" />
      <Pressable accessibilityRole="button" onPress={() => router.push('/modal')}>
        <Card style={s.about}>
          <View style={s.flex}>
            <Text style={[s.name, { color: colors.ink }]}>关于观史</Text>
            <Text style={[s.caption, { color: colors.muted }]}>收录范围、内容来源与版本信息</Text>
          </View>
          <Icon name="arrow" color={colors.accent} size={18} />
        </Card>
      </Pressable>
    </AppScreen>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row' },
  flex: { flex: 1, gap: 4 },
  statsCard: { paddingHorizontal: 14, paddingVertical: 16, borderRadius: 16, marginBottom: 10 },
  stat: { flex: 1, alignItems: 'center', gap: 3 },
  count: { fontFamily: serif, fontSize: 29, fontWeight: '700', fontVariant: ['tabular-nums'] },
  caption: { fontSize: 12, lineHeight: 19 },
  track: { marginTop: 14, marginBottom: 8, height: 4, borderRadius: 3, overflow: 'hidden' },
  fill: { height: 4, borderRadius: 3 },
  tabs: { flexDirection: 'row', padding: 3, borderRadius: 25, marginBottom: 10 },
  tab: { flex: 1, minHeight: 44, justifyContent: 'center', alignItems: 'center', borderRadius: 22 },
  list: { paddingVertical: 2, paddingHorizontal: 14 },
  item: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  itemLink: { flex: 1, gap: 3, paddingVertical: 13 },
  name: { fontFamily: serif, fontSize: 16, fontWeight: '700', lineHeight: 24 },
  action: { minHeight: 46, paddingHorizontal: 4, justifyContent: 'center' },
  actionText: { fontSize: 13, lineHeight: 20, fontWeight: '600', textAlign: 'center' },
  more: {
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  empty: { fontSize: 13, lineHeight: 22, textAlign: 'center', paddingVertical: 5 },
  setting: { minHeight: 66, flexDirection: 'row', gap: 8, alignItems: 'center', paddingVertical: 8 },
  fontButton: {
    minWidth: 46,
    minHeight: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  localNote: { textAlign: 'center', fontSize: 12, lineHeight: 19, marginTop: 11 },
  about: { flexDirection: 'row', gap: 12, alignItems: 'center' },
});
