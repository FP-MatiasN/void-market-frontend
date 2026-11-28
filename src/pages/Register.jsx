import { useState } from 'react';
import { Alert, Button, Card, Container, Form } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { validarRegistro } from '../utils/validation';

const CAMPOS = [
  { name: 'nombre', label: 'Nombre completo', type: 'text', autoComplete: 'name' },
  { name: 'email', label: 'Correo electrónico', type: 'email', autoComplete: 'email' },
  { name: 'password', label: 'Contraseña', type: 'password', autoComplete: 'new-password' },
  { name: 'confirmacion', label: 'Confirmar contraseña', type: 'password', autoComplete: 'new-password' },
];

export default function Register() {
  const { register } = useAuth();
  const navegar = useNavigate();
  const [datos, setDatos] = useState({ nombre: '', email: '', password: '', confirmacion: '' });
  const [errores, setErrores] = useState({});
  const [errorApi, setErrorApi] = useState('');
  const [enviando, setEnviando] = useState(false);

  const cambiar = (e) => setDatos({ ...datos, [e.target.name]: e.target.value });

  const enviar = async (evento) => {
    evento.preventDefault();
    const encontrados = validarRegistro(datos);
    setErrores(encontrados);
    setErrorApi('');
    if (Object.keys(encontrados).length > 0) return;

    setEnviando(true);
    try {
      await register({ nombre: datos.nombre.trim(), email: datos.email.trim(), password: datos.password });
      navegar('/login', { state: { registrado: true } });
    } catch (e) {
      setErrorApi(e.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Container className="section auth-container">
      <Card body className="auth-card">
        <h1 className="section-title">Crear cuenta</h1>
        {errorApi && <Alert variant="danger">{errorApi}</Alert>}
        <Form onSubmit={enviar} noValidate>
          {CAMPOS.map((campo) => (
            <Form.Group className="mb-3" key={campo.name}>
              <Form.Label htmlFor={campo.name}>{campo.label}</Form.Label>
              <Form.Control
                id={campo.name}
                name={campo.name}
                type={campo.type}
                autoComplete={campo.autoComplete}
                value={datos[campo.name]}
                onChange={cambiar}
                isInvalid={!!errores[campo.name]}
              />
              <Form.Control.Feedback type="invalid">{errores[campo.name]}</Form.Control.Feedback>
            </Form.Group>
          ))}
          <Button type="submit" variant="dark" className="w-100" disabled={enviando}>
            {enviando ? 'Creando cuenta…' : 'Registrarme'}
          </Button>
        </Form>
        <p className="mt-3 mb-0 text-center">
          ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
        </p>
      </Card>
    </Container>
  );
}
