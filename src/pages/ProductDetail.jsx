import { useEffect, useState } from 'react';
import { Alert, Button, Col, Container, Form, Row, Spinner } from 'react-bootstrap';
import { Link, useParams } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { getProducto } from '../services/productService';
import { formatPrice } from '../utils/formatPrice';

export default function ProductDetail() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [producto, setProducto] = useState(null);
  const [error, setError] = useState('');
  const [talla, setTalla] = useState('');
  const [cantidad, setCantidad] = useState(1);
  const [agregado, setAgregado] = useState(false);

  useEffect(() => {
    getProducto(id)
      .then((p) => {
        setProducto(p);
        setTalla(p.tallas[0]);
      })
      .catch((e) => setError(e.message));
  }, [id]);

  if (error) {
    return (
      <Container className="section">
        <Alert variant="danger">{error}</Alert>
        <Link to="/tienda">Volver a la tienda</Link>
      </Container>
    );
  }
  if (!producto) {
    return <div className="text-center py-5"><Spinner animation="border" role="status" /></div>;
  }

  const agotado = producto.stock === 0;
  const enOferta = producto.precioAnterior && producto.precioAnterior > producto.precio;

  const agregar = () => {
    addToCart(producto, talla, cantidad);
    setAgregado(true);
  };

  return (
    <Container className="section">
      <Row className="gy-4">
        <Col md={6}>
          <img src={producto.imagen} alt={producto.nombre} className="detail-image" />
        </Col>
        <Col md={6}>
          <p className="text-muted text-uppercase small mb-1">{producto.categoria}</p>
          <h1 className="detail-title">{producto.nombre}</h1>
          <p className="detail-price">
            {formatPrice(producto.precio)}
            {enOferta && <s className="old-price">{formatPrice(producto.precioAnterior)}</s>}
          </p>
          <p>{producto.descripcion}</p>

          {agotado ? (
            <Alert variant="secondary">Producto agotado</Alert>
          ) : (
            <>
              <Form.Group className="mb-3">
                <Form.Label>Talla</Form.Label>
                <div className="d-flex gap-2 flex-wrap">
                  {producto.tallas.map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={`size-pill ${talla === t ? 'active' : ''}`}
                      aria-pressed={talla === t}
                      onClick={() => setTalla(t)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </Form.Group>
              <Form.Group className="mb-3" style={{ maxWidth: 140 }}>
                <Form.Label htmlFor="cantidad">Cantidad</Form.Label>
                <Form.Control
                  id="cantidad"
                  type="number"
                  min={1}
                  max={producto.stock}
                  value={cantidad}
                  onChange={(e) => setCantidad(Math.max(1, Math.min(Number(e.target.value) || 1, producto.stock)))}
                />
                <Form.Text>{producto.stock} disponibles</Form.Text>
              </Form.Group>
              <Button variant="dark" size="lg" className="w-100" onClick={agregar}>
                Agregar al carrito
              </Button>
              {agregado && (
                <Alert variant="success" className="mt-3 mb-0">
                  Agregado al carrito. <Link to="/carrito">Ver carrito</Link>
                </Alert>
              )}
            </>
          )}
        </Col>
      </Row>
    </Container>
  );
}
