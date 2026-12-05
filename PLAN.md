  # Plan de Desarrollo por Sprints — Mi Pulpería

Este documento analiza los requerimientos del dueño de la pulpería y define un plan de trabajo incremental. El objetivo es avanzar **módulo por módulo con funcionalidad real y probada**, evitando construir todo de golpe, respetando el principio **YAGNI** (usar solo los conceptos técnicos que cada tarea necesita) y las reglas de `skills/design.md` y `skills/frontend_rules.md`.

---

## 1. Análisis del Negocio y Reglas Críticas

### Contexto operativo
- **Tipo de negocio**: Pulpería residencial de venta al detalle (alimentos, bebidas, limpieza, higiene y hogar).
- **Moneda**: Córdobas (`C$`), según los ejemplos del cliente (`C$ 500`, `C$ 3,000`). Todo monto debe formatearse con un helper centralizado y tipografía tabular (`tabular-nums`).
- **Usuarios**: Propietario + 1 o 2 empleados (encargado de ventas y encargado de inventario).
- **Entorno real de uso**: Atención rápida en mostrador. La app **no puede depender de internet constante** para vender, consultar precios o registrar ingresos de mercadería.

### Invariantes de negocio que no se pueden romper
Al analizar las reglas del cliente hay 6 decisiones técnicas clave desde el diseño de datos:

1. **Snapshot histórico de precios y costos en ventas**:
   - El cliente exige que al cambiar un precio no se alteren ventas pasadas y quiere conocer su **ganancia real** (venta menos costo).
   - Por eso cada detalle de venta debe guardar el `precioVenta` y `precioCompra` vigentes en ese momento, nunca solo una referencia al precio actual del producto.
2. **Integridad atómica del stock**:
   - Ninguna venta debe poder vender más de lo disponible ni dejar productos en negativo.
   - Una venta, su descuento de stock y su registro en el historial de movimientos deben ejecutarse en una **transacción atómica**.
3. **Cancelación sin borrado (trazabilidad)**:
   - Si una venta se registra por error, se marca como `cancelada` (no se elimina), queda evidencia de quién y cuándo la canceló, y se revierte el inventario con un movimiento explícito.
4. **Inventario auditable (Kardex)**:
   - El stock no cambia de forma silenciosa. Toda variación genera un movimiento con motivo (`venta`, `compra_recibida`, `cancelacion`, `danado`, `vencido`, `perdido`, `ajuste`).
5. **Compras: recepción física vs. estado de pago**:
   - El cliente separa cuándo llega la mercadería y cuándo se paga.
   - El inventario solo aumenta al **confirmar la recepción**. El pago puede estar `pendiente`, `parcial` (con abonos) o `pagado`.
6. **Caja diaria: efectivo vs. transferencia**:
   - Las ventas por transferencia quedan registradas en ventas, pero **solo las ventas en efectivo** suman al efectivo físico esperado en caja (`dineroInicial + ventasEfectivo - retiros`).

---

## 2. Conceptos de Expo / Mobile Aplicados (Criterio YAGNI)

De los conceptos planteados al inicio del proyecto, **solo se usará lo que el problema del cliente realmente requiere**:

| Concepto | ¿Se usa? | Cómo y por qué (sin forzarlo) |
| :--- | :--- | :--- |
| **Expo Router** | **Sí** | Navegación principal por pestañas (`Tabs`) para los flujos diarios y pantallas `Stack` para formularios, detalles de producto, historial de movimientos y cierres. |
| **Persistencia de datos** | **Sí (`expo-sqlite`)** | El negocio es relacional y transaccional (productos, categorías, ventas con líneas, movimientos de inventario, compras a crédito, cierres de caja). SQLite local garantiza operación **offline-first**, integridad transaccional y consultas rápidas para reportes. |
| **Gestión de estado** | **Sí (Selectivo)** | Estado local (`useState`/`useReducer`) dentro de cada módulo/formulario. Estado compartido ligero (Context) únicamente para lo transversal real: sesión/rol activo del usuario y carrito/turno de caja si aplica. Sin librerías pesadas innecesarias. |
| **Funcionalidades nativas** | **Solo si aportan valor** | Posibles candidatos reales: `expo-haptics` (feedback sutil al cobrar), `expo-camera` (escaneo de códigos de barras si los productos lo usan), `expo-sharing` (exportar/compartir cierre o reporte). Si no se usan en la operación diaria, se descartan. |
| **Consumo de APIs** | **Descartado inicialmente** | El requerimiento es operar una pulpería local sin depender de cuadernos. Forzar un backend o API REST desde el día 1 añadiría latencia, complejidad y fallos sin internet. **Solo se incorporará** si en el futuro se decide sincronizar múltiples teléfonos en la nube o consultar datos externos (ej. catálogo por código de barras o tipo de cambio). |

---

## 3. Método de Trabajo Propuesto: Cortes Verticales (Vertical Slices)

Tu idea de enfocarse en un módulo y validarlo antes de pasar al siguiente es acertada. Para hacerlo aún más efectivo, la recomendación es trabajar por **Cortes Verticales (Vertical Slices)**:

- En lugar de diseñar toda la base de datos o todas las pantallas vacías al inicio, en cada sprint construimos **una capacidad completa de punta a punta** (esquema de BD de ese módulo + servicio de persistencia + componentes modulares SRP + pantalla Expo Router + estados de carga/vacío/error).
- Al final de cada sprint tienes una parte **real y utilizable** de la app funcionando en tu teléfono/emulador.

### Criterio de "Listo" (Definition of Done) para pasar al siguiente Sprint
Un sprint **no se cierra** hasta cumplir:
1. Reglas de negocio del sprint validadas con casos reales (incluyendo validaciones y errores).
2. Arquitectura modular conforme a `skills/frontend_rules.md` (pantallas delgadas en `src/app/`, lógica/UI dividida en carpetas con `index.tsx`, cero God Components y cero hardcode).
3. Interfaz acorde a `skills/design.md` (áreas táctiles ≥ 44px, Safe Area, estados vacío/error/cargando, cifras tabulares).
4. `npx expo lint` y `npx tsc --noEmit` pasando sin errores.

---

## 4. Plan de Sprints

### Sprint 0 — Base Técnica y Sistema de Diseño *(Completado parcialmente)*
- **Objetivo**: Dejar lista la base técnica antes de construir módulos.
- **Ya hecho**: Expo SDK 58, Expo Router (`src/app/`), TypeScript estricto, ESLint, `skills/design.md`, `skills/frontend_rules.md`.
- **Pendiente al iniciar Sprint 1**: Crear tokens de tema (`src/constants/theme.ts`), helper de moneda (`C$`) y configurar la base de datos local (`expo-sqlite`) con soporte de migraciones simples.

---

### Sprint 1 — Catálogo de Productos y Categorías *(Punto de partida)*
- **Objetivo**: Que el dueño pueda digitalizar sus productos, mantener separados costo y precio de venta, y detectar stock bajo.
- **Alcance**:
  - Gestión básica de categorías (nombre y descripción, con categorías iniciales comunes de pulpería editables).
  - Listado de productos con búsqueda rápida y filtro por categoría o estado (`agotado`, `stock bajo`).
  - Alta y edición de producto: nombre (validando que no exista duplicado), categoría, precio de compra, precio de venta, existencias iniciales y cantidad mínima de alerta.
  - Alerta visual clara cuando `existencias <= cantidadMinima` o cuando está agotado.
- **Reglas cubiertas**: `3.1.1` a `3.1.5`.
- **Conceptos usados**: Expo Router, `expo-sqlite`, estado local en formularios, componentes SRP (`ProductForm/index.tsx` dividido por secciones y validadores).

---

### Sprint 2 — Control de Inventario y Kardex de Movimientos
- **Objetivo**: Dar trazabilidad total a cada cambio de existencias (entradas, salidas manuales, pérdidas, vencimientos o daños).
- **Alcance**:
  - Tabla e historial de movimientos por producto y general (fecha, hora, tipo de movimiento, cantidad anterior/nueva, motivo).
  - Flujo para registrar pérdidas, productos dañados, vencidos o ajustes manuales exigiendo **motivo obligatorio**.
  - Bloqueo de existencias negativas ante ajustes.
- **Reglas cubiertas**: `3.4.3`, `3.4.4`, `3.4.5`.
- **Nota de diseño**: Desde este sprint toda variación de stock queda auditada; los sprints de Ventas (Sprint 3) y Compras (Sprint 4) reutilizarán este mismo servicio de movimientos.

---

### Sprint 3 — Punto de Venta (POS) y Registro de Ventas
- **Objetivo**: Reemplazar el cuaderno del mostrador con un cobro rápido, sin errores de cálculo ni venta de productos agotados.
- **Alcance**:
  - Selector ágil de productos disponibles (bloqueando los agotados y limitando la cantidad al stock disponible).
  - Carrito de venta con suma automática, edición rápida de cantidades y eliminación de ítems.
  - Pantalla/modal de cobro: selección de método de pago (`Efectivo` o `Transferencia`), ingreso de monto recibido en efectivo y cálculo automático del **vuelto/cambio**.
  - Transacción atómica al confirmar: guarda la venta con fecha/hora y snapshot de precios/costos, descuenta stock y registra el movimiento de salida.
  - Historial de ventas del día/anteriores y detalle de cada venta.
  - **Cancelación de venta**: marca como cancelada (no borra), pide confirmación/motivo y devuelve el stock al inventario.
- **Reglas cubiertas**: `3.1.6`, `3.1.7`, `3.2.1` a `3.2.7`, `3.4.1`.

---

### Sprint 4 — Proveedores y Control de Compras
- **Objetivo**: Controlar a quién se compra, qué mercadería entra al inventario y cuánto dinero se debe.
- **Alcance**:
  - Directorio de proveedores (nombre, teléfono, dirección, observaciones).
  - Registro de compras asociadas a un proveedor con detalle de productos, cantidades y costo unitario.
  - Flujo separado para **confirmar recepción de mercadería** (solo al recibirla aumenta el inventario, genera movimientos de entrada y opcionalmente permite actualizar el costo de compra si subió).
  - Control de estado de pago (`pendiente`, `parcial`, `pagada`) y registro de abonos hasta saldar la cuenta.
- **Reglas cubiertas**: `3.3.1` a `3.3.6`, `3.4.2`.

---

### Sprint 5 — Control de Caja y Cierre de Jornada
- **Objetivo**: Resolver los descuadres diarios comparando lo que debería haber en efectivo contra lo contado realmente.
- **Alcance**:
  - Apertura de caja con monto inicial (ej. `C$ 500`).
  - Registro de retiros/egresos de caja durante el turno con motivo obligatorio.
  - Resumen en tiempo real de la jornada: dinero inicial, ventas en efectivo, ventas por transferencia (informativo), retiros y **efectivo esperado en caja**.
  - Cierre de caja: el usuario ingresa el monto contado físicamente y la app calcula y registra la diferencia (`cuadrado`, `sobrante` o `faltante`), además del historial de cierres.
- **Reglas cubiertas**: `3.5`.

---

### Sprint 6 — Reportes del Propietario y Ganancias Reales
- **Objetivo**: Dar al dueño visibilidad financiera clara para tomar decisiones de compra y precios.
- **Alcance**:
  - Resumen de ventas por período (**hoy, esta semana, este mes**).
  - **Ganancia bruta aproximada**: total vendido menos costo histórico de los productos vendidos (excluyendo ventas canceladas).
  - Ranking de productos más vendidos y detección de productos con baja rotación o sin movimiento reciente.
  - Vista consolidada de productos por agotarse / agotados.
  - Resumen de gasto en compras y **saldo pendiente por pagar a proveedores**.
- **Reglas cubiertas**: Sección `4` (Reportes de negocio).

---

### Sprint 7 — Empleados, Roles y Permisos (Control de Acceso)
- **Objetivo**: Separar responsabilidades entre Propietario, Encargado de Ventas y Encargado de Inventario sin entorpecer la atención al cliente.
- **Alcance**:
  - Administración de empleados (nombre, teléfono, rol asignado, estado activo/inactivo y PIN de acceso rápido).
  - Cambio rápido de operador en el dispositivo (ideal para mostrador compartido) y protección por PIN para acciones sensibles del Propietario.
  - Matriz de permisos aplicada en UI y servicios:
    - **Propietario**: Acceso total (precios, eliminar/editar productos, compras, proveedores, reportes financieros, cierres, empleados).
    - **Encargado de ventas**: Consultar productos/precios, registrar ventas, ver sus ventas, realizar conteo/cierre de caja. Bloqueado para cambiar precios, eliminar compras o ajustar inventario sin autorización.
    - **Encargado de inventario**: Consultar productos, confirmar recepción de compras, registrar dañados/vencidos/pérdidas con motivo. Sin acceso a reportes financieros ni empleados.
  - Trazabilidad de quién realizó cada venta, movimiento o cierre.
- **Reglas cubiertas**: Sección `5` completa.

> **¿Por qué dejar Roles en el Sprint 7 (y no en el 1)?**
> Porque durante los Sprints 1 al 6 necesitamos probar libremente cada flujo operativo sin bloquearnos con cambios de usuario, pero desde el Sprint 1 dejamos preparado el campo de operador/responsable en el modelo de datos para que conectar los permisos en el Sprint 7 sea directo y limpio.

---

### Sprint 8 (Opcional — Solo si el negocio lo necesita)
No se implementa por defecto; se evalúa al terminar el núcleo funcional:
- **Escáner de códigos de barras (`expo-camera`)**: Solo si la mayoría de productos en la pulpería tienen código de barras y agiliza el cobro.
- **Compartir / Exportar resumen (`expo-sharing`)**: Enviar el cierre de caja o lista de pedidos por WhatsApp al dueño o proveedor.
- **Sincronización en la nube / APIs**: Solo si el dueño y los empleados operan en **teléfonos distintos** y necesitan ver ventas e inventario compartidos en tiempo real.

---

## 5. Decisiones Cerradas para Arrancar el Sprint 1

1. **Dispositivo único compartido**: La app operará en un solo teléfono/tablet en la pulpería, **100% offline-first con `expo-sqlite`**. Se descarta el consumo de APIs externas/backend para evitar complejidad innecesaria.
2. **Búsqueda por nombre y categoría**: No se incluye escáner ni campo de código de barras en el Sprint 1 (se evaluará en Sprint 8 solo si el negocio lo necesita).
