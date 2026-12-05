import { Pressable, StyleSheet, Text, View } from 'react-native';

import { REPORT_PERIOD_OPTIONS } from '@/constants/reports';
import { useTheme } from '@/hooks/useTheme';
import type { ReportPeriod } from '@/types/reports';

interface ReportPeriodSelectorProps {
  period: ReportPeriod;
  onSelectPeriod: (period: ReportPeriod) => void;
}

export function ReportPeriodSelector({
  period,
  onSelectPeriod,
}: ReportPeriodSelectorProps) {
  const { theme, isDark } = useTheme();
  const { colors, radius, sizes, typography } = theme;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderWidth: sizes.borderWidth,
          borderRadius: radius.md,
        },
      ]}
    >
      {REPORT_PERIOD_OPTIONS.map((option) => {
        const isActive = option.key === period;
        const activeBg = isDark ? colors.accent : colors.heroSurface;
        const activeText = isDark ? colors.onAccent : colors.heroInk;

        return (
          <Pressable
            key={option.key}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            onPress={() => onSelectPeriod(option.key)}
            style={[
              styles.tab,
              { borderRadius: radius.sm },
              isActive && { backgroundColor: activeBg },
            ]}
          >
            <Text
              style={[
                typography.caption,
                styles.label,
                { color: isActive ? activeText : colors.inkSecondary },
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 4,
    gap: 4,
  },
  tab: {
    flex: 1,
    minHeight: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontWeight: '600',
  },
});
