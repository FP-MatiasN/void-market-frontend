import { useEffect, useState } from 'react';
import { Accordion, Col, Container, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { getProductos } from '../services/productService';
import ProductGrid from '../components/shop/ProductGrid';

const categorias = [
    {
        nombre: 'Ropa',
        descripcion: 'Viste tu lado más auténtico.',
        imagen: 'https://i.ibb.co/84rfS0TW/Sudadera-CTRL-CHAOS-con-m-scara-samur-i.png'
    },
    {
        nombre: 'Accesorios',
        descripcion: 'El carácter está en los detalles.',
        imagen: 'https://i.ibb.co/KpYxBFXQ/Choker-g-tico-con-coraz-n-carmes.png'
    },
    {
        nombre: 'Calzado',
        descripcion: 'Deja tu huella en cada paso.',
        imagen: 'https://i.ibb.co/fzGdwkGp/Botines-g-tico-rom-nticos-con-rosas-y-corazones.png'
    }
];

export default function Home() {

    const [novedades, setNovedades] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {

        let activo = true;

        getProductos()
            .then(lista => {
                if (activo) {
                    setNovedades(lista.slice(0, 6));
                }
            })
            .catch(() => {
                if (activo) {
                    setError(true);
                }
            })
            .finally(() => {
                if (activo) {
                    setCargando(false);
                }
            });

        return () => {
            activo = false;
        };

    }, []);

    return (
        <>

            <section className="cc-hero">

                <div className="cc-hero-image">

                    <img
                        src="https://i.ibb.co/hJPZYb5b/hero-ctrlchaos.webp"
                        alt=""
                        fetchPriority="high"
                    />

                </div>

                <div className="cc-hero-particles" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                    <span />
                    <span />
                    <span />
                </div>

                <div className="cc-hero-content">

                    <p className="cc-hero-kicker">
                        Nueva colección
                    </p>

                    <h1 className="cc-hero-title">
                        CTRL<span>/</span>CHAOS
                    </h1>

                    <p className="cc-hero-subtitle">
                        Moda alternativa · Gamer · Urbana
                    </p>

                    <div className="cc-ornament" aria-hidden="true">
                        <span />
                        <i>✦</i>
                        <span />
                    </div>

                    <p className="cc-hero-description">
                        Ropa, accesorios y calzado que combinan
                        estilo, cultura y tu lado más auténtico.
                    </p>

                    <Link
                        to="/tienda"
                        className="cc-hero-button"
                    >
                        Explorar catálogo
                        <span aria-hidden="true">→</span>
                    </Link>

                </div>

            </section>

            <Container fluid className="section cc-home-section">

                <div className="cc-section-heading">
                    <span aria-hidden="true" />
                    <h2>Categorías</h2>
                    <span aria-hidden="true" />
                </div>

                <Row className="g-3">

                    {categorias.map(categoria => (

                        <Col
                            key={categoria.nombre}
                            xs={12}
                            md={4}
                        >

                            <Link
                                to={`/tienda?categoria=${encodeURIComponent(categoria.nombre)}`}
                                className="cc-category-card"
                            >

                                <img
                                    src={categoria.imagen}
                                    alt=""
                                    loading="lazy"
                                    className="cc-category-image"
                                />

                                <div className="cc-category-content">

                                    <h3>{categoria.nombre}</h3>

                                    <p>{categoria.descripcion}</p>

                                    <span className="cc-category-arrow">
                                        Explorar →
                                    </span>

                                </div>

                            </Link>

                        </Col>

                    ))}

                </Row>

            </Container>

            <Container fluid className="section cc-home-section">

                <div className="cc-section-heading">
                    <span aria-hidden="true" />
                    <h2>Nuevas llegadas</h2>
                    <span aria-hidden="true" />
                </div>

                {cargando && (

                    <div className="cc-loading" role="status">

                        <span className="cc-loading-star">✦</span>

                        <p>Cargando colección...</p>

                    </div>

                )}

                {error && (

                    <p className="text-center text-muted" role="alert">
                        No fue posible cargar los productos.
                        Inténtalo nuevamente más tarde.
                    </p>

                )}

                {!cargando && !error && novedades.length === 0 && (

                    <p className="text-center text-muted">
                        No hay productos disponibles.
                    </p>

                )}

                {!cargando && !error && novedades.length > 0 && (

                    <ProductGrid productos={novedades} />

                )}

                <div className="cc-view-all">

                    <Link
                        to="/tienda"
                        className="cc-hero-button"
                    >
                        Ver colección completa
                        <span aria-hidden="true">→</span>
                    </Link>

                </div>

            </Container>

            <section className="cc-brand-statement">

                <div className="cc-ornament" aria-hidden="true">
                    <span />
                    <i>✦</i>
                    <span />
                </div>

                <p className="cc-statement-kicker">
                    Más que una tienda
                </p>

                <h2>Tu estilo. Tus reglas.</h2>

                <p className="cc-statement-description">
                    CTRL/CHAOS nace para quienes encuentran
                    su identidad fuera de lo convencional.
                    Una expresión de libertad, carácter
                    y autenticidad.
                </p>

                <Link
                    to="/nosotros"
                    className="cc-text-link"
                >
                    Descubre nuestra identidad →
                </Link>

            </section>

            <Container fluid className="section cc-home-section">

                <div className="cc-section-heading">
                    <span aria-hidden="true" />
                    <h2>Preguntas frecuentes</h2>
                    <span aria-hidden="true" />
                </div>

                <Accordion flush>

                    <Accordion.Item eventKey="0">

                        <Accordion.Header>
                            ¿Qué productos puedo encontrar?
                        </Accordion.Header>

                        <Accordion.Body>
                            Ropa, accesorios y calzado de estilo
                            alternativo, gamer y urbano.
                        </Accordion.Body>

                    </Accordion.Item>

                    <Accordion.Item eventKey="1">

                        <Accordion.Header>
                            ¿Cómo puedo realizar una compra?
                        </Accordion.Header>

                        <Accordion.Body>
                            Explora nuestro catálogo, agrega tus
                            productos al carrito e inicia sesión
                            para realizar tu pedido.
                        </Accordion.Body>

                    </Accordion.Item>

                    <Accordion.Item eventKey="2">

                        <Accordion.Header>
                            ¿Cómo puedo contactar con CTRL/CHAOS?
                        </Accordion.Header>

                        <Accordion.Body>
                            Visita nuestra sección de contacto
                            para conocer más información sobre
                            nuestra tienda.
                        </Accordion.Body>

                    </Accordion.Item>

                </Accordion>

            </Container>

        </>
    );
}