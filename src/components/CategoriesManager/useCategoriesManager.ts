import { useCallback, useState } from 'react';
import { Alert } from 'react-native';

import { useCatalog } from '@/hooks/useCatalog';
import { CatalogDomainError } from '@/services/catalog/errors';
import type { Category, CategoryInput } from '@/types/catalog';

export function useCategoriesManager() {
  const { categories, loading, error, refreshCatalog, saveCategory, removeCategory } =
    useCatalog();

  const [modalVisible, setModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const openCreateModal = useCallback(() => {
    setEditingCategory(null);
    setSubmitError(null);
    setModalVisible(true);
  }, []);

  const openEditModal = useCallback((category: Category) => {
    setEditingCategory(category);
    setSubmitError(null);
    setModalVisible(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalVisible(false);
  }, []);

  const handleSubmit = useCallback(
    async (input: CategoryInput) => {
      try {
        setSubmitting(true);
        setSubmitError(null);
        await saveCategory(input, editingCategory?.id);
        setModalVisible(false);
      } catch (err) {
        if (err instanceof CatalogDomainError) {
          setSubmitError(err.message);
        } else {
          setSubmitError('No se pudo guardar la categoría.');
        }
      } finally {
        setSubmitting(false);
      }
    },
    [editingCategory, saveCategory]
  );

  const handleDelete = useCallback(
    (category: Category) => {
      if ((category.productCount ?? 0) > 0) {
        Alert.alert(
          'Categoría en uso',
          `"${category.name}" tiene ${category.productCount} producto(s) asignado(s). Reasígnalos antes de eliminarla.`
        );
        return;
      }

      Alert.alert(
        'Eliminar categoría',
        `¿Deseas eliminar "${category.name}"?`,
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Eliminar',
            style: 'destructive',
            onPress: async () => {
              try {
                await removeCategory(category.id);
              } catch (err) {
                const message =
                  err instanceof CatalogDomainError
                    ? err.message
                    : 'No se pudo eliminar la categoría.';
                Alert.alert('No permitido', message);
              }
            },
          },
        ]
      );
    },
    [removeCategory]
  );

  return {
    categories,
    loading,
    error,
    refreshCatalog,
    modalVisible,
    editingCategory,
    submitting,
    submitError,
    openCreateModal,
    openEditModal,
    closeModal,
    handleSubmit,
    handleDelete,
  };
}
