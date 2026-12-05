# Plan de Rediseño UI/UX por Módulos — Mi Pulpería

Guía incremental para aplicar la paleta fintech inspirada en Poket (`#2F226B`, `#6C47FF` / `#9D84FF`, `#10B981`, `#F59E0B`, `#F7F7FB` / `#110F1D`), soporte completo de **Modo Claro y Modo Oscuro** (`src/theme/` + `useTheme()`), y jerarquía visual profesional **módulo por módulo**, sin hacer todo de golpe.

---

## Estado Actual

### Completado
- **Sistema de temas (`src/theme/`)**:
  - `src/theme/tokens.ts`, `src/theme/light.ts`, `src/theme/dark.ts`, `src/theme/index.ts`.
  - `ThemeContext` (`src/store/ThemeContext.tsx`) y `useTheme()` (`src/hooks/useTheme.ts`) con soporte automático y cambio manual en 1 toque.
- **Navegación base**: `src/app/_layout.tsx`, `src/app/(tabs)/_layout.tsx` y `StateView.tsx`.
- **Módulo 1 — `HomeDashboard` (Mi Pulpería / Homepage)**: tarjeta protagonista índigo `#2F226B` de Caja, métricas del día con ganancia esmeralda, alerta ámbar accionable y grid 2×2.
- **Módulo 2 — `BusinessReports` (Reportes del negocio)**: selector segmentado, barra proporcional Costo vs. Ganancia, bloque de ganancia esmeralda, ranking con barras violeta y tarjetas de stock crítico.
- **Paso 1 — Primitivos UI compartidos y Selector de Usuario**: `FormField`, `PrimaryFooter`, `FloatingActionButton`, `HeaderLinkButton`, `SearchInput`, `ErrorBanner`, `AccessDeniedView` y `SwitchUserModal` migrados a `useTheme()` (Light + Dark).
- **Paso 2 — Punto de Venta y Cobro (`PosTerminal` + `PosCheckout`)**: barra de carrito protagonista en `#2F226B`, filas con precio destacado en acento, bloque de *Total a pagar* en `#2F226B` y *Vuelto a entregar* en esmeralda/peligro (Light + Dark).

---

## Orden de Implementación Sugerido (Módulo por Módulo)

### Paso 1 — Primitivos UI compartidos y Selector de Usuario *(Completado)*
**Objetivo**: Que todos los controles base y modales transversales soporten Light y Dark Mode antes de migrar las demás pantallas.
- **Archivos**:
  - `src/components/ui/`: `FormField.tsx`, `PrimaryFooter.tsx`, `FloatingActionButton.tsx`, `HeaderLinkButton.tsx`, `SearchInput.tsx`, `ErrorBanner.tsx`, `AccessDeniedView.tsx`.
  - `src/components/Auth/SwitchUserModal.tsx`.
- **Mejoras visuales**:
  - CTA principal del `PrimaryFooter` con contraste claro según tema (`#252B32` o `#E58B36` en acciones de cobro).
  - Inputs y botones con bordes y focos adaptados a `colors.border` y `colors.accent`.

---

### Paso 2 — Punto de Venta y Cobro (`PosTerminal` + `PosCheckout`) *(Completado)*
**Objetivo**: Hacer que la pantalla de mostrador sea rápida de leer, con foco en precio, total y vuelto.
- **Archivos**:
  - `src/components/PosTerminal/`: `index.tsx`, `PosProductRow.tsx`, `PosCartBar.tsx`, `QuantityInputModal.tsx`.
  - `src/components/PosCheckout/`: `index.tsx`, `CheckoutItemsSection.tsx`, `CheckoutPaymentSection.tsx`.
- **Mejoras visuales**:
  - `PosCartBar` con superficie oscura `#252B32`, total en blanco `tabular-nums` y botón **Cobrar** en `#E58B36`.
  - En `PosCheckout`, tarjeta resumen de total a pagar en `#252B32` y bloque de **Vuelto a entregar** destacado.
  - Todo el módulo conectado a `useTheme()` (Light + Dark).

---

### Paso 3 — Ventas (`SalesHistory` + `SaleDetail`)
**Objetivo**: Dar jerarquía clara a los totales vendidos, métodos de pago y recibos de venta.
- **Archivos**:
  - `src/components/SalesHistory/`: `index.tsx`, `SalesSummaryHeader.tsx`, `SaleRow.tsx`.
  - `src/components/SaleDetail/`: `index.tsx`, `SaleDetailHeader.tsx`, `SaleDetailItemRow.tsx`, `CancelSaleModal.tsx`.
- **Mejoras visuales**:
  - `SalesSummaryHeader` con tarjeta resumen de *Vendido hoy* + selector segmentado estilo `ReportPeriodSelector`.
  - `SaleDetailHeader` tipo comprobante limpio y estado de cancelación bien diferenciado.

---

### Paso 4 — Catálogo y Categorías (`ProductList` + `ProductForm` + `CategoriesManager`)
**Objetivo**: Diferenciar claramente precios, márgenes y alertas de stock bajo/agotado.
- **Archivos**:
  - `src/components/ProductList/`: `index.tsx`, `CatalogSummaryBar.tsx`, `CatalogSearchFilter.tsx`, `ProductRow.tsx`.
  - `src/components/ProductForm/`: `index.tsx`, `FormGeneralSection.tsx`, `FormPricingSection.tsx`, `FormStockSection.tsx`.
  - `src/components/CategoriesManager/`: `index.tsx`, `CategoryRow.tsx`, `CategoryFormModal.tsx`.
- **Mejoras visuales**:
  - `CatalogSummaryBar` con tarjetas limpias y acento `#E58B36` en alertas de stock bajo.
  - Vista previa de ganancia/margen en `FormPricingSection` alineada al estilo de bloque oscuro/ámbar.

---

### Paso 5 — Inventario y Kardex (`InventoryOverview` + `ProductKardex` + `StockAdjustmentForm`)
**Objetivo**: Mejorar la lectura de entradas, salidas y mermas sin ruido visual.
- **Archivos**:
  - `src/components/InventoryOverview/`: `index.tsx`, `InventoryFilterBar.tsx`, `MovementRow.tsx`.
  - `src/components/ProductKardex/`: `index.tsx`, `KardexProductHeader.tsx`.
  - `src/components/StockAdjustmentForm/`: `index.tsx`, `AdjustmentProductSection.tsx`, `AdjustmentDetailsSection.tsx`, `ProductPickerModal.tsx`.
- **Mejoras visuales**:
  - `KardexProductHeader` con métrica principal grande de existencias vs. mínimo y barra visual de nivel de stock.
  - Filtros segmentados consistentes con `BusinessReports`.

---

### Paso 6 — Compras y Proveedores (`PurchasesList` + `PurchaseForm` + `PurchaseDetail` + `SuppliersManager`)
**Objetivo**: Resaltar pedidos por recibir y cuentas pendientes a proveedores.
- **Archivos**:
  - `src/components/PurchasesList/`: `index.tsx`, `PurchasesSummaryHeader.tsx`, `PurchaseRow.tsx`.
  - `src/components/PurchaseForm/`: `index.tsx`, `PurchaseSupplierSection.tsx`, `PurchaseItemsSection.tsx`, `PurchasePaymentSection.tsx`, `SupplierPickerModal.tsx`.
  - `src/components/PurchaseDetail/`: `index.tsx`, `PurchaseDetailHeader.tsx`, `PurchaseDetailRow.tsx`, `PurchasePaymentModal.tsx`.
  - `src/components/SuppliersManager/`: `index.tsx`, `SupplierRow.tsx`, `SupplierFormModal.tsx`.

---

### Paso 7 — Caja y Equipo (`CashOverview` + `CashSessionDetail` + `EmployeesManager` + `EmployeeActivity`)
**Objetivo**: Unificar la tarjeta de caja con la del Home y cerrar la migración completa al tema Claro/Oscuro.
- **Archivos**:
  - `src/components/CashOverview/`: `index.tsx`, `ActiveCashCard.tsx`, `CashHistoryRow.tsx`, `OpenCashModal.tsx`, `WithdrawalModal.tsx`, `CloseCashModal.tsx`.
  - `src/components/CashSessionDetail/`: `index.tsx`, `CashSessionSummaryCard.tsx`.
  - `src/components/EmployeesManager/`: `index.tsx`, `EmployeeRow.tsx`, `EmployeeFormModal.tsx`.
  - `src/components/EmployeeActivity/`: `index.tsx`.
- **Cierre**: Eliminar usos residuales de `src/constants/theme.ts` si ya todas las vistas usan `useTheme()`.

---

## Criterio de Validación por Cada Paso
Antes de pasar al siguiente paso:
1. Probar la vista en **Modo Claro** y **Modo Oscuro** (alternando desde el ícono de Inicio).
2. Confirmar que el módulo ya no importe colores estáticos de `@/constants/theme` (todo vía `useTheme()`).
3. Ejecutar `npx tsc --noEmit` y `npx expo lint` con 0 errores.
