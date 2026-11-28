# Contrato de la API que usa el frontend

Formato basado en el Anexo 3 (Documentación de APIs). Es la **propuesta de contrato** con la que está hecho el
frontend; si el backend cambia algo (rutas, nombres de campos, roles), se ajusta `src/services/` y este documento.

- **URL base:** `http://localhost:8080/api` (variable `VITE_API_URL`)
- **Versión de rutas:** `/v1` (constante `API_VERSION` en `src/config.js`)
- **Swagger:** `http://localhost:8080/swagger-ui/index.html` (ruta por defecto de springdoc, confirmar con el backend)
- **Autenticación:** cabecera `Authorization: Bearer <token JWT>` en los endpoints privados

| Método | Ruta | Descripción | Datos de entrada | Respuestas | Pública / Privada | Requiere autenticación | Roles permitidos | Observaciones |
|---|---|---|---|---|---|---|---|---|
| POST | /v1/auth/login | Inicia sesión | `{ "email", "password" }` | 200: `{ token, usuario }`, 401: credenciales inválidas | Pública | No | N/A | Devuelve el JWT y los datos del usuario con su rol |
| POST | /v1/auth/register | Registra un cliente | `{ "nombre", "email", "password" }` | 201: creado, 400: datos inválidos, 409: correo ya registrado | Pública | No | N/A | El backend asigna el rol CLIENTE; nunca se acepta el rol desde el cliente |
| GET | /v1/productos | Lista los productos | N/A | 200: arreglo de productos, 500: error de servidor | Pública | No | N/A | Alimenta la tienda |
| GET | /v1/productos/{id} | Detalle de un producto | N/A | 200: producto, 404: no encontrado | Pública | No | N/A | |
| POST | /v1/productos | Crea un producto | Producto (ver formato) | 201: creado, 400: datos inválidos, 401: sin token, 403: sin permiso | Privada | Sí | ADMIN | |
| PUT | /v1/productos/{id} | Actualiza un producto | Producto (ver formato) | 200: éxito, 400, 401, 403, 404 | Privada | Sí | ADMIN | |
| DELETE | /v1/productos/{id} | Elimina un producto | N/A | 200 o 204: éxito, 401, 403, 404 | Privada | Sí | ADMIN | |
| POST | /v1/boletas | Crea una boleta desde el carrito | `{ "detalles": [ { "productoId", "cantidad", "talla" } ] }` | 201: boleta, 400: datos o stock inválido, 401: sin token | Privada | Sí | ADMIN, VENDEDOR, CLIENTE | El backend toma el usuario del token y calcula precios y total (no se confía en el frontend) |
| GET | /v1/boletas | Lista las boletas | N/A | 200: arreglo de boletas, 401, 403 | Privada | Sí | ADMIN, VENDEDOR | |
| GET | /v1/boletas/{id} | Detalle de una boleta | N/A | 200: boleta, 401, 403, 404 | Privada | Sí | ADMIN, VENDEDOR | |

**Todavía no usados por el frontend:** `GET /v1/categorias` (hoy las categorías son una lista fija en `src/config.js`) y
`POST /v1/auth/refresh` (renovación de token, si el backend la implementa).

## Formato de los datos

**Producto**
```json
{
  "id": 1,
  "nombre": "Polerón Oversize Heavy Negro",
  "categoria": "Polerones",
  "precio": 54990,
  "precioAnterior": 62990,
  "stock": 12,
  "tallas": ["S", "M", "L", "XL"],
  "imagen": "https://...",
  "descripcion": "..."
}
```
`categoria` puede ser texto o un objeto `{ "id", "nombre" }`; `tallas` puede ser arreglo o texto `"S,M,L"`;
`precioAnterior` puede ser `null`. Si el backend usa `categoriaId` en vez del nombre, hay que ajustar el formulario del panel.

**Respuesta de login**
```json
{ "token": "eyJhbGciOi...", "usuario": { "id": 1, "nombre": "Admin Tienda", "email": "admin@tienda.cl", "rol": "ROLE_ADMIN" } }
```
El rol puede venir como `ROLE_ADMIN` o `ADMIN`; el frontend quita el prefijo `ROLE_`. Roles esperados: `ADMIN`, `VENDEDOR`, `CLIENTE`.
El token debería incluir la fecha de expiración (`exp`) para que el frontend cierre la sesión cuando venza.

**Boleta**
```json
{
  "id": 1001,
  "fecha": "2026-11-20T15:30:00",
  "cliente": { "nombre": "Cliente Demo", "email": "cliente@tienda.cl" },
  "total": 74980,
  "detalles": [
    { "productoId": 4, "nombre": "Polera Boxy Logo Negra", "talla": "M", "cantidad": 1, "precioUnitario": 19990, "subtotal": 19990 }
  ]
}
```

## Qué debe cumplir el backend para que todo funcione

1. **CORS** habilitado para `http://localhost:5173` (con Spring Security, activar también `http.cors(...)` en la cadena de seguridad).
2. **401** cuando falta o venció el token y **403** cuando el rol no alcanza (el frontend muestra el mensaje y cierra la sesión en 401).
3. Respuestas de error en JSON con un campo `message` (el frontend lo muestra al usuario).
4. Validar los permisos **siempre en el backend**: ocultar botones en el frontend no es seguridad.
