import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, sizes, spacing, typography } from '@/constants/theme';
import type { Supplier } from '@/types/purchases';

interface PurchaseSupplierSectionProps {
  selectedSupplier: Supplier | null;
  error?: string;
  onOpenPicker: () => void;
}

export function PurchaseSupplierSection({
  selectedSupplier,
  error,
  onOpenPicker,
}: PurchaseSupplierSectionProps) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Proveedor</Text>
        <Pressable
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => router.push('/suppliers')}
        >
          <Text style={styles.manageLink}>Administrar</Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <View style={styles.row}>
          <View style={styles.infoColumn}>
            <Text style={styles.supplierName}>
              {selectedSupplier ? selectedSupplier.name : 'Sin proveedor'}
            </Text>
            {selectedSupplier?.phone || selectedSupplier?.notes ? (
              <Text style={styles.meta} numberOfLines={2}>
                {[selectedSupplier.phone, selectedSupplier.notes]
                  .filter(Boolean)
                  .join(' · ')}
              </Text>
            ) : null}
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={onOpenPicker}
            style={({ pressed }) => [styles.changeButton, pressed && styles.pressed]}
          >
            <Text style={styles.changeText}>
              {selectedSupplier ? 'Cambiar' : 'Elegir'}
            </Text>
          </Pressable>
        </View>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.xs,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    ...typography.sectionTitle,
    color: colors.ink,
  },
  manageLink: {
    ...typography.caption,
    color: colors.secondary,
    fontWeight: '600',
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: sizes.borderWidth,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  infoColumn: {
    flex: 1,
    gap: 2,
  },
  supplierName: {
    ...typography.bodyMedium,
    color: colors.ink,
  },
  meta: {
    ...typography.caption,
    color: colors.inkSecondary,
  },
  changeButton: {
    minHeight: sizes.touchMin,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.secondarySubtle,
    justifyContent: 'center',
  },
  changeText: {
    ...typography.caption,
    color: colors.secondary,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.78,
  },
  errorText: {
    ...typography.caption,
    color: colors.danger,
  },
});
