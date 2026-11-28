import { useEffect, useState } from 'react';
import { Accordion, Button, Col, Container, Form, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { CATEGORIAS } from '../config';
import { getProductos } from '../services/productService';
import ProductGrid from '../components/shop/ProductGrid';
import { esEmailValido } from '../utils/validation';

export default function Home() {
  const [novedades, setNovedades] = useState([]);
  const [correo, setCorreo] = useState('');
  const [suscripcion, setSuscripcion] = useState(null); // null | 'ok' | 'error'

  useEffect(() => {
    getProductos().then((lista) => setNovedades(lista.slice(0, 4))).catch(() => setNovedades([]));
  }, []);

  const suscribir = (evento) => {
    evento.preventDefault();
    setSuscripcion(esEmailValido(correo) ? 'ok' : 'error');
  };

  return (
    <>
      <section className="hero">
        <Container>
          <p className="hero-kicker">NUEVA COLECCIÓN</p>
          <h1>DROP 01</h1>
          <Button as={Link} to="/tienda" variant="light" size="lg" className="btn-hero">
            Ver colección
          </Button>
        </Container>
      </section>

      <Container className="section">
        <h2 className="section-title">Compra por categoría</h2>
        <Row className="g-3">
          {CATEGORIAS.map((categoria) => (
            <Col key={categoria} xs={6} md={3}>
              <Link to={`/tienda?categoria=${categoria}`} className="category-tile">
                {categoria}
              </Link>
            </Col>
          ))}
        </Row>
      </Container>

      <Container className="section">
        <div className="d-flex justify-content-between align-items-end mb-3">
          <h2 className="section-title mb-0">Lo más nuevo</h2>
          <Link to="/tienda" className="link-dark">Ver todo</Link>
        </div>
        <ProductGrid productos={novedades} />
      </Container>

      <Container className="section">
        <h2 className="section-title">Preguntas frecuentes</h2>
        <Accordion flush>
          <Accordion.Item eventKey="0">
            <Accordion.Header>¿Cuánto demora mi pedido?</Accordion.Header>
            <Accordion.Body>Los pedidos se despachan dentro de 2 a 4 días hábiles y te avisamos por correo.</Accordion.Body>
          </Accordion.Item>
          <Accordion.Item eventKey="1">
            <Accordion.Header>¿Cómo hacen los envíos?</Accordion.Header>
            <Accordion.Body>Enviamos a todo Chile mediante servicio de courier, con número de seguimiento.</Accordion.Body>
          </Accordion.Item>
          <Accordion.Item eventKey="2">
            <Accordion.Header>¿Puedo cambiar o devolver un producto?</Accordion.Header>
            <Accordion.Body>Sí, dentro de 30 días desde la recepción, con el producto sin uso y con sus etiquetas.</Accordion.Body>
          </Accordion.Item>
        </Accordion>
      </Container>

      <section className="newsletter">
        <Container>
          <h2 className="section-title">Suscríbete para recibir novedades</h2>
          <Form onSubmit={suscribir} className="newsletter-form" noValidate>
            <Form.Control
              type="email"
              placeholder="Correo electrónico"
              aria-label="Correo electrónico"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              isInvalid={suscripcion === 'error'}
            />
            <Button type="submit" variant="dark">Suscribirme</Button>
          </Form>
          {suscripcion === 'ok' && <p className="mt-2 mb-0 text-success">¡Gracias por suscribirte!</p>}
          {suscripcion === 'error' && <p className="mt-2 mb-0 text-danger">Ingresa un correo válido.</p>}
        </Container>
      </section>
    </>
  );
}
