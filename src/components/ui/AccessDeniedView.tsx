import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ROLE_LABELS } from '@/constants/employees';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';

interface AccessDeniedViewProps {
  title?: string;
  message?: string;
  showBack?: boolean;
}

export function AccessDeniedView({
  title = 'Acceso restringido',
  message,
  showBack = true,
}: AccessDeniedViewProps) {
  const { activeEmployee, openSwitchModal } = useAuth();
  const { theme } = useTheme();
  const { colors, radius, sizes, spacing, typography } = theme;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.canvas,
          paddingHorizontal: spacing.xl,
          gap: spacing.sm,
        },
      ]}
    >
      <View
        style={[
          styles.iconBadge,
          {
            backgroundColor: colors.accentSubtle,
            borderColor: colors.accentBorder,
            borderWidth: sizes.borderWidth,
            borderRadius: radius.lg,
            marginBottom: spacing.xs,
          },
        ]}
      >
        <Ionicons name="lock-closed-outline" size={24} color={colors.accent} />
      </View>

      <Text style={[typography.title, styles.centered, { color: colors.ink }]}>
        {title}
      </Text>
      <Text style={[typography.body, styles.centered, { color: colors.inkSecondary }]}>
        {message ??
          `Tu perfil actual (${ROLE_LABELS[activeEmployee.role]}) no tiene permiso para esta sección.`}
      </Text>

      <View style={[styles.actions, { gap: spacing.sm, marginTop: spacing.md }]}>
        <Pressable
          accessibilityRole="button"
          onPress={openSwitchModal}
          style={({ pressed }) => [
            styles.primaryButton,
            {
              minHeight: sizes.buttonHeight,
              paddingHorizontal: spacing.lg,
              borderRadius: radius.md,
              backgroundColor: pressed ? colors.primaryPressed : colors.primary,
            },
          ]}
        >
          <Text style={[typography.bodyMedium, { color: colors.onPrimary }]}>
            Cambiar de usuario
          </Text>
        </Pressable>

        {showBack ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.back()}
            style={({ pressed }) => [
              styles.secondaryButton,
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
            <Text style={[typography.bodyMedium, { color: colors.ink }]}>Volver</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBadge: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centered: {
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
  },
  primaryButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.82,
  },
});
