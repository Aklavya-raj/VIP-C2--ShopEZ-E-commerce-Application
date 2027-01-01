import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import api from './api';

export const rupees = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;

export const salePrice = (p) =>
  p.discountPercentage > 0 ? Math.round(p.price - (p.price * p.discountPercentage) / 100) : p.price;

export const categoryLabel = (c = '') => {
  const s = c.replace(/-/g, ' ');
  return s.charAt(0).toUpperCase() + s.slice(1);
};

// Every category owns a flat colour (field) and a strong partner (pop) for its shape.
const COLORS = {
  groceries: ['#B5DF74', '#2F9E44'],
  'kitchen-accessories': ['#8CCBF5', '#2F6BFF'],
  beauty: ['#FFA3BE', '#F0346E'],
  skincare: ['#FFA3BE', '#F0346E'],
  fragrances: ['#C9B6FA', '#7A4DF0'],
  furniture: ['#FFB08A', '#F4511E'],
  'home-decoration': ['#7EDCC6', '#0E9C86'],
};
export const colors = (category) => {
  const [field, pop] = !category ? ['#FFC22E', '#FF6B35'] : COLORS[category.toLowerCase()] || ['#B8C7F9', '#4560E6'];
  return { '--field': field, '--pop': pop };
};

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// The biggest discount that can actually be bought.
export const biggestDeal = (products) => products
  .filter((p) => p.countInStock > 0 && p.discountPercentage >= 1)
  .reduce((best, p) => (!best || p.discountPercentage > best.discountPercentage ? p : best), null);

// Deals products out one category at a time, so every aisle shows up early.
export const interleave = (products) => {
  const aisles = [...products.reduce((m, p) => m.set(p.category, [...(m.get(p.category) || []), p]), new Map()).values()];
  const longest = Math.max(0, ...aisles.map((a) => a.length));
  return Array.from({ length: longest }, (_, i) => aisles.map((a) => a[i])).flat().filter(Boolean);
};

// Product list, cached so returning to the store is instant.
let cache = null;
export const cachedProduct = (id) => cache?.find((p) => p._id === id) || null;

export const useProducts = () => {
  const [products, setProducts] = useState(cache || []);
  const [status, setStatus] = useState(cache ? 'ready' : 'loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    api.get('/products')
      .then(({ data }) => {
        cache = data;
        if (live) { setProducts(data); setStatus('ready'); }
      })
      .catch(() => { if (live && !cache) setStatus('error'); });
    return () => { live = false; };
  }, [attempt]);

  const retry = () => { setStatus('loading'); setAttempt((a) => a + 1); };
  return { products, status, retry };
};

// Opens a product by morphing the clicked photo into the one on its page.
export const useOpenProduct = () => {
  const navigate = useNavigate();
  return (e, id) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
    if (!document.startViewTransition || prefersReducedMotion()) return;
    e.preventDefault();
    const img = e.currentTarget.querySelector('img');
    if (img) img.style.viewTransitionName = 'product-photo';
    document.startViewTransition(() => flushSync(() => navigate(`/product/${id}`)));
  };
};

// Throws a copy of a product photo into the cart icon.
export const flyToCart = (img) => {
  const target = document.querySelector('[data-cart-target]');
  if (!img || !target || prefersReducedMotion()) return;
  const from = img.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  const ghost = img.cloneNode();
  ghost.alt = '';
  ghost.className = 'fly-ghost';
  Object.assign(ghost.style, {
    left: `${from.left}px`, top: `${from.top}px`,
    width: `${from.width}px`, height: `${from.height}px`, viewTransitionName: 'none',
  });
  document.body.appendChild(ghost);
  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  const lift = Math.min(0, dy) - 70;
  ghost.animate([
    { transform: 'translate(0,0) scale(1)', easing: 'cubic-bezier(.3,0,.6,1)' },
    { transform: `translate(${dx * 0.45}px, ${lift}px) scale(.6) rotate(-10deg)`, offset: 0.5, easing: 'cubic-bezier(.4,0,.8,.6)' },
    { transform: `translate(${dx}px, ${dy}px) scale(.08) rotate(14deg)` },
  ], { duration: 650 }).finished.finally(() => ghost.remove());
};
