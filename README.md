# CTRL/CHAOS — Frontend

Tienda online de ropa, accesorios y calzado de estilo alternativo,
urbano, gamer y otaku.

Proyecto académico desarrollado para la asignatura Desarrollo
Full Stack II de Duoc UC.

## Tecnologías

- React
- JavaScript
- Vite
- Bootstrap
- React Bootstrap
- React Router
- Oxlint
- Vercel

## Funcionalidades

### Cliente

- Registro e inicio de sesión.
- Catálogo de productos.
- Búsqueda y filtrado por categorías.
- Selección de tallas y cantidades.
- Visualización de stock disponible.
- Carrito de compras.
- Creación de pedidos.
- Edición del perfil personal.
- Historial y detalle de pedidos.

### Administrador

- Administración de productos.
- Creación, edición, desactivación y reactivación de productos.
- Gestión de inventario por talla.
- Visualización de pedidos.
- Actualización del estado de los pedidos.
- Cancelación de pedidos y recuperación de inventario.

## Arquitectura

Frontend React (Vercel)
→ API REST Spring Boot (Render)
→ PostgreSQL (Neon)

El frontend se comunica con el backend mediante solicitudes
HTTP y utiliza datos reales almacenados en PostgreSQL.

## Seguridad

- Autenticación mediante JWT.
- Gestión de sesiones persistentes.
- Renovación de tokens mediante cookies HttpOnly.
- Protección contra CSRF en operaciones de autenticación.
- Restricciones de acceso según los roles ADMIN y USUARIO.
- Validación de formularios.
- Rutas protegidas mediante ProtectedRoute.

Las credenciales y claves privadas no forman parte del
repositorio.

## Estructura del proyecto

- public/: recursos públicos.
- src/components/: componentes reutilizables.
- src/context/: gestión de sesión y carrito.
- src/pages/: páginas de la tienda.
- src/pages/panel/: panel administrativo.
- src/services/: comunicación con la API REST.
- src/styles/: estilos globales.
- src/utils/: validaciones y utilidades.
- src/config.js: configuración de la aplicación.
- vite.config.js: configuración del entorno de desarrollo.
- vercel.json: configuración del despliegue.

## Ejecución local

Instalar las dependencias:

    npm ci

Iniciar el servidor de desarrollo:

    npm run dev

La aplicación estará disponible en http://localhost:5173.

El proxy de Vite permite la comunicación con el backend
desplegado en Render.

## Verificación del código

    npm run lint
    npm run build

## Enlaces

- Tienda: https://ctrlchaos-frontend.vercel.app
- Backend: https://github.com/MokaMoshi/CTRLCHAOS-backend
- Swagger: https://ctrlchaos-backend.onrender.com/swagger-ui/index.html

## Integrantes

- Francia Araya Aguilera
- Matías Núñez

Duoc UC — Desarrollo Full Stack II — 2026.