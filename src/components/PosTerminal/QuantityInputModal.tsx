import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { FormField } from '@/components/ui/FormField';
import { useTheme } from '@/hooks/useTheme';
import type { Product } from '@/types/catalog';
import { parseIntegerInput } from '@/utils/format';

interface QuantityInputModalProps {
  visible: boolean;
  product: Product;
  currentQuantity: number;
  onClose: () => void;
  onConfirm: (productId: number, quantity: number) => void;
}

export function QuantityInputModal({
  visible,
  product,
  currentQuantity,
  onClose,
  onConfirm,
}: QuantityInputModalProps) {
  const [qtyText, setQtyText] = useState(String(currentQuantity));
  const [error, setError] = useState<string | undefined>(undefined);
  const { theme } = useTheme();
  const { colors, radius, sizes, spacing, typography } = theme;

  const handleConfirm = () => {
    const parsed = parseIntegerInput(qtyText);
    if (parsed === null || parsed < 0) {
      setError('Ingresa una cantidad entera válida (0 o mayor).');
      return;
    }
    if (parsed > product.stock) {
      setError(`Solo hay ${product.stock} unidad(es) disponibles.`);
      return;
    }
    onConfirm(product.id, parsed);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={[styles.backdrop, { paddingHorizontal: spacing.md }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View
          style={[
            styles.dialog,
            {
              backgroundColor: colors.surface,
              borderRadius: radius.lg,
              borderWidth: sizes.borderWidth,
              borderColor: colors.border,
              padding: spacing.lg,
              gap: spacing.md,
            },
          ]}
        >
          <Text style={[typography.title, { color: colors.ink }]}>{product.name}</Text>
          <Text
            style={[
              typography.caption,
              typography.tabularNumbers,
              { color: colors.inkSecondary, marginTop: -spacing.xs },
            ]}
          >
            Disponible en inventario: {product.stock}
          </Text>

          <FormField
            label="Cantidad en venta"
            value={qtyText}
            onChangeText={(text) => {
              setQtyText(text.replace(/\D/g, ''));
              if (error) {
                setError(undefined);
              }
            }}
            keyboardType="number-pad"
            autoFocus
            selectTextOnFocus
            placeholder="0"
            error={error}
          />

          <View style={[styles.actions, { gap: spacing.sm }]}>
            <Pressable
              accessibilityRole="button"
              onPress={onClose}
              style={({ pressed }) => [
                styles.actionBtn,
                {
                  minHeight: sizes.buttonHeight,
                  paddingHorizontal: spacing.md,
                  borderRadius: radius.md,
                  borderWidth: sizes.borderWidth,
                  borderColor: colors.borderStrong,
                  backgroundColor: colors.surface,
                },
                pressed && styles.pressed,
              ]}
            >
              <Text style={[typography.bodyMedium, { color: colors.ink }]}>Cancelar</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={handleConfirm}
              style={({ pressed }) => [
                styles.actionBtn,
                {
                  minHeight: sizes.buttonHeight,
                  paddingHorizontal: spacing.lg,
                  borderRadius: radius.md,
                  backgroundColor: pressed ? colors.primaryPressed : colors.primary,
                },
              ]}
            >
              <Text style={[typography.bodyMedium, { color: colors.onPrimary }]}>
                Aplicar
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(17, 15, 29, 0.56)',
    justifyContent: 'center',
  },
  dialog: {},
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  actionBtn: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.82,
  },
});
