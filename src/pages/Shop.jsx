import { useEffect, useMemo, useState } from 'react';
import { Alert, Container, Form, Spinner } from 'react-bootstrap';
import { useSearchParams } from 'react-router-dom';
import { CATEGORIAS } from '../config';
import { getProductos } from '../services/productService';
import ProductGrid from '../components/shop/ProductGrid';

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const categoria = params.get('categoria') ?? 'Todas';
  const [busqueda, setBusqueda] = useState('');
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getProductos()
      .then(setProductos)
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false));
  }, []);

  const visibles = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return productos.filter(
      (p) => (categoria === 'Todas' || p.categoria === categoria) && p.nombre.toLowerCase().includes(texto),
    );
  }, [productos, categoria, busqueda]);

  const elegirCategoria = (nueva) => {
    if (nueva === 'Todas') setParams({});
    else setParams({ categoria: nueva });
  };

  return (
    <Container className="section">
      <h1 className="section-title">{categoria === 'Todas' ? 'Toda la tienda' : categoria}</h1>

      <div className="filter-bar">
        {['Todas', ...CATEGORIAS].map((nombre) => (
          <button
            key={nombre}
            type="button"
            className={`filter-pill ${categoria === nombre ? 'active' : ''}`}
            aria-pressed={categoria === nombre}
            onClick={() => elegirCategoria(nombre)}
          >
            {nombre}
          </button>
        ))}
        <Form.Control
          type="search"
          placeholder="Buscar producto"
          aria-label="Buscar producto"
          className="filter-search"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </div>

      {cargando && <div className="text-center py-5"><Spinner animation="border" role="status" /></div>}
      {error && <Alert variant="danger">{error}</Alert>}
      {!cargando && !error && <ProductGrid productos={visibles} />}
    </Container>
  );
}
