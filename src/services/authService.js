// Autenticación, con dos modos según VITE_USE_MOCK (ver config.js):
//   - mock: usuarios de ejemplo en el navegador, útil mientras no hay backend
//   - real: llama a la API Spring Boot (POST /v1/auth/login y /v1/auth/register)
// Los componentes solo llaman a login() y register(), no saben qué modo se usa.

const V = `/${API_VERSION}`;

import { API_VERSION, USE_MOCK, ROLES } from '../config';
import { request, ApiError } from './http';
import { decodeJwt } from '../utils/jwt';

// El backend suele devolver "ROLE_ADMIN" y acá se usa "ADMIN".
export const normalizarRol = (rol) => String(rol ?? '').replace(/^ROLE_/, '').toUpperCase();

// Deja la respuesta del backend como { token, user: { id, nombre, email, rol } }
function normalizarSesion(datos) {
  const token = datos.token ?? datos.accessToken;
  const payload = decodeJwt(token) ?? {};
  const origen = datos.usuario ?? datos.user ?? {};
  return {
    token,
    user: {
      id: origen.id ?? payload.id ?? null,
      nombre: origen.nombre ?? payload.nombre ?? payload.sub ?? '',
      email: origen.email ?? payload.email ?? payload.sub ?? '',
      rol: normalizarRol(origen.rol ?? origen.role ?? payload.rol ?? payload.role ?? payload.roles?.[0]),
    },
  };
}

// ---------- Modo mock ----------
const CLAVE_USUARIOS = 'mock_usuarios';
const USUARIOS_INICIALES = [
  { id: 1, nombre: 'Admin Tienda', email: 'admin@tienda.cl', password: 'Admin123', rol: ROLES.ADMIN },
  { id: 2, nombre: 'Vendedor Demo', email: 'vendedor@tienda.cl', password: 'Vendedor123', rol: ROLES.VENDEDOR },
  { id: 3, nombre: 'Cliente Demo', email: 'cliente@tienda.cl', password: 'Cliente123', rol: ROLES.CLIENTE },
];

const leerUsuariosMock = () => {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_USUARIOS)) ?? USUARIOS_INICIALES;
  } catch {
    return USUARIOS_INICIALES;
  }
};

const base64url = (objeto) =>
  btoa(JSON.stringify(objeto)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

// Token con forma de JWT, válido 30 minutos. La firma es falsa, solo sirve para la demo.
function crearTokenMock(usuario) {
  const cabecera = base64url({ alg: 'none', typ: 'JWT' });
  const payload = base64url({ sub: usuario.email, rol: usuario.rol, exp: Math.floor(Date.now() / 1000) + 30 * 60 });
  return `${cabecera}.${payload}.firma-demo`;
}

async function loginMock(email, password) {
  const usuario = leerUsuariosMock().find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password,
  );
  if (!usuario) throw new ApiError(401, 'Correo o contraseña incorrectos.');
  return { token: crearTokenMock(usuario), user: { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol } };
}

async function registerMock({ nombre, email, password }) {
  const usuarios = leerUsuariosMock();
  if (usuarios.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    throw new ApiError(409, 'Ese correo ya está registrado.');
  }
  const nuevo = { id: Math.max(0, ...usuarios.map((u) => u.id)) + 1, nombre, email, password, rol: ROLES.CLIENTE };
  localStorage.setItem(CLAVE_USUARIOS, JSON.stringify([...usuarios, nuevo]));
  return { id: nuevo.id, nombre, email, rol: nuevo.rol };
}

// ---------- Funciones que usa la app ----------
export async function login(email, password) {
  if (USE_MOCK) return loginMock(email, password);
  const datos = await request(`${V}/auth/login`, { method: 'POST', body: { email, password }, auth: false });
  return normalizarSesion(datos);
}

export async function register({ nombre, email, password }) {
  if (USE_MOCK) return registerMock({ nombre, email, password });
  return request(`${V}/auth/register`, { method: 'POST', body: { nombre, email, password }, auth: false });
}
