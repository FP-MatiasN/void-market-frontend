import {
    Alert,
    Badge,
    Button,
    Card,
    Container,
    Table
} from 'react-bootstrap';
import {
    Link,
    Navigate,
    useLocation
} from 'react-router-dom';
import { formatPrice } from '../utils/formatPrice';

export default function CompraExitosa() {
    const orden = useLocation().state?.orden;

    if (!orden) {
        return <Navigate to="/cuenta" replace />;
    }

    return (
        <Container
            className="section"
            style={{ maxWidth: 850 }}
        >
            <div className="text-center mb-4">
                <svg
                    width="64"
                    height="64"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#6ca982"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="mb-3"
                >
                    <circle cx="12" cy="12" r="10" />
                    <path d="m7 12 3 3 7-7" />
                </svg>

                <h1 className="section-title">
                    Pedido confirmado
                </h1>

                <p className="text-muted">
                    Gracias por elegir CTRL/CHAOS
                </p>
            </div>

            <Card body className="mb-4">
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <h2 className="h5 mb-0">
                        Pedido #{orden.id}
                    </h2>

                    <Badge bg="warning" text="dark">
                        {orden.estadoNombre}
                    </Badge>
                </div>

                <p>
                    <strong>Cliente: </strong>
                    {orden.cliente}
                </p>

                <Table responsive className="align-middle">
                    <thead>
                        <tr>
                            <th>Producto</th>
                            <th>Talla</th>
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
                                Total del pedido
                            </th>

                            <th>
                                {formatPrice(orden.total)}
                            </th>
                        </tr>
                    </tfoot>
                </Table>
            </Card>

            <Alert variant="secondary">
                Tu pedido ha sido registrado correctamente.
                Se encuentra pendiente de pago.
            </Alert>

            <div className="d-flex flex-wrap justify-content-center gap-3">
                <Button
                    as={Link}
                    to="/tienda"
                    variant="dark"
                >
                    Seguir comprando
                </Button>

                <Button
                    as={Link}
                    to="/cuenta"
                    variant="outline-secondary"
                >
                    Mi cuenta
                </Button>
            </div>
        </Container>
    );
}