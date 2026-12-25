import { selectionLabel } from '../data/readingGuides';
import { UNITS } from '../data/units';
import { useAppRouter as useRouter } from '../navigation';
import Constants from 'expo-constants';
import { CHAPTERS, PEOPLE, EVENTS } from '../data/shiji';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppScreen, Card, PageHeading, useColors } from '../components/AppUI';
import { OriginalFold } from '../components/OriginalFold';

export default function AboutScreen() {
  const router = useRouter();
  const colors = useColors();
  return (
    <AppScreen>
      <Pressable
        onPress={() => router.back()}
        style={[styles.close, { borderColor: colors.line, backgroundColor: colors.paper }]}
      >
        <Text style={{ color: colors.ink, fontSize: 13 }}>‹　返回</Text>
      </Pressable>
      <PageHeading
        eyebrow="关于本项目"
        title="观史"
        subtitle="把篇章、人物与事件放回同一条历史脉络里。"
      />
      <Card style={styles.card}>
        <Text style={[styles.label, { color: colors.accent }]}>全书阅读范围</Text>
        <Text style={[styles.title, { color: colors.ink }]}>《史记》{CHAPTERS.length} 卷</Text>
        <Text style={[styles.body, { color: colors.muted }]}>
          收录 {UNITS.length} 个专题、{PEOPLE.length} 位人物、{EVENTS.length}{' '}
          个事件。时间线从上古传说延伸至1949年，汉武帝以后的史事另列来源。
        </Text>
      </Card>
      <View style={styles.spacer} />
      <Card style={styles.card}>
        <Text style={[styles.label, { color: colors.green }]}>版权与资料说明</Text>
        <Text style={[styles.body, { color: colors.muted }]}>
          原文采用维基文库《史记（维基文库点校本）》电子文本，篇目页附校勘记。正文按自然段重排，十表按行显示。转录和标点遵循
          CC BY-SA 4.0 许可。底本名称及整理说明可在阅读页离线查阅。
        </Text>
        <Text style={[styles.body, { color: colors.muted }]}>OpenCC 字表来源 · Apache 2.0 许可</Text>
        <OriginalFold title="技术与字表说明">
          <Text style={[styles.body, { color: colors.muted }]}>古文检索使用 OpenCC 1.1.9 的繁简字表，取首个等长映射并补充常用异体字。</Text>
        </OriginalFold>
      </Card>
      <View style={styles.spacer} />
      <Card style={styles.card}>
        <Text style={[styles.label, { color: colors.accent }]}>白话释义进度</Text>
        <Text style={[styles.body, { color: colors.muted }]}>
          已为 {CHAPTERS.filter((v) => v.passages.length).length} 卷中的{' '}
          {CHAPTERS.reduce((n, v) => n + v.passages.length, 0)}{' '}
          处选段撰写白话释义。其中 {CHAPTERS.filter(v => selectionLabel(v) === '篇首选句').length} 卷仅译篇首短句。
          在“读史”中选“多处选译”，可查看有两处及以上选译的篇目。原文按点校本保留，尚未逐字校勘。
        </Text>
      </Card>
      <View style={styles.spacer} />
      <Card style={styles.card}>
        <Text style={[styles.label, { color: colors.gold }]}>配图与阅读说明</Text>
        <Text style={[styles.body, { color: colors.muted }]}>
          专题封面为艺术示意，地名图展示大致方位。
        </Text>
      </Card>
      <View style={styles.versionRow}>
        <Text style={[styles.body, { color: colors.muted }]}>版本 {Constants.expoConfig?.version ?? '0.10.0'} · 手机试读版</Text>
        <Text style={[styles.body, { color: colors.muted }]}>离线内容 · 本机保存</Text>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  close: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 22,
  },
  card: { padding: 17 },
  label: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8 },
  title: { fontSize: 20, fontWeight: '700', marginTop: 7 },
  body: { fontSize: 12, lineHeight: 20, marginTop: 8 },
  spacer: { height: 11 },
  versionRow: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', marginTop: 17 },
});
