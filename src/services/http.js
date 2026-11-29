import { API_URL } from '../config';
import {
    getToken,
    saveSession,
    clearSession,
    normalizarSesion
} from './session';

export class ApiError extends Error {
    constructor(status, message, data = null) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.data = data;
    }
}

async function enviar(
    ruta,
    {
        method = 'GET',
        body,
        headers: adicionales = {}
    } = {},
    token = null
) {
    const headers = {
        Accept: 'application/json',
        ...adicionales
    };

    if (body !== undefined) {
        headers['Content-Type'] = 'application/json';
    }

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    let respuesta;

    try {
        respuesta = await fetch(`${API_URL}${ruta}`, {
            method,
            headers,
            credentials: 'include',
            body: body !== undefined
                ? JSON.stringify(body)
                : undefined
        });
    } catch {
        throw new ApiError(
            0,
            'No se pudo establecer conexión con el servidor.'
        );
    }

    const texto = await respuesta.text();

    let datos = null;

    if (texto) {
        try {
            datos = JSON.parse(texto);
        } catch {
            datos = null;
        }
    }

    if (!respuesta.ok) {
        throw new ApiError(
            respuesta.status,
            datos?.message ??
            datos?.error ??
            `Error ${respuesta.status}`,
            datos
        );
    }

    if (texto && datos === null && texto.trim() !== 'null') {
        throw new ApiError(
            respuesta.status,
            'El servidor devolvió una respuesta no válida.'
        );
    }

    return datos;
}

export async function obtenerCsrf() {
    const csrf = await enviar('/auth/csrf');

    return {
        [csrf.headerName]: csrf.token
    };
}

let renovacion = null;

export function renovarSesion() {
    if (!renovacion) {
        renovacion = (async () => {
            try {
                const headers = await obtenerCsrf();

                const datos = await enviar('/auth/refresh', {
                    method: 'POST',
                    headers
                });

                const nueva = normalizarSesion(datos);

                saveSession(nueva);

                return nueva;
            } catch (error) {
                if (error.status === 401 || error.status === 403) {
                    clearSession();
                }

                throw error;
            } finally {
                renovacion = null;
            }
        })();
    }

    return renovacion;
}

export async function esperarRenovacion() {
    if (renovacion) {
        await renovacion.catch(() => null);
    }
}

export async function request(ruta, opciones = {}) {
    const auth = opciones.auth !== false;
    const token = auth ? getToken() : null;

    try {
        return await enviar(ruta, opciones, token);
    } catch (error) {
        if (!auth || !token || error.status !== 401) {
            throw error;
        }

        let nuevoToken = getToken();

        if (!nuevoToken) {
            throw error;
        }

        if (nuevoToken === token) {
            const nueva = await renovarSesion();
            nuevoToken = nueva.token;
        }

        return enviar(ruta, opciones, nuevoToken);
    }
}