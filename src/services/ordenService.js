// Órdenes (boletas). Rutas:
//   POST /v1/boletas       -> crea una boleta desde el carrito
//   GET  /v1/boletas       -> lista (ADMIN y VENDEDOR)
//   GET  /v1/boletas/{id}  -> detalle (ADMIN y VENDEDOR)
// El total y el usuario los calcula el backend; el frontend solo manda producto, talla y cantidad.

import { API_VERSION, USE_MOCK } from '../config';
import { request, ApiError } from './http';
import { loadSession } from './session';

const V = `/${API_VERSION}`;

// ---------- Modo mock ----------
const CLAVE = 'mock_ordenes';
const esperar = (ms = 150) => new Promise((resolver) => setTimeout(resolver, ms));

const ORDENES_INICIALES = [
  {
    id: 1001, fecha: '2026-11-20T15:30:00', cliente: 'Cliente Demo', email: 'cliente@tienda.cl', total: 74980,
    detalles: [
      { productoId: 4, nombre: 'Polera Boxy Logo Negra', talla: 'M', cantidad: 1, precioUnitario: 19990, subtotal: 19990 },
      { productoId: 1, nombre: 'Polerón Oversize Heavy Negro', talla: 'L', cantidad: 1, precioUnitario: 54990, subtotal: 54990 },
    ],
  },
  {
    id: 1002, fecha: '2026-11-22T11:05:00', cliente: 'Ana Pérez', email: 'ana@correo.cl', total: 79980,
    detalles: [{ productoId: 9, nombre: 'Jogger Heavy Negro', talla: 'M', cantidad: 2, precioUnitario: 39990, subtotal: 79980 }],
  },
];

function leerMock() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE)) ?? ORDENES_INICIALES;
  } catch {
    return ORDENES_INICIALES;
  }
}

// Normaliza la boleta a la forma que usa la interfaz, aunque el backend nombre distinto algunos campos.
function normalizarOrden(o) {
  const detalles = (o.detalles ?? o.detalleBoleta ?? []).map((d) => {
    const cantidad = d.cantidad ?? 1;
    const precioUnitario = d.precioUnitario ?? d.precio ?? d.producto?.precio ?? 0;
    return {
      productoId: d.productoId ?? d.producto?.id,
      nombre: d.nombre ?? d.producto?.nombre ?? '',
      talla: d.talla ?? '',
      cantidad,
      precioUnitario,
      subtotal: d.subtotal ?? precioUnitario * cantidad,
    };
  });
  return {
    id: o.id,
    fecha: o.fecha ?? o.fechaEmision ?? o.createdAt ?? null,
    cliente: o.cliente?.nombre ?? o.usuario?.nombre ?? (typeof o.cliente === 'string' ? o.cliente : ''),
    email: o.cliente?.email ?? o.usuario?.email ?? o.email ?? '',
    total: o.total ?? detalles.reduce((suma, d) => suma + d.subtotal, 0),
    detalles,
  };
}

// ---------- Funciones que usa la app ----------
export async function getOrdenes() {
  if (USE_MOCK) {
    await esperar();
    return leerMock().map(normalizarOrden);
  }
  const datos = await request(`${V}/boletas`);
  return datos.map(normalizarOrden);
}

export async function getOrden(id) {
  if (USE_MOCK) {
    await esperar();
    const encontrada = leerMock().find((o) => String(o.id) === String(id));
    if (!encontrada) throw new ApiError(404, 'Orden no encontrada.');
    return normalizarOrden(encontrada);
  }
  return normalizarOrden(await request(`${V}/boletas/${id}`));
}

// lineas: [{ productoId, nombre, talla, cantidad, precio }], vienen del carrito
export async function crearOrden(lineas) {
  if (USE_MOCK) {
    await esperar();
    const usuario = loadSession()?.user;
    const lista = leerMock();
    const detalles = lineas.map((l) => ({
      productoId: l.productoId,
      nombre: l.nombre,
      talla: l.talla,
      cantidad: l.cantidad,
      precioUnitario: l.precio,
      subtotal: l.precio * l.cantidad,
    }));
    const orden = {
      id: Math.max(1000, ...lista.map((o) => o.id)) + 1,
      fecha: new Date().toISOString(),
      cliente: usuario?.nombre ?? 'Invitado',
      email: usuario?.email ?? '',
      total: detalles.reduce((suma, d) => suma + d.subtotal, 0),
      detalles,
    };
    localStorage.setItem(CLAVE, JSON.stringify([orden, ...lista]));
    return normalizarOrden(orden);
  }
  const cuerpo = { detalles: lineas.map((l) => ({ productoId: l.productoId, cantidad: l.cantidad, talla: l.talla })) };
  return normalizarOrden(await request(`${V}/boletas`, { method: 'POST', body: cuerpo }));
}
