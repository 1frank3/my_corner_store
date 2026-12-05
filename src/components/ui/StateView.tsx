import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/useTheme';

interface StateViewProps {
  mode: 'loading' | 'empty' | 'error';
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function StateView({
  mode,
  title,
  message,
  actionLabel,
  onAction,
}: StateViewProps) {
  const { theme } = useTheme();
  const { colors, radius, sizes, spacing, typography } = theme;

  return (
    <View style={[styles.container, { backgroundColor: colors.canvas }]}>
      {mode === 'loading' ? (
        <ActivityIndicator size="small" color={colors.accent} style={styles.loader} />
      ) : null}

      <Text
        style={[
          typography.sectionTitle,
          styles.title,
          { color: mode === 'error' ? colors.danger : colors.ink },
        ]}
      >
        {title}
      </Text>

      {message ? (
        <Text
          style={[
            typography.body,
            styles.message,
            { color: colors.inkSecondary, marginTop: spacing.xs },
          ]}
        >
          {message}
        </Text>
      ) : null}

      {actionLabel && onAction ? (
        <Pressable
          accessibilityRole="button"
          onPress={onAction}
          style={({ pressed }) => [
            styles.button,
            {
              minHeight: sizes.buttonHeight,
              paddingHorizontal: spacing.lg,
              borderRadius: radius.md,
              marginTop: spacing.md,
              backgroundColor:
                mode === 'error' ? colors.secondary : colors.primary,
            },
            pressed && styles.buttonPressed,
          ]}
        >
          <Text
            style={[
              typography.bodyMedium,
              { color: mode === 'error' ? colors.onSecondary : colors.onPrimary },
            ]}
          >
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  loader: {
    marginBottom: 12,
  },
  title: {
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPressed: {
    opacity: 0.85,
  },
});
