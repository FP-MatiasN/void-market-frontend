import { request } from './http';

function normalizarOrden(o) {
    return {
        ...o,
        cliente: [o.usuarioNombre, o.usuarioApellido]
            .filter(Boolean)
            .join(' '),
        detalles: (o.detalles ?? []).map((d) => ({
            ...d,
            nombre: d.productoNombre,
            imagen: d.imagenUrl
        }))
    };
}

export async function crearOrden(lineas) {
    const datos = await request('/pedidos', {
        method: 'POST',
        body: {
            detalles: lineas.map((linea) => ({
                productoId: Number(linea.productoId),
                cantidad: Number(linea.cantidad),
                talla: linea.talla
            }))
        }
    });

    return normalizarOrden(datos);
}

export async function getOrdenes() {
    const datos = await request('/pedidos');

    return datos.map(normalizarOrden);
}

export async function getOrden(id) {
    const datos = await request(`/pedidos/${id}`);

    return normalizarOrden(datos);
}

export async function getMisPedidos() {
    const datos = await request('/pedidos/mis-pedidos');

    return datos.map(normalizarOrden);
}

export async function getMiPedido(id) {
    const datos = await request(`/pedidos/mis-pedidos/${id}`);

    return normalizarOrden(datos);
}

export async function getEstados() {
    return request('/estados');
}

export async function actualizarEstadoPedido(id, estadoId) {
    const datos = await request(`/pedidos/${id}/estado`, {
        method: 'PATCH',
        body: {
            estadoId: Number(estadoId)
        }
    });

    return normalizarOrden(datos);
}