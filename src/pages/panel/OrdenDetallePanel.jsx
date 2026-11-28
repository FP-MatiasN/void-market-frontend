import { useEffect, useState } from 'react';
import { Alert, Card, Spinner, Table } from 'react-bootstrap';
import { Link, useParams } from 'react-router-dom';
import { getOrden } from '../../services/ordenService';
import { formatFecha } from '../../utils/formatFecha';
import { formatPrice } from '../../utils/formatPrice';

export default function OrdenDetallePanel() {
  const { id } = useParams();
  const [orden, setOrden] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getOrden(id)
      .then(setOrden)
      .catch((e) => setError(e.message));
  }, [id]);

  if (error) return <Alert variant="danger">{error} <Link to="/admin/ordenes">Volver a órdenes</Link></Alert>;
  if (!orden) return <div className="text-center py-5"><Spinner animation="border" role="status" /></div>;

  return (
    <>
      <p><Link to="/admin/ordenes">← Volver a órdenes</Link></p>
      <h2 className="h5">Orden #{orden.id}</h2>
      <Card body className="mb-3">
        <p className="mb-1"><strong>Fecha:</strong> {formatFecha(orden.fecha)}</p>
        <p className="mb-1"><strong>Cliente:</strong> {orden.cliente}</p>
        <p className="mb-0"><strong>Correo:</strong> {orden.email || '—'}</p>
      </Card>
      <Table responsive className="align-middle">
        <thead>
          <tr><th>Producto</th><th>Talla</th><th>Precio</th><th>Cantidad</th><th>Subtotal</th></tr>
        </thead>
        <tbody>
          {orden.detalles.map((d, i) => (
            <tr key={`${d.productoId}-${d.talla}-${i}`}>
              <td>{d.nombre}</td>
              <td>{d.talla}</td>
              <td>{formatPrice(d.precioUnitario)}</td>
              <td>{d.cantidad}</td>
              <td>{formatPrice(d.subtotal)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr><th colSpan={4} className="text-end">Total</th><th>{formatPrice(orden.total)}</th></tr>
        </tfoot>
      </Table>
    </>
  );
}
