import { Navigate, Route, Routes } from 'react-router-dom';
import { ROLES } from './config';
import ProtectedRoute from './components/auth/ProtectedRoute';
import AnnouncementBar from './components/layout/AnnouncementBar';
import StoreFooter from './components/layout/StoreFooter';
import PanelLayout from './components/layout/PanelLayout';
import StoreNavbar from './components/layout/StoreNavbar';
import About from './pages/About';
import Account from './pages/Account';
import Cart from './pages/Cart';
import CompraExitosa from './pages/CompraExitosa';
import Contact from './pages/Contact';
import Home from './pages/Home';
import Login from './pages/Login';
import NotAuthorized from './pages/NotAuthorized';
import NotFound from './pages/NotFound';
import OrdenDetallePanel from './pages/panel/OrdenDetallePanel';
import OrdenesPanel from './pages/panel/OrdenesPanel';
import ProductDetail from './pages/ProductDetail';
import ProductosPanel from './pages/panel/ProductosPanel';
import Register from './pages/Register';
import Shop from './pages/Shop';

export default function App() {
  return (
    <>
      <AnnouncementBar />
      <StoreNavbar />
      <main className="main-content">
        <Routes>
          {/* Públicas */}
          <Route path="/" element={<Home />} />
          <Route path="/tienda" element={<Shop />} />
          <Route path="/producto/:id" element={<ProductDetail />} />
          <Route path="/carrito" element={<Cart />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Register />} />
          <Route path="/nosotros" element={<About />} />
          <Route path="/contacto" element={<Contact />} />

          {/* Con sesión iniciada (cualquier rol) */}
          <Route element={<ProtectedRoute />}>
            <Route path="/cuenta" element={<Account />} />
            <Route path="/compra-exitosa" element={<CompraExitosa />} />
          </Route>

          {/* Panel interno: solo ADMIN y VENDEDOR */}
          <Route element={<ProtectedRoute roles={[ROLES.ADMIN, ROLES.VENDEDOR]} />}>
            <Route path="/admin" element={<PanelLayout />}>
              <Route index element={<Navigate to="productos" replace />} />
              <Route path="productos" element={<ProductosPanel />} />
              <Route path="ordenes" element={<OrdenesPanel />} />
              <Route path="ordenes/:id" element={<OrdenDetallePanel />} />
            </Route>
          </Route>

          <Route path="/no-autorizado" element={<NotAuthorized />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <StoreFooter />
    </>
  );
}
