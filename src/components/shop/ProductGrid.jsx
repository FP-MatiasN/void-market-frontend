import { Col, Row } from 'react-bootstrap';
import ProductCard from './ProductCard';

// Grilla de Bootstrap: 2 columnas en móvil, 3 en tablet y 4 en escritorio.
export default function ProductGrid({ productos }) {
  if (productos.length === 0) {
    return <p className="text-center text-muted py-5">No hay productos que coincidan con tu búsqueda.</p>;
  }
  return (
    <Row className="g-3 g-md-4">
      {productos.map((producto) => (
        <Col key={producto.id} xs={6} md={4} lg={3}>
          <ProductCard producto={producto} />
        </Col>
      ))}
    </Row>
  );
}
