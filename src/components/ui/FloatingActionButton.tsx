import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/useTheme';

interface FloatingActionButtonProps {
  label: string;
  accessibilityLabel?: string;
  onPress: () => void;
}

export function FloatingActionButton({
  label,
  accessibilityLabel,
  onPress,
}: FloatingActionButtonProps) {
  const { theme } = useTheme();
  const { colors, radius, sizes, spacing, typography } = theme;

  return (
    <View style={[styles.container, { right: spacing.md, bottom: spacing.md }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
        onPress={onPress}
        style={({ pressed }) => [
          styles.button,
          {
            height: sizes.primaryCtaHeight,
            paddingHorizontal: spacing.lg,
            borderRadius: radius.full,
            backgroundColor: pressed ? colors.primaryPressed : colors.primary,
          },
        ]}
      >
        <Text style={[typography.bodyMedium, { color: colors.onPrimary }]}>{label}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.16,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
});
