import { Button, Container } from 'react-bootstrap';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <Container className="section text-center">
      <h1 className="section-title">Página no encontrada</h1>
      <Button as={Link} to="/" variant="dark">Volver al inicio</Button>
    </Container>
  );
}
