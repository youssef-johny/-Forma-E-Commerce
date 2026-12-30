import { Link } from 'react-router-dom';
import { Plus, ArrowUpRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { money } from '../utils/format';
import { ProductImage } from './ProductImage';

export function ProductCard({ product }) {
  const { add } = useCart();
  return <article className="product-card">
    <Link to={'/products/' + product.id} className="card-image-link" aria-label={'View ' + product.name}>
      <ProductImage product={product} />
      <span className="image-arrow"><ArrowUpRight size={17} /></span>
    </Link>
    <div className="card-info">
      <div className="card-eyebrow">PRODUCT <span>·</span> {String(product.id).padStart(3, '0')}</div>
      <Link className="product-name" to={'/products/' + product.id}>{product.name}</Link>
      <div className="card-bottom"><strong>{money(product.price)}</strong>
        <button className="add-button" onClick={() => add(product)} disabled={product.isActive === false}
          aria-label={'Add ' + product.name + ' to cart'}><Plus size={19} /></button>
      </div>
    </div>
  </article>;
}
