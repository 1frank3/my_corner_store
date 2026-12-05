import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';

export default function TabsLayout() {
  const { permissions } = useAuth();
  const { theme } = useTheme();
  const { colors, sizes } = theme;

  return (
    <Tabs
      screenOptions={{
        headerShadowVisible: false,
        headerStyle: { backgroundColor: colors.canvas },
        headerTintColor: colors.ink,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.inkMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopWidth: sizes.borderWidth,
          borderTopColor: colors.border,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Mi Pulpería',
          headerShown: false,
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name={focused ? 'home' : 'home-outline'}
              size={size}
              color={focused ? colors.accent : colors.inkMuted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="pos"
        options={{
          title: 'Vender',
          href: permissions.canSell ? undefined : null,
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name={focused ? 'cart' : 'cart-outline'}
              size={size}
              color={focused ? colors.accent : colors.inkMuted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="sales"
        options={{
          title: 'Ventas',
          href: permissions.canSell ? undefined : null,
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name={focused ? 'receipt' : 'receipt-outline'}
              size={size}
              color={focused ? colors.accent : colors.inkMuted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="products"
        options={{
          title: 'Productos',
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name={focused ? 'cube' : 'cube-outline'}
              size={size}
              color={focused ? colors.accent : colors.inkMuted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="inventory"
        options={{
          title: 'Inventario',
          href: permissions.canViewInventory ? undefined : null,
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name={focused ? 'swap-vertical' : 'swap-vertical-outline'}
              size={size}
              color={focused ? colors.accent : colors.inkMuted}
            />
          ),
        }}
      />
    </Tabs>
  );
}
