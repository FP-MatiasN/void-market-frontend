import { Link } from 'react-router-dom';
import { formatPrice } from '../../utils/formatPrice';

export default function ProductCard({ producto }) {
  const agotado = producto.stock === 0;
  const enOferta = producto.precioAnterior && producto.precioAnterior > producto.precio;

  return (
    <Link to={`/producto/${producto.id}`} className="product-card">
      <div className="product-card-image">
        <img src={producto.imagen} alt={producto.nombre} loading="lazy" />
        {agotado && <span className="product-badge">AGOTADO</span>}
        {!agotado && enOferta && <span className="product-badge sale">OFERTA</span>}
      </div>
      <h3 className="product-card-name">{producto.nombre}</h3>
      <p className="product-card-price">
        {formatPrice(producto.precio)}
        {enOferta && <s className="old-price">{formatPrice(producto.precioAnterior)}</s>}
      </p>
    </Link>
  );
}
