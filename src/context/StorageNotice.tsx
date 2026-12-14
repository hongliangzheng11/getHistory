import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useColors } from '../components/AppUI';
import { useApp } from './AppContext';

export function StorageNotice() {
  const colors = useColors();
  const { storageError, retryStorage } = useApp();
  if (!storageError) return null;
  return (
    <View style={[styles.banner, { backgroundColor: colors.accentSoft }]}>
      <Text accessibilityRole="alert" style={[styles.description, { color: colors.ink }]}>
        {storageError === 'read'
          ? '暂时读不到本机记录。原记录未改动，新操作仅在本次打开期间保留。'
          : '本机保存失败。请在关闭页面前重试，以免丢失本次修改。'}
      </Text>
      <Pressable accessibilityRole="button" onPress={retryStorage} style={styles.retry}>
        <Text style={[styles.label, { color: colors.accent }]}>重试</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderRadius: 14,
    padding: 12,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  description: { flex: 1, fontSize: 13, lineHeight: 21 },
  retry: { minWidth: 46, minHeight: 46, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 14, fontWeight: '700' },
});
