import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);
function readCart() {
  try {
    const data = JSON.parse(localStorage.getItem('forma-cart') || '[]');
    return Array.isArray(data) ? data.filter(x => Number.isInteger(x.id) && x.id > 0 &&
      typeof x.name === 'string' && Number.isFinite(x.price) && x.price >= 0 &&
      Number.isInteger(x.quantity) && x.quantity > 0 && x.quantity <= 10000) : [];
  } catch { return []; }
}
export function CartProvider({ children }) {
  const [lines, setLines] = useState(readCart);
  const [notice, setNotice] = useState('');
  useEffect(() => {
    try { localStorage.setItem('forma-cart', JSON.stringify(lines)); } catch { /* storage unavailable */ }
  }, [lines]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 2800);
    return () => clearTimeout(timer);
  }, [notice]);
  const value = useMemo(() => ({
    lines, notice,
    count: lines.reduce((sum, x) => sum + x.quantity, 0),
    total: lines.reduce((sum, x) => sum + Math.round(x.price * 100) * x.quantity, 0) / 100,
    add(product, quantity = 1) {
      setLines(old => {
        const existing = old.find(x => x.id === product.id);
        return existing ? old.map(x => x.id === product.id ? { ...x, quantity: Math.min(10000, x.quantity + quantity) } : x)
          : [...old, { id: product.id, name: product.name, price: Number(product.price), quantity }];
      });
      setNotice('Added to your cart');
    },
    update(id, quantity) {
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10000) return;
      setLines(old => old.map(x => x.id === id ? { ...x, quantity } : x));
    },
    remove(id) { setLines(old => old.filter(x => x.id !== id)); }
  }), [lines, notice]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
export const useCart = () => useContext(CartContext);
