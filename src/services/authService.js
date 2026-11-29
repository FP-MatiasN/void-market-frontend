import {
    request,
    obtenerCsrf,
    esperarRenovacion
} from './http';

import { normalizarSesion } from './session';

export const normalizarRol = (rol) =>
    String(rol ?? '').replace(/^ROLE_/, '').toUpperCase();

export async function login(email, password) {
    await esperarRenovacion();

    const headers = await obtenerCsrf();

    const datos = await request('/auth/login', {
        method: 'POST',
        auth: false,
        headers,
        body: {
            correo: email.trim(),
            contrasena: password
        }
    });

    return normalizarSesion(datos);
}

export async function register({
    nombre,
    apellido,
    email,
    password
}) {
    await esperarRenovacion();

    const headers = await obtenerCsrf();

    const datos = await request('/auth/registro', {
        method: 'POST',
        auth: false,
        headers,
        body: {
            nombre: nombre.trim(),
            apellido: apellido.trim(),
            correo: email.trim(),
            contrasena: password
        }
    });

    return normalizarSesion(datos);
}

export async function logout() {
    await esperarRenovacion();

    const headers = await obtenerCsrf();

    await request('/auth/logout', {
        method: 'POST',
        auth: false,
        headers
    });
}