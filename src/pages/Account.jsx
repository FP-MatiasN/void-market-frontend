import { Badge, Card, Container } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';

// Solo se entra con sesión iniciada (ver ProtectedRoute en App.jsx).
export default function Account() {
  const { user } = useAuth();
  return (
    <Container className="section" style={{ maxWidth: 560 }}>
      <h1 className="section-title">Mi cuenta</h1>
      <Card body>
        <p className="mb-1"><strong>Nombre:</strong> {user.nombre}</p>
        <p className="mb-1"><strong>Correo:</strong> {user.email}</p>
        <p className="mb-0"><strong>Rol:</strong> <Badge bg="dark">{user.rol}</Badge></p>
      </Card>
    </Container>
  );
}
