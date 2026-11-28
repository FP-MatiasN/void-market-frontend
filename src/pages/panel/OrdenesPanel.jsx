import { useEffect, useState } from 'react';
import { Alert, Button, Spinner, Table } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { getOrdenes } from '../../services/ordenService';
import { formatFecha } from '../../utils/formatFecha';
import { formatPrice } from '../../utils/formatPrice';

export default function OrdenesPanel() {
  const [ordenes, setOrdenes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getOrdenes()
      .then(setOrdenes)
      .catch((e) => setError(e.status === 403 ? 'No tienes permisos para ver las órdenes.' : e.message))
      .finally(() => setCargando(false));
  }, []);

  if (cargando) return <div className="text-center py-5"><Spinner animation="border" role="status" /></div>;
  if (error) return <Alert variant="danger">{error}</Alert>;

  return (
    <>
      <h2 className="h5 mb-3">Órdenes</h2>
      <Table responsive hover className="align-middle">
        <thead>
          <tr><th>N°</th><th>Fecha</th><th>Cliente</th><th>Total</th><th /></tr>
        </thead>
        <tbody>
          {ordenes.map((o) => (
            <tr key={o.id}>
              <td>#{o.id}</td>
              <td>{formatFecha(o.fecha)}</td>
              <td>{o.cliente}</td>
              <td>{formatPrice(o.total)}</td>
              <td className="text-end">
                <Button as={Link} to={`/admin/ordenes/${o.id}`} size="sm" variant="outline-dark">Ver detalle</Button>
              </td>
            </tr>
          ))}
          {ordenes.length === 0 && <tr><td colSpan={5} className="text-center text-muted">Aún no hay órdenes.</td></tr>}
        </tbody>
      </Table>
    </>
  );
}
