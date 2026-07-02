# Pimea — Aplicación Móvil para PYMEs

Aplicación móvil desarrollada con React Native y Firebase para la administración comercial de pequeñas y medianas empresas del sector minorista en Costa Rica.

Proyecto final del curso IF7102 Multimedios — Universidad de Costa Rica, Sede del Sur.

---

## Integrantes

| Nombre | Carnet |
|--------|--------|
| Manuel Vargas Corrales | C28122 |
| Katlyn Lopez Rios | C24372 |

---

## ¿Qué hace la app?

Pimea permite a propietarios y administradores de negocios pequeños digitalizar su operación diaria desde el celular. Incluye control de inventario, registro de ventas, gestión de clientes y proveedores, reportes con tipo de cambio en tiempo real y ajustes de cuenta.

---

## Módulos

- **Autenticación** — Registro, inicio de sesión y recuperación de contraseña con Firebase Auth
- **Inventario** — CRUD completo de productos con control de stock en tiempo real
- **Ventas** — Registro de ventas con carrito de múltiples productos, método de pago y asignación de cliente
- **Clientes** — Directorio de clientes con historial de compras por cliente
- **Proveedores** — Registro de proveedores con categorías dinámicas basadas en el inventario
- **Reportes** — Resumen de ventas con filtros por período y tipo de cambio en tiempo real
- **Ajustes** — Cambio de contraseña, perfil de usuario y selector de moneda (₡, $, €)

---

## Tecnologías

| Tecnología | Uso |
|-----------|-----|
| React Native + Expo | Framework principal de la app |
| Expo Router | Navegación entre pantallas |
| Firebase Firestore | Base de datos en tiempo real |
| Firebase Authentication | Manejo de usuarios y sesiones |
| AsyncStorage | Persistencia local de preferencias |
| Open Exchange Rates API | Tipo de cambio USD/CRC/EUR en tiempo real |
| MaterialCommunityIcons | Íconos de la interfaz |

---

## Estructura del proyecto

```
src/
├── app/
│   ├── (auth)/          # Login, registro y recuperar contraseña
│   └── (tabs)/          # Módulos principales de la app
├── components/
│   └── ui/              # Componentes reutilizables (Button, Card, Input, etc.)
├── context/
│   └── MonedaContext    # Contexto global para el manejo de moneda y tipo de cambio
└── services/            # Conexión con Firebase y la API de tipo de cambio
```

---

## Componentes reutilizables

| Componente | Descripción |
|-----------|-------------|
| `Button` | Botón con variantes primary, secondary y danger |
| `Card` | Contenedor blanco con sombra para agrupar información |
| `Input` | Campo de texto con label y manejo de errores |
| `FAB` | Botón flotante para agregar registros |
| `ScreenHeader` | Header verde con título y estadísticas |
| `EmptyState` | Mensaje cuando una lista no tiene datos |
| `Modal` | Panel para seleccionar items de una lista |
| `ProductoCard` | Tarjeta de producto con acciones de editar y eliminar |
| `ResumenFila` | Fila de concepto y valor para resúmenes de ventas |
| `SelectorBtn` | Botón de selección múltiple para opciones como método de pago |

---

## Instalación

```bash
# Clonar el repositorio
git clone https://github.com/ManuelVargas033/Proyecto-Pymea.git
cd Proyecto-Pymea

# Instalar dependencias
npm install

# Crear el archivo .env en la raíz con las credenciales de Firebase
EXPO_PUBLIC_FIREBASE_API_KEY=...
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=...
EXPO_PUBLIC_FIREBASE_PROJECT_ID=...
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=...
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
EXPO_PUBLIC_FIREBASE_APP_ID=...

# Iniciar la app
npx expo start
```

---

## API utilizada

**Open Exchange Rates** — `https://open.er-api.com/v6/latest/USD`

Proporciona el tipo de cambio del dólar y el euro en tiempo real. Se usa en el módulo de Reportes para mostrar el equivalente en dólares o euros de las ventas, y en Ajustes para que el usuario elija en qué moneda ver los precios de toda la app.

---

*IF7102 Multimedios — UCR Sede del Sur — 2026*
