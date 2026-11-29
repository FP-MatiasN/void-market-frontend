import { useEffect, useState } from 'react';
import {
    Alert,
    Button,
    Col,
    Container,
    Form,
    Row,
    Spinner
} from 'react-bootstrap';
import { Link, useParams } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { getProducto } from '../services/productService';
import { formatPrice } from '../utils/formatPrice';

export default function ProductDetail() {
    const { id } = useParams();

    return <DetalleProducto key={id} id={id} />;
}

function DetalleProducto({ id }) {
    const { cart, addToCart } = useCart();

    const [producto, setProducto] = useState(null);
    const [error, setError] = useState('');
    const [talla, setTalla] = useState('');
    const [cantidad, setCantidad] = useState(1);
    const [agregado, setAgregado] = useState(false);

    useEffect(() => {
        let activo = true;

        getProducto(id)
            .then((p) => {
                if (!activo) return;

                setProducto(p);

                const disponible = p.tallas.find(
                    (t) => p.stockPorTalla[t] > 0
                );

                setTalla(disponible ?? '');
            })
            .catch((e) => {
                if (activo) setError(e.message);
            });

        return () => {
            activo = false;
        };
    }, [id]);

    if (error) {
        return (
            <Container className="section">
                <Alert variant="danger">{error}</Alert>
                <Link to="/tienda">Volver a la tienda</Link>
            </Container>
        );
    }

    if (!producto) {
        return (
            <div className="text-center py-5">
                <Spinner animation="border" role="status" />
            </div>
        );
    }

    const stockTalla = producto.stockPorTalla[talla] ?? 0;

    const cantidadEnCarrito = cart.find(
        (linea) => linea.key === `${producto.id}-${talla}`
    )?.cantidad ?? 0;

    const disponible = Math.max(0, stockTalla - cantidadEnCarrito);

    const agotado = producto.stock === 0;

    const seleccionarTalla = (nuevaTalla) => {
        setTalla(nuevaTalla);
        setCantidad(1);
        setAgregado(false);
    };

    const agregar = () => {
        if (disponible <= 0 || !talla) return;

        addToCart(
            producto,
            talla,
            Math.min(cantidad, disponible)
        );

        setAgregado(true);
        setCantidad(1);
    };

    return (
        <Container className="section">
            <Row className="gy-4">
                <Col md={6}>
                    <img
                        src={producto.imagen}
                        alt={producto.nombre}
                        className="detail-image"
                    />
                </Col>

                <Col md={6}>
                    <p className="text-muted text-uppercase small mb-1">
                        {producto.categoria} / {producto.subcategoria}
                    </p>

                    <h1 className="detail-title">
                        {producto.nombre}
                    </h1>

                    <p className="detail-price">
                        {formatPrice(producto.precio)}
                    </p>

                    <p>{producto.descripcion}</p>

                    {agotado ? (
                        <Alert variant="secondary">
                            Producto agotado
                        </Alert>
                    ) : (
                        <>
                            <Form.Group className="mb-3">
                                <Form.Label>Talla</Form.Label>

                                <div className="d-flex gap-2 flex-wrap">
                                    {producto.tallas.map((t) => (
                                        <button
                                            key={t}
                                            type="button"
                                            className={`size-pill ${talla === t ? 'active' : ''}`}
                                            aria-pressed={talla === t}
                                            disabled={producto.stockPorTalla[t] === 0}
                                            onClick={() => seleccionarTalla(t)}
                                            style={{
                                                opacity: producto.stockPorTalla[t] === 0 ? 0.35 : 1,
                                                textDecoration: producto.stockPorTalla[t] === 0
                                                    ? 'line-through'
                                                    : 'none'
                                            }}
                                        >
                                            {t}
                                        </button>
                                    ))}
                                </div>
                            </Form.Group>

                            <Form.Group
                                className="mb-3"
                                style={{ maxWidth: 160 }}
                            >
                                <Form.Label htmlFor="cantidad">
                                    Cantidad
                                </Form.Label>

                                <Form.Control
                                    id="cantidad"
                                    type="number"
                                    min={disponible > 0 ? 1 : 0}
                                    max={disponible}
                                    value={disponible > 0 ? Math.min(cantidad, disponible) : 0}
                                    disabled={disponible === 0}
                                    onChange={(e) => {
                                        setCantidad(
                                            Math.max(
                                                1,
                                                Math.min(
                                                    Math.trunc(Number(e.target.value)) || 1,
                                                    disponible
                                                )
                                            )
                                        );
                                        setAgregado(false);
                                    }}
                                />

                                <Form.Text>
                                    {disponible} disponibles para agregar
                                </Form.Text>
                            </Form.Group>

                            {cantidadEnCarrito > 0 && (
                                <p className="small text-muted">
                                    {cantidadEnCarrito} unidades de esta talla en tu carrito.
                                </p>
                            )}

                            <Button
                                variant="dark"
                                size="lg"
                                className="w-100"
                                onClick={agregar}
                                disabled={disponible === 0 || !talla}
                            >
                                {disponible === 0
                                    ? 'Sin más unidades disponibles'
                                    : 'Agregar al carrito'}
                            </Button>

                            {agregado && (
                                <Alert
                                    variant="success"
                                    className="mt-3 mb-0"
                                >
                                    Agregado al carrito.{' '}
                                    <Link to="/carrito">
                                        Ver carrito
                                    </Link>
                                </Alert>
                            )}
                        </>
                    )}
                </Col>
            </Row>
        </Container>
    );
}