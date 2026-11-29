import { useEffect, useState } from 'react';
import {
    Alert,
    Badge,
    Button,
    Col,
    Form,
    Row,
    Spinner,
    Table
} from 'react-bootstrap';
import { Link } from 'react-router-dom';
import {
    getOrdenes,
    getEstados
} from '../../services/ordenService';
import { formatPrice } from '../../utils/formatPrice';

const COLORES = {
    PENDIENTE: 'warning',
    PAGADO: 'success',
    'EN PREPARACION': 'info',
    ENVIADO: 'primary',
    ENTREGADO: 'success',
    CANCELADO: 'danger'
};

export default function OrdenesPanel() {
    const [ordenes, setOrdenes] = useState([]);
    const [estados, setEstados] = useState([]);
    const [busqueda, setBusqueda] = useState('');
    const [filtroEstado, setFiltroEstado] = useState('');
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        Promise.all([
            getOrdenes(),
            getEstados()
        ])
            .then(([pedidos, listaEstados]) => {
                setOrdenes(
                    [...pedidos].sort((a, b) => b.id - a.id)
                );

                setEstados(listaEstados);
            })
            .catch((e) => setError(e.message))
            .finally(() => setCargando(false));
    }, []);

    const filtradas = ordenes.filter((orden) => {
        const texto = busqueda.trim().toLowerCase();

        const coincideBusqueda =
            String(orden.id).includes(texto) ||
            orden.cliente.toLowerCase().includes(texto);

        const coincideEstado =
            !filtroEstado ||
            String(orden.estadoId) === filtroEstado;

        return coincideBusqueda && coincideEstado;
    });

    const mostrarFecha = (fecha) =>
        fecha
            ? fecha.slice(0, 10).split('-').reverse().join('/')
            : '—';

    return (
        <>
            <h2 className="h5 mb-4">
                Administración de pedidos
            </h2>

            {error && (
                <Alert variant="danger">
                    {error}
                </Alert>
            )}

            <Row className="g-3 mb-4">
                <Col md={8}>
                    <Form.Control
                        placeholder="Buscar por número de pedido o cliente..."
                        aria-label="Buscar pedido"
                        value={busqueda}
                        onChange={(e) =>
                            setBusqueda(e.target.value)
                        }
                    />
                </Col>

                <Col md={4}>
                    <Form.Select
                        aria-label="Filtrar por estado"
                        value={filtroEstado}
                        onChange={(e) =>
                            setFiltroEstado(e.target.value)
                        }
                    >
                        <option value="">
                            Todos los estados
                        </option>

                        {estados.map((estado) => (
                            <option
                                key={estado.id}
                                value={estado.id}
                            >
                                {estado.nombre}
                            </option>
                        ))}
                    </Form.Select>
                </Col>
            </Row>

            {cargando ? (
                <div className="text-center py-5">
                    <Spinner animation="border" role="status" />
                </div>
            ) : (
                <>
                    <p className="small text-muted">
                        {filtradas.length} pedidos encontrados
                    </p>

                    <Table responsive hover className="align-middle">
                        <thead>
                            <tr>
                                <th>Pedido</th>
                                <th>Fecha</th>
                                <th>Cliente</th>
                                <th>Total</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filtradas.map((orden) => (
                                <tr key={orden.id}>
                                    <td>#{orden.id}</td>

                                    <td>
                                        {mostrarFecha(orden.fecha)}
                                    </td>

                                    <td>{orden.cliente}</td>

                                    <td className="text-nowrap">
                                        {formatPrice(orden.total)}
                                    </td>

                                    <td>
                                        <Badge
                                            bg={COLORES[orden.estadoNombre] ?? 'secondary'}
                                            text={orden.estadoNombre === 'PENDIENTE'
                                                ? 'dark'
                                                : undefined}
                                        >
                                            {orden.estadoNombre}
                                        </Badge>
                                    </td>

                                    <td>
                                        <Button
                                            as={Link}
                                            to={`/admin/ordenes/${orden.id}`}
                                            size="sm"
                                            variant="outline-secondary"
                                        >
                                            Ver detalle
                                        </Button>
                                    </td>
                                </tr>
                            ))}

                            {filtradas.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="text-center py-4"
                                    >
                                        No se encontraron pedidos.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </Table>
                </>
            )}
        </>
    );
}