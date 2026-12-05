import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Alert } from 'react-native';

import { PurchasesDomainError } from '@/services/purchases/errors';
import {
  createSupplier,
  deleteSupplier,
  listSuppliers,
  updateSupplier,
} from '@/services/purchases/suppliersService';
import type { Supplier, SupplierInput } from '@/types/purchases';

export function useSuppliersManager() {
  const db = useSQLiteContext();

  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const loadSuppliers = useCallback(async () => {
    try {
      const rows = await listSuppliers(db);
      setSuppliers(rows);
      setError(null);
    } catch {
      setError('No se pudieron cargar los proveedores.');
    } finally {
      setLoading(false);
    }
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      void loadSuppliers();
    }, [loadSuppliers])
  );

  const openCreateModal = useCallback(() => {
    setEditingSupplier(null);
    setSubmitError(null);
    setModalVisible(true);
  }, []);

  const openEditModal = useCallback((supplier: Supplier) => {
    setEditingSupplier(supplier);
    setSubmitError(null);
    setModalVisible(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalVisible(false);
  }, []);

  const handleSubmit = useCallback(
    async (input: SupplierInput) => {
      try {
        setSubmitting(true);
        setSubmitError(null);
        if (editingSupplier) {
          await updateSupplier(db, editingSupplier.id, input);
        } else {
          await createSupplier(db, input);
        }
        setModalVisible(false);
        await loadSuppliers();
      } catch (err) {
        if (err instanceof PurchasesDomainError) {
          setSubmitError(err.message);
        } else {
          setSubmitError('No se pudo guardar el proveedor.');
        }
      } finally {
        setSubmitting(false);
      }
    },
    [db, editingSupplier, loadSuppliers]
  );

  const handleDelete = useCallback(
    (supplier: Supplier) => {
      if ((supplier.purchaseCount ?? 0) > 0) {
        Alert.alert(
          'Proveedor con historial',
          `"${supplier.name}" tiene ${supplier.purchaseCount} compra(s) registrada(s) y no puede eliminarse.`
        );
        return;
      }

      Alert.alert('Eliminar proveedor', `¿Deseas eliminar a "${supplier.name}"?`, [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteSupplier(db, supplier.id);
              await loadSuppliers();
            } catch (err) {
              const message =
                err instanceof PurchasesDomainError
                  ? err.message
                  : 'No se pudo eliminar el proveedor.';
              Alert.alert('No permitido', message);
            }
          },
        },
      ]);
    },
    [db, loadSuppliers]
  );

  return {
    suppliers,
    loading,
    error,
    modalVisible,
    editingSupplier,
    submitting,
    submitError,
    refreshSuppliers: loadSuppliers,
    openCreateModal,
    openEditModal,
    closeModal,
    handleSubmit,
    handleDelete,
  };
}
