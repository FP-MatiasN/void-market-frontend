import { Button, Container } from 'react-bootstrap';
import { Link } from 'react-router-dom';

export default function NotAuthorized() {
  return (
    <Container className="section text-center">
      <h1 className="section-title">Acceso restringido</h1>
      <p>No tienes permisos para ver esta página.</p>
      <Button as={Link} to="/" variant="dark">Volver al inicio</Button>
    </Container>
  );
}
