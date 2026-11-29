import { useState } from 'react';
import {
    Alert,
    Button,
    Card,
    Container,
    Form,
    InputGroup
} from 'react-bootstrap';
import {
    Link,
    useLocation,
    useNavigate
} from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { validarLogin } from '../utils/validation';

export default function Login() {
    const { login, loading } = useAuth();

    const navegar = useNavigate();
    const ubicacion = useLocation();

    const destino = ubicacion.state?.from ?? '/';

    const [datos, setDatos] = useState({
        email: '',
        password: ''
    });

    const [mostrar, setMostrar] = useState(false);
    const [errores, setErrores] = useState({});
    const [errorApi, setErrorApi] = useState('');
    const [enviando, setEnviando] = useState(false);

    const cambiar = (e) => {
        const { name, value } = e.target;

        setDatos((anterior) => ({
            ...anterior,
            [name]: value
        }));

        setErrores((anterior) => ({
            ...anterior,
            [name]: ''
        }));

        setErrorApi('');
    };

    const enviar = async (e) => {
        e.preventDefault();

        const encontrados = validarLogin({
            ...datos,
            email: datos.email.trim()
        });

        setErrores(encontrados);
        setErrorApi('');

        if (Object.keys(encontrados).length > 0) return;

        setEnviando(true);

        try {
            await login(datos.email.trim(), datos.password);

            navegar(destino, { replace: true });

        } catch (error) {
            setErrorApi(error.message);
        } finally {
            setEnviando(false);
        }
    };

    return (
        <Container
            className="section auth-container d-flex align-items-center justify-content-center"
            style={{ minHeight: '70vh' }}
        >
            <Card
                body
                className="auth-card w-100"
                style={{ maxWidth: 450 }}
            >
                <h1 className="section-title text-center">
                    Iniciar sesión
                </h1>

                <p className="text-muted text-center mb-4">
                    Bienvenido a CTRL/CHAOS
                </p>

                {ubicacion.state?.from && (
                    <Alert variant="warning">
                        Inicia sesión para continuar.
                    </Alert>
                )}

                {errorApi && (
                    <Alert variant="danger">
                        {errorApi}
                    </Alert>
                )}

                <Form onSubmit={enviar} noValidate>
                    <Form.Group className="mb-3">
                        <Form.Label htmlFor="email">
                            Correo electrónico
                        </Form.Label>

                        <Form.Control
                            id="email"
                            name="email"
                            type="email"
                            maxLength={50}
                            value={datos.email}
                            onChange={cambiar}
                            isInvalid={!!errores.email}
                            autoComplete="email"
                            placeholder="correo@ejemplo.cl"
                        />

                        <Form.Control.Feedback type="invalid">
                            {errores.email}
                        </Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group className="mb-4">
                        <Form.Label htmlFor="password">
                            Contraseña
                        </Form.Label>

                        <InputGroup hasValidation>
                            <Form.Control
                                id="password"
                                name="password"
                                type={mostrar ? 'text' : 'password'}
                                maxLength={72}
                                value={datos.password}
                                onChange={cambiar}
                                isInvalid={!!errores.password}
                                autoComplete="current-password"
                                placeholder="Ingresa tu contraseña"
                            />

                            <Button
                                type="button"
                                variant="outline-secondary"
                                onClick={() => setMostrar(!mostrar)}
                                aria-label={mostrar
                                    ? 'Ocultar contraseña'
                                    : 'Mostrar contraseña'}
                                aria-pressed={mostrar}
                            >
                                <svg
                                    width="20"
                                    height="20"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                >
                                    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
                                    <circle cx="12" cy="12" r="3" />
                                    {mostrar && (
                                        <path d="M3 3l18 18" />
                                    )}
                                </svg>
                            </Button>

                            <Form.Control.Feedback type="invalid">
                                {errores.password}
                            </Form.Control.Feedback>
                        </InputGroup>
                    </Form.Group>

                    <Button
                        type="submit"
                        variant="dark"
                        className="w-100"
                        disabled={enviando || loading}
                    >
                        {enviando ? 'Ingresando...' : 'Ingresar'}
                    </Button>
                </Form>

                <p className="mt-4 mb-0 text-center">
                    ¿No tienes cuenta?{' '}
                    <Link to="/registro">
                        Crea una aquí
                    </Link>
                </p>
            </Card>
        </Container>
    );
}