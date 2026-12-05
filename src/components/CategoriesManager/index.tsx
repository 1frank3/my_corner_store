import { FlatList, StyleSheet, View } from 'react-native';

import { PrimaryFooter } from '@/components/ui/PrimaryFooter';
import { StateView } from '@/components/ui/StateView';
import { colors, sizes, spacing } from '@/constants/theme';

import { CategoryFormModal } from './CategoryFormModal';
import { CategoryRow } from './CategoryRow';
import { useCategoriesManager } from './useCategoriesManager';

export function CategoriesManager() {
  const manager = useCategoriesManager();

  if (manager.loading) {
    return <StateView mode="loading" title="Cargando categorías..." />;
  }

  if (manager.error) {
    return (
      <StateView
        mode="error"
        title="Error al cargar"
        message={manager.error}
        actionLabel="Reintentar"
        onAction={() => void manager.refreshCatalog()}
      />
    );
  }

  return (
    <View style={styles.container}>
      {manager.categories.length === 0 ? (
        <StateView
          mode="empty"
          title="Sin categorías"
          message="Crea una categoría para organizar los productos de tu pulpería."
          actionLabel="Nueva categoría"
          onAction={manager.openCreateModal}
        />
      ) : (
        <View style={styles.listContainer}>
          <FlatList
            data={manager.categories}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <CategoryRow
                category={item}
                onEdit={manager.openEditModal}
                onDelete={manager.handleDelete}
              />
            )}
            contentContainerStyle={styles.listContent}
          />
        </View>
      )}

      <PrimaryFooter label="Nueva categoría" onPress={manager.openCreateModal} />

      {manager.modalVisible ? (
        <CategoryFormModal
          key={
            manager.editingCategory ? String(manager.editingCategory.id) : 'new-category'
          }
          visible={manager.modalVisible}
          editingCategory={manager.editingCategory}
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
