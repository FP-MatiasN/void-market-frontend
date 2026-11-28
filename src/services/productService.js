// CRUD de productos. Igual que authService, usa mock o API real según VITE_USE_MOCK.
// Rutas: GET /v1/productos, GET /v1/productos/{id}, POST, PUT /v1/productos/{id}, DELETE /v1/productos/{id}
// (crear, editar y eliminar piden token de ADMIN).

import { API_VERSION, USE_MOCK } from '../config';
import { request, ApiError } from './http';
import productosIniciales from '../data/productos';

// "tallas" puede venir como arreglo o como texto "S,M,L"; siempre queda como arreglo.
function normalizarProducto(p) {
  const tallas = Array.isArray(p.tallas)
    ? p.tallas
    : String(p.tallas ?? '').split(',').map((t) => t.trim()).filter(Boolean);
  return {
    ...p,
    // La categoría puede venir como texto o como objeto { id, nombre }.
    categoria: p.categoria?.nombre ?? p.categoria,
    tallas: tallas.length ? tallas : ['Única'],
    precioAnterior: p.precioAnterior ?? null,
  };
}

const V = `/${API_VERSION}`;

// ---------- Modo mock (se guarda en el navegador) ----------
const CLAVE = 'mock_productos';
const esperar = (ms = 150) => new Promise((resolver) => setTimeout(resolver, ms));

function leerMock() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE)) ?? productosIniciales;
  } catch {
    return productosIniciales;
  }
}
const guardarMock = (lista) => localStorage.setItem(CLAVE, JSON.stringify(lista));

// ---------- Funciones que usa la app ----------
export async function getProductos() {
  if (USE_MOCK) {
    await esperar();
    return leerMock().map(normalizarProducto);
  }
  const datos = await request(`${V}/productos`, { auth: false });
  return datos.map(normalizarProducto);
}

export async function getProducto(id) {
  if (USE_MOCK) {
    await esperar();
    const encontrado = leerMock().find((p) => String(p.id) === String(id));
    if (!encontrado) throw new ApiError(404, 'Producto no encontrado.');
    return normalizarProducto(encontrado);
  }
  return normalizarProducto(await request(`${V}/productos/${id}`, { auth: false }));
}

export async function crearProducto(producto) {
  if (USE_MOCK) {
    await esperar();
    const lista = leerMock();
    const nuevo = { ...producto, id: Math.max(0, ...lista.map((p) => p.id)) + 1 };
    guardarMock([...lista, nuevo]);
    return normalizarProducto(nuevo);
  }
  return normalizarProducto(await request(`${V}/productos`, { method: 'POST', body: producto }));
}

export async function actualizarProducto(id, producto) {
  if (USE_MOCK) {
    await esperar();
    const lista = leerMock().map((p) => (String(p.id) === String(id) ? { ...p, ...producto, id: p.id } : p));
    guardarMock(lista);
    return normalizarProducto(lista.find((p) => String(p.id) === String(id)));
  }
  return normalizarProducto(await request(`${V}/productos/${id}`, { method: 'PUT', body: producto }));
}

export async function eliminarProducto(id) {
  if (USE_MOCK) {
    await esperar();
    guardarMock(leerMock().filter((p) => String(p.id) !== String(id)));
    return;
  }
  await request(`${V}/productos/${id}`, { method: 'DELETE' });
}
