import { router } from 'expo-router';
import { useCallback } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { StateView } from '@/components/ui/StateView';
import { colors, radius, sizes, spacing, typography } from '@/constants/theme';
import type { CashSession } from '@/types/cash';

import { ActiveCashCard } from './ActiveCashCard';
import { CashHistoryRow } from './CashHistoryRow';
import { CloseCashModal } from './CloseCashModal';
import { OpenCashModal } from './OpenCashModal';
import { useCashOverview } from './useCashOverview';
import { WithdrawalModal } from './WithdrawalModal';

export function CashOverview() {
  const cash = useCashOverview();

  const handleOpenDetail = useCallback((session: CashSession) => {
    router.push({
      pathname: '/cash/[id]',
      params: { id: String(session.id) },
    });
  }, []);

  if (cash.loading) {
    return <StateView mode="loading" title="Cargando caja..." />;
  }

  if (cash.error) {
    return (
      <StateView
        mode="error"
        title="Error al cargar"
        message={cash.error}
        actionLabel="Reintentar"
        onAction={() => void cash.refreshOverview()}
      />
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={cash.closedSessions}
        keyExtractor={(item) => String(item.id)}
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            {cash.activeSession ? (
              <ActiveCashCard
                session={cash.activeSession}
                onWithdraw={cash.openWithdrawalModal}
                onCloseShift={cash.openCloseModal}
              />
            ) : (
              <View style={styles.closedBanner}>
                <Text style={styles.closedTitle}>Caja cerrada</Text>
                <Text style={styles.closedText}>
                  Abre la caja con el dinero inicial para llevar el conteo automático de ventas en efectivo y retiros del turno.
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={cash.openStartModal}
                  style={({ pressed }) => [styles.openBtn, pressed && styles.pressed]}
                >
                  <Text style={styles.openBtnText}>Abrir caja</Text>
                </Pressable>
              </View>
            )}

            <Text style={styles.sectionTitle}>Cierres anteriores</Text>
          </View>
        }
        renderItem={({ item }) => (
          <CashHistoryRow session={item} onPress={handleOpenDetail} />
        )}
        ListEmptyComponent={
          <Text style={styles.emptyHistory}>
            Todavía no hay cierres de caja registrados.
          </Text>
        }
        contentContainerStyle={styles.listContent}
      />

      {cash.openModalVisible ? (
        <OpenCashModal
          visible={cash.openModalVisible}
          submitting={cash.submitting}
          submitError={cash.modalError}
          onClose={cash.closeAllModals}
          onConfirm={cash.handleOpenCash}
        />
      ) : null}

      {cash.withdrawalModalVisible && cash.activeSession ? (
        <WithdrawalModal
          visible={cash.withdrawalModalVisible}
          expectedAmount={cash.activeSession.expectedAmount}
          submitting={cash.submitting}
          submitError={cash.modalError}
          onClose={cash.closeAllModals}
          onConfirm={cash.handleRecordWithdrawal}
        />
      ) : null}

      {cash.closeModalVisible && cash.activeSession ? (
        <CloseCashModal
          visible={cash.closeModalVisible}
          expectedAmount={cash.activeSession.expectedAmount}
          submitting={cash.submitting}
          submitError={cash.modalError}
          onClose={cash.closeAllModals}
          onConfirm={cash.handleCloseCash}
        />
      ) : null}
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
    gap: spacing.xl,
  },
  closedBanner: {
    backgroundColor: colors.surface,
    borderWidth: sizes.borderWidth,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm,
  },
  closedTitle: {
    ...typography.title,
    color: colors.ink,
  },
  closedText: {
    ...typography.body,
    color: colors.inkSecondary,
  },
  openBtn: {
    height: sizes.primaryCtaHeight,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xs,
  },
  openBtnText: {
    ...typography.bodyMedium,
    color: colors.onPrimary,
  },
  pressed: {
    opacity: 0.85,
  },
  sectionTitle: {
    ...typography.sectionTitle,
    color: colors.ink,
  },
  listContent: {
    paddingBottom: spacing.xl,
  },
  emptyHistory: {
    ...typography.body,
    color: colors.inkSecondary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
});
