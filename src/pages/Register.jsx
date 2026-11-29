import { useState } from 'react';
import {
    Alert,
    Button,
    Card,
    Container,
    Form,
    InputGroup
} from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { validarRegistro } from '../utils/validation';

const CAMPOS = [
    {
        name: 'nombre',
        label: 'Nombre',
        type: 'text',
        autoComplete: 'given-name',
        maxLength: 20
    },
    {
        name: 'apellido',
        label: 'Apellido',
        type: 'text',
        autoComplete: 'family-name',
        maxLength: 20
    },
    {
        name: 'email',
        label: 'Correo electrónico',
        type: 'email',
        autoComplete: 'email',
        maxLength: 50
    },
    {
        name: 'password',
        label: 'Contraseña',
        type: 'password',
        autoComplete: 'new-password',
        maxLength: 72
    },
    {
        name: 'confirmacion',
        label: 'Confirmar contraseña',
        type: 'password',
        autoComplete: 'new-password',
        maxLength: 72
    }
];

export default function Register() {
    const { register, loading } = useAuth();
    const navegar = useNavigate();

    const [datos, setDatos] = useState({
        nombre: '',
        apellido: '',
        email: '',
        password: '',
        confirmacion: ''
    });

    const [visibilidad, setVisibilidad] = useState({
        password: false,
        confirmacion: false
    });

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

    const alternarVisibilidad = (campo) => {
        setVisibilidad((anterior) => ({
            ...anterior,
            [campo]: !anterior[campo]
        }));
    };

    const enviar = async (e) => {
        e.preventDefault();

        const encontrados = validarRegistro({
            ...datos,
            email: datos.email.trim()
        });

        setErrores(encontrados);
        setErrorApi('');

        if (Object.keys(encontrados).length > 0) return;

        setEnviando(true);

        try {
            await register({
                nombre: datos.nombre.trim(),
                apellido: datos.apellido.trim(),
                email: datos.email.trim(),
                password: datos.password
            });

            navegar('/cuenta', { replace: true });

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
                    Crear cuenta
                </h1>

                <p className="text-muted text-center mb-4">
                    Sé parte de CTRL/CHAOS
                </p>

                {errorApi && (
                    <Alert variant="danger">
                        {errorApi}
                    </Alert>
                )}

                <Form onSubmit={enviar} noValidate>

                    {CAMPOS.map((campo) => (
                        <Form.Group
                            className="mb-3"
                            key={campo.name}
                        >
                            <Form.Label htmlFor={campo.name}>
                                {campo.label}
                            </Form.Label>

                            {campo.type === 'password' ? (
                                <InputGroup hasValidation>
                                    <Form.Control
                                        id={campo.name}
                                        name={campo.name}
                                        type={visibilidad[campo.name]
                                            ? 'text'
                                            : 'password'}
                                        autoComplete={campo.autoComplete}
                                        maxLength={campo.maxLength}
                                        value={datos[campo.name]}
                                        onChange={cambiar}
                                        isInvalid={!!errores[campo.name]}
                                    />

                                    <Button
                                        type="button"
                                        variant="outline-secondary"
                                        onClick={() =>
                                            alternarVisibilidad(campo.name)
                                        }
                                        aria-label={visibilidad[campo.name]
                                            ? `Ocultar ${campo.label.toLowerCase()}`
                                            : `Mostrar ${campo.label.toLowerCase()}`}
                                        aria-pressed={visibilidad[campo.name]}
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
                                            <circle
                                                cx="12"
                                                cy="12"
                                                r="3"
                                            />
                                            {visibilidad[campo.name] && (
                                                <path d="M3 3l18 18" />
                                            )}
                                        </svg>
                                    </Button>

                                    <Form.Control.Feedback type="invalid">
                                        {errores[campo.name]}
                                    </Form.Control.Feedback>
                                </InputGroup>
                            ) : (
                                <>
                                    <Form.Control
                                        id={campo.name}
                                        name={campo.name}
                                        type={campo.type}
                                        autoComplete={campo.autoComplete}
                                        maxLength={campo.maxLength}
                                        value={datos[campo.name]}
                                        onChange={cambiar}
                                        isInvalid={!!errores[campo.name]}
                                    />

                                    <Form.Control.Feedback type="invalid">
                                        {errores[campo.name]}
                                    </Form.Control.Feedback>
                                </>
                            )}

                            {campo.name === 'password' &&
                              !errores.password &&
                              datos.password.length < 8 && (
                                <Form.Text>
                                   Mínimo 8 caracteres.
                                </Form.Text>
                              )}
                        </Form.Group>
                    ))}

                    <Button
                        type="submit"
                        variant="dark"
                        className="w-100 mt-2"
                        disabled={enviando || loading}
                    >
                        {enviando
                            ? 'Creando cuenta...'
                            : 'Registrarme'}
                    </Button>
                </Form>

                <p className="mt-4 mb-0 text-center">
                    ¿Ya tienes cuenta?{' '}
                    <Link to="/login">
                        Inicia sesión
                    </Link>
                </p>
            </Card>
        </Container>
    );
}