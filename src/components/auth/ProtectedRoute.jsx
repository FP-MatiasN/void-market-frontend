import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Spinner } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ roles }) {
    const { isAuthenticated, user, loading } = useAuth();
    const ubicacion = useLocation();

    if (loading) {
        return (
            <div className="text-center py-5">
                <Spinner animation="border" role="status" />
            </div>
        );
    }

    if (!isAuthenticated) {
        return (
            <Navigate
                to="/login"
                replace
                state={{ from: ubicacion.pathname }}
            />
        );
    }

    if (roles && !roles.includes(user.rol)) {
        return <Navigate to="/no-autorizado" replace />;
    }

    return <Outlet />;
}