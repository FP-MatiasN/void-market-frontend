// Protege rutas según sesión y rol (IE3.3.3). Se usa como ruta padre:
//   <Route element={<ProtectedRoute />}>                    -> solo con sesión iniciada
//   <Route element={<ProtectedRoute roles={['ADMIN']} />}>  -> sesión y rol permitido
// Ojo: esto solo cuida la experiencia. La seguridad real la pone el backend con 401/403.

import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ roles }) {
  const { isAuthenticated, user } = useAuth();
  const ubicacion = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: ubicacion.pathname }} />;
  }
  if (roles && !roles.includes(user.rol)) {
    return <Navigate to="/no-autorizado" replace />;
  }
  return <Outlet />;
}
