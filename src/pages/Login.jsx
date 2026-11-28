import { useState } from 'react';
import { Alert, Button, Card, Container, Form } from 'react-bootstrap';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { USE_MOCK } from '../config';
import { useAuth } from '../context/AuthContext';
import { validarLogin } from '../utils/validation';

export default function Login() {
  const { login } = useAuth();
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const destino = ubicacion.state?.from ?? '/';

  const [datos, setDatos] = useState({ email: '', password: '' });
  const [errores, setErrores] = useState({});
  const [errorApi, setErrorApi] = useState('');
  const [enviando, setEnviando] = useState(false);

  const cambiar = (e) => setDatos({ ...datos, [e.target.name]: e.target.value });

  const enviar = async (evento) => {
    evento.preventDefault();
    const encontrados = validarLogin(datos);
    setErrores(encontrados);
    setErrorApi('');
    if (Object.keys(encontrados).length > 0) return;

    setEnviando(true);
    try {
      await login(datos.email.trim(), datos.password);
      navegar(destino, { replace: true });
    } catch (e) {
      setErrorApi(e.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Container className="section auth-container">
      <Card body className="auth-card">
        <h1 className="section-title">Ingresar</h1>
        {ubicacion.state?.registrado && <Alert variant="success">Cuenta creada. Ya puedes iniciar sesión.</Alert>}
        {ubicacion.state?.from && <Alert variant="warning">Inicia sesión para continuar.</Alert>}
        {errorApi && <Alert variant="danger">{errorApi}</Alert>}

        <Form onSubmit={enviar} noValidate>
          <Form.Group className="mb-3">
            <Form.Label htmlFor="email">Correo electrónico</Form.Label>
            <Form.Control id="email" name="email" type="email" value={datos.email} onChange={cambiar} isInvalid={!!errores.email} autoComplete="email" />
            <Form.Control.Feedback type="invalid">{errores.email}</Form.Control.Feedback>
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label htmlFor="password">Contraseña</Form.Label>
            <Form.Control id="password" name="password" type="password" value={datos.password} onChange={cambiar} isInvalid={!!errores.password} autoComplete="current-password" />
            <Form.Control.Feedback type="invalid">{errores.password}</Form.Control.Feedback>
          </Form.Group>
          <Button type="submit" variant="dark" className="w-100" disabled={enviando}>
            {enviando ? 'Ingresando…' : 'Ingresar'}
          </Button>
        </Form>

        <p className="mt-3 mb-0 text-center">
          ¿No tienes cuenta? <Link to="/registro">Crea una aquí</Link>
        </p>

        {USE_MOCK && (
          <Alert variant="light" className="mt-3 mb-0 small">
            <strong>Modo demo (sin backend)</strong><br />
            Administrador: admin@tienda.cl / Admin123<br />
            Vendedor: vendedor@tienda.cl / Vendedor123<br />
            Cliente: cliente@tienda.cl / Cliente123
          </Alert>
        )}
      </Card>
    </Container>
  );
}
