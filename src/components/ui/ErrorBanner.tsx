import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/useTheme';

interface ErrorBannerProps {
  message: string;
}

export function ErrorBanner({ message }: ErrorBannerProps) {
  const { theme } = useTheme();
  const { colors, radius, sizes, spacing, typography } = theme;

  return (
    <View
      style={[
        styles.banner,
        {
          backgroundColor: colors.dangerSubtle,
          borderWidth: sizes.borderWidth,
          borderColor: colors.danger,
          borderRadius: radius.md,
          padding: spacing.sm,
        },
      ]}
    >
      <Text style={[typography.caption, { color: colors.danger }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {},
});
