let sesion = null;

export function saveSession(nueva) {
    sesion = nueva;
    window.dispatchEvent(new Event('auth:changed'));
}

export function loadSession() {
    return sesion;
}

export function clearSession() {
    sesion = null;
    localStorage.removeItem('auth_session');
    window.dispatchEvent(new Event('auth:changed'));
}

export function getToken() {
    return sesion?.token ?? null;
}

export function normalizarSesion(datos) {
    const usuario = datos.usuario;

    return {
        token: datos.accessToken,
        user: {
            ...usuario,
            email: usuario.correo,
            rol: usuario.rolNombre
        }
    };
}