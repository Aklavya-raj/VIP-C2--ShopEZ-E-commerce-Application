import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import api from '../utils/api';
import { useAuth } from './AuthContext';

const CartContext = createContext();

// A cart line can outlive its product; drop those rather than crash on them.
const clean = (lines) => lines.filter((l) => l.product);

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState([]);
  const [status, setStatus] = useState('loading');
  const [notice, setNotice] = useState(null);
  const timer = useRef();
  const userId = user?._id;

  const notify = useCallback((text, tone = 'ok') => {
    clearTimeout(timer.current);
    setNotice({ text, tone });
    timer.current = setTimeout(() => setNotice(null), 3000);
  }, []);

  const refresh = useCallback(async () => {
    setStatus('loading');
    try {
      const { data } = await api.get('/cart');
      setCart(clean(data));
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    setCart([]);
    if (userId) refresh();
  }, [userId, refresh]);

  const qtyOf = (id) => cart.find((l) => l.product._id === id)?.qty || 0;

  // The API stores the quantity it is sent, so always send the new total.
  const setQty = async (productId, qty) => {
    try {
      const { data } = await api.post('/cart', { productId, qty });
      setCart(clean(data));
      return true;
    } catch {
      notify('Your cart didn’t update. Check your connection and try again.', 'error');
      return false;
    }
  };

  const add = async (product, qty = 1) => {
    const current = qtyOf(product._id);
    const next = Math.min(product.countInStock, current + qty);
    if (next === current) {
      notify(`All ${product.countInStock} in stock are already in your cart.`, 'error');
      return false;
    }
    const ok = await setQty(product._id, next);
    if (ok) notify(`${product.name} added to cart`);
    return ok;
  };

  const remove = async (productId) => {
    try {
      const { data } = await api.delete(`/cart/${productId}`);
      setCart(clean(data));
    } catch {
      notify('That item wasn’t removed. Check your connection and try again.', 'error');
    }
  };

  const clear = async () => {
    await api.delete('/cart');
    setCart([]);
  };

  const count = cart.reduce((n, l) => n + l.qty, 0);

  return (
    <CartContext.Provider value={{ cart, status, count, qtyOf, add, setQty, remove, clear, refresh }}>
      {children}
      <div className="notice-region" role="status">
        {notice && <div key={notice.text} className={`notice notice-${notice.tone}`}>{notice.text}</div>}
      </div>
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
