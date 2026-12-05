import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/useTheme';
import { formatCurrency } from '@/utils/format';

interface TodayMetricsCardProps {
  canViewReports: boolean;
  todayRevenue: number;
  todaySalesCount: number;
  todayProfit: number;
  todayMargin: number;
}

export function TodayMetricsCard({
  canViewReports,
  todayRevenue,
  todaySalesCount,
  todayProfit,
  todayMargin,
}: TodayMetricsCardProps) {
  const { theme } = useTheme();
  const { colors, radius, sizes, typography } = theme;

  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/(tabs)/sales')}
        style={({ pressed }) => [
          styles.card,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderWidth: sizes.borderWidth,
            borderRadius: radius.lg,
          },
          pressed && styles.pressed,
        ]}
      >
        <View style={styles.cardTop}>
          <Text style={[styles.label, { color: colors.inkSecondary }]}>
            {canViewReports ? 'Vendido hoy' : 'Tus ventas hoy'}
          </Text>
          <View
            style={[
              styles.iconCircle,
              { backgroundColor: colors.accentSubtle, borderRadius: radius.full },
            ]}
          >
            <Ionicons name="trending-up-outline" size={15} color={colors.accent} />
          </View>
        </View>

        <Text
          style={[
            styles.value,
            typography.title,
            typography.tabularNumbers,
            { color: colors.ink },
          ]}
          numberOfLines={1}
        >
          {formatCurrency(todayRevenue)}
        </Text>

        <View style={styles.subRow}>
          <View style={[styles.smallDot, { backgroundColor: colors.accent }]} />
          <Text
            style={[
              styles.subText,
              typography.tabularNumbers,
              { color: colors.inkSecondary },
            ]}
          >
            {todaySalesCount} {todaySalesCount === 1 ? 'venta' : 'ventas'}
          </Text>
        </View>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push(canViewReports ? '/reports' : '/(tabs)/sales')}
        style={({ pressed }) => [
          styles.card,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderWidth: sizes.borderWidth,
            borderRadius: radius.lg,
          },
          pressed && styles.pressed,
        ]}
      >
        <View style={styles.cardTop}>
          <Text style={[styles.label, { color: colors.inkSecondary }]}>
            {canViewReports ? 'Ganancia hoy' : 'Historial'}
          </Text>
          <Ionicons name="chevron-forward" size={16} color={colors.inkMuted} />
        </View>

        {canViewReports ? (
          <>
            <Text
              style={[
                styles.value,
                typography.title,
                typography.tabularNumbers,
                { color: colors.ink },
              ]}
              numberOfLines={1}
            >
              {formatCurrency(todayProfit)}
            </Text>

            <View
              style={[
                styles.marginPill,
                {
                  backgroundColor:
                    todayMargin >= 0 ? colors.successSubtle : colors.dangerSubtle,
                  borderRadius: radius.sm,
                },
              ]}
            >
              <View style={styles.subRow}>
                <View
                  style={[
                    styles.smallDot,
                    {
                      backgroundColor:
                        todayMargin >= 0 ? colors.success : colors.danger,
                    },
                  ]}
                />
                <Text
                  style={[
                    styles.marginText,
                    typography.tabularNumbers,
                    {
                      color:
                        todayMargin >= 0 ? colors.successText : colors.danger,
                    },
                  ]}
                >
                  Margen {todayMargin}%
                </Text>
              </View>
            </View>
          </>
        ) : (
          <>
            <Text style={[styles.linkTitle, { color: colors.ink }]}>
              Ver mis ventas
            </Text>
            <Text style={[styles.subText, { color: colors.inkSecondary }]}>
              Detalle del turno
            </Text>
          </>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  card: {
    flex: 1,
    padding: 14,
    gap: 8,
    justifyContent: 'space-between',
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
  },
  iconCircle: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    letterSpacing: -0.3,
  },
  linkTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  smallDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  subText: {
    fontSize: 12,
    fontWeight: '500',
  },
  marginPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  marginText: {
    fontSize: 12,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.84,
  },
});
