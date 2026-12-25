import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useColors } from '../components/AppUI';
import { useApp } from './AppContext';

export function StorageNotice() {
  const colors = useColors();
  const { storageError, retryStorage, isolatedRecords, dismissIsolationNotice } = useApp();
  if (!storageError && !isolatedRecords) return null;
  return (
    <View style={[styles.banner, { backgroundColor: colors.accentSoft }]}>
      <Text accessibilityRole="alert" style={[styles.description, { color: colors.ink }]}>
        {!storageError ? '\u53d1\u73b0\u90e8\u5206\u5b66\u4e60\u8bb0\u5f55\u683c\u5f0f\u5f02\u5e38\uff0c\u5df2\u5728\u672c\u673a\u4fdd\u7559\u539f\u59cb\u8bb0\u5f55\uff0c\u9694\u79bb\u5f02\u5e38\u9879\u5e76\u6062\u590d\u5176\u4ed6\u6709\u6548\u8bb0\u5f55\u3002' : storageError === 'read'
          ? '暂时读不到本机记录。原记录未改动，新操作仅在本次打开期间保留。'
          : '本机保存失败。请在关闭页面前重试，以免丢失本次修改。'}
      </Text>
      <Pressable accessibilityRole="button" onPress={storageError ? retryStorage : dismissIsolationNotice} style={styles.retry}>
        <Text style={[styles.label, { color: colors.accent }]}>{storageError ? '\u91cd\u8bd5' : '\u77e5\u9053\u4e86'}</Text>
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
