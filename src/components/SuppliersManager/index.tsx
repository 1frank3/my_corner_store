import { FlatList, StyleSheet, View } from 'react-native';

import { PrimaryFooter } from '@/components/ui/PrimaryFooter';
import { StateView } from '@/components/ui/StateView';
import { colors, sizes, spacing } from '@/constants/theme';

import { SupplierFormModal } from './SupplierFormModal';
import { SupplierRow } from './SupplierRow';
import { useSuppliersManager } from './useSuppliersManager';

export function SuppliersManager() {
  const manager = useSuppliersManager();

  if (manager.loading) {
    return <StateView mode="loading" title="Cargando proveedores..." />;
  }

  if (manager.error) {
    return (
      <StateView
        mode="error"
        title="Error al cargar"
        message={manager.error}
        actionLabel="Reintentar"
        onAction={() => void manager.refreshSuppliers()}
      />
    );
  }

  return (
    <View style={styles.container}>
      {manager.suppliers.length === 0 ? (
        <StateView
          mode="empty"
          title="Todavía no hay proveedores"
          message="Registra a tus distribuidores para llevar control de compras, entregas y cuentas pendientes."
          actionLabel="Nuevo proveedor"
          onAction={manager.openCreateModal}
        />
      ) : (
        <View style={styles.listContainer}>
          <FlatList
            data={manager.suppliers}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <SupplierRow
                supplier={item}
                onEdit={manager.openEditModal}
                onDelete={manager.handleDelete}
              />
            )}
            contentContainerStyle={styles.listContent}
          />
        </View>
      )}

      <PrimaryFooter label="Nuevo proveedor" onPress={manager.openCreateModal} />

      {manager.modalVisible ? (
        <SupplierFormModal
          key={
            manager.editingSupplier ? String(manager.editingSupplier.id) : 'new-supplier'
          }
          visible={manager.modalVisible}
          editingSupplier={manager.editingSupplier}
          submitting={manager.submitting}
          submitError={manager.submitError}
          onClose={manager.closeModal}
          onSubmit={manager.handleSubmit}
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
  listContainer: {
    flex: 1,
    borderTopWidth: sizes.borderWidth,
    borderTopColor: colors.border,
  },
  listContent: {
    paddingBottom: spacing.md,
  },
});
