import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { Search, ShoppingBag, Menu, X, ArrowUpRight } from 'lucide-react';
import { Brand } from '../components/Brand';
import { useCart } from '../context/CartContext';

export function StoreLayout() {
  const { count, notice } = useCart();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  function submit(e) {
    e.preventDefault();
    navigate('/products' + (search.trim() ? '?search=' + encodeURIComponent(search.trim()) : ''));
    setMenu(false);
  }
  return <>
    <div className="announcement"><span className="announcement-star">✳</span> The Forma storefront <span className="announcement-divider">/</span> Explore the collection</div>
    <header className="site-header">
      <div className="header-inner">
        <Brand />
        <nav className={'main-nav ' + (menu ? 'nav-open' : '')} aria-label="Main navigation">
          <NavLink to="/products" onClick={() => setMenu(false)}>Shop all</NavLink>
          <NavLink to="/categories" onClick={() => setMenu(false)}>Categories</NavLink>
          {menu && <form className="mobile-search" onSubmit={submit}>
            <input aria-label="Search products" placeholder="Search products" value={search} onChange={e => setSearch(e.target.value)} />
            <button aria-label="Search"><Search size={19} /></button>
          </form>}
        </nav>
        <div className="header-actions">
          <form className="header-search" onSubmit={submit}>
            <Search size={18} /><input aria-label="Search products" placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} />
            <button type="submit" aria-label="Submit search"><ArrowUpRight size={16} /></button>
          </form>
          <Link className="cart-link" to="/cart" aria-label={'Cart, ' + count + ' items'}><ShoppingBag size={21} /><span>{count}</span></Link>
          <button className="menu-toggle" aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</button>
        </div>
      </div>
    </header>
    <main key={location.pathname} className="main-content"><Outlet /></main>
    <footer className="site-footer"><div className="footer-inner">
      <div><Brand light /><p>A considered space to explore the catalog.</p></div>
      <div className="footer-links"><Link to="/products">Shop all</Link><Link to="/categories">Categories</Link><Link to="/cart">Your cart</Link></div>
      <span className="footer-credit">Forma storefront</span>
    </div></footer>
    {notice && <div className="toast" role="status">{notice}</div>}
  </>;
}
