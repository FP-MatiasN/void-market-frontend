// Configuración central. Lo que depende del entorno está acá.
const env = import.meta.env ?? {};

// Nombre de la tienda: si lo cambias aquí, se actualiza en todo el sitio.
export const BRAND_NAME = 'VOID MARKET';

// Logo: ponlo en public/logo.png. Si no existe, se muestra el nombre en texto.
export const BRAND_LOGO = '/logo.png';

// URL base de la API Spring Boot y versión de las rutas (/v1/...).
export const API_URL = env.VITE_API_URL ?? 'http://localhost:8080/api';
export const API_VERSION = 'v1';

// true: datos de ejemplo en el navegador. false: backend real.
export const USE_MOCK = (env.VITE_USE_MOCK ?? 'true') !== 'false';

// Roles (iguales a los del backend, sin el prefijo ROLE_).
//   ADMIN    -> todo
//   VENDEDOR -> solo ve productos y órdenes
//   CLIENTE  -> solo la tienda
export const ROLES = { ADMIN: 'ADMIN', VENDEDOR: 'VENDEDOR', CLIENTE: 'CLIENTE' };

export const CATEGORIAS = ['Polerones', 'Poleras', 'Pantalones', 'Accesorios'];
