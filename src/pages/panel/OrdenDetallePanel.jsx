import { useEffect, useState } from 'react';
import {
    Alert,
    Badge,
    Button,
    Card,
    Form,
    Spinner,
    Table
} from 'react-bootstrap';
import { Link, useParams } from 'react-router-dom';
import {
    getOrden,
    getEstados,
    actualizarEstadoPedido
} from '../../services/ordenService';
import { formatPrice } from '../../utils/formatPrice';

const TRANSICIONES = {
    PENDIENTE: ['PAGADO', 'CANCELADO'],
    PAGADO: ['EN PREPARACION', 'CANCELADO'],
    'EN PREPARACION': ['ENVIADO', 'CANCELADO'],
    ENVIADO: ['ENTREGADO'],
    ENTREGADO: [],
    CANCELADO: []
};

const COLORES = {
    PENDIENTE: 'warning',
    PAGADO: 'success',
    'EN PREPARACION': 'info',
    ENVIADO: 'primary',
    ENTREGADO: 'success',
    CANCELADO: 'danger'
};

export default function OrdenDetallePanel() {
    const { id } = useParams();

    return <DetallePedido key={id} id={id} />;
}

function DetallePedido({ id }) {
    const [orden, setOrden] = useState(null);
    const [estados, setEstados] = useState([]);
    const [nuevoEstado, setNuevoEstado] = useState('');
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState('');
    const [exito, setExito] = useState('');

    useEffect(() => {
      let activo = true;

      Promise.all([
        getOrden(id),
        getEstados()
      ])
        .then(([pedido, listaEstados]) => {
            if (!activo) return;

            setOrden(pedido);
            setEstados(listaEstados);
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
}, [id]);

    const estadosDisponibles = estados.filter(
        (estado) =>
            (TRANSICIONES[orden?.estadoNombre] ?? [])
                .includes(estado.nombre)
    );

    const guardarEstado = async (e) => {
        e.preventDefault();

        if (!nuevoEstado || guardando) return;

        const seleccionado = estadosDisponibles.find(
            (estado) => String(estado.id) === nuevoEstado
        );

        if (!seleccionado) return;

        const mensaje = seleccionado.nombre === 'CANCELADO'
            ? '¿Cancelar este pedido? Se devolverá automáticamente el stock de cada talla.'
            : `¿Cambiar el estado a ${seleccionado.nombre}?`;

        if (!window.confirm(mensaje)) return;

        setGuardando(true);
        setError('');
        setExito('');

        try {
            const actualizado = await actualizarEstadoPedido(
                orden.id,
                seleccionado.id
            );

            setOrden(actualizado);
            setNuevoEstado('');

            setExito(
                actualizado.estadoNombre === 'CANCELADO'
                    ? 'Pedido cancelado. Inventario recuperado correctamente.'
                    : 'Estado del pedido actualizado correctamente.'
            );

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

    if (!orden) {
        return (
            <Alert variant="danger">
                {error || 'Pedido no encontrado.'}{' '}
                <Link to="/admin/ordenes">
                    Volver a pedidos
                </Link>
            </Alert>
        );
    }

    return (
        <>
            <p>
                <Link to="/admin/ordenes">
                    ← Volver a pedidos
                </Link>
            </p>

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                <h2 className="h5 mb-0">
                    Pedido #{orden.id}
                </h2>

                <Badge
                    bg={COLORES[orden.estadoNombre] ?? 'secondary'}
                    text={orden.estadoNombre === 'PENDIENTE'
                        ? 'dark'
                        : undefined}
                >
                    {orden.estadoNombre}
                </Badge>
            </div>

            {error && (
                <Alert variant="danger">
                    {error}
                </Alert>
            )}

            {exito && (
                <Alert variant="success">
                    {exito}
                </Alert>
            )}

            <Card body className="mb-4">
                <h3 className="h6 mb-3">
                    Información del pedido
                </h3>

                <p className="mb-2">
                    <strong>Cliente: </strong>
                    {orden.cliente}
                </p>

                <p className="mb-2">
                    <strong>ID del cliente: </strong>
                    {orden.usuarioId}
                </p>

                <p className="mb-0">
                    <strong>Fecha: </strong>
                    {orden.fecha
                        ?.slice(0, 10)
                        .split('-')
                        .reverse()
                        .join('/')}
                </p>
            </Card>

            <Card body className="mb-4">
                <h3 className="h6 mb-3">
                    Productos del pedido
                </h3>

                <Table responsive className="align-middle">
                    <thead>
                        <tr>
                            <th>Producto</th>
                            <th>Talla</th>
                            <th>Precio</th>
                            <th>Cantidad</th>
                            <th>Subtotal</th>
                        </tr>
                    </thead>

                    <tbody>
                        {orden.detalles.map((detalle) => (
                            <tr key={detalle.id}>
                                <td>
                                    <div className="d-flex align-items-center gap-2">
                                        <img
                                            src={detalle.imagen}
                                            alt={detalle.nombre}
                                            className="cart-thumb"
                                        />

                                        <span>{detalle.nombre}</span>
                                    </div>
                                </td>

                                <td>{detalle.talla}</td>

                                <td>
                                    {formatPrice(detalle.precioUnitario)}
                                </td>

                                <td>{detalle.cantidad}</td>

                                <td>
                                    {formatPrice(detalle.subtotal)}
                                </td>
                            </tr>
                        ))}
                    </tbody>

                    <tfoot>
                        <tr>
                            <th colSpan={4} className="text-end">
                                Total del pedido
                            </th>

                            <th>
                                {formatPrice(orden.total)}
                            </th>
                        </tr>
                    </tfoot>
                </Table>
            </Card>

            <Card body>
                <h3 className="h6 mb-3">
                    Gestionar estado del pedido
                </h3>

                {estadosDisponibles.length > 0 ? (
                    <Form onSubmit={guardarEstado}>
                        <Form.Group
                            className="mb-3"
                            controlId="nuevo-estado"
                        >
                            <Form.Label>
                                Nuevo estado
                            </Form.Label>

                            <Form.Select
                                value={nuevoEstado}
                                disabled={guardando}
                                onChange={(e) =>
                                    setNuevoEstado(e.target.value)
                                }
                            >
                                <option value="">
                                    Selecciona un estado
                                </option>

                                {estadosDisponibles.map((estado) => (
                                    <option
                                        key={estado.id}
                                        value={estado.id}
                                    >
                                        {estado.nombre}
                                    </option>
                                ))}
                            </Form.Select>
                        </Form.Group>

                        <Button
                            type="submit"
                            variant="dark"
                            disabled={!nuevoEstado || guardando}
                        >
                            {guardando
                                ? 'Actualizando...'
                                : 'Actualizar estado'}
                        </Button>
                    </Form>
                ) : (
                    <p className="text-muted mb-0">
                        Este pedido se encuentra en un estado final.
                        No admite más modificaciones.
                    </p>
                )}
            </Card>
        </>
    );
}