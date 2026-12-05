import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/useTheme';
import type { CashSessionDetail } from '@/types/cash';
import { formatCurrency } from '@/utils/format';

interface CashStatusHeroCardProps {
  canAccessCash: boolean;
  canSell: boolean;
  activeCash: CashSessionDetail | null;
  lowStockTotal: number;
  pendingReceptionCount: number;
}

export function CashStatusHeroCard({
  canAccessCash,
  canSell,
  activeCash,
  lowStockTotal,
  pendingReceptionCount,
}: CashStatusHeroCardProps) {
  const { theme } = useTheme();
  const { colors, radius, sizes, spacing, typography } = theme;

  if (!canAccessCash) {
    return (
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.heroSurface,
            borderColor: colors.heroBorder,
            borderWidth: sizes.borderWidth,
            borderRadius: radius.xl,
          },
        ]}
      >
        <View
          style={[
            styles.decorCircleLarge,
            { backgroundColor: colors.heroSurfaceSecondary },
          ]}
        />
        <View
          style={[
            styles.statusPill,
            {
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              borderColor: 'rgba(255, 255, 255, 0.16)',
            },
          ]}
        >
          <View style={[styles.dot, { backgroundColor: colors.accent }]} />
          <Text style={[styles.statusText, { color: colors.heroInk }]}>
            CONTROL DE BODEGA
          </Text>
        </View>

        <Text style={[styles.heroAmount, typography.hero, { color: colors.heroInk }]}>
          {lowStockTotal > 0 ? `${lowStockTotal} por reabastecer` : 'Stock al día'}
        </Text>

        <Text style={[styles.subtitle, { color: colors.heroInkMuted }]}>
          {pendingReceptionCount > 0
            ? `${pendingReceptionCount} pedido(s) pendientes de recibir`
            : 'Sin entregas pendientes'}
        </Text>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/inventory/adjust')}
          style={({ pressed }) => [
            styles.accentButton,
            { backgroundColor: colors.heroCtaBg, borderRadius: radius.md },
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name="swap-vertical-outline" size={18} color={colors.heroCtaText} />
          <Text style={[styles.accentButtonText, { color: colors.heroCtaText }]}>
            Registrar ajuste / merma
          </Text>
        </Pressable>
      </View>
    );
  }

  if (!activeCash) {
    return (
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.heroSurface,
            borderColor: colors.heroBorder,
            borderWidth: sizes.borderWidth,
            borderRadius: radius.xl,
          },
        ]}
      >
        <View
          style={[
            styles.decorCircleLarge,
            { backgroundColor: colors.heroSurfaceSecondary },
          ]}
        />
        <View style={styles.headerRow}>
          <View
            style={[
              styles.statusPill,
              {
                backgroundColor: 'rgba(255, 255, 255, 0.08)',
                borderColor: 'rgba(255, 255, 255, 0.16)',
              },
            ]}
          >
            <View style={[styles.dot, { backgroundColor: colors.warning }]} />
            <Text style={[styles.statusText, { color: colors.heroInk }]}>
              CAJA CERRADA
            </Text>
          </View>
          <Ionicons name="wallet-outline" size={20} color={colors.heroInkMuted} />
        </View>

        <Text style={[styles.heroAmount, typography.title, { color: colors.heroInk }]}>
          Inicia tu jornada de cobro
        </Text>
        <Text style={[styles.subtitle, { color: colors.heroInkMuted }]}>
          Abre la caja con el efectivo inicial para registrar ventas y cierres del turno.
        </Text>

        <View style={styles.actionsRow}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/cash')}
            style={({ pressed }) => [
              styles.accentButton,
              { backgroundColor: colors.heroCtaBg, borderRadius: radius.md },
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="lock-open-outline" size={18} color={colors.heroCtaText} />
            <Text style={[styles.accentButtonText, { color: colors.heroCtaText }]}>
              Abrir caja
            </Text>
          </Pressable>

          {canSell ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/(tabs)/pos')}
              style={({ pressed }) => [
                styles.secondaryButton,
                {
                  backgroundColor: colors.heroSurfaceSecondary,
                  borderColor: 'rgba(255, 255, 255, 0.16)',
                  borderWidth: sizes.borderWidth,
                  borderRadius: radius.md,
                },
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.secondaryButtonText, { color: colors.heroInk }]}>
                Ir a vender
              </Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    );
  }

  const formattedCash = activeCash.expectedAmount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.heroSurface,
          borderColor: colors.heroBorder,
          borderWidth: sizes.borderWidth,
          borderRadius: radius.xl,
          padding: spacing.md,
        },
      ]}
    >
      <View
        style={[
          styles.decorCircleLarge,
          { backgroundColor: colors.heroSurfaceSecondary },
        ]}
      />
      <View
        style={[
          styles.decorCircleSmall,
          { backgroundColor: 'rgba(108, 71, 255, 0.18)' },
        ]}
      />

      <View style={styles.headerRow}>
        <View
          style={[
            styles.statusPill,
            {
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              borderColor: 'rgba(255, 255, 255, 0.16)',
            },
          ]}
        >
          <View style={[styles.dot, { backgroundColor: colors.success }]} />
          <Text style={[styles.statusText, { color: colors.heroInk }]}>
            CAJA ABIERTA · TURNO #{activeCash.id}
          </Text>
        </View>

        <Ionicons name="wallet-outline" size={20} color={colors.heroInkMuted} />
      </View>

      <View style={styles.amountRow}>
        <Text style={[styles.currencyPrefix, { color: colors.heroInkMuted }]}>C$</Text>
        <Text
          style={[
            styles.heroAmount,
            typography.hero,
            typography.tabularNumbers,
            { color: colors.heroInk },
          ]}
        >
          {formattedCash}
        </Text>
      </View>

      <Text
        style={[
          styles.subtitle,
          typography.tabularNumbers,
          { color: colors.heroInkMuted },
        ]}
      >
        <Text style={{ color: colors.heroInk, fontWeight: '600' }}>
          Efectivo esperado
        </Text>
        {' · '}Inicial {formatCurrency(activeCash.openingAmount)}
        {' · '}Ventas {formatCurrency(activeCash.cashSalesTotal)}
      </Text>

      <View style={styles.actionsRow}>
        {canSell ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/(tabs)/pos')}
            style={({ pressed }) => [
              styles.accentButton,
              {
                backgroundColor: colors.heroCtaBg,
                borderRadius: radius.md,
                minHeight: sizes.buttonHeight,
              },
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="cart-outline" size={18} color={colors.heroCtaText} />
            <Text style={[styles.accentButtonText, { color: colors.heroCtaText }]}>
              Cobrar venta
            </Text>
          </Pressable>
        ) : null}

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/cash')}
          style={({ pressed }) => [
            styles.secondaryButton,
            {
              backgroundColor: colors.heroSurfaceSecondary,
              borderColor: 'rgba(255, 255, 255, 0.16)',
              borderWidth: sizes.borderWidth,
              borderRadius: radius.md,
              minHeight: sizes.buttonHeight,
            },
            pressed && styles.pressed,
          ]}
        >
          <Text style={[styles.secondaryButtonText, { color: colors.heroInk }]}>
            Ver / cerrar caja
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 18,
    gap: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  decorCircleLarge: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    top: -45,
    right: -35,
    opacity: 0.45,
  },
  decorCircleSmall: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    bottom: 24,
    right: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 9999,
    borderWidth: 1,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  currencyPrefix: {
    fontSize: 18,
    fontWeight: '700',
  },
  heroAmount: {
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 18,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  accentButton: {
    flex: 1,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 14,
  },
  accentButtonText: {
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryButton: {
    minHeight: 48,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.85,
  },
});
