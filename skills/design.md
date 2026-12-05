# Design System — Mi Pulpería

Sistema de diseño visual y UX para **Mi Pulpería** (Expo / React Native).
Pensado para operación real de mostrador: lectura instantánea de precios y stock, uso cómodo con una mano, cero ruido decorativo y estética sobria de herramienta comercial profesional.

---

## 1. Filosofía Visual y Reglas Anti-Ruido

Para que la app se sienta diseñada con criterio profesional y **no como una plantilla genérica**:

1. **Cero colores degradados**: Toda superficie, botón y encabezado usa colores sólidos y planos. La jerarquía visual se logra con contraste entre fondo y superficie, bordes finos (`1px`) y tipografía, nunca con gradientes ni efectos *glassmorphism*.
2. **Prohibido saturar con badges o píldoras**:
   - **El estado normal es silencioso**: si un producto tiene stock suficiente o una compra está pagada en flujo normal, **no lleva badge**.
   - **Máximo 1 indicador por fila/tarjeta**, reservado exclusivamente para estados que requieren atención o acción (`Agotado`, `Stock bajo`, `Pago pendiente`, `Cancelada`).
   - Metadatos como categoría, unidad o método de pago se muestran en **texto limpio** (`inkSecondary`) separado por punto medio (`·`), no encerrados en etiquetas de colores.
3. **Sin tarjetas dentro de tarjetas**:
   - En listados (productos, ventas, movimientos, proveedores), usar **filas limpias separadas por un divisor de `1px`** (`border`), no un apilamiento infinito de tarjetas con sombra flotante.
   - Reservar contenedores elevados (`surface` + `border`) solo para resúmenes clave o agrupaciones lógicas de formulario.
4. **Sin íconos decorativos en cajas pastel**: No colocar cuadrados de color con íconos junto a cada subtítulo o cada fila. Usar íconos solo cuando guían una acción o aceleran el reconocimiento (barra de navegación, botones de acción, alertas reales).
5. **Alineación natural y escaneo rápido**:
   - Textos, títulos y formularios alineados a la izquierda.
   - Precios, cantidades, subtotales y saldos alineados a la derecha con `tabular-nums` para comparación vertical inmediata.

---

## 2. Paleta de Colores Recomendada (Regla 60-30-10)

Paleta **Papel Cálido + Verde Bosque + Azul Pizarra**:
- Evita el gris frío genérico (`#F8F9FA` / `#111827`). Usa neutros cálidos tipo papel que reducen fatiga visual y se leen bien bajo luz intensa de local.
- Separa estrictamente el **color principal** (acción de negocio/cobro), el **color secundario** (estructura/navegación/acciones de apoyo) y los **semánticos** (alertas reales), sin colisiones entre sí.

### Tokens de Color (`src/constants/theme.ts`)

| Rol | Token | Hex | Uso exacto |
| :--- | :--- | :--- | :--- |
| **60% Neutros** | `canvas` | `#F6F5F1` | Fondo principal de todas las pantallas |
| | `surface` | `#FFFFFF` | Superficie de listas, inputs, modales y bloques de resumen |
| | `surfaceSubtle` | `#EFECE6` | Campos de solo lectura, segmentos inactivos, cabeceras de tabla |
| | `border` | `#E2DFD7` | Divisores finos (`1px`) y contorno sutil de contenedores |
| | `borderStrong` | `#C9C4B8` | Borde de inputs en reposo y botones outline |
| | `ink` | `#191917` | Títulos, nombres de productos, montos principales |
| | `inkSecondary` | `#575651` | Subtítulos, categorías, metadatos, etiquetas de formulario |
| | `inkMuted` | `#8C8A82` | Placeholders, iconos pasivos, texto deshabilitado |
| **10% Principal** | `primary` | `#165B43` | **Solo acción principal** (Cobrar, Guardar, Confirmar), tab activo, foco de input |
| | `primaryPressed` | `#0F4432` | Estado presionado del botón principal |
| | `primarySubtle` | `#E8F1ED` | Resaltado suave de ítem seleccionado o fila activa |
| | `onPrimary` | `#FFFFFF` | Texto e íconos sobre `primary` |
| **30% Secundario** | `secondary` | `#2C4356` | Acciones secundarias relevantes (Ver historial, Registrar compra, filtros activos, resumen contable) |
| | `secondaryPressed` | `#1F303E` | Estado presionado de acción secundaria |
| | `secondarySubtle` | `#EBF0F4` | Fondo de filtro seleccionado o bloque informativo neutro |
| | `onSecondary` | `#FFFFFF` | Texto e íconos sobre `secondary` |
| **Semánticos** | `success` | `#166534` | Confirmación completada, caja cuadrada |
| | `successSubtle` | `#EAF5EE` | Fondo sutil de confirmación puntual |
| | `warning` | `#A16207` | Stock bajo, compra con pago pendiente o parcial |
| | `warningSubtle` | `#FEF6E6` | Fondo sutil de alerta preventiva |
| | `danger` | `#B91C1C` | Agotado, error de validación, cancelación, faltante en caja, acción destructiva |
| | `dangerSubtle` | `#FDECEC` | Fondo sutil de error o estado crítico |

### Reglas de Uso: Principal vs. Secundario
- **En cada pantalla debe haber un único protagonista (`primary`)**: si "Cobrar C$ 240.00" es `primary`, los botones auxiliares ("Cancelar", "Ver detalle", "Aplicar filtro") usan `secondary`, texto neutro o outline; nunca dos botones `primary` compitiendo lado a lado.
- **No usar `warning` o `danger` como decoración**: amarillo y rojo significan únicamente riesgo operativo o error.
- **Contraste mínimo**: Mantener WCAG AA (`>= 4.5:1` en texto normal, `>= 3:1` en texto grande e íconos).

---

## 3. Tipografía y Cifras

Usar fuentes nativas del sistema (`San Francisco` en iOS, `Roboto` en Android) para máxima nitidez y velocidad de renderizado.

| Token | Tamaño | Peso | Line Height | Uso |
| :--- | :--- | :--- | :--- | :--- |
| `display` | `28` | `700` | `34` | Totales de cobro, balance de caja, métricas principales |
| `title` | `22` | `700` | `28` | Títulos de pantalla o encabezados clave |
| `sectionTitle` | `16` | `600` | `22` | Títulos de sección y encabezados de grupo |
| `bodyMedium` | `15` | `600` | `20` | Nombres de producto, botones, precios en fila |
| `body` | `15` | `400` | `22` | Texto general, inputs, descripciones |
| `caption` | `13` | `500` | `18` | Metadatos (`Categoría · Stock`), etiquetas de campos |
| `micro` | `11` | `600` | `14` | Únicamente indicador de excepción puntual o timestamp secundario |

- **Cifras tabulares obligatorias**: Aplicar `fontVariant: ['tabular-nums']` en todo precio (`C$`), cantidad, stock, porcentaje y hora.
- **Formato de moneda**: Centralizar en un helper (`formatCurrency`), nunca concatenar `"C$"` manualmente en cada componente.

---

## 4. Espaciado, Ritmo y Proporciones (Sistema 4pt / 8pt)

El espaciado comunica jerarquía (Ley de proximidad: elementos relacionados cerca, bloques distintos separados).

### Escala de Espaciado (`spacing`)

| Token | Valor | Uso típico |
| :--- | :--- | :--- |
| `xxs` | `4` | Separación mínima entre título de ítem y su subtítulo inmediato |
| `xs` | `8` | Espacio entre label e input, o entre ícono y texto en un botón |
| `sm` | `12` | Gap entre elementos hermanos dentro de un mismo grupo o fila |
| `md` | `16` | Padding horizontal estándar de pantalla y padding interno de bloques |
| `lg` | `20` | Padding de formularios amplios o modales |
| `xl` | `24` | Separación vertical entre **secciones distintas** de una pantalla |
| `xxl` | `32` | Margen superior/inferior de estados vacíos o bloques protagonistas |

### Regla de Proximidad Obligatoria
- El espacio **entre secciones** (`24px`) siempre debe ser mayor que el espacio **interno** (`12px`–`16px`).
- El label de un campo va más pegado a su input (`6px`–`8px`) que al campo anterior (`16px`).

### Tamaños y Radios (`radius` & `sizes`)

| Elemento | Medida |
| :--- | :--- |
| Botón primario de acción (`Cobrar`, `Guardar`) | Altura `52`, radio `12` |
| Botón estándar / secundario | Altura `44`–`48`, radio `10` |
| Input de formulario / Buscador | Altura `48`, radio `10`, borde `1` |
| Fila de lista (producto, venta, movimiento) | Altura mínima `56`–`64`, padding vertical `12` |
| Bloque / tarjeta de resumen | Radio `14`, borde `1` (`border`), sin sombra pesada |
| Área táctil mínima interactiva | `44x44` (usar `hitSlop` en íconos o botones compactos) |

---

## 5. Ergonomía Móvil y Composición de Pantallas

- **Operación con una sola mano**: En pantallas transaccionales (POS, cobro, formularios largos), colocar el CTA principal en una **barra inferior fija** con fondo `surface`, borde superior `1px` (`border`) y respeto estricto a `useSafeAreaInsets().bottom`.
- **Safe Area y Teclado**:
  - Usar `SafeAreaView` o `useSafeAreaInsets()` en todo layout y pie fijo.
  - Usar `KeyboardAvoidingView` en pantallas con inputs para evitar que el teclado oculte el botón de guardar.
- **Accesibilidad**: Toda acción con solo ícono debe declarar `accessibilityRole` y `accessibilityLabel`.
- **Estados obligatorios en toda pantalla con datos**:
  1. **Cargando**: Indicador sobrio sin saltos bruscos de layout.
  2. **Vacío**: Mensaje directo y útil + botón de acción principal (sin textos largos ni ilustraciones artificiales).
  3. **Error**: Mensaje claro de qué falló + acción de reintentar.
  4. **Contenido**: `FlatList` para listas dinámicas, con suficiente `contentContainerStyle={{ paddingBottom }}` para que el último ítem no quede tapado por barras inferiores.
