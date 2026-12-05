# Frontend Rules — Mi Pulpería (Expo / React Native)

Reglas técnicas y de arquitectura que deben seguirse en todo el desarrollo del proyecto.

## 1. Regla de Oro: Solo los Conceptos Necesarios (YAGNI)

Este proyecto trabaja con conceptos de desarrollo móvil con Expo (Expo Router, persistencia de datos, funcionalidades nativas, gestión de estado, consumo de APIs), **pero ningún concepto se fuerza**:

- **Usar solo lo que la tarea realmente necesita.**
- Si una funcionalidad no requiere consumo de API, no se inventa una capa de red.
- Si el estado local (`useState` / `useReducer`) es suficiente, no se agrega un store global ni Context innecesario.
- Si no se requiere una API nativa (cámara, hápticos, ubicación, etc.), no se instala el paquete.
- **Descartar sin dudar** cualquier patrón o dependencia que no aporte valor directo a la funcionalidad actual.

## 2. Stack y Reglas de Expo

- **Instalación de paquetes**: Usar siempre `npx expo install <paquete>` para garantizar versiones compatibles con el SDK actual de Expo (`package.json`).
- **Módulos recomendados**: Preferir módulos oficiales de Expo sobre librerías de terceros cuando cumplan la necesidad.
- **CNG (Continuous Native Generation)**: No crear ni editar manualmente `ios/` o `android/`. Configurar comportamiento nativo en `app.json` y config plugins.
- **Compatibilidad con Expo Go**: Si se añade un paquete que requiere código nativo no incluido en Expo Go, indicarlo explícitamente (requerirá Development Build).

## 3. Estructura de Carpetas

```text
src/
  app/            # ÚNICAMENTE rutas y layouts de Expo Router (_layout.tsx, pantallas)
  components/     # Componentes reutilizables de UI
  hooks/          # Custom hooks (solo si hay lógica reutilizable o compleja)
  services/       # Persistencia o consumo de APIs (crear solo si se usa)
  store/          # Gestión de estado global (crear solo si se usa)
  constants/      # Tokens de diseño, constantes compartidas
  types/          # Tipos e interfaces de TypeScript compartidos
  utils/          # Funciones puras auxiliares
```

- **Regla estricta de `src/app/`**: Todo archivo dentro de `src/app/` es una ruta o layout. Nunca guardar componentes auxiliares, hooks, tipos o utilidades dentro de `src/app/`.
- Crear carpetas solo cuando realmente se necesiten; no crear carpetas vacías por adelantado.

## 4. Navegación (Expo Router)

- Usar `expo-router` (`Stack`, `Tabs`, `Link`, `router`, `useLocalSearchParams`).
- Preferir rutas tipadas y nombres de archivo claros en minúsculas (`kebab-case` o `[id].tsx` para parámetros dinámicos).
- Mantener los `_layout.tsx` limpios y enfocados en la configuración de navegación y providers mínimos necesarios.

## 5. Principio de Responsabilidad Única (SRP) y Cero Hardcode

- **Prohibidos los God Components**: Ningún componente debe concentrar al mismo tiempo múltiples secciones de UI, estado complejo, validaciones, formateo y llamadas a servicios.
- **Cero hardcode**: No incrustar valores mágicos, colores sueltos, listas fijas de opciones, URLs ni reglas repetidas dentro del JSX. Extraer a `constants/`, tokens de tema o configuraciones tipadas.
- **Pantallas delgadas en `src/app/`**: Un archivo dentro de `src/app/` solo debe encargarse de la ruta (configurar `Stack.Screen`, leer params con `useLocalSearchParams`, conectar navegación con `router`) y renderizar el módulo/componente principal.
- **Carpetas modulares por componente complejo (fuera de `src/app/`)**: Cuando un componente sea extenso (por ejemplo, un formulario con varias secciones o una lista con filtros), se divide en su propia carpeta:
  - El `index.tsx` de la carpeta es **solo composición visual delgada** (sin queries directas a SQLite, sin `Alert.alert` ni bloques pesados de estado).
  - La lógica de estado, efectos, acciones y manejo de errores vive en un hook dedicado dentro de la misma carpeta (ej. `useProductForm.ts`, `useProductFilters.ts`).
  - El estado compartido entre varias pantallas (como catálogo de productos y categorías) vive en `src/store/` y se consume con un hook en `src/hooks/` (ej. `useCatalog.ts`), manteniendo en estado local lo que pertenece solo a una pantalla (filtros, inputs, modales).

```text
src/
  app/
    nuevo-cliente.tsx               # Ruta delgada (solo Expo Router)
  components/
    CustomerForm/
      index.tsx                     # Solo composición visual (consume useCustomerForm)
      useCustomerForm.ts            # Estado local del formulario, submit y acciones
      FormPersonalData.tsx          # Solo UI de datos personales
      FormContact.tsx               # Solo UI de contacto
      validatePersonalData.ts       # Validación pura de datos personales
      validateContact.ts            # Validación pura de contacto
```

> **Por qué fuera de `src/app/`**: En Expo Router todo archivo dentro de `src/app/` se registra como una ruta. Mantener subcomponentes, validaciones y el `index.tsx` del módulo dentro de `src/components/` (o `src/features/`) evita romper el enrutamiento y mantiene el árbol de rutas limpio.

- **Equilibrio con YAGNI**: Dividir cuando realmente existan responsabilidades distintas (UI por sección, validaciones, lógica reutilizable); no fragmentar un botón o componente trivial de 20 líneas en 5 archivos.

## 6. TypeScript y Calidad de Código

- **TypeScript estricto**: Sin `any` injustificados; tipar props, retornos de hooks, modelos de datos y respuestas de API.
- **Componentes funcionales pequeños**: Separar lógica compleja en custom hooks o funciones puras cuando mejore la legibilidad.
- **Estilos**: Usar `StyleSheet.create` (o el sistema de estilos acordado) y tokens de `skills/design.md`. Evitar objetos de estilo inline complejos en listas.
- **Listas y rendimiento**:
  - Usar `FlatList` (no `ScrollView` + `.map()`) para listas dinámicas o largas.
  - Proveer siempre `keyExtractor` estable (nunca usar el índice del array si los ítems cambian o se eliminan).
  - Evitar re-renders innecesarios con `useCallback` / `useMemo` solo cuando haya un motivo real (p. ej. callbacks pasados a ítems de lista).
- **Manejo de errores**: En operaciones asíncronas (storage, APIs, permisos nativos), usar `try/catch` y exponer estados claros de error al usuario.

## 7. Verificación Obligatoria Antes de Cerrar una Tarea

Antes de dar cualquier cambio por terminado, ejecutar y verificar que pasen sin errores:

```bash
npx expo lint
npx tsc --noEmit
```
