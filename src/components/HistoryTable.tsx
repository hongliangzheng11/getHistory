import { Link } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { matchRange } from '../data/normalize';
import { getTable, tableFieldText, tableMatches } from '../data/tables';
import { SectionHeading, useColors } from './AppUI';

type Props = { volume: number; initialQuery?: string; initialRow?: number; onJump?: (index: number) => void };

export function HistoryTable(props: Props) {
  return <Reader key={props.volume + ':' + (props.initialQuery ?? '')} {...props} />;
}

function Reader({ volume, initialQuery = '', initialRow = 0, onJump }: Props) {
  const colors = useColors();
  const { fontScale } = useApp();
  const table = getTable(volume);
  const [query, setQuery] = useState(initialQuery);
  const [position, setPosition] = useState(() => (!initialQuery && table?.rows[initialRow] ? initialRow : 0));
  const [jump, setJump] = useState<string | null>(null);
  const matches = useMemo(() => tableMatches(volume, query), [volume, query]);
  if (!table) return null;
  const row = matches[position];
  const jumpValid = Number(jump) >= 1 && Number(jump) <= matches.length;
  const change = (value: string) => {
    setQuery(value);
    setPosition(0);
    setJump(null);
  };
  const goto = (index: number) => {
    const source = table.rows.indexOf(matches[index]);
    if (source >= 0) onJump?.(source);
    setPosition(index);
    setJump(null);
  };
  const byYear = table.rows[0].fields[0][0] === '公元前';
  const ink = { color: colors.ink };
  const subtle = { color: colors.muted };
  const border = { backgroundColor: colors.paper, borderColor: colors.line };
  const press = (title: string, fn: () => void, disabled = false) => (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      accessibilityState={{ disabled }}
      onPress={fn}
      style={({ pressed }) => [
        s.button,
        { backgroundColor: colors.paperAlt, opacity: disabled ? 0.44 : pressed ? 0.65 : 1 },
      ]}
    >
      <Text style={[s.label, ink]}>{title}</Text>
    </Pressable>
  );
  return (
    <View>
      <SectionHeading title="表格原文" note={'共 ' + table.rows.length + ' 行'} />
      <View style={s.stack}>
        <View style={[s.bar, s.inputBar, border]}>
          <TextInput
            value={query}
            onChangeText={change}
            accessibilityLabel="检索本表"
            placeholder={
              byYear ? '查年份、人名或事迹，如前' + table.rows[0].fields[0][1] + '年' : '查人名、国名或事迹'
            }
            placeholderTextColor={colors.muted}
            returnKeyType="search"
            autoCorrect={false}
            style={[s.input, ink]}
          />
          {query
            ? press('清除', () => {
                const index = row ? table.rows.indexOf(row) : 0;
                change('');
                setPosition(index);
                onJump?.(index);
              })
            : null}
        </View>
        {row ? (
          <>
            {jump === null ? (
              <View style={s.bar}>
                {press('上一行', () => goto(position - 1), position === 0)}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="跳转到指定行"
                  onPress={() => setJump('')}
                  style={s.center}
                >
                  <Text style={[s.label, { color: colors.accent }]}>
                    {position + 1} / {matches.length} · 跳转
                  </Text>
                </Pressable>
                {press('下一行', () => goto(position + 1), position >= matches.length - 1)}
              </View>
            ) : (
              <View style={s.bar}>
                <TextInput
                  style={[s.input, s.inputBar, border, ink]}
                  accessibilityLabel="输入行号"
                  autoFocus
                  inputMode="numeric"
                  maxLength={3}
                  value={jump}
                  onChangeText={(value) => setJump(value.replace(/\D/g, ''))}
                  placeholder={'1 – ' + matches.length}
                  placeholderTextColor={colors.muted}
                  onSubmitEditing={() => {
                    if (jumpValid) goto(Number(jump) - 1);
                  }}
                />
                {press('跳转', () => goto(Number(jump) - 1), !jumpValid)}
                {press('取消', () => setJump(null))}
              </View>
            )}
            <View style={[s.card, border]}>
              <View style={[s.cardTop, { backgroundColor: colors.greenSoft }]}>
                <Text accessibilityLiveRegion="polite" style={[s.label, { color: colors.green }]}>
                  {row.group}　原表第 {table.rows.indexOf(row) + 1} 行
                </Text>
              </View>
              {row.fields.map(([label, value], i) => {
                const hit = query ? matchRange(value, query) : undefined;
                const year = label === '公元前';
                return (
                  <View
                    key={label}
                    style={[
                      s.field,
                      { borderTopColor: colors.line, borderTopWidth: i ? StyleSheet.hairlineWidth : 0 },
                    ]}
                  >
                    {!year && <Text style={[s.label, { color: colors.accent }]}>{label}</Text>}
                    <Text
                      selectable
                      style={[
                        ink,
                        {
                          fontSize: 16 * fontScale,
                          lineHeight: 26 * fontScale,
                          fontWeight: i === 0 ? '600' : '400',
                        },
                      ]}
                    >
                      {year ? (
                        tableFieldText([label, value])
                      ) : hit ? (
                        <>
                          {value.slice(0, hit[0])}
                          <Text style={{ backgroundColor: colors.accentSoft, color: colors.accent }}>
                            {value.slice(...hit)}
                          </Text>
                          {value.slice(hit[1])}
                        </>
                      ) : (
                        value
                      )}
                    </Text>
                  </View>
                );
              })}
            </View>
          </>
        ) : (
          <Text style={[s.note, subtle]}>本表未找到匹配行。可换用原书称谓，或清除检索查看全表。</Text>
        )}
        {table.note ? <Text style={[s.note, subtle]}>{table.note}</Text> : null}
        <Text style={[s.note, subtle]}>
          原表按行转排，略去空栏和脚注。来源为
          <Link href={table.sourceUrl as `https://${string}`} style={{ color: colors.accent }}>
            维基文库《史记》点校本
          </Link>
          ，依{' '}
          <Link
            href="https://creativecommons.org/licenses/by-sa/4.0/deed.zh"
            style={{ color: colors.accent }}
          >
            CC BY-SA 4.0
          </Link>{' '}
          共享。
        </Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  stack: { gap: 10 },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  inputBar: { borderWidth: 1, borderRadius: 13, paddingLeft: 12, paddingRight: 3, paddingVertical: 3 },
  input: { flex: 1, minWidth: 0, minHeight: 44, fontSize: 15 },
  button: {
    minHeight: 44,
    borderRadius: 10,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  label: { fontWeight: '600', fontSize: 13, lineHeight: 20 },
  card: { borderWidth: 1, borderRadius: 15, overflow: 'hidden' },
  cardTop: { paddingHorizontal: 15, paddingVertical: 11 },
  field: { paddingHorizontal: 15, paddingVertical: 10, gap: 4 },
  note: { fontSize: 12, lineHeight: 20 },
});
