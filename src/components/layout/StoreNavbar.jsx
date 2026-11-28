import { useState } from 'react';
import { Badge, Container, Dropdown, Nav, Navbar } from 'react-bootstrap';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { BRAND_LOGO, BRAND_NAME, ROLES } from '../../config';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

export default function StoreNavbar() {
  const { isAuthenticated, user, hasRole, logout } = useAuth();
  const { totalItems } = useCart();
  const navegar = useNavigate();
  const [logoDisponible, setLogoDisponible] = useState(Boolean(BRAND_LOGO));

  const cerrarSesion = () => {
    logout();
    navegar('/');
  };

  return (
    <Navbar expand="lg" className="store-navbar" sticky="top">
      <Container>
        <Navbar.Brand as={Link} to="/" className="brand">
          {logoDisponible ? (
            <img src={BRAND_LOGO} alt={BRAND_NAME} className="brand-logo" onError={() => setLogoDisponible(false)} />
          ) : (
            BRAND_NAME
          )}
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="menu-principal" />
        <Navbar.Collapse id="menu-principal">
          <Nav className="me-auto">
            <Nav.Link as={NavLink} to="/" end>Inicio</Nav.Link>
            <Nav.Link as={NavLink} to="/tienda">Tienda</Nav.Link>
            <Nav.Link as={NavLink} to="/nosotros">Quiénes somos</Nav.Link>
            <Nav.Link as={NavLink} to="/contacto">Ayuda</Nav.Link>
          </Nav>
          <Nav className="align-items-lg-center">
            <Nav.Link as={NavLink} to="/carrito" aria-label="Carrito">
              Carrito{' '}
              <Badge bg="dark" pill>{totalItems}</Badge>
            </Nav.Link>
            {isAuthenticated ? (
              <Dropdown align="end">
                <Dropdown.Toggle variant="link" className="nav-link user-toggle">
                  Hola, {user.nombre.split(' ')[0]}
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Item as={Link} to="/cuenta">Mi cuenta</Dropdown.Item>
                  {/* Solo ADMIN y VENDEDOR ven esta opción */}
                  {hasRole(ROLES.ADMIN, ROLES.VENDEDOR) && (
                    <Dropdown.Item as={Link} to="/admin">
                      {hasRole(ROLES.ADMIN) ? 'Panel de administración' : 'Panel de ventas'}
                    </Dropdown.Item>
                  )}
                  <Dropdown.Divider />
                  <Dropdown.Item onClick={cerrarSesion}>Cerrar sesión</Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            ) : (
              <>
                <Nav.Link as={NavLink} to="/login">Ingresar</Nav.Link>
                <Nav.Link as={NavLink} to="/registro">Crear cuenta</Nav.Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
