import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text } from 'react-native';

import { useTheme } from '@/hooks/useTheme';

interface HeaderLinkButtonProps {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
}

export function HeaderLinkButton({ label, icon, onPress }: HeaderLinkButtonProps) {
  const { theme } = useTheme();
  const { colors, radius, sizes, spacing, typography } = theme;

  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={6}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          paddingHorizontal: spacing.sm,
          borderRadius: radius.full,
          backgroundColor: colors.accentSubtle,
          borderWidth: sizes.borderWidth,
          borderColor: colors.accentBorder,
        },
        pressed && styles.pressed,
      ]}
    >
      {icon ? <Ionicons name={icon} size={15} color={colors.accentText} /> : null}
      <Text style={[typography.caption, styles.text, { color: colors.accentText }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 34,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  text: {
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.72,
  },
});
