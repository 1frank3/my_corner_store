import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/useTheme';
import type { PurchasesReportSummary } from '@/types/reports';
import { formatCurrency } from '@/utils/format';

interface ReportPurchasesCardProps {
  summary: PurchasesReportSummary;
}

export function ReportPurchasesCard({ summary }: ReportPurchasesCardProps) {
  const { theme } = useTheme();
  const { colors, radius, sizes, spacing, typography } = theme;

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={[typography.sectionTitle, styles.sectionTitle, { color: colors.ink }]}>
          Compras y proveedores
        </Text>
        <Pressable
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => router.push('/purchases')}
          style={({ pressed }) => [styles.linkRow, pressed && styles.pressed]}
        >
          <Text style={[typography.caption, styles.link, { color: colors.accentText }]}>
            Ver compras
          </Text>
          <Ionicons name="arrow-up-outline" size={13} color={colors.accentText} style={styles.arrow} />
        </Pressable>
      </View>

      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderWidth: sizes.borderWidth,
            borderRadius: radius.lg,
            padding: spacing.md,
          },
        ]}
      >
        <View style={styles.line}>
          <View
            style={[
              styles.iconBox,
              { backgroundColor: colors.accentSubtle, borderRadius: radius.sm },
            ]}
          >
            <Ionicons name="bag-handle-outline" size={16} color={colors.accent} />
          </View>
          <Text style={[typography.body, styles.label, { color: colors.inkSecondary }]}>
            Total comprado en el período
          </Text>
          <Text
            style={[
              typography.bodyMedium,
              typography.tabularNumbers,
              { color: colors.ink },
            ]}
          >
            {formatCurrency(summary.spentInPeriod)}
          </Text>
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <View style={styles.line}>
          <View
            style={[
              styles.iconBox,
              {
                backgroundColor:
                  summary.totalPendingDebt > 0
                    ? colors.warningSubtle
                    : colors.accentSubtle,
                borderRadius: radius.sm,
              },
            ]}
          >
            <Ionicons
              name={
                summary.totalPendingDebt > 0
                  ? 'time-outline'
                  : 'checkmark-circle-outline'
              }
              size={16}
              color={
                summary.totalPendingDebt > 0 ? colors.warningText : colors.accent
              }
            />
          </View>
          <Text style={[typography.body, styles.label, { color: colors.inkSecondary }]}>
            Pendiente por pagar a proveedores
          </Text>
          <Text
            style={[
              typography.bodyMedium,
              typography.tabularNumbers,
              {
                color:
                  summary.totalPendingDebt > 0 ? colors.warningText : colors.ink,
              },
            ]}
          >
            {formatCurrency(summary.totalPendingDebt)}
          </Text>
        </View>

        {summary.pendingBySupplier.length > 0 ? (
          <View style={[styles.debtList, { borderTopColor: colors.border }]}>
            <Text style={[typography.caption, styles.debtHeader, { color: colors.inkSecondary }]}>
              Cuentas pendientes por proveedor
            </Text>
            {summary.pendingBySupplier.map((supplier) => (
              <View key={supplier.supplierId} style={styles.debtRow}>
                <Text
                  style={[typography.caption, styles.supplierName, { color: colors.ink }]}
                  numberOfLines={1}
                >
                  {supplier.supplierName}
                </Text>
                <Text
                  style={[
                    typography.caption,
                    typography.tabularNumbers,
                    { color: colors.accentText, fontWeight: '600' },
                  ]}
                >
                  {formatCurrency(supplier.pendingAmount)}
                </Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontWeight: '700',
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  link: {
    fontWeight: '600',
  },
  arrow: {
    transform: [{ rotate: '45deg' }],
  },
  card: {
    gap: 12,
  },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBox: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    flex: 1,
    fontSize: 14,
  },
  divider: {
    height: 1,
  },
  debtList: {
    borderTopWidth: 1,
    paddingTop: 10,
    gap: 6,
  },
  debtHeader: {
    fontWeight: '600',
  },
  debtRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  supplierName: {
    flex: 1,
  },
  pressed: {
    opacity: 0.75,
  },
});
