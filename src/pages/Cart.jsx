import { useState } from 'react';
import { Alert, Button, Container, Form, Table } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { crearOrden } from '../services/ordenService';
import { formatPrice } from '../utils/formatPrice';

export default function Cart() {
  const { cart, removeFromCart, changeQuantity, clearCart, totalPrice } = useCart();
  const { isAuthenticated } = useAuth();
  const navegar = useNavigate();
  const [error, setError] = useState('');
  const [procesando, setProcesando] = useState(false);

  // Para comprar hay que tener sesión: si no, va a login y después vuelve al carrito.
  // Con sesión se crea la boleta en el backend y se muestra el resumen.
  const finalizar = async () => {
    if (!isAuthenticated) {
      navegar('/login', { state: { from: '/carrito' } });
      return;
    }
    setProcesando(true);
    setError('');
    try {
      const orden = await crearOrden(
        cart.map((l) => ({ productoId: l.id, nombre: l.nombre, talla: l.talla, cantidad: l.cantidad, precio: l.precio })),
      );
      clearCart();
      navegar('/compra-exitosa', { state: { orden } });
    } catch (e) {
      setError(e.message);
    } finally {
      setProcesando(false);
    }
  };

  if (cart.length === 0) {
    return (
      <Container className="section text-center">
        <h1 className="section-title">Tu carrito está vacío</h1>
        <Button as={Link} to="/tienda" variant="dark">Ir a la tienda</Button>
      </Container>
    );
  }

  return (
    <Container className="section">
      <h1 className="section-title">Tu carrito</h1>
      <Table className="align-middle cart-table">
        <thead>
          <tr>
            <th>Producto</th>
            <th>Talla</th>
            <th>Precio</th>
            <th style={{ width: 120 }}>Cantidad</th>
            <th>Subtotal</th>
            <th><span className="visually-hidden">Acciones</span></th>
          </tr>
        </thead>
        <tbody>
          {cart.map((linea) => (
            <tr key={linea.key}>
              <td className="cart-product">
                <div className="d-flex align-items-center gap-2">
                  <img src={linea.imagen} alt="" className="cart-thumb" />
                  <span>{linea.nombre}</span>
                </div>
              </td>
              <td data-label="Talla">{linea.talla}</td>
              <td data-label="Precio">{formatPrice(linea.precio)}</td>
              <td data-label="Cantidad">
                <Form.Control
                  type="number"
                  min={1}
                  max={linea.stock}
                  value={linea.cantidad}
                  aria-label={`Cantidad de ${linea.nombre}`}
                  onChange={(e) => changeQuantity(linea.key, Number(e.target.value) || 1)}
                />
              </td>
              <td data-label="Subtotal">{formatPrice(linea.precio * linea.cantidad)}</td>
              <td className="cart-actions">
                <Button variant="outline-danger" size="sm" onClick={() => removeFromCart(linea.key)}>
                  Quitar
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
        <Button variant="outline-secondary" onClick={clearCart}>Vaciar carrito</Button>
        <div className="text-md-end">
          <p className="cart-total mb-2">Total: {formatPrice(totalPrice)}</p>
          <Button variant="dark" size="lg" onClick={finalizar} disabled={procesando}>
            {procesando ? 'Procesando…' : 'Finalizar compra'}
          </Button>
        </div>
      </div>

      {error && <Alert variant="danger" className="mt-4">{error}</Alert>}
    </Container>
  );
}
