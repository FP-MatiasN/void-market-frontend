// Cliente HTTP único: todo lo que va al backend pasa por aquí.
// Agrega la URL base, manda el token en Authorization: Bearer <token>,
// convierte respuestas a JSON y errores a ApiError, y avisa si el backend responde 401.

import { API_URL } from '../config';
import { getToken } from './session';

export class ApiError extends Error {
  constructor(status, message, data = null) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

function leerJson(texto) {
  try {
    return JSON.parse(texto);
  } catch {
    return null;
  }
}

export async function request(ruta, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = auth ? getToken() : null;
  if (token) headers.Authorization = `Bearer ${token}`;

  let respuesta;
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'No se pudo conectar con el servidor. Verifica que el backend esté encendido.');
  }

  // 401 con token enviado: venció o es inválido, así que se cierra la sesión.
  if (respuesta.status === 401 && token) window.dispatchEvent(new Event('auth:expired'));

  const texto = await respuesta.text();
  const datos = texto ? leerJson(texto) : null;

  if (!respuesta.ok) {
    throw new ApiError(respuesta.status, datos?.message ?? datos?.error ?? `Error ${respuesta.status}`, datos);
  }
  return datos;
}
