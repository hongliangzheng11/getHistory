import { useState, type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Icon, serif } from './Ink';
import { paperElevation } from './PaperArt';
import { useColors } from './AppUI';

// Keep the open state local to a single page. The reader's saved position is independent.
type FoldProps = {
  children: ReactNode;
  title?: string;
  header?: ReactNode;
  icon?: string;
  flat?: boolean;
  initiallyOpen?: boolean;
  fontScale?: number;
  open?: boolean;
  onChange?: (value: boolean) => void;
};

export function OriginalFold({
  children, flat = false, title = '《史记》古文', header, icon, initiallyOpen = false, fontScale = 1,
  open: controlled, onChange,
}: FoldProps) {
  const c = useColors();
  const [localOpen, setOpen] = useState(initiallyOpen);
  const open = controlled ?? localOpen;
  return (
    <View style={{ marginVertical: icon ? 4 : 9, gap: open ? 10 : 0 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => (onChange ?? setOpen)(!open)}
        style={({ pressed }) => ({
          minHeight: flat ? 44 : 50,
          paddingHorizontal: header ? 0 : 14,
          paddingVertical: header ? 0 : 10,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          borderRadius: flat ? 0 : 12,
          backgroundColor: c.paper,
          borderWidth:flat ? 0 : 1, borderTopWidth:1, borderColor:open ? c.accent : c.line,
          ...(flat ? {} : paperElevation),
          opacity: pressed ? 0.75 : 1,
        })}
      >
        {header ?? <>
          {icon && <Icon name={icon} color={c.accent} size={21}/>}
          <Text style={{ color: c.ink, fontFamily:serif, fontSize: 15*fontScale, fontWeight: '600', flex: 1, lineHeight: 23*fontScale }}>
            {title}
          </Text>
          <Icon name={open?'up':'down'} color={c.muted} size={17}/>
        </>}
      </Pressable>
      {open && children}
    </View>
  );
}
