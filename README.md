# VOID MARKET (frontend)

Tienda online de ropa urbana hecha por Matías Nuñez y Francia Araya para Desarrollo Fullstack 2.
Usa **React + Vite + React-Bootstrap + React Router** y se conecta a un backend Spring Boot por API REST con JWT.
Mientras el backend no esté listo, funciona en **modo demo** con datos de ejemplo guardados en el navegador.

## Cómo correrlo

Necesitas Node.js 20.19 o superior.

```bash
npm install
npm run dev      # abre http://localhost:5173
npm run build    # versión de producción (carpeta dist)
npm run lint
```

No sirve Live Server: es una app React, se ejecuta con `npm run dev`.

## Modo demo o backend real

Copia `.env.example` como `.env` y ajusta:

| Variable | Valor | Efecto |
|---|---|---|
| `VITE_USE_MOCK` | `true` | Datos de ejemplo, sin backend |
| `VITE_USE_MOCK` | `false` | Usa el backend real |
| `VITE_API_URL` | `http://localhost:8080/api` | URL base del backend (las rutas agregan `/v1/...`) |

Usuarios del modo demo:

| Rol | Correo | Contraseña | Qué ve |
|---|---|---|---|
| Administrador | admin@tienda.cl | Admin123 | Tienda y panel completo (productos, órdenes) |
| Vendedor | vendedor@tienda.cl | Vendedor123 | Solo lista y detalle de productos y órdenes |
| Cliente | cliente@tienda.cl | Cliente123 | Solo la tienda |

## Personalizar

- **Nombre:** `BRAND_NAME` en `src/config.js` (y el `<title>` de `index.html`).
- **Logo:** guárdalo como `public/logo.png`; si no está, se muestra el nombre en texto.
- **Colores:** variables al inicio de `src/styles/global.css`.
- **Fondo del DROP 01:** `public/hero-bg.gif`.
- **Fotos de productos:** alojadas en ImgBB; los links directos están en `src/data/productos.js`.
- **Productos de ejemplo:** `src/data/productos.js` (solo en modo demo).
- **Quiénes somos:** `src/pages/About.jsx`.

## Estructura

```
src/
  config.js            nombre, logo, URL de la API, versión (/v1), roles, categorías
  services/            toda la comunicación con el backend
    http.js            fetch único: URL base, token Bearer, errores y aviso de 401
    session.js         guardar y leer la sesión en localStorage
    authService.js     login y registro
    productService.js  CRUD de productos
    ordenService.js    boletas (crear, listar, detalle)
  context/             AuthProvider (sesión) y CartProvider (carrito)
  components/auth/     ProtectedRoute (restricción por sesión y rol)
  components/layout/   barra superior, navbar, footer, contenedor del panel
  components/shop/     tarjeta y grilla de productos
  pages/               Home, Shop, ProductDetail, Cart, Login, Register, About, Contact, Account...
  pages/panel/         ProductosPanel, OrdenesPanel, OrdenDetallePanel (ADMIN y VENDEDOR)
  utils/               validaciones, formato de precio y fecha, lectura de JWT
docs/API.md            contrato de la API
```

## Dónde está cada cosa de la pauta

| Indicador | Dónde |
|---|---|
| IE3.2.2 Integración frontend-backend por API REST | `src/services/http.js` y los servicios. Flujo: componente → servicio → `fetch` → API → estado → pantalla |
| IE3.3.2 Sesión con persistencia | `context/AuthProvider.jsx` y `services/session.js`: se guarda al iniciar sesión, se restaura al recargar y se descarta si el token venció o el backend responde 401 |
| IE3.3.3 Restricciones por rol | `components/auth/ProtectedRoute.jsx` (rutas `/cuenta`, `/compra-exitosa` y `/admin/...` en `App.jsx`), botones de escritura solo para ADMIN en `ProductosPanel.jsx` y menú por rol en `StoreNavbar.jsx` |
| Roles | ADMIN (todo), VENDEDOR (ver productos y órdenes), CLIENTE (solo tienda), definidos en `config.js` |

## Seguridad (para la presentación)

- El token JWT va en la cabecera `Authorization: Bearer ...` solo en las rutas privadas.
- La sesión está en `localStorage` para que sobreviva a las recargas. Es un riesgo porque JavaScript puede leerla, así que
  React escapa lo que muestra, el token vence y se borra al cerrar sesión. Una cookie `httpOnly` del backend sería más segura.
- El frontend lee el JWT solo para saber si venció; **no verifica la firma**. La validación real, los roles y los precios
  los controla el backend.
- Ocultar un botón o una ruta ayuda a la experiencia, pero la seguridad real es que el backend responda 401/403.

## Pendiente

- Administrar categorías (hoy son una lista fija en `config.js`).
- Renovar token (`/v1/auth/refresh`), si el backend lo implementa.
- Pruebas automáticas del frontend (la pauta no las pide).
