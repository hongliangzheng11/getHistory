import { AppLink as Link } from '../navigation';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions, type LayoutChangeEvent } from 'react-native';
import { useApp } from '../context/AppContext';
import { matchRange } from '../data/normalize';
import { guides, eras, themes, selectionLabel } from '../data/readingGuides';
import { CHAPTERS, type Chapter } from '../data/shiji';
import { tableExamples } from '../data/tableExamples';
import { tableRowCount, tableSelection } from '../data/tables';
import { useColors } from './AppUI';
import { HistoryTable } from './HistoryTable';
import { serif } from './Ink';
import { Connections, Mark, Translation } from './Reading';
import { NoteEditor } from './PersonalNotes';

export type ReaderTarget = {
  block?: string;
  q?: string;
  translation?: string;
  table?: string;
  original?: string;
};
type Mode = '原文' | '原文与释义' | '释义';

export function ChapterReader({ chapter: v, target }: { chapter: Chapter; target: ReaderTarget }) {
  const c = useColors();
  const wide = useWindowDimensions().width >= 960;
  const { fontScale, changeFontScale, readItems, toggleRead, positions, adjustedPositions, setPosition } = useApp();
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const offsets = useRef(new Map<string, number>());
  const blocks = v.classicalBlocks;
  const volume = Number(v.number);
  const rows = tableRowCount(volume);
  const example = tableExamples[volume];
  const [tableCursor, setTableCursor] = useState(() => tableSelection(volume, target.table ?? '',
    target.table ? undefined : positions[v.id]));
  const [era,theme,related] = guides[volume];
  const follow = CHAPTERS[related-1];
  const done = readItems.includes(v.id);
  const [initial] = useState(() => {
    if (target.table && rows) return 'table';
    if (target.translation && v.passages[Number(target.translation)]) return 't' + target.translation;
    if (target.block && blocks[Number(target.block)]) return 'b' + target.block;
    return '';
  });
  // Open only for an explicit request for the original, never just because a position was saved.
  const textMode: Mode = v.passages.length ? '原文与释义' : '原文';
  const [mode, setMode] = useState<Mode>(
    initial.startsWith('b') || initial === 'table' || target.original === '1' ? textMode : '释义',
  );
  const hasText = mode !== '释义';
  const saved = positions[v.id];
  // Only a direct table search result selects a row on mount.
  const [explicitTableRow] = useState(() => initial === 'table' ? tableCursor.row : undefined);
  useEffect(() => {
    if (explicitTableRow !== undefined) setPosition(v.id, explicitTableRow);
  }, [explicitTableRow, v.id, setPosition]);
  const pending = useRef(initial || (target.original === '1' && saved !== undefined ? rows ? 'table' : blocks[saved] ? 'b' + saved : '' : ''));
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
  function chooseMode(next: Mode) {
    if (next === mode) return;
    if (next === "释义") {
      if (current.current >= 0 && !rows) setPosition(v.id, current.current);
      go("start", next);
    } else {
      const resume = current.current >= 0 ? current.current : saved;
      go(rows ? "table" : resume !== undefined && blocks[resume] ? "b" + resume : "start", next);
    }
  }
  function remember(y: number) {
    if (!hasText || rows || pending.current) return;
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
    }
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
  const body = { fontFamily: serif, fontSize: 18 * fontScale, lineHeight: 34 * fontScale, color: c.ink };
  const note = { fontSize: 13, lineHeight: 22, color: c.muted };

  const directory = <View style={{ marginTop: 8 }}>
                  <Text style={[note, { fontWeight: '700' }]}>选段目录　·　点标题读释义</Text>
                  {v.passages.map((passage, i) => (
                    <Pressable
                      key={passage.anchor}
                      accessibilityRole="button"
                      onPress={() => go('t' + i, mode === '原文' ? '原文与释义' : mode)}
                      style={{ minHeight: 46, paddingVertical: 10, flexDirection: 'row', gap: 12, borderBottomWidth: 1, borderColor: c.line }}
                    >
                      <Text style={{ color: c.accent, lineHeight: 24 }}>{String(i + 1).padStart(2, '0')}</Text>
                      <Text style={{ color: c.ink, fontSize: 15 * fontScale, lineHeight: 24 * fontScale, flex: 1 }}>
                        {passage.heading}
                      </Text>
                      <Text style={{ color: c.green, lineHeight: 24 }}>↓</Text>
                    </Pressable>
                  ))}
                </View>;
  const modes: readonly (readonly [Mode,string])[] = [["释义","导读选译"],...(translated ? [["原文与释义","原文与释义"]] as const : []),["原文",rows ? "原文与年表" : "纯原文"]];

  return (
    <>
      <View style={[s.controls, { borderColor: c.line, backgroundColor: c.paper }]}>
        {modes.map(([value,label])=> <Pressable key={value} accessibilityRole="tab" accessibilityState={{selected:mode===value}}
          onPress={()=>chooseMode(value)} style={[s.mode,{borderBottomColor:mode===value?c.accent:"transparent",backgroundColor:mode===value?c.accentSoft:c.paper}]}>
          <Text style={{color:mode===value?c.accent:c.muted,fontSize:12,fontWeight:"700",textAlign:"center"}}>{label}</Text>
        </Pressable>)}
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
      <View style={{flex:1,flexDirection:"row",minHeight:0}}>
      {wide && <ScrollView style={{width:300,flexGrow:0,borderRightWidth:1,borderColor:c.line}} contentContainerStyle={{padding:20,gap:10}} keyboardShouldPersistTaps="handled">
        <Text style={[s.title,{color:c.ink}]}>{v.title}</Text>
        <Text style={note}>卷 {v.number}　·　{v.category}</Text>
        <Text style={{color:c.ink,lineHeight:24}}>{v.summary}</Text>
        {!!translated && directory}
        {!!rows && <Pressable accessibilityRole="button" onPress={()=>go("table",textMode)} style={{minHeight:44,justifyContent:"center"}}><Text style={{color:c.green}}>查看原表　›</Text></Pressable>}
      </ScrollView>}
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
          <Text accessibilityRole="header" style={[s.title, { color: c.ink }]}>{v.title}</Text>
          <Text style={note}>
            {rows ? '表格逐行阅读 · ' + rows + ' 行' : v.readingTime}　·　
            {selectionLabel(v)}{translated ? ' · 非全译' : ''}
          </Text>
          {!hasText && (
            <>
              <Text style={{color:c.green,fontWeight:'700'}}>导读　·　{eras[era-1]}　/　{themes[theme-1]}</Text>
              <Text style={{ color: c.ink, fontSize: 16 * fontScale, lineHeight: 27 * fontScale }}>
                {v.summary}
              </Text>
              {example && (
                <View style={[s.example, { borderColor: c.line, backgroundColor: c.paper }]}>
                  <Text style={{ color: c.accent, fontWeight: '700' }}>读表示范　·　第 {example.row + 1} 行</Text>
                  <Text style={{ color: c.green, fontWeight: '700', fontSize: 17 * fontScale, lineHeight: 26 * fontScale }}>
                    {example.heading}
                  </Text>
                  <Text selectable style={{ color: c.ink, fontSize: 16 * fontScale, lineHeight: 27 * fontScale }}>
                    {example.explanation}
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => {
                      setTableCursor(tableSelection(volume, '', example.row));
                      setPosition(v.id, example.row);
                      go('table', textMode);
                    }}
                    style={{ minHeight: 44, justifyContent: 'center' }}
                  >
                    <Text style={{ color: c.accent, fontWeight: '700' }}>查看原表第 {example.row + 1} 行　›</Text>
                  </Pressable>
                </View>
              )}
              <Link href={{pathname:'/detail/[id]',params:{id:follow.id}}} style={{color:c.accent,lineHeight:44}}>延伸阅读 · {follow.title}　›</Link>
              {!wide && translated >= 2 && directory}
              {adjustedPositions.includes(v.id) && <Text style={note}>原阅读位置已失效，请重新选择{rows ? '表行' : '段落'}。</Text>}
              {saved !== undefined && (
                <Text style={note}>
                  上次读至{rows ? '原表' : '原文'}第 {saved + 1} {rows ? '行' : '节'}
                </Text>
              )}
            </>
          )}

          {hasText && <Text style={note}>维基文库点校本</Text>}
          {hasText && !!v.classicalPrivateUseGlyphCount && (
            <Text style={note}>本卷含待核字形，设备可能无法显示，请参照底本。</Text>
          )}
          {(hasText || !!translated) && (!!v.eventIds.length || !!v.peopleIds.length) && (
            <Pressable accessibilityRole="button" onPress={() => go('links')}>
              <Text style={{ color: c.accent, lineHeight: 34 }}>相关人物与事件　↓</Text>
            </Pressable>
          )}
        </View>
        {hasText && !!rows && (
          <View onLayout={(e) => measure('table', e)}>
            <HistoryTable
              volume={volume}
              selection={tableCursor}
              savedRow={saved}
              onSelect={(selection, commit) => {
                setTableCursor(selection);
                if (commit && selection.row !== undefined) setPosition(v.id, selection.row);
              }}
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
                  <NoteEditor noteKey={v.id + '#' + i} label="段落笔记" compact/>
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
          {(hasText || !!translated || done) && (
            <Pressable
              accessibilityRole="button"
              onPress={() => toggleRead(v.id)}
              style={[s.finish, { backgroundColor: done ? c.greenSoft : c.ink }]}
            >
              <Text style={{ color: done ? c.green : c.paper, fontWeight: '700' }}>
                {done ? '已读完 · 取消标记' : '标记为已读完'}
              </Text>
            </Pressable>
          )}
          <Connections title="相关事件" ids={v.eventIds} />
          <Connections title="相关人物" ids={v.peopleIds} />
          {hasText && (
            <>
              <Text style={[note, { marginTop: 22 }]}>
                古文采用《史记（维基文库点校本）》，按自然段重新排版。篇内小标题及校勘记由底本编者添加。选段释义由本应用整理。
              </Text>
              <Text style={note}>底本文字许可 · CC BY-SA 4.0</Text>
              <Text style={note}>底本及校勘来源 · 维基文库点校本</Text>
            </>
          )}
        </View>
      </ScrollView>
      </View>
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
  example: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 15, paddingTop: 16, paddingBottom: 6, gap: 8 },
  page: { paddingHorizontal: 21, paddingVertical: 24 },
  controls: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, borderBottomWidth: 1 },
  mode: { flex: 1, paddingHorizontal: 2, minHeight: 48, justifyContent: 'center', borderBottomWidth: 2 },
  scale: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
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
