import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/useTheme';

import type { HomeQuickAction } from './useHomeDashboard';

interface QuickActionsGridProps {
  actions: HomeQuickAction[];
}

export function QuickActionsGrid({ actions }: QuickActionsGridProps) {
  const { theme } = useTheme();
  const { colors, radius, sizes, typography } = theme;

  if (actions.length === 0) {
    return null;
  }

  return (
    <View style={styles.section}>
      <View style={styles.headerRow}>
        <Text style={[styles.sectionTitle, typography.sectionTitle, { color: colors.ink }]}>
          Accesos rápidos
        </Text>
        <Text style={[styles.sectionCaption, { color: colors.inkMuted }]}>
          Gestión operativa
        </Text>
      </View>

      <View style={styles.grid}>
        {actions.map((action) => {
          const isPending = action.subtitle.includes('por recibir');
          const iconBg = isPending ? colors.warningSubtle : colors.accentSubtle;
          const iconColor = isPending ? colors.warningText : colors.accent;

          return (
            <Pressable
              key={action.id}
              accessibilityRole="button"
              onPress={action.onPress}
              style={({ pressed }) => [
                styles.tile,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderWidth: sizes.borderWidth,
                  borderRadius: radius.lg,
                },
                pressed && styles.tilePressed,
              ]}
            >
              <View style={styles.tileTop}>
                <View
                  style={[
                    styles.iconBox,
                    { backgroundColor: iconBg, borderRadius: radius.md },
                  ]}
                >
                  <Ionicons
                    name={action.icon as keyof typeof Ionicons.glyphMap}
                    size={20}
                    color={iconColor}
                  />
                </View>
                <Ionicons name="chevron-forward" size={16} color={colors.inkMuted} />
              </View>

              <View style={styles.tileBody}>
                <Text
                  style={[styles.tileTitle, typography.bodyMedium, { color: colors.ink }]}
                  numberOfLines={2}
                >
                  {action.title}
                </Text>
                <Text
                  style={[
                    styles.tileSubtitle,
                    typography.tabularNumbers,
                    {
                      color: isPending ? colors.warningText : colors.inkSecondary,
                    },
                  ]}
                  numberOfLines={1}
                >
                  {action.subtitle}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 10,
    marginTop: 4,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontWeight: '700',
  },
  sectionCaption: {
    fontSize: 12,
    fontWeight: '500',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  tile: {
    width: '48%',
    flexGrow: 1,
    minHeight: 112,
    padding: 14,
    justifyContent: 'space-between',
    gap: 12,
  },
  tilePressed: {
    opacity: 0.84,
  },
  tileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconBox: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileBody: {
    gap: 3,
  },
  tileTitle: {
    fontWeight: '700',
  },
  tileSubtitle: {
    fontSize: 12,
  },
});
