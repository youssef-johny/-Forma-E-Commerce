import { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { StoreLayout } from './layouts/StoreLayout';
import Home from './pages/Home';
import './styles/main.css';

const Products = lazy(() => import('./pages/Products'));
const ProductDetails = lazy(() => import('./pages/ProductDetails'));
const Categories = lazy(() => import('./pages/Categories'));
const Cart = lazy(() => import('./pages/Cart'));
const Checkout = lazy(() => import('./pages/Checkout'));
const NotFound = lazy(() => import('./pages/NotFound'));

createRoot(document.getElementById('root')).render(
  <BrowserRouter><CartProvider><Suspense fallback={<div className="state">Loading page…</div>}>
    <Routes><Route element={<StoreLayout />}>
      <Route index element={<Home />} /><Route path="products" element={<Products />} />
      <Route path="products/:id" element={<ProductDetails />} /><Route path="categories" element={<Categories />} />
      <Route path="cart" element={<Cart />} /><Route path="checkout" element={<Checkout />} />
      <Route path="*" element={<NotFound />} />
    </Route></Routes>
  </Suspense></CartProvider></BrowserRouter>
);
