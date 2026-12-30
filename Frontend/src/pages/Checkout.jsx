import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { OrderSummary } from './Cart';
import { money } from '../utils/format';

export default function Checkout() {
  const { lines, total } = useCart();
  return <div className="page-shell inner-page">
    <div className="breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/cart">Cart</Link><span>/</span> Checkout</div>
    <div className="page-title"><div className="eyebrow"><span className="eyebrow-line" /> CHECKOUT</div><h1>Review your order</h1></div>
    {lines.length ? <div className="cart-layout"><div className="cart-lines">
      {lines.map(x => <div className="cart-line" key={x.id}><div><strong>{x.name}</strong><p>Quantity {x.quantity}</p></div>
        <strong>{money(Math.round(x.price * 100) * x.quantity / 100)}</strong></div>)}
      <div className="info-note">Order submission is unavailable in this storefront. The backend requires an authenticated account, and account integration is not included.</div>
      <Link className="text-action" to="/cart"><ArrowLeft size={17} /> Back to cart</Link></div>
      <OrderSummary total={total} /></div> : <div className="empty-panel"><h2>Your cart is empty</h2><Link className="button primary" to="/products">Browse products</Link></div>}
  </div>;
}
