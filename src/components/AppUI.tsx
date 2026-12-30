import React, { createContext, useContext, ReactNode } from 'react';
import { AppLink as Link } from '../navigation';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, ViewStyle, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon, serif } from './Ink';
import { useApp } from '../context/AppContext';
import { AppColors, darkColors, lightColors } from '../theme';
import { PaperTexture, InkLandscape } from './PaperArt';

const readingColors: AppColors = {
  ...lightColors, background: '#FAF7EE', paper: '#FFFCF4', paperAlt: '#F2EADB',
  ink: '#2D3029', muted: '#5F594F', line: '#D8CBB7',
  accent: '#713C2F', accentSoft: '#F2E4D8', green: '#465B46', greenSoft: '#EEEEE2',
};
const ReadingTheme = createContext(false);

export function ReadingThemeProvider({ children }: { children: ReactNode }) {
  return <ReadingTheme.Provider value>{children}</ReadingTheme.Provider>;
}

export function useColors(): AppColors {
  const reading = useContext(ReadingTheme);
  return useApp().darkMode ? darkColors : reading ? readingColors : lightColors;
}

export function AppScreen({ children, scrollRef, landscape=false, wide=false }: { wide?: boolean; children: ReactNode; scrollRef?: React.Ref<React.ComponentRef<typeof ScrollView>>; landscape?:boolean }) {
  const colors = useColors();
  const {darkMode}=useApp();
  const {width}=useWindowDimensions();
  return (
    <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: colors.background }]}>
      <PaperTexture dark={darkMode}/>
      {landscape && <InkLandscape colors={colors} style={{height:156,opacity:darkMode?.09:.28}}/>}
      <ScrollView
        ref={scrollRef}
        style={styles.pageScroll}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.pageContent, wide && width >= 960 && { maxWidth: 1200 }]}
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function PageHeading({
  eyebrow,
  title,
  subtitle,
  action,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  const colors = useColors();
  return (
    <View style={styles.headingWrap}>
      <View style={styles.headingLine}>
        <View style={styles.headingText}>
          {eyebrow && <Text style={[styles.eyebrow, { color: colors.muted }]}>{eyebrow}</Text>}
          <Text style={[styles.pageTitle, { color: colors.ink }]}>{title}</Text>
        </View>
        {action}
      </View>
      {subtitle ? <Text style={[styles.subtitle, { color: colors.muted }]}>{subtitle}</Text> : null}
    </View>
  );
}

export function SectionHeading({ title, note }: { title: string; note?: string }) {
  const colors = useColors();
  return (
    <View style={styles.sectionHeading}>
      <View style={styles.sectionTitleRow}><Text style={[styles.sectionTitle,{color:colors.ink}]}>{title}</Text></View>
      {note ? <Text style={[styles.sectionNote, { color: colors.muted }]}>{note}</Text> : null}
    </View>
  );
}

export function SearchAction() {
  const colors = useColors();
  return (
    <Link href="/search" asChild>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="搜索人物、事件、篇目"
        style={StyleSheet.flatten([
          styles.searchButton,
        ])}
      >
        <Icon name="search" color={colors.ink} />
      </Pressable>
    </Link>
  );
}

export function Pill({ label, active, onPress, compact = false }: { label: string; active?: boolean; onPress: () => void; compact?: boolean }) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.pill,
        compact && {paddingHorizontal:8,marginRight:2,minWidth:44},
        {
          backgroundColor: active ? colors.accent : colors.paper,
          borderColor: active ? colors.accent : colors.line,
          opacity: pressed ? 0.75 : 1,
        },
      ]}
    >
      <Text style={[styles.pillText, { color: active ? colors.paper : colors.ink }]}>{label}</Text>
    </Pressable>
  );
}

export function Tag({
  children,
  tone = 'default',
}: {
  children: ReactNode;
  tone?: 'default' | 'accent' | 'green';
}) {
  const colors = useColors();
  const background =
    tone === 'accent' ? colors.accentSoft : tone === 'green' ? colors.greenSoft : colors.paperAlt;
  const text = tone === 'accent' ? colors.accent : tone === 'green' ? colors.green : colors.muted;
  return (
    <View style={[styles.tag, { backgroundColor: background }]}>
      <Text style={[styles.tagText, { color: text }]}>{children}</Text>
    </View>
  );
}

export function FavoriteButton({ id, size = 20 }: { id: string; size?: number }) {
  const { favorites, toggleFavorite } = useApp();
  const colors = useColors();
  const active = favorites.includes(id);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={active ? '取消收藏' : '收藏'}
      hitSlop={10}
      onPress={(event) => {
        event.stopPropagation();
        toggleFavorite(id);
      }}
      style={({ pressed }) => [styles.favoriteButton, { opacity: pressed ? 0.6 : 1 }]}
    >
      <Icon name="bookmark" filled={active} color={active ? colors.accent : colors.muted} size={size} />
    </Pressable>
  );
}

export function IllustrationPlaceholder({
  title,
  caption,
  compact = false,
}: {
  title: string;
  caption: string;
  compact?: boolean;
}) {
  const colors = useColors();
  return (
    <View
      style={[
        styles.illustration,
        compact && styles.illustrationCompact,
        { backgroundColor: colors.greenSoft, borderColor: colors.line },
      ]}
    >
      <View style={[styles.moon, { backgroundColor: colors.gold }]} />
      <View style={[styles.ridge, styles.ridgeBack, { borderBottomColor: colors.green }]} />
      <View style={[styles.ridge, styles.ridgeFront, { borderBottomColor: colors.ink }]} />
      <View style={[styles.illustrationCopy, compact && styles.illustrationCopyCompact]}>
        <Text style={[styles.illustrationOverline, { color: colors.accent }]}>配图预留</Text>
        <Text
          style={[
            styles.illustrationTitle,
            { color: colors.ink },
            compact && styles.illustrationTitleCompact,
          ]}
        >
          {title}
        </Text>
        <Text style={[styles.illustrationCaption, { color: colors.muted }]}>{caption}</Text>
      </View>
    </View>
  );
}

export function Card({
  children,
  onPress,
  style,
}: {
  children: ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
}) {
  const colors = useColors();
  const content = (
    <View style={[styles.card, style, { backgroundColor: colors.paper, borderColor: colors.line }]}>
      {children}
    </View>
  );
  if (!onPress) return content;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.82 : 1 })}>
      {content}
    </Pressable>
  );
}

export function InlineLink({ label, onPress }: { label: string; onPress: () => void }) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.inlineLink,
        { backgroundColor: colors.paperAlt, opacity: pressed ? 0.72 : 1 },
      ]}
    >
      <Text style={[styles.inlineLinkText, { color: colors.ink }]}>{label}</Text>
      <Text style={[styles.inlineArrow, { color: colors.accent }]}>›</Text>
    </Pressable>
  );
}

export function SearchField({
  value,
  onChangeText,
  placeholder = '搜索人物、事件或篇目',
  autoFocus = false,
  onClear,
  onSubmit,
  maxLength,
  action,
  label = '搜索人物、事件或篇目',
}: {
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  onClear?: () => void;
  onSubmit?: () => void;
  maxLength?: number;
  action?: ReactNode;
  label?: string;
}) {
  const colors = useColors();
  return (
    <View style={[styles.searchField, { backgroundColor: colors.paper, borderColor: colors.line }]}>
      <Icon name="search" color={colors.muted} size={19}/>
      <TextInput
        accessibilityLabel={label}
        onSubmitEditing={onSubmit}
        maxLength={maxLength}
        autoCapitalize="none"
        autoCorrect={false}
        autoFocus={autoFocus}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        returnKeyType="search"
        style={[styles.searchInput, { color: colors.ink }]}
        value={value}
        onChangeText={onChangeText}
      />
      {value && onClear ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="清除搜索内容"
          onPress={onClear}
          hitSlop={10}
          style={styles.clearButton}
        >
          <Text style={[styles.clearGlyph, { color: colors.muted }]}>×</Text>
        </Pressable>
      ) : null}
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, width: '100%', alignItems: 'center' },
  pageScroll: { flex: 1, width: '100%' },
  pageContent: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    flexGrow: 1,
    paddingHorizontal: 18,
    paddingTop: 13,
    paddingBottom: 112,
  },
  headingWrap: { marginBottom: 14 },
  headingLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  headingText: { flex: 1 },
  eyebrow: { fontSize: 12, fontWeight: '600', letterSpacing: 0.8, marginBottom: 5 },
  pageTitle: { fontFamily: serif, fontSize: 28, fontWeight: '700', letterSpacing: 1, lineHeight: 42 },
  subtitle: { fontSize: 14, lineHeight: 22, marginTop: 9, maxWidth: 430 },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    gap:8,
    justifyContent: 'space-between',
    marginTop: 21,
    marginBottom: 14,
  },
  sectionTitleRow: { flexDirection:'row',alignItems:'center',gap:9,flexShrink:1 },

  sectionTitle: { fontFamily: serif, fontSize: 19, fontWeight: '700', letterSpacing: 0.4,flexShrink:1 },
  sectionNote: { fontSize: 12 },
  searchButton: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pill: {
    minHeight: 44,
    justifyContent: 'center',
    alignItems: "center",
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 99,
    marginRight: 8,
    marginBottom: 4,
  },
  pillText: { fontSize: 13, fontWeight: '600' },
  tag: { alignSelf: 'flex-start', borderRadius: 5, paddingHorizontal: 8, paddingVertical: 4 },
  tagText: { fontSize: 12, fontWeight: '600' },
  favoriteButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 14 },
  illustration: {
    minHeight: 186,
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    padding: 17,
  },
  illustrationCompact: { minHeight: 130, borderRadius: 15, padding: 12 },
  moon: { position: 'absolute', width: 58, height: 58, borderRadius: 29, right: 31, top: 24, opacity: 0.82 },
  ridge: {
    position: 'absolute',
    bottom: -52,
    width: 0,
    height: 0,
    borderLeftWidth: 165,
    borderRightWidth: 165,
    borderBottomWidth: 150,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    opacity: 0.7,
  },
  ridgeBack: { right: -42, transform: [{ rotate: '-10deg' }] },
  ridgeFront: {
    right: 96,
    bottom: -72,
    borderLeftWidth: 135,
    borderRightWidth: 135,
    borderBottomWidth: 130,
    opacity: 0.55,
    transform: [{ rotate: '8deg' }],
  },
  illustrationCopy: { maxWidth: '73%', zIndex: 1 },
  illustrationCopyCompact: { maxWidth: '82%' },
  illustrationOverline: { fontSize: 10, fontWeight: '700', letterSpacing: 1.3, marginBottom: 5 },
  illustrationTitle: { fontSize: 20, fontWeight: '700', lineHeight: 27 },
  illustrationTitleCompact: { fontSize: 16, lineHeight: 22 },
  illustrationCaption: { fontSize: 11, marginTop: 7 },
  card: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 8, padding: 16 },
  inlineLink: {
    minHeight: 44,
    borderRadius: 12,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inlineLinkText: { fontSize: 13, fontWeight: '600' },
  inlineArrow: { fontSize: 15, fontWeight: '700' },
  searchField: {
    minHeight: 46,
    borderWidth: 1,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    gap: 9,
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    minHeight: 44,
    borderWidth: 0,
    borderColor: 'transparent',
    borderRadius: 0,
    outlineWidth: 0,
    backgroundColor: 'transparent',
    fontFamily: 'inherit',
    fontSize: 14,
    paddingHorizontal: 0,
    paddingVertical: 10,
  },
  clearButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  clearGlyph: { fontSize: 22, lineHeight: 28 },
});
