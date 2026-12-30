import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { Quantity } from './ProductDetails';
import { money } from '../utils/format';

export function OrderSummary({ total, children }) {
  return <aside className="summary-panel"><div className="eyebrow"><span className="eyebrow-line" /> SUMMARY</div>
    <h2>Order summary</h2><div className="summary-row"><span>Subtotal</span><strong>{money(total)}</strong></div>
    <div className="summary-row summary-total"><span>Total</span><strong>{money(total)}</strong></div>{children}
  </aside>;
}
export default function Cart() {
  const { lines, total, update, remove } = useCart();
  const [confirm, setConfirm] = useState(null);
  return <div className="page-shell inner-page">
    <div className="breadcrumb"><Link to="/">Home</Link><span>/</span> Cart</div>
    <div className="page-title"><div className="eyebrow"><span className="eyebrow-line" /> YOUR BAG</div><h1>Shopping cart</h1></div>
    {!lines.length ? <div className="empty-panel"><ShoppingBag size={34} /><h2>Your cart is empty</h2><p>Explore the catalog to add your first product.</p>
      <Link className="button primary" to="/products">Explore products <ArrowRight size={18} /></Link></div> :
      <div className="cart-layout"><div className="cart-lines">{lines.map(line => <article className="cart-line" key={line.id}>
        <div><Link className="product-name" to={'/products/' + line.id}>{line.name}</Link><p>{money(line.price)} each</p>
          <Quantity value={line.quantity} onChange={q => update(line.id, q)} /></div>
        <div className="cart-line-end"><strong>{money(Math.round(line.price * 100) * line.quantity / 100)}</strong>
          {confirm === line.id ? <div className="confirm-actions"><button onClick={() => { remove(line.id); setConfirm(null); }}>Remove</button><button onClick={() => setConfirm(null)}>Cancel</button></div>
          : <button className="icon-button" aria-label={'Remove ' + line.name} onClick={() => setConfirm(line.id)}><Trash2 size={18} /></button>}</div>
      </article>)}</div><OrderSummary total={total}><Link className="button primary full" to="/checkout">Review checkout <ArrowRight size={18} /></Link></OrderSummary></div>}
  </div>;
}
