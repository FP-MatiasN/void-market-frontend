const env = import.meta.env ?? {};

export const BRAND_NAME = 'CTRL/CHAOS';
export const BRAND_LOGO = '';

export const API_URL = env.VITE_API_URL || '/api';

export const ROLES = {
    ADMIN: 'ADMIN',
    USUARIO: 'USUARIO'
};

export const CATEGORIAS = [
    'Ropa',
    'Accesorios',
    'Calzado'
];