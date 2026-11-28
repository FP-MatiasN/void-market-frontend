// Manejo de la sesión (IE3.3.2).
// - Al iniciar sesión se guarda token y usuario en localStorage.
// - Al cargar o recargar la app se restaura desde ahí.
// - Si el token venció o el backend responde 401, la sesión se cierra sola.

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from './AuthContext';
import * as authService from '../services/authService';
import { saveSession, loadSession, clearSession } from '../services/session';
import { isTokenExpired } from '../utils/jwt';

// Corre una sola vez al montar: recupera la sesión guardada si existe y no venció.
function sesionInicial() {
  const guardada = loadSession();
  if (!guardada?.token || isTokenExpired(guardada.token)) {
    clearSession();
    return null;
  }
  return guardada;
}

export default function AuthProvider({ children }) {
  const [sesion, setSesion] = useState(sesionInicial);

  const logout = useCallback(() => {
    clearSession();
    setSesion(null);
  }, []);

  const login = useCallback(async (email, password) => {
    const nueva = await authService.login(email, password);
    saveSession(nueva);
    setSesion(nueva);
    return nueva.user;
  }, []);

  const register = useCallback((datos) => authService.register(datos), []);

  // El cliente HTTP emite "auth:expired" cuando el backend responde 401.
  useEffect(() => {
    window.addEventListener('auth:expired', logout);
    return () => window.removeEventListener('auth:expired', logout);
  }, [logout]);

  // Cada minuto revisa si el token venció con la página abierta.
  useEffect(() => {
    if (!sesion) return undefined;
    const id = setInterval(() => {
      if (isTokenExpired(sesion.token)) logout();
    }, 60_000);
    return () => clearInterval(id);
  }, [sesion, logout]);

  const valor = useMemo(
    () => ({
      user: sesion?.user ?? null,
      token: sesion?.token ?? null,
      isAuthenticated: Boolean(sesion),
      hasRole: (...roles) => roles.includes(sesion?.user?.rol),
      login,
      logout,
      register,
    }),
    [sesion, login, logout, register],
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}
