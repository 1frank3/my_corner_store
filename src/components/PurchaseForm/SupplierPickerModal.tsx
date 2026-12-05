import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radius, sizes, spacing, typography } from '@/constants/theme';
import type { Supplier } from '@/types/purchases';
import { normalizeName } from '@/utils/format';

interface SupplierPickerModalProps {
  visible: boolean;
  suppliers: Supplier[];
  selectedSupplierId: number | null;
  onSelect: (supplierId: number) => void;
  onClose: () => void;
}

export function SupplierPickerModal({
  visible,
  suppliers,
  selectedSupplierId,
  onSelect,
  onClose,
}: SupplierPickerModalProps) {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const normalized = normalizeName(query);
    if (!normalized) {
      return suppliers;
    }
    return suppliers.filter(
      (item) =>
        normalizeName(item.name).includes(normalized) ||
        normalizeName(item.notes).includes(normalized)
    );
  }, [query, suppliers]);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View
        style={[
          styles.container,
          { paddingTop: Math.max(insets.top, spacing.md), paddingBottom: insets.bottom },
        ]}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Seleccionar proveedor</Text>
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            onPress={onClose}
            style={styles.closeButton}
          >
            <Text style={styles.closeText}>Cerrar</Text>
          </Pressable>
        </View>

        <View style={styles.searchWrapper}>
          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={18} color={colors.inkMuted} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Buscar proveedor..."
              placeholderTextColor={colors.inkMuted}
              style={styles.searchInput}
            />
          </View>
        </View>

        <FlatList
          data={filtered}
          keyExtractor={(item) => String(item.id)}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => {
            const isSelected = item.id === selectedSupplierId;
            return (
              <Pressable
                accessibilityRole="button"
                onPress={() => onSelect(item.id)}
                style={({ pressed }) => [
                  styles.row,
                  isSelected && styles.rowSelected,
                  pressed && styles.rowPressed,
                ]}
              >
                <View style={styles.rowInfo}>
                  <Text style={styles.rowName}>{item.name}</Text>
                  {item.phone || item.notes ? (
                    <Text style={styles.rowMeta} numberOfLines={1}>
                      {[item.phone, item.notes].filter(Boolean).join(' · ')}
                    </Text>
                  ) : null}
                </View>
                {isSelected ? (
                  <Ionicons name="checkmark" size={20} color={colors.primary} />
                ) : null}
              </Pressable>
            );
          }}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
  },
  title: {
    ...typography.title,
    color: colors.ink,
  },
  closeButton: {
    minHeight: sizes.touchMin,
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
  },
  closeText: {
    ...typography.bodyMedium,
    color: colors.secondary,
  },
  searchWrapper: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
  },
  searchBox: {
    height: sizes.inputHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.surface,
    borderWidth: sizes.borderWidth,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
  },
  searchInput: {
    flex: 1,
    ...typography.body,
    color: colors.ink,
  },
  row: {
    minHeight: sizes.listRowMinHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderBottomWidth: sizes.borderWidth,
    borderBottomColor: colors.border,
  },
  rowSelected: {
    backgroundColor: colors.primarySubtle,
  },
  rowPressed: {
    backgroundColor: colors.surfaceSubtle,
  },
  rowInfo: {
    flex: 1,
    gap: 2,
  },
  rowName: {
    ...typography.bodyMedium,
    color: colors.ink,
  },
  rowMeta: {
    ...typography.caption,
    color: colors.inkSecondary,
  },
});
