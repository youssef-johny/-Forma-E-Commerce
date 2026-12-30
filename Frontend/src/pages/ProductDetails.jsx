import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Minus, Plus, ShoppingBag } from 'lucide-react';
import { useRequest } from '../hooks/useRequest';
import { catalog } from '../services/catalog';
import { RequestState } from '../components/RequestState';
import { ProductImage } from '../components/ProductImage';
import { useCart } from '../context/CartContext';
import { money } from '../utils/format';

export function Quantity({ value, onChange }) {
  return <div className="quantity">
    <button aria-label="Decrease quantity" disabled={value <= 1} onClick={() => onChange(value - 1)}><Minus size={15} /></button>
    <span>{value}</span><button aria-label="Increase quantity" disabled={value >= 10000} onClick={() => onChange(value + 1)}><Plus size={15} /></button>
  </div>;
}
export default function ProductDetails() {
  const { id } = useParams();
  const result = useRequest(signal => catalog.product(id, signal), [id]);
  const { add } = useCart();
  const [quantity, setQuantity] = useState(1);
  const p = result.data;
  return <div className="page-shell inner-page">
    <div className="breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/products">Products</Link><span>/</span> Details</div>
    <RequestState loading={result.loading} error={result.error} retry={result.retry}>
      {p && <div className="detail-grid"><ProductImage product={p} eager className="detail-image" />
        <div className="detail-copy"><div className="eyebrow"><span className="eyebrow-line" /> PRODUCT {String(p.id).padStart(3, '0')}</div>
          <h1>{p.name}</h1><div className="detail-price">{money(p.price)}</div>
          <p>{p.notes || 'Explore this product from the Forma catalog.'}</p>
          <Link className="text-action" to={'/products?categoryId=' + p.categoryId}>View category</Link>
          <div className="detail-actions"><Quantity value={quantity} onChange={setQuantity} />
            <button className="button primary" disabled={p.isActive === false} onClick={() => add(p, quantity)}><ShoppingBag size={18} /> {p.isActive === false ? 'Unavailable' : 'Add to cart'}</button></div>
        </div></div>}
    </RequestState>
  </div>;
}
