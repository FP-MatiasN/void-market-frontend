// Contenedor del panel interno para ADMIN y VENDEDOR (la ruta se protege en App.jsx).

import { Container, Nav } from 'react-bootstrap';
import { NavLink, Outlet } from 'react-router-dom';
import { ROLES } from '../../config';
import { useAuth } from '../../context/AuthContext';

export default function PanelLayout() {
  const { hasRole } = useAuth();
  return (
    <Container className="section">
      <h1 className="section-title">{hasRole(ROLES.ADMIN) ? 'Panel de administración' : 'Panel de ventas'}</h1>
      <Nav variant="pills" className="panel-nav mb-4">
        <Nav.Link as={NavLink} to="/admin/productos">Productos</Nav.Link>
        <Nav.Link as={NavLink} to="/admin/ordenes">Órdenes</Nav.Link>
      </Nav>
      <Outlet />
    </Container>
  );
}
