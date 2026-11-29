import {
    useCallback,
    useEffect,
    useMemo,
    useState
} from 'react';

import { AuthContext } from './AuthContext';

import {
    login as iniciarSesion,
    register as registrarUsuario,
    logout as cerrarSesion
} from '../services/authService';

import {
    saveSession,
    loadSession,
    clearSession
} from '../services/session';

import { renovarSesion } from '../services/http';

export default function AuthProvider({ children }) {
    const [sesion, setSesion] = useState(loadSession);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let activo = true;

        localStorage.removeItem('auth_session');
        localStorage.removeItem('mock_usuarios');

        const actualizar = () => {
            if (activo) {
                setSesion(loadSession());
            }
        };

        window.addEventListener('auth:changed', actualizar);

        renovarSesion()
            .catch(() => null)
            .finally(() => {
                if (activo) {
                    setSesion(loadSession());
                    setLoading(false);
                }
            });

        return () => {
            activo = false;

            window.removeEventListener(
                'auth:changed',
                actualizar
            );
        };
    }, []);

    const login = useCallback(async (email, password) => {
        const nueva = await iniciarSesion(email, password);

        saveSession(nueva);
        setSesion(nueva);

        return nueva.user;
    }, []);

    const register = useCallback(async (datos) => {
        const nueva = await registrarUsuario(datos);

        saveSession(nueva);
        setSesion(nueva);

        return nueva.user;
    }, []);

    const logout = useCallback(async () => {
        try {
            await cerrarSesion();

            clearSession();
            setSesion(null);

            return true;
        } catch (error) {
            window.alert(
                'No se pudo cerrar la sesión: ' + error.message
            );

            return false;
        }
    }, []);

    const valor = useMemo(
        () => ({
            user: sesion?.user ?? null,
            token: sesion?.token ?? null,
            loading,
            isAuthenticated: Boolean(sesion),
            hasRole: (...roles) =>
                Boolean(sesion) &&
                roles.includes(sesion.user.rol),
            login,
            register,
            logout
        }),
        [sesion, loading, login, register, logout]
    );

    return (
        <AuthContext.Provider value={valor}>
            {children}
        </AuthContext.Provider>
    );
}