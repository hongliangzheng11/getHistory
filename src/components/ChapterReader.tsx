import { Link, type Href } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { useApp } from '../context/AppContext';
import { matchRange } from '../data/normalize';
import type { Chapter } from '../data/shiji';
import { tableRowCount } from '../data/tables';
import { useColors } from './AppUI';
import { HistoryTable } from './HistoryTable';
import { serif } from './Ink';
import { Connections, Mark, Translation } from './Reading';

export type ReaderTarget = { block?: string; q?: string; translation?: string; table?: string };
type Mode = '原文' | '原文与释义' | '释义';
const allModes: Mode[] = ['原文', '原文与释义', '释义'];

export function ChapterReader({ chapter: v, target }: { chapter: Chapter; target: ReaderTarget }) {
  const c = useColors();
  const { fontScale, changeFontScale, readItems, toggleRead, positions, setPosition } = useApp();
  const [mode, setMode] = useState<Mode>(v.passages.length ? '原文与释义' : '原文');
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const offsets = useRef(new Map<string, number>());
  const blocks = v.classicalBlocks;
  const volume = Number(v.number);
  const rows = tableRowCount(volume);
  const done = readItems.includes(v.id);
  const [initial] = useState(() => {
    if (target.table && rows) return 'table';
    if (target.translation && v.passages[Number(target.translation)]) return 't' + target.translation;
    if (target.block && blocks[Number(target.block)]) return 'b' + target.block;
    const saved = positions[v.id];
    if (rows) return saved && !target.block ? 'table' : '';
    return saved && blocks[saved] ? 'b' + saved : '';
  });
  const pending = useRef(initial);
  const current = useRef(-1);

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Each measured block is a direct child of the ScrollView. Queue jumps
  // until layout is ready, including when switching out of translation mode.
  function jumpIfReady() {
    const key = pending.current;
    if (!key) return;
    const y = offsets.current.get(key);
    if (y === undefined) return;
    pending.current = '';
    scroll.current?.scrollTo({ y: Math.max(0, y - 12), animated: false });
    if (!rows && key.startsWith('b')) {
      current.current = Number(key.slice(1));
      setPosition(v.id, current.current);
    }
  }
  function measure(key: string, e: LayoutChangeEvent) {
    offsets.current.set(key, e.nativeEvent.layout.y);
    if (key === pending.current) requestAnimationFrame(jumpIfReady);
  }
  function go(key: string, next: Mode = mode) {
    if (timer.current) clearTimeout(timer.current);
    const switching = mode !== next;
    if (switching) {
      offsets.current.clear();
      setMode(next);
    }
    pending.current = key;
    if (!switching) jumpIfReady();
  }
  function remember(y: number) {
    if (rows || pending.current) return;
    const transStart = offsets.current.get('t0');
    const pageEnd = offsets.current.get('links');
    if (pageEnd !== undefined && y >= pageEnd - 30) return;
    const showingNotes = transStart !== undefined && y >= transStart - 48;
    let at = 0;
    for (let i = 0; i < blocks.length; i++) {
      const top = offsets.current.get('b' + i);
      if (top === undefined || top > y + 44) break;
      at = i;
    }
    if (showingNotes) {
      let idx = 0;
      for (let i = 1; i < v.passages.length; i++) {
        const top = offsets.current.get('t' + i);
        if (top !== undefined && top <= y + 46) idx = i;
      }
      at = blocks.findIndex((b) => b.text.includes(v.passages[idx].anchor));
    } else if (mode === '释义') return;
    if (at === current.current || at < 0) return;
    current.current = at;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setPosition(v.id, at), 260);
  }
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      if (current.current >= 0) setPosition(v.id, current.current);
    },
    [v.id, setPosition],
  );
  const translated = v.passages.length;
  const tabs = translated ? allModes : ['原文' as const];
  const body = { fontFamily: serif, fontSize: 18 * fontScale, lineHeight: 34 * fontScale, color: c.ink };
  const note = { fontSize: 13, lineHeight: 22, color: c.muted };
  const hasText = mode !== '释义';
  return (
    <>
      <View style={[s.controls, { borderColor: c.line, backgroundColor: c.paper }]}>
        {tabs.map((t) => (
          <Pressable
            key={t}
            accessibilityRole="button"
            accessibilityState={{ selected: t === mode }}
            onPress={() => go(t === '释义' ? 't0' : 'start', t)}
            style={[s.mode, { borderBottomColor: t === mode ? c.accent : 'transparent' }]}
          >
            <Text
              style={{
                color: t === mode ? c.accent : c.muted,
                fontWeight: t === mode ? '700' : '500',
                fontSize: 13,
              }}
            >
              {t}
            </Text>
          </Pressable>
        ))}
        <View style={{ flex: 1 }} />
        {[-1, 1].map((n) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={n < 0 ? '减小字号' : '增大字号'}
            key={n}
            onPress={() => changeFontScale(n * 0.06)}
            style={s.scale}
          >
            <Text style={{ color: c.ink, fontSize: 16 }}>A{n < 0 ? '−' : '+'}</Text>
          </Pressable>
        ))}
      </View>
      <ScrollView
        key={mode}
        ref={scroll}
        keyboardShouldPersistTaps="handled"
        style={{ flex: 1 }}
        contentContainerStyle={s.page}
        onScroll={(e) => remember(e.nativeEvent.contentOffset.y)}
        scrollEventThrottle={120}
        onContentSizeChange={jumpIfReady}
      >
        <View onLayout={(e) => measure('start', e)} style={{ gap: 9, marginBottom: 20 }}>
          <Text style={{ color: c.accent, fontWeight: '600' }}>
            卷 {v.number}　·　{v.category}
          </Text>
          <Text style={[s.title, { color: c.ink }]}>{v.title}</Text>
          <Text style={note}>
            {rows ? '表格逐行阅读 · ' + rows + ' 行' : '维基文库点校本'}　·　
            {translated ? '已译 ' + translated + ' 处选段' : '暂无白话释义'}
          </Text>
          <Link href={v.classicalSourceUrl as Href} style={{ color: c.green, lineHeight: 25 }}>
            核对古文底本与校勘记　↗
          </Link>
          {!!v.classicalPrivateUseGlyphCount && (
            <Text style={note}>本卷含待核字形，设备可能无法显示，请参照底本。</Text>
          )}
          {(!!v.eventIds.length || !!v.peopleIds.length) && (
            <Pressable accessibilityRole="button" onPress={() => go('links')}>
              <Text style={{ color: c.accent, lineHeight: 34 }}>相关人物与事件　↓</Text>
            </Pressable>
          )}
        </View>
        {!!rows && (
          <View onLayout={(e) => measure('table', e)}>
            <HistoryTable
              volume={volume}
              initialQuery={target.table}
              initialRow={target.block === '0' ? 0 : positions[v.id]}
              onJump={(i) => setPosition(v.id, i)}
            />
            <Text style={[note, { marginTop: 16 }]}>以下为表外文字，含底本所附评注。</Text>
          </View>
        )}
        {hasText &&
          blocks.map((block, i) => {
            const key = 'b' + i;
            if (block.type === 'heading')
              return (
                <Text onLayout={(e) => measure(key, e)} key={key} style={[s.h2, { color: c.green }]}>
                  <Mark text={block.text} query={target.q} />
                </Text>
              );
            const notes = v.passages.flatMap((p, j) => (block.text.includes(p.anchor) ? [{ p, j }] : []));
            // A long paragraph may extend beyond one screen. Give a deep link
            // its own measured line while retaining the original paragraph index.
            const hit = key === initial && target.q ? matchRange(block.text, target.q) : null;
            const split = hit && hit[0] > 65 ? Math.max(0, block.text.lastIndexOf('。', hit[0] - 1) + 1) : 0;
            return (
              <React.Fragment key={key}>
                {split > 0 && (
                  <Text style={body} selectable>
                    {block.text.slice(0, split)}
                  </Text>
                )}
                <View onLayout={(e) => measure(key, e)} style={{ marginBottom: 18 }}>
                  <Text selectable style={body}>
                    <Mark text={block.text.slice(split)} query={target.q} />
                  </Text>
                  {mode === '原文与释义' &&
                    notes.map(({ p, j }) => (
                      <Pressable
                        key={j}
                        accessibilityRole="button"
                        onPress={() => go('t' + j)}
                        style={[s.jump, { backgroundColor: c.greenSoft }]}
                      >
                        <Text style={{ fontSize: 13, color: c.green }}>读释义　·　{p.heading}　↓</Text>
                      </Pressable>
                    ))}
                </View>
              </React.Fragment>
            );
          })}
        {mode !== '原文' && !!translated && (
          <Text style={[s.h2, { color: c.accent }]}>白话释义　·　选段</Text>
        )}
        {mode !== '原文' &&
          v.passages.map((p, i) => (
            <View onLayout={(e) => measure('t' + i, e)} key={'t' + i}>
              <Translation
                passage={p}
                chapter={v}
                query={target.q}
                onOriginal={() => go('b' + blocks.findIndex((b) => b.text.includes(p.anchor)), '原文与释义')}
              />
            </View>
          ))}
        <View onLayout={(e) => measure('links', e)}>
          <Pressable
            accessibilityRole="button"
            onPress={() => toggleRead(v.id)}
            style={[s.finish, { backgroundColor: done ? c.greenSoft : c.ink }]}
          >
            <Text style={{ color: done ? c.green : c.paper, fontWeight: '700' }}>
              {done ? '已读完 · 取消标记' : '标记为已读完'}
            </Text>
          </Pressable>
          <Connections title="相关事件" ids={v.eventIds} />
          <Connections title="相关人物" ids={v.peopleIds} />
          <Text style={[note, { marginTop: 22 }]}>
            古文采用《史记（维基文库点校本）》，按自然段重新排版。篇内小标题及校勘记由底本编者添加。选段释义由本应用整理。
          </Text>
          <Link
            style={{ color: c.green, lineHeight: 38 }}
            href="https://creativecommons.org/licenses/by-sa/4.0/"
          >
            底本文字许可 · CC BY-SA 4.0 ↗
          </Link>
        </View>
      </ScrollView>
      <View style={[s.footer, { backgroundColor: c.paper, borderColor: c.line }]}>
        <Pressable accessibilityRole="button" onPress={() => go('start')} style={s.footBtn}>
          <Text style={{ color: c.green }}>篇首 ↑</Text>
        </Pressable>
        {!!translated && (
          <Pressable
            accessibilityRole="button"
            onPress={() => go('t0', mode === '原文' ? '原文与释义' : mode)}
            style={s.footBtn}
          >
            <Text style={{ color: c.accent }}>选段释义</Text>
          </Pressable>
        )}
        <Pressable accessibilityRole="button" onPress={() => go('links')} style={s.footBtn}>
          <Text style={{ color: c.green }}>{done ? '已读完 ✓' : '篇末 ↓'}</Text>
        </Pressable>
      </View>
    </>
  );
}
const s = StyleSheet.create({
  page: { paddingHorizontal: 21, paddingVertical: 24 },
  controls: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, borderBottomWidth: 1 },
  mode: { paddingHorizontal: 8, minHeight: 44, justifyContent: 'center', borderBottomWidth: 2 },
  scale: { width: 39, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 26, fontFamily: serif, fontWeight: '700' },
  h2: { fontSize: 19, lineHeight: 28, fontWeight: '700', marginTop: 8, marginBottom: 15, fontFamily: serif },
  jump: {
    alignSelf: 'flex-start',
    borderRadius: 7,
    paddingHorizontal: 11,
    paddingVertical: 11,
    marginTop: 7,
  },
  finish: { alignItems: 'center', justifyContent: 'center', minHeight: 48, borderRadius: 12, marginTop: 14 },
  footer: { borderTopWidth: 1, flexDirection: 'row', justifyContent: 'space-around' },
  footBtn: { height: 48, paddingHorizontal: 12, justifyContent: 'center' },
});
