import { Col, Container, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { BRAND_NAME } from '../config';

const EQUIPO = [
  { nombre: 'Matías Nuñez', rol: 'Encargado de diseño frontend' },
  { nombre: 'Francia Araya', rol: 'Encargada de backend' },
];

export default function About() {
  return (
    <>
      <section className="about-hero">
        <Container>
          <p className="hero-kicker">QUIÉNES SOMOS</p>
          <h1>{BRAND_NAME}</h1>
        </Container>
      </section>

      <Container className="section" style={{ maxWidth: 820 }}>
        <h2 className="section-title">Nuestra historia</h2>
        <p>
          Somos Matías Nuñez y Francia Araya, y {BRAND_NAME} nació como nuestro proyecto para el ramo de
          Desarrollo Fullstack 2. La idea era armar una tienda online completa, de la pantalla que ve el cliente hasta
          el panel con el que se administra todo lo que hay detrás.
        </p>
        <p>
          Elegimos la ropa urbana porque nos gusta el estilo simple, oscuro y cómodo para usar todos los días.
          El nombre viene de esa misma idea: prendas sin ruido ni exceso, donde lo importante es cómo te quedan.
        </p>
        <p>
          Aunque es un trabajo académico, lo hicimos como si fuera una tienda real. Hay catálogo con filtros,
          carrito, compra con sesión iniciada y un panel interno con roles distintos para administradores y vendedores.
        </p>

        <h2 className="section-title mt-5">El equipo</h2>
        <Row className="g-3">
          {EQUIPO.map((persona) => (
            <Col key={persona.nombre} xs={12} sm={6}>
              <div className="team-card">
                <h3>{persona.nombre}</h3>
                <p className="mb-0">{persona.rol}</p>
              </div>
            </Col>
          ))}
        </Row>

        <p className="mt-5 mb-0">
          ¿Quieres ver lo que armamos? <Link to="/tienda">Pasa por la tienda</Link> o <Link to="/contacto">escríbenos</Link>.
        </p>
      </Container>
    </>
  );
}
