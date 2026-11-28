// Lee el contenido de un token JWT en el navegador.
// Ojo: no verifica la firma, eso lo hace el backend. Acá solo sirve para saber si ya venció.

export function decodeJwt(token) {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join(''),
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function isTokenExpired(token) {
  const payload = decodeJwt(token);
  if (!payload?.exp) return false; // sin "exp", lo decide el backend
  return payload.exp * 1000 <= Date.now();
}
