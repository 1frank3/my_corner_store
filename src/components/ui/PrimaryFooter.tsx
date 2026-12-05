import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/hooks/useTheme';

interface PrimaryFooterProps {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  secondaryLabel?: string;
  onSecondaryPress?: () => void;
  secondaryTone?: 'neutral' | 'danger';
}

export function PrimaryFooter({
  label,
  onPress,
  loading = false,
  disabled = false,
  secondaryLabel,
  onSecondaryPress,
  secondaryTone = 'neutral',
}: PrimaryFooterProps) {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { colors, radius, sizes, spacing, typography } = theme;
  const isDisabled = disabled || loading;

  return (
    <View
      style={[
        styles.container,
        {
          gap: spacing.sm,
          backgroundColor: colors.surface,
          borderTopWidth: sizes.borderWidth,
          borderTopColor: colors.border,
          paddingHorizontal: spacing.md,
          paddingTop: spacing.sm,
          paddingBottom: Math.max(insets.bottom, spacing.md),
        },
      ]}
    >
      {secondaryLabel && onSecondaryPress ? (
        <Pressable
          accessibilityRole="button"
          disabled={loading}
          onPress={onSecondaryPress}
          style={({ pressed }) => [
            styles.secondaryButton,
            {
              height: sizes.primaryCtaHeight,
              paddingHorizontal: spacing.md,
              borderRadius: radius.md,
              borderWidth: sizes.borderWidth,
              borderColor:
                secondaryTone === 'danger' ? colors.danger : colors.borderStrong,
              backgroundColor:
                secondaryTone === 'danger' ? colors.dangerSubtle : colors.surface,
            },
            pressed && styles.pressed,
          ]}
        >
          <Text
            style={[
              typography.bodyMedium,
              {
                color: secondaryTone === 'danger' ? colors.danger : colors.ink,
              },
            ]}
          >
            {secondaryLabel}
          </Text>
        </Pressable>
      ) : null}

      <Pressable
        accessibilityRole="button"
        disabled={isDisabled}
        onPress={onPress}
        style={({ pressed }) => [
          styles.primaryButton,
          {
            height: sizes.primaryCtaHeight,
            borderRadius: radius.md,
            backgroundColor:
              pressed && !isDisabled ? colors.primaryPressed : colors.primary,
          },
          isDisabled && styles.primaryDisabled,
        ]}
      >
        {loading ? (
          <ActivityIndicator size="small" color={colors.onPrimary} />
        ) : (
          <Text style={[typography.bodyMedium, { color: colors.onPrimary }]}>{label}</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
  },
  primaryButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryDisabled: {
    opacity: 0.55,
  },
  secondaryButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.82,
  },
});
