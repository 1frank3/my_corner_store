import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/hooks/useTheme';

interface HomeHeaderProps {
  employeeName: string;
  onPressSwitchUser: () => void;
}

export function HomeHeader({ employeeName, onPressSwitchUser }: HomeHeaderProps) {
  const insets = useSafeAreaInsets();
  const { theme, isDark, toggleTheme } = useTheme();
  const { colors, radius, spacing, typography } = theme;

  return (
    <View
      style={[
        styles.container,
        { paddingTop: Math.max(insets.top, spacing.sm) + spacing.xs },
      ]}
    >
      <View style={styles.titleBlock}>
        <Text style={[styles.eyebrow, { color: colors.inkSecondary }]}>
          PANEL PRINCIPAL
        </Text>
        <Text style={[styles.title, { color: colors.ink }]}>Mi Pulpería</Text>
      </View>

      <View style={styles.rightActions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'
          }
          onPress={toggleTheme}
          style={({ pressed }) => [
            styles.themeBtn,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.full,
            },
            pressed && styles.pressed,
          ]}
        >
          <Ionicons
            name={isDark ? 'sunny-outline' : 'moon-outline'}
            size={18}
            color={colors.ink}
          />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Cambiar usuario actual: ${employeeName}`}
          onPress={onPressSwitchUser}
          style={({ pressed }) => [
            styles.userPill,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.full,
            },
            pressed && styles.pressed,
          ]}
        >
          <View
            style={[
              styles.avatarCircle,
              { backgroundColor: colors.accentSubtle, borderRadius: radius.full },
            ]}
          >
            <Ionicons name="person-outline" size={14} color={colors.accentText} />
          </View>
          <Text
            style={[
              styles.userName,
              typography.caption,
              { color: colors.ink },
            ]}
            numberOfLines={1}
          >
            {employeeName}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  titleBlock: {
    flex: 1,
    gap: 1,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.9,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 28,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  themeBtn: {
    width: 38,
    height: 38,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userPill: {
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    paddingLeft: 6,
    paddingRight: 12,
    maxWidth: 150,
  },
  avatarCircle: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: {
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.78,
  },
});
