import { Col, Container, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { BRAND_NAME } from '../../config';

const ANIO = new Date().getFullYear();

export default function StoreFooter() {
  return (
    <footer className="store-footer">
      <Container>
        <Row className="gy-4">
          <Col md={4}>
            <h6 className="brand">{BRAND_NAME}</h6>
            <p className="small mb-0">Ropa urbana pensada para el día a día. Proyecto de Matías Nuñez y Francia Araya.</p>
          </Col>
          <Col xs={6} md={4}>
            <h6>Tienda</h6>
            <ul className="list-unstyled small mb-0">
              <li><Link to="/tienda">Ver todo</Link></li>
              <li><Link to="/tienda?categoria=Polerones">Polerones</Link></li>
              <li><Link to="/tienda?categoria=Poleras">Poleras</Link></li>
            </ul>
          </Col>
          <Col xs={6} md={4}>
            <h6>Ayuda</h6>
            <ul className="list-unstyled small mb-0">
              <li><Link to="/nosotros">Quiénes somos</Link></li>
              <li><Link to="/contacto">Contacto</Link></li>
              <li><Link to="/login">Mi cuenta</Link></li>
            </ul>
          </Col>
        </Row>
        <p className="small text-center mt-4 mb-0">© {ANIO} {BRAND_NAME}</p>
      </Container>
    </footer>
  );
}
