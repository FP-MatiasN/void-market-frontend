import { request } from './http';

const ordenTallas = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];

function compararTallas(a, b) {
    const ia = ordenTallas.indexOf(a);
    const ib = ordenTallas.indexOf(b);

    if (ia !== -1 && ib !== -1) return ia - ib;

    return a.localeCompare(b, 'es', { numeric: true });
}

function normalizarProducto(p) {
    const stockPorTalla = p.tallas ?? {};

    return {
        ...p,
        imagen: p.imagenUrl,
        categoria: p.categoriaNombre,
        subcategoria: p.subcategoriaNombre,
        precioAnterior: null,
        tallas: Object.keys(stockPorTalla).sort(compararTallas),
        stockPorTalla
    };
}

function prepararProducto(producto) {
    const tallas = producto.stockPorTalla ?? producto.tallas;

    if (!tallas || Array.isArray(tallas) || typeof tallas !== 'object') {
        throw new Error('Debes indicar el stock de cada talla.');
    }

    const inventario = Object.fromEntries(
        Object.entries(tallas).map(([talla, stock]) => [
            talla,
            Number(stock)
        ])
    );

    return {
        nombre: producto.nombre,
        descripcion: producto.descripcion,
        precio: Number(producto.precio),
        stock: Object.values(inventario).reduce((a, b) => a + b, 0),
        imagenUrl: producto.imagenUrl ?? producto.imagen,
        activo: producto.activo ?? true,
        subcategoriaId: Number(producto.subcategoriaId),
        tallas: inventario
    };
}

export async function getProductos() {
    const datos = await request('/productos', { auth: false });
    return datos.map(normalizarProducto);
}

export async function getProducto(id) {
    const datos = await request(`/productos/${id}`, { auth: false });
    return normalizarProducto(datos);
}

export async function getAdminProductos() {
    const datos = await request('/admin/productos');
    return datos.map(normalizarProducto);
}

export async function getCategorias() {
    return request('/categorias', { auth: false });
}

export async function getSubcategorias() {
    return request('/subcategorias', { auth: false });
}

export async function crearProducto(producto) {
    const datos = await request('/admin/productos', {
        method: 'POST',
        body: prepararProducto(producto)
    });

    return normalizarProducto(datos);
}

export async function actualizarProducto(id, producto) {
    const datos = await request(`/admin/productos/${id}`, {
        method: 'PUT',
        body: prepararProducto(producto)
    });

    return normalizarProducto(datos);
}

export async function eliminarProducto(id) {
    await request(`/admin/productos/${id}`, {
        method: 'DELETE'
    });
}

export async function reactivarProducto(id) {
    return request(`/admin/productos/${id}/reactivar`, {
        method: 'PATCH'
    });
}