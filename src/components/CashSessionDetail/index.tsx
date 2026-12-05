import { router } from 'expo-router';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { StateView } from '@/components/ui/StateView';
import { colors, sizes, spacing, typography } from '@/constants/theme';
import { formatCurrency, formatDateTime } from '@/utils/format';

import { CashSessionSummaryCard } from './CashSessionSummaryCard';
import { useCashSessionDetail } from './useCashSessionDetail';

interface CashSessionDetailViewProps {
  sessionId: number;
}

export function CashSessionDetailView({ sessionId }: CashSessionDetailViewProps) {
  const detail = useCashSessionDetail(sessionId);

  if (detail.loading) {
    return <StateView mode="loading" title="Cargando detalle de caja..." />;
  }

  if (detail.error || !detail.session) {
    return (
      <StateView
        mode="error"
        title="No se pudo abrir"
        message={detail.error ?? 'Cierre no encontrado.'}
        actionLabel="Volver"
        onAction={() => router.back()}
      />
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={detail.session.withdrawals}
        keyExtractor={(item) => String(item.id)}
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            <CashSessionSummaryCard session={detail.session} />
            <Text style={styles.sectionTitle}>Retiros del turno</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={styles.leftColumn}>
              <Text style={styles.reason}>{item.reason}</Text>
              <Text style={styles.date}>{formatDateTime(item.createdAt)}</Text>
            </View>
            <Text style={styles.amount}>-{formatCurrency(item.amount)}</Text>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            No se registraron retiros en este turno.
          </Text>
        }
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  headerBlock: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
    gap: spacing.md,
  },
  sectionTitle: {
    ...typography.sectionTitle,
    color: colors.ink,
  },
  row: {
    minHeight: sizes.listRowMinHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderTopWidth: sizes.borderWidth,
    borderTopColor: colors.border,
  },
  leftColumn: {
    flex: 1,
    gap: 2,
  },
  reason: {
    ...typography.bodyMedium,
    color: colors.ink,
  },
  date: {
    ...typography.caption,
    ...typography.tabularNumbers,
    color: colors.inkSecondary,
  },
  amount: {
    ...typography.bodyMedium,
    ...typography.tabularNumbers,
    color: colors.danger,
  },
  emptyText: {
    ...typography.body,
    color: colors.inkSecondary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  listContent: {
    paddingBottom: spacing.xl,
  },
});
