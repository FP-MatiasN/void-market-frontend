import { useState } from 'react';
import { Dropdown } from 'react-bootstrap';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { BRAND_NAME, ROLES } from '../../config';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

export default function StoreNavbar() {

    const { isAuthenticated, user, hasRole, logout } = useAuth();
    const { totalItems } = useCart();

    const navegar = useNavigate();
    const [menuAbierto, setMenuAbierto] = useState(false);

    const cerrarMenu = () => setMenuAbierto(false);

    const cerrarSesion = async () => {
        await logout();
        cerrarMenu();
        navegar('/');
    };

    const iconoUsuario = (
        <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <circle cx="12" cy="7" r="4" />
            <path d="M4 22v-3a8 8 0 0 1 16 0v3H4Z" />
        </svg>
    );

    return (
        <header className="cc-navbar">

            <div className="cc-navbar-container">

                <Link
                    to="/"
                    className="cc-brand"
                    aria-label={BRAND_NAME}
                    onClick={cerrarMenu}
                >
                    CTRL<span>/</span>CHAOS
                </Link>

                <nav
                    id="cc-menu"
                    aria-label="Navegación principal"
                    className={`cc-menu ${menuAbierto ? 'cc-menu-open' : ''}`}
                >

                    <NavLink to="/" end onClick={cerrarMenu}>
                        Inicio
                    </NavLink>

                    <NavLink to="/tienda" onClick={cerrarMenu}>
                        Catálogo
                    </NavLink>

                    <NavLink to="/nosotros" onClick={cerrarMenu}>
                        Nosotros
                    </NavLink>

                    <NavLink to="/contacto" onClick={cerrarMenu}>
                        Contacto
                    </NavLink>

                </nav>

                <div className="cc-actions">

                    {isAuthenticated ? (

                        <Dropdown align="end">

                            <Dropdown.Toggle
                                variant="link"
                                className="cc-icon cc-account"
                                aria-label="Mi cuenta"
                                title="Mi cuenta"
                            >
                                {iconoUsuario}
                            </Dropdown.Toggle>

                            <Dropdown.Menu className="cc-account-menu">

                                <Dropdown.Header>
                                    Hola, {user?.nombre?.split(' ')[0]}
                                </Dropdown.Header>

                                <Dropdown.Item
                                    as={Link}
                                    to="/cuenta"
                                    onClick={cerrarMenu}
                                >
                                    Mi cuenta
                                </Dropdown.Item>

                                {hasRole(ROLES.ADMIN, ROLES.VENDEDOR) && (

                                    <Dropdown.Item
                                        as={Link}
                                        to="/admin"
                                        onClick={cerrarMenu}
                                    >
                                        Panel de administración
                                    </Dropdown.Item>

                                )}

                                <Dropdown.Divider />

                                <Dropdown.Item onClick={cerrarSesion}>
                                    Cerrar sesión
                                </Dropdown.Item>

                            </Dropdown.Menu>

                        </Dropdown>

                    ) : (

                        <Link
                            to="/login"
                            className="cc-icon cc-account"
                            aria-label="Iniciar sesión"
                            title="Iniciar sesión"
                            onClick={cerrarMenu}
                        >
                            {iconoUsuario}
                        </Link>

                    )}

                    <Link
                        to="/carrito"
                        className="cc-icon cc-cart"
                        aria-label={`Carrito de compras, ${totalItems} productos`}
                        title="Carrito de compras"
                        onClick={cerrarMenu}
                    >

                        <svg
                            width="25"
                            height="25"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M4 7h16l1 14H3L4 7Z" />
                            <path d="M8 9V5a4 4 0 0 1 8 0v4" />
                        </svg>

                        <span className="cc-cart-count">
                            {totalItems}
                        </span>

                    </Link>

                    <button
                        type="button"
                        className="cc-icon cc-menu-button"
                        aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
                        aria-expanded={menuAbierto}
                        aria-controls="cc-menu"
                        onClick={() => setMenuAbierto(anterior => !anterior)}
                    >

                        <svg
                            width="26"
                            height="26"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.3"
                            strokeLinecap="round"
                            aria-hidden="true"
                        >

                            {menuAbierto ? (
                                <>
                                    <path d="M5 5l14 14" />
                                    <path d="M19 5L5 19" />
                                </>
                            ) : (
                                <>
                                    <path d="M3 5h18" />
                                    <path d="M3 12h18" />
                                    <path d="M3 19h18" />
                                </>
                            )}

                        </svg>

                    </button>

                </div>

            </div>

        </header>
    );
}