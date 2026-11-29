const env = import.meta.env ?? {};

export const BRAND_NAME = 'CTRL/CHAOS';
export const BRAND_LOGO = '';

export const API_URL =
    env.VITE_API_URL ?? 'http://localhost:8080/api';

export const API_VERSION = 'v1';

export const USE_MOCK =
    (env.VITE_USE_MOCK ?? 'true') !== 'false';

export const ROLES = {
    ADMIN: 'ADMIN',
    VENDEDOR: 'VENDEDOR',
    CLIENTE: 'CLIENTE'
};

export const CATEGORIAS = [
    'Ropa',
    'Accesorios',
    'Calzado'
];