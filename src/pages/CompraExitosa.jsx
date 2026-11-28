import { Button, Container, Table } from 'react-bootstrap';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { formatPrice } from '../utils/formatPrice';

// La orden llega desde el carrito por el estado de la navegación (ver Cart.jsx).
export default function CompraExitosa() {
  const orden = useLocation().state?.orden;
  if (!orden) return <Navigate to="/" replace />;

  return (
    <Container className="section" style={{ maxWidth: 720 }}>
      <h1 className="section-title">Se ha realizado la compra</h1>
      <p>Tu orden <strong>#{orden.id}</strong> quedó registrada.</p>
      <Table responsive className="align-middle">
        <thead>
          <tr><th>Producto</th><th>Talla</th><th>Cantidad</th><th>Subtotal</th></tr>
        </thead>
        <tbody>
          {orden.detalles.map((d, i) => (
            <tr key={`${d.productoId}-${d.talla}-${i}`}>
              <td>{d.nombre}</td><td>{d.talla}</td><td>{d.cantidad}</td><td>{formatPrice(d.subtotal)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr><th colSpan={3} className="text-end">Total pagado</th><th>{formatPrice(orden.total)}</th></tr>
        </tfoot>
      </Table>
      <Button as={Link} to="/tienda" variant="dark">Seguir comprando</Button>
    </Container>
  );
}
