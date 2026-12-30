import { OriginalFold } from './OriginalFold';
import { AppLink as Link, useAppRouter as useRouter } from '../navigation';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { matchRange } from '../data/normalize';
import { findLibraryItem, nameOf, type Chapter, type Passage } from '../data/shiji';
import { useColors, FavoriteButton } from './AppUI';
import { Icon, serif } from './Ink';
import { PassageGuide } from './PassageGuide';

export function Bar({ title, id, action, compact = false }: { title?: string; id?: string; action?: React.ReactNode; compact?: boolean }) {
  const c = useColors(),
    router = useRouter();
  return (
    <View style={[s.bar, compact && {minHeight:52,paddingVertical:0}, { borderColor: c.line, backgroundColor: c.background }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="返回"
        onPress={() => router.back()}
        style={[s.back, { borderColor: c.line }]}
      >
        <Icon name="back" color={c.ink} />
      </Pressable>
      {title ? <Text style={[s.label, { color: c.ink }]} numberOfLines={2}>{title}</Text> : <View style={{ flex: 1 }} />}
      {action ?? (id ? <FavoriteButton id={id} /> : <View style={s.backSpacer} />)}
    </View>
  );
}

export function Mark({ text, query }: { text: string; query?: string }) {
  const c = useColors();
  const range = query && matchRange(text, query);
  if (!range) return <>{text}</>;
  return (
    <>
      {text.slice(0, range[0])}
      <Text style={{ backgroundColor: c.accentSoft, color: c.accent, fontWeight: '700' }}>
        {text.slice(range[0], range[1])}
      </Text>
      {text.slice(range[1])}
    </>
  );
}

export function Connections({ title, ids, preserveProfile }: { title?: string; ids: string[]; preserveProfile?: boolean }) {
  const c = useColors();
  if (!ids.length) return null;
  return (
    <View style={{ gap: 12, marginTop: title ? 24 : 0 }}>
      {!!title && <Text style={[s.heading, { color: c.ink }]}>{title}</Text>}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }}>
        {ids.map((id) => {
          const item = findLibraryItem(id);
          return (
            item && (
              <Link
                key={id}
                preserveProfile={preserveProfile}
                asChild
                href={{
                  pathname: '/detail/[id]',
                  params: { id, ...(item.type === 'chapter' ? { original: '1' } : {}) },
                }}
              >
                <Pressable
                  style={StyleSheet.flatten([s.link, { backgroundColor: c.paper, borderColor: c.line }])}
                >
                  <Text style={{ color: c.green, fontSize: 14, lineHeight: 22 }}>{nameOf(item)}　›</Text>
                </Pressable>
              </Link>
            )
          );
        })}
      </View>
    </View>
  );
}

export function Translation({
  passage: p,
  chapter,
  onOriginal,
  query,
}: {
  passage: Passage;
  chapter: Chapter;
  onOriginal?: () => void;
  query?: string;
}) {
  const c = useColors();
  const { fontScale } = useApp();
  const body = { fontSize: 16 * fontScale, lineHeight: 29 * fontScale, color: c.ink };
  const anchor = chapter.classicalBlocks.findIndex((b) => b.text.includes(p.anchor));
  const jump = (
    <Text style={{ color: c.accent, fontWeight: '600', lineHeight: 23 }}>
      {onOriginal ? '查看对应古文　›' : '读《' + chapter.title + '》原段 →'}
    </Text>
  );
  return (
    <View style={[s.quote, { backgroundColor: c.paper, borderColor: c.line }]}>
      <Text style={[s.heading, { color: c.ink }]}><Mark text={p.heading} query={query} /></Text>
      {p.translation?.map((line) => (
        <Text key={line} style={body} selectable>
          <Mark text={line} query={query} />
        </Text>
      ))}
      {!!p.note && !p.note.includes('对读') && <Text style={[s.note, { color: c.muted }]}>{p.note}</Text>}
      <PassageGuide chapter={chapter} passage={p}/>
      {onOriginal ? (
        <Pressable style={{ minHeight: 44, justifyContent: 'center', paddingVertical: 9 }} onPress={onOriginal} accessibilityRole="button">
          {jump}
        </Pressable>
      ) : (
        <OriginalFold title={'《史记·' + chapter.title + '》古文'}>
          <Text selectable style={[body, { fontFamily: serif }]}>
            {p.original}
          </Text>
          {anchor >= 0 && (
            <Link
              href={{
                pathname: '/detail/[id]',
                params: { id: chapter.id, block: String(anchor), q: p.anchor },
              }}
              asChild
            >
              <Pressable style={{ minHeight: 44, justifyContent: 'center', paddingVertical: 9 }}>{jump}</Pressable>
            </Link>
          )}
        </OriginalFold>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    minHeight: 64, paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  back: { width: 44, height: 44, borderRadius: 12, borderWidth: 0, alignItems: 'center', justifyContent: 'center' },
  backSpacer: { width: 44, height: 44 },
  label: { flex: 1, minWidth: 0, textAlign: 'center', fontFamily: serif, fontSize: 21, fontWeight: '700', letterSpacing: 0.8 },
  heading: { fontSize: 18, fontWeight: '700', fontFamily: serif },
  note: { fontSize: 13, lineHeight: 22 },
  quote: { borderWidth: 1, padding: 17, borderRadius: 12, gap: 10, marginBottom: 14 },
  link: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 10, borderRadius: 10, borderWidth: 1, maxWidth: '100%' },
});
