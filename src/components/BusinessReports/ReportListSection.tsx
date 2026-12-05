import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/useTheme';

export interface ReportListItem {
  id: number;
  title: string;
  subtitle: string;
  valueText: string;
  tone?: 'neutral' | 'warning' | 'danger' | 'primary';
  onPress?: () => void;
}

interface ReportListSectionProps {
  title: string;
  emptyMessage: string;
  items: ReportListItem[];
}

export function ReportListSection({
  title,
  emptyMessage,
  items,
}: ReportListSectionProps) {
  const { theme } = useTheme();
  const { colors, radius, sizes, typography } = theme;

  return (
    <View style={styles.section}>
      <Text style={[typography.sectionTitle, styles.sectionTitle, { color: colors.ink }]}>
        {title}
      </Text>

      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderWidth: sizes.borderWidth,
            borderRadius: radius.lg,
          },
        ]}
      >
        {items.length === 0 ? (
          <Text style={[typography.body, styles.emptyText, { color: colors.inkSecondary }]}>
            {emptyMessage}
          </Text>
        ) : (
          items.map((item, index) => {
            const isLast = index === items.length - 1;
            const valueColor =
              item.tone === 'warning'
                ? colors.warning
                : item.tone === 'danger'
                  ? colors.danger
                  : item.tone === 'primary'
                    ? colors.accentText
                    : colors.ink;

            const rowContent = (
              <View
                style={[
                  styles.row,
                  !isLast && {
                    borderBottomWidth: sizes.borderWidth,
                    borderBottomColor: colors.border,
                  },
                ]}
              >
                <View style={styles.leftColumn}>
                  <Text
                    style={[typography.bodyMedium, { color: colors.ink }]}
                    numberOfLines={1}
                  >
                    {item.title}
                  </Text>
                  <Text
                    style={[
                      typography.caption,
                      typography.tabularNumbers,
                      { color: colors.inkSecondary },
                    ]}
                    numberOfLines={1}
                  >
                    {item.subtitle}
                  </Text>
                </View>

                <Text
                  style={[
                    typography.bodyMedium,
                    typography.tabularNumbers,
                    { color: valueColor },
                  ]}
                >
                  {item.valueText}
                </Text>
              </View>
            );

            if (!item.onPress) {
              return <View key={item.id}>{rowContent}</View>;
            }

            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                onPress={item.onPress}
                style={({ pressed }) => [pressed && styles.pressed]}
              >
                {rowContent}
              </Pressable>
            );
          })
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontWeight: '700',
  },
  card: {
    overflow: 'hidden',
  },
  emptyText: {
    padding: 16,
  },
  row: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  pressed: {
    opacity: 0.78,
  },
  leftColumn: {
    flex: 1,
    gap: 2,
  },
});
