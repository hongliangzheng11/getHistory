import { useState, type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useColors } from './AppUI';

// Keep the open state local to a single page. The reader's saved position is independent.
export function OriginalFold({ children, title = '《史记》古文', initiallyOpen = false }: { children: ReactNode; title?: string; initiallyOpen?: boolean }) {
  const c = useColors();
  const [open, setOpen] = useState(initiallyOpen);
  return (
    <View style={{ marginVertical: 12, gap: open ? 10 : 0 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen((v) => !v)}
        style={({ pressed }) => ({
          minHeight: 50,
          paddingHorizontal: 14,
          paddingVertical: 10,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          borderRadius: 12,
          backgroundColor: c.greenSoft,
          opacity: pressed ? 0.75 : 1,
        })}
      >
        <Text style={{ color: c.green, fontSize: 15, fontWeight: '600', flexShrink: 1, lineHeight: 23 }}>
          {title}
        </Text>
        <Text style={{ color: c.green, fontSize: 14, fontWeight: '600' }}>
          {open ? '收起　−' : '展开　＋'}
        </Text>
      </Pressable>
      {open && children}
    </View>
  );
}
