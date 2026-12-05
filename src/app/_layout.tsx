import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { SwitchUserModal } from '@/components/Auth/SwitchUserModal';
import { useTheme } from '@/hooks/useTheme';
import { DATABASE_NAME, migrateDbIfNeeded } from '@/services/db/migrations';
import { AuthProvider } from '@/store/AuthContext';
import { CatalogProvider } from '@/store/CatalogContext';
import { PosCartProvider } from '@/store/PosCartContext';
import { ThemeProvider } from '@/store/ThemeContext';

function AppNavigator() {
  const { theme, isDark } = useTheme();
  const { colors } = theme;

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShadowVisible: false,
          headerStyle: { backgroundColor: colors.canvas },
          headerTintColor: colors.ink,
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: colors.canvas },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="product/new" options={{ title: 'Nuevo producto' }} />
        <Stack.Screen name="product/[id]" options={{ title: 'Editar producto' }} />
        <Stack.Screen name="categories/index" options={{ title: 'Categorías' }} />
        <Stack.Screen
          name="inventory/adjust"
          options={{ title: 'Ajuste de inventario' }}
        />
        <Stack.Screen
          name="inventory/product/[id]"
          options={{ title: 'Kardex de producto' }}
        />
        <Stack.Screen name="sales/checkout" options={{ title: 'Cobrar venta' }} />
        <Stack.Screen name="sales/[id]" options={{ title: 'Detalle de venta' }} />
        <Stack.Screen name="suppliers" options={{ title: 'Proveedores' }} />
        <Stack.Screen name="purchases/index" options={{ title: 'Compras' }} />
        <Stack.Screen name="purchases/new" options={{ title: 'Nueva compra' }} />
        <Stack.Screen name="purchases/[id]" options={{ title: 'Detalle de compra' }} />
        <Stack.Screen name="cash" options={{ title: 'Control de caja' }} />
        <Stack.Screen name="cash/[id]" options={{ title: 'Detalle de cierre' }} />
        <Stack.Screen
          name="reports"
          options={{ title: 'Reportes del negocio' }}
        />
        <Stack.Screen name="employees" options={{ title: 'Equipo y permisos' }} />
        <Stack.Screen
          name="employees/[id]"
          options={{ title: 'Actividad del empleado' }}
        />
      </Stack>
      <SwitchUserModal />
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrateDbIfNeeded}>
          <AuthProvider>
            <CatalogProvider>
              <PosCartProvider>
                <AppNavigator />
              </PosCartProvider>
            </CatalogProvider>
          </AuthProvider>
        </SQLiteProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
