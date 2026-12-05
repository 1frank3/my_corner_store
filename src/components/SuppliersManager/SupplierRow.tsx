import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, sizes, spacing, typography } from '@/constants/theme';
import type { Supplier } from '@/types/purchases';
import { formatCurrency } from '@/utils/format';

interface SupplierRowProps {
  supplier: Supplier;
  onEdit: (supplier: Supplier) => void;
  onDelete: (supplier: Supplier) => void;
}

export function SupplierRow({ supplier, onEdit, onDelete }: SupplierRowProps) {
  const purchaseCount = supplier.purchaseCount ?? 0;
  const pendingBalance = supplier.pendingBalance ?? 0;

  const metaParts: string[] = [];
  if (supplier.phone) {
    metaParts.push(supplier.phone);
  }
  if (supplier.address) {
    metaParts.push(supplier.address);
  }
  metaParts.push(`${purchaseCount} compra(s)`);

  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Editar proveedor ${supplier.name}`}
        onPress={() => onEdit(supplier)}
        style={({ pressed }) => [styles.infoColumn, pressed && styles.pressed]}
      >
        <Text style={styles.name}>{supplier.name}</Text>
        <Text style={styles.meta} numberOfLines={2}>
          {metaParts.join(' · ')}
        </Text>
        {supplier.notes ? (
          <Text style={styles.notes} numberOfLines={1}>
            {supplier.notes}
          </Text>
        ) : null}
        {pendingBalance > 0 ? (
          <Text style={styles.pendingText}>
            Saldo pendiente: {formatCurrency(pendingBalance)}
          </Text>
        ) : null}
      </Pressable>

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Editar ${supplier.name}`}
          hitSlop={6}
          onPress={() => onEdit(supplier)}
          style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
        >
          <Ionicons name="create-outline" size={20} color={colors.secondary} />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Eliminar ${supplier.name}`}
          hitSlop={6}
          onPress={() => onDelete(supplier)}
          style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
        >
          <Ionicons
            name="trash-outline"
            size={20}
            color={purchaseCount > 0 ? colors.inkMuted : colors.danger}
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: sizes.listRowMinHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderBottomWidth: sizes.borderWidth,
    borderBottomColor: colors.border,
  },
  infoColumn: {
    flex: 1,
    gap: 2,
  },
  name: {
    ...typography.bodyMedium,
    color: colors.ink,
  },
  meta: {
    ...typography.caption,
    ...typography.tabularNumbers,
    color: colors.inkSecondary,
  },
  notes: {
    ...typography.caption,
    color: colors.inkMuted,
  },
  pendingText: {
    ...typography.caption,
    ...typography.tabularNumbers,
    color: colors.warning,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    width: sizes.touchMin,
    height: sizes.touchMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
