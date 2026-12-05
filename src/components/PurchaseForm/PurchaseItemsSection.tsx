import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FormField } from '@/components/ui/FormField';
import { colors, radius, sizes, spacing, typography } from '@/constants/theme';
import { formatCurrency } from '@/utils/format';

import type { DraftPurchaseItem, PurchaseFormErrors } from './validatePurchase';

interface PurchaseItemsSectionProps {
  items: DraftPurchaseItem[];
  totalAmount: number;
  itemsError?: string;
  itemErrors: PurchaseFormErrors['itemErrors'];
  onOpenProductPicker: () => void;
  onChangeQuantity: (productId: number, value: string) => void;
  onChangeUnitCost: (productId: number, value: string) => void;
  onRemoveItem: (productId: number) => void;
}

export function PurchaseItemsSection({
  items,
  totalAmount,
  itemsError,
  itemErrors,
  onOpenProductPicker,
  onChangeQuantity,
  onChangeUnitCost,
  onRemoveItem,
}: PurchaseItemsSectionProps) {
  return (
    <View style={styles.section}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>Productos de la compra</Text>
        <Pressable
          accessibilityRole="button"
          hitSlop={8}
          onPress={onOpenProductPicker}
        >
          <Text style={styles.addLink}>+ Agregar producto</Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        {items.length === 0 ? (
          <Pressable
            accessibilityRole="button"
            onPress={onOpenProductPicker}
            style={({ pressed }) => [styles.emptyBox, pressed && styles.pressed]}
          >
            <Text style={styles.emptyTitle}>Toca para agregar productos</Text>
            <Text style={styles.emptySubtitle}>
              Indica cuántas unidades compras y a qué costo unitario.
            </Text>
          </Pressable>
        ) : (
          items.map((item, index) => {
            const lineErr = itemErrors[item.productId];
            const isLast = index === items.length - 1;

            return (
              <View
                key={item.productId}
                style={[styles.itemBlock, !isLast && styles.itemDivider]}
              >
                <View style={styles.itemHeader}>
                  <Text style={styles.itemName} numberOfLines={1}>
                    {item.productName}
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Quitar ${item.productName}`}
                    hitSlop={8}
                    onPress={() => onRemoveItem(item.productId)}
                    style={styles.removeBtn}
                  >
                    <Ionicons name="close" size={18} color={colors.danger} />
                  </Pressable>
                </View>

                <View style={styles.inputsRow}>
                  <View style={styles.halfColumn}>
                    <FormField
                      label="Cantidad"
                      value={item.quantityText}
                      onChangeText={(text) => onChangeQuantity(item.productId, text)}
                      keyboardType="number-pad"
                      placeholder="1"
                      error={lineErr?.quantity}
                    />
                  </View>

                  <View style={styles.halfColumn}>
                    <FormField
                      label="Costo unitario"
                      prefix="C$"
                      value={item.unitCostText}
                      onChangeText={(text) => onChangeUnitCost(item.productId, text)}
                      keyboardType="decimal-pad"
                      placeholder="0.00"
                      error={lineErr?.unitCost}
                    />
                  </View>
                </View>
              </View>
            );
          })
        )}

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total compra</Text>
          <Text style={styles.totalValue}>{formatCurrency(totalAmount)}</Text>
        </View>
      </View>

      {itemsError ? <Text style={styles.errorText}>{itemsError}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.xs,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    ...typography.sectionTitle,
    color: colors.ink,
  },
  addLink: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: sizes.borderWidth,
    borderColor: colors.border,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  emptyBox: {
    padding: spacing.lg,
    alignItems: 'center',
    gap: 4,
  },
  emptyTitle: {
    ...typography.bodyMedium,
    color: colors.secondary,
  },
  emptySubtitle: {
    ...typography.caption,
    color: colors.inkSecondary,
    textAlign: 'center',
  },
  itemBlock: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  itemDivider: {
    borderBottomWidth: sizes.borderWidth,
    borderBottomColor: colors.border,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  itemName: {
    flex: 1,
    ...typography.bodyMedium,
    color: colors.ink,
  },
  removeBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  halfColumn: {
    flex: 1,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceSubtle,
    borderTopWidth: sizes.borderWidth,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  totalLabel: {
    ...typography.bodyMedium,
    color: colors.inkSecondary,
  },
  totalValue: {
    ...typography.title,
    ...typography.tabularNumbers,
    color: colors.ink,
  },
  pressed: {
    opacity: 0.75,
  },
  errorText: {
    ...typography.caption,
    color: colors.danger,
  },
});
