import { useEffect, useState } from 'react';
import {
    Alert,
    Badge,
    Button,
    Card,
    Col,
    Container,
    Form,
    Row,
    Spinner,
    Table
} from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { request } from '../services/http';
import { loadSession, saveSession } from '../services/session';
import { getMisPedidos } from '../services/ordenService';
import { formatPrice } from '../utils/formatPrice';
import { esEmailValido } from '../utils/validation';

function datosPerfil(usuario) {
    return {
        nombre: usuario.nombre ?? '',
        apellido: usuario.apellido ?? '',
        correo: usuario.correo ?? '',
        telefono: usuario.telefono ?? '',
        direccion: usuario.direccion ?? '',
        regionId: String(usuario.regionId ?? ''),
        comunaId: String(usuario.comunaId ?? '')
    };
}

const COLORES_ESTADO = {
    PENDIENTE: 'warning',
    PAGADO: 'success',
    'EN PREPARACION': 'info',
    ENVIADO: 'primary',
    ENTREGADO: 'success',
    CANCELADO: 'danger'
};

function mostrarFecha(fecha) {
    if (!fecha) return '—';

    const [anio, mes, dia] = fecha.slice(0, 10).split('-');

    return `${dia}/${mes}/${anio}`;
}

export default function Account() {
    const { user } = useAuth();

    const [datos, setDatos] = useState(() => datosPerfil(user));
    const [regiones, setRegiones] = useState([]);
    const [comunas, setComunas] = useState([]);
    const [pedidos, setPedidos] = useState([]);

    const [editando, setEditando] = useState(false);
    const [guardando, setGuardando] = useState(false);
    const [cargando, setCargando] = useState(true);
    const [cargandoPedidos, setCargandoPedidos] = useState(true);

    const [errores, setErrores] = useState({});
    const [error, setError] = useState('');
    const [errorPedidos, setErrorPedidos] = useState('');
    const [exito, setExito] = useState('');
    const [pedidoAbierto, setPedidoAbierto] = useState(null);

    useEffect(() => {
        let activo = true;

        Promise.all([
            request('/usuarios/me'),
            request('/regiones', { auth: false }),
            request('/comunas', { auth: false })
        ])
            .then(([perfil, listaRegiones, listaComunas]) => {
                if (!activo) return;

                setDatos(datosPerfil(perfil));
                setRegiones(listaRegiones);
                setComunas(listaComunas);
            })
            .catch((e) => {
                if (activo) setError(e.message);
            })
            .finally(() => {
                if (activo) setCargando(false);
            });

        return () => {
            activo = false;
        };
    }, [user.id]);

    useEffect(() => {
        if (user.rol !== 'USUARIO') {
            return;
        }

        let activo = true;

        getMisPedidos()
            .then((lista) => {
                if (activo) {
                    setPedidos(
                        [...lista].sort((a, b) => b.id - a.id)
                    );
                }
            })
            .catch((e) => {
                if (activo) setErrorPedidos(e.message);
            })
            .finally(() => {
                if (activo) setCargandoPedidos(false);
            });

        return () => {
            activo = false;
        };
    }, [user.id, user.rol]);

    const comunasDisponibles = comunas
        .filter(
            (comuna) =>
                String(comuna.regionId) === datos.regionId
        )
        .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

    const cambiar = (e) => {
        const { name, value } = e.target;

        setDatos((anterior) => ({
            ...anterior,
            [name]: value,
            ...(name === 'regionId' ? { comunaId: '' } : {})
        }));

        setErrores((anterior) => ({
            ...anterior,
            [name]: '',
            ...(name === 'regionId' ? { comunaId: '' } : {})
        }));

        setError('');
        setExito('');
    };

    const cancelar = () => {
        setDatos(datosPerfil(user));
        setEditando(false);
        setErrores({});
        setError('');
    };

    const guardar = async (e) => {
        e.preventDefault();

        const encontrados = {};

        if (!datos.nombre.trim()) {
            encontrados.nombre = 'El nombre es obligatorio.';
        }

        if (!datos.apellido.trim()) {
            encontrados.apellido = 'El apellido es obligatorio.';
        }

        if (!esEmailValido(datos.correo.trim())) {
            encontrados.correo = 'Ingresa un correo válido.';
        }

        if (
            datos.telefono.trim() &&
            !/^\+?[0-9]{8,11}$/.test(datos.telefono.trim())
        ) {
            encontrados.telefono = 'Ingresa un teléfono válido.';
        }

        if (datos.regionId && !datos.comunaId) {
            encontrados.comunaId = 'Selecciona una comuna.';
        }

        setErrores(encontrados);

        if (Object.keys(encontrados).length > 0) return;

        setGuardando(true);
        setError('');
        setExito('');

        try {
            const actualizado = await request('/usuarios/me', {
                method: 'PUT',
                body: {
                    nombre: datos.nombre.trim(),
                    apellido: datos.apellido.trim(),
                    correo: datos.correo.trim(),
                    telefono: datos.telefono.trim() || null,
                    direccion: datos.direccion.trim() || null,
                    comunaId: datos.comunaId
                        ? Number(datos.comunaId)
                        : null
                }
            });

            const sesionActual = loadSession();

            if (sesionActual?.user.id === actualizado.id) {
                saveSession({
                    ...sesionActual,
                    user: {
                        ...actualizado,
                        email: actualizado.correo,
                        rol: actualizado.rolNombre
                    }
                });
            }

            setDatos(datosPerfil(actualizado));
            setEditando(false);
            setExito('Tus datos se actualizaron correctamente.');

        } catch (e) {
            setError(e.message);
        } finally {
            setGuardando(false);
        }
    };

    if (cargando) {
        return (
            <div className="text-center py-5">
                <Spinner animation="border" role="status" />
            </div>
        );
    }

    return (
        <Container
            className="section"
            style={{ maxWidth: 1050 }}
        >
            <h1 className="section-title text-center">
                Mi cuenta
            </h1>

            <p className="text-muted text-center mb-4">
                Bienvenido, {user.nombre}
            </p>

            <Card body className="mb-4">
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                    <h2 className="h5 mb-0">
                        Mis datos personales
                    </h2>

                    <Badge bg="dark">
                        {user.rol === 'ADMIN'
                            ? 'Administrador'
                            : 'Cliente'}
                    </Badge>
                </div>

                {error && (
                    <Alert variant="danger">{error}</Alert>
                )}

                {exito && (
                    <Alert variant="success">{exito}</Alert>
                )}

                <Form onSubmit={guardar} noValidate>
                    <Row className="g-3">
                        {[
                            {
                                name: 'nombre',
                                label: 'Nombre',
                                maxLength: 20,
                                type: 'text'
                            },
                            {
                                name: 'apellido',
                                label: 'Apellido',
                                maxLength: 20,
                                type: 'text'
                            },
                            {
                                name: 'correo',
                                label: 'Correo electrónico',
                                maxLength: 50,
                                type: 'email'
                            },
                            {
                                name: 'telefono',
                                label: 'Teléfono',
                                maxLength: 12,
                                type: 'tel'
                            }
                        ].map((campo) => (
                            <Col md={6} key={campo.name}>
                                <Form.Group controlId={`perfil-${campo.name}`}>
                                    <Form.Label>
                                        {campo.label}
                                    </Form.Label>

                                    <Form.Control
                                        name={campo.name}
                                        type={campo.type}
                                        value={datos[campo.name]}
                                        maxLength={campo.maxLength}
                                        onChange={cambiar}
                                        disabled={!editando || guardando}
                                        isInvalid={!!errores[campo.name]}
                                    />

                                    <Form.Control.Feedback type="invalid">
                                        {errores[campo.name]}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Col>
                        ))}

                        <Col xs={12}>
                            <Form.Group controlId="perfil-direccion">
                                <Form.Label>Dirección</Form.Label>

                                <Form.Control
                                    name="direccion"
                                    value={datos.direccion}
                                    maxLength={150}
                                    disabled={!editando || guardando}
                                    onChange={cambiar}
                                />
                            </Form.Group>
                        </Col>

                        <Col md={6}>
                            <Form.Group controlId="perfil-region">
                                <Form.Label>Región</Form.Label>

                                <Form.Select
                                    name="regionId"
                                    value={datos.regionId}
                                    disabled={!editando || guardando}
                                    onChange={cambiar}
                                >
                                    <option value="">
                                        Selecciona una región
                                    </option>

                                    {regiones.map((region) => (
                                        <option
                                            key={region.id}
                                            value={region.id}
                                        >
                                            {region.nombre}
                                        </option>
                                    ))}
                                </Form.Select>
                            </Form.Group>
                        </Col>

                        <Col md={6}>
                            <Form.Group controlId="perfil-comuna">
                                <Form.Label>Comuna</Form.Label>

                                <Form.Select
                                    name="comunaId"
                                    value={datos.comunaId}
                                    disabled={
                                        !editando ||
                                        guardando ||
                                        !datos.regionId
                                    }
                                    onChange={cambiar}
                                    isInvalid={!!errores.comunaId}
                                >
                                    <option value="">
                                        Selecciona una comuna
                                    </option>

                                    {comunasDisponibles.map((comuna) => (
                                        <option
                                            key={comuna.id}
                                            value={comuna.id}
                                        >
                                            {comuna.nombre}
                                        </option>
                                    ))}
                                </Form.Select>

                                <Form.Control.Feedback type="invalid">
                                    {errores.comunaId}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Col>
                    </Row>

                    <div className="d-flex flex-wrap gap-2 justify-content-end mt-4">
                        {editando ? (
                            <>
                                <Button
                                    type="button"
                                    variant="outline-secondary"
                                    onClick={cancelar}
                                    disabled={guardando}
                                >
                                    Cancelar
                                </Button>

                                <Button
                                    type="submit"
                                    variant="dark"
                                    disabled={guardando}
                                >
                                    {guardando
                                        ? 'Guardando...'
                                        : 'Guardar cambios'}
                                </Button>
                            </>
                        ) : (
                            <Button
                                type="button"
                                variant="dark"
                                onClick={() => {
                                    setEditando(true);
                                    setExito('');
                                }}
                            >
                                Editar mis datos
                            </Button>
                        )}
                    </div>
                </Form>
            </Card>

            {user.rol === 'USUARIO' && (
                <Card body>
                    <h2 className="h5 mb-4">
                        Mis pedidos
                    </h2>

                    {cargandoPedidos ? (
                        <div className="text-center py-4">
                            <Spinner animation="border" role="status" />
                        </div>
                    ) : errorPedidos ? (
                        <Alert variant="danger">
                            {errorPedidos}
                        </Alert>
                    ) : pedidos.length === 0 ? (
                        <div className="text-center py-4">
                            <p className="text-muted">
                                Todavía no tienes pedidos.
                            </p>

                            <Button
                                as={Link}
                                to="/tienda"
                                variant="dark"
                            >
                                Explorar catálogo
                            </Button>
                        </div>
                    ) : (
                        pedidos.map((pedido) => (
                            <Card
                                key={pedido.id}
                                body
                                className="mb-3"
                            >
                                <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
                                    <div>
                                        <h3 className="h6">
                                            Pedido #{pedido.id}
                                        </h3>

                                        <p className="small text-muted mb-1">
                                            {mostrarFecha(pedido.fecha)}
                                        </p>

                                        <Badge
                                            bg={
                                                COLORES_ESTADO[pedido.estadoNombre]
                                                ?? 'secondary'
                                            }
                                            text={
                                                pedido.estadoNombre === 'PENDIENTE'
                                                    ? 'dark'
                                                    : undefined
                                            }
                                        >
                                            {pedido.estadoNombre}
                                        </Badge>
                                    </div>

                                    <div className="text-end">
                                        <p className="fw-bold mb-2">
                                            {formatPrice(pedido.total)}
                                        </p>

                                        <Button
                                            variant="outline-secondary"
                                            size="sm"
                                            onClick={() =>
                                                setPedidoAbierto(
                                                    pedidoAbierto === pedido.id
                                                        ? null
                                                        : pedido.id
                                                )
                                            }
                                            aria-expanded={
                                                pedidoAbierto === pedido.id
                                            }
                                        >
                                            {pedidoAbierto === pedido.id
                                                ? 'Ocultar detalle'
                                                : 'Ver detalle'}
                                        </Button>
                                    </div>
                                </div>

                                {pedidoAbierto === pedido.id && (
                                    <Table
                                        responsive
                                        className="align-middle mt-4 mb-0"
                                    >
                                        <thead>
                                            <tr>
                                                <th>Producto</th>
                                                <th>Talla</th>
                                                <th>Cantidad</th>
                                                <th>Subtotal</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {pedido.detalles.map((detalle) => (
                                                <tr key={detalle.id}>
                                                    <td>
                                                        <div className="d-flex align-items-center gap-2">
                                                            <img
                                                                src={detalle.imagen}
                                                                alt={detalle.nombre}
                                                                className="cart-thumb"
                                                            />

                                                            <span>
                                                                {detalle.nombre}
                                                            </span>
                                                        </div>
                                                    </td>

                                                    <td>{detalle.talla}</td>
                                                    <td>{detalle.cantidad}</td>

                                                    <td>
                                                        {formatPrice(detalle.subtotal)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>

                                        <tfoot>
                                            <tr>
                                                <th colSpan={3} className="text-end">
                                                    Total
                                                </th>

                                                <th>
                                                    {formatPrice(pedido.total)}
                                                </th>
                                            </tr>
                                        </tfoot>
                                    </Table>
                                )}
                            </Card>
                        ))
                    )}
                </Card>
            )}

            {user.rol === 'ADMIN' && (
                <div className="text-center mt-4">
                    <Button
                        as={Link}
                        to="/admin"
                        variant="dark"
                    >
                        Panel de administración
                    </Button>
                </div>
            )}
        </Container>
    );
}