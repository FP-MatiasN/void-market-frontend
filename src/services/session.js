// Guarda la sesión en localStorage para que sobreviva a las recargas (lo pide la pauta).
// Tiene su riesgo, porque JavaScript puede leerlo. Por eso React escapa lo que muestra,
// el token vence y se revisa, y se borra al cerrar sesión.
// Más seguro sería una cookie httpOnly desde el backend.

const CLAVE = 'auth_session';

export function saveSession(sesion) {
  localStorage.setItem(CLAVE, JSON.stringify(sesion));
}

export function loadSession() {
  try {
    const crudo = localStorage.getItem(CLAVE);
    return crudo ? JSON.parse(crudo) : null;
  } catch {
    return null;
  }
}

export function clearSession() {
  localStorage.removeItem(CLAVE);
}

export function getToken() {
  return loadSession()?.token ?? null;
}
