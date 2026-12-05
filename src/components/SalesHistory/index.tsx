import { router } from 'expo-router';
import { useCallback } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { StateView } from '@/components/ui/StateView';
import { colors, sizes, spacing } from '@/constants/theme';
import type { Sale } from '@/types/sales';

import { SaleRow } from './SaleRow';
import { SalesSummaryHeader } from './SalesSummaryHeader';
import { useSalesHistory } from './useSalesHistory';

export function SalesHistory() {
  const history = useSalesHistory();

  const handleOpenSale = useCallback((sale: Sale) => {
    router.push({
      pathname: '/sales/[id]',
      params: { id: String(sale.id) },
    });
  }, []);

  if (history.loading) {
    return <StateView mode="loading" title="Cargando ventas..." />;
  }

  if (history.error) {
    return (
      <StateView
        mode="error"
        title="Error al cargar"
        message={history.error}
        actionLabel="Reintentar"
        onAction={() => void history.refreshSales()}
      />
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerSection}>
        <SalesSummaryHeader
          todayCount={history.todaySummary.completedCount}
          todayTotal={history.todaySummary.totalToday}
          activeFilter={history.filter}
          onSelectFilter={history.setFilter}
          searchQuery={history.searchQuery}
          onChangeSearch={history.setSearchQuery}
        />
      </View>

      {history.sales.length === 0 ? (
        <StateView
          mode="empty"
          title="Todavía no hay ventas"
          message="Cuando cobres tu primera venta desde la pestaña Vender aparecerá registrada aquí."
          actionLabel="Ir a vender"
          onAction={() => router.push('/(tabs)/pos')}
        />
      ) : history.filteredSales.length === 0 ? (
        <StateView
          mode="empty"
          title="Sin ventas en este filtro"
          message="Prueba cambiando el filtro para consultar otras fechas o estados."
          actionLabel="Ver todas"
          onAction={() => history.setFilter('all')}
        />
      ) : (
        <View style={styles.listContainer}>
          <FlatList
            data={history.filteredSales}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <SaleRow sale={item} onPress={handleOpenSale} />
            )}
            contentContainerStyle={styles.listContent}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  headerSection: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  listContainer: {
    flex: 1,
    borderTopWidth: sizes.borderWidth,
    borderTopColor: colors.border,
  },
  listContent: {
    paddingBottom: spacing.md,
  },
});
