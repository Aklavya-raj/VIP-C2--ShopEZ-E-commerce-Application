import React from 'react';

const ring = (n, fn) => Array.from({ length: n }, (_, i) => fn((i / n) * Math.PI * 2, i));
const f = (n) => n.toFixed(2);
const star = (points, inner) => ring(points * 2, (a, i) => {
  const r = i % 2 ? inner : 50;
  return `${f(50 + r * Math.sin(a))},${f(50 - r * Math.cos(a))}`;
}).join(' ');
const petals = (n, dist, r) => (
  <>
    {ring(n, (a, i) => <circle key={i} cx={f(50 + dist * Math.sin(a))} cy={f(50 - dist * Math.cos(a))} r={r} />)}
    <circle cx="50" cy="50" r={dist} />
  </>
);

// One bold shape per category: its badge everywhere in the shop.
const SHAPES = {
  groceries: petals(10, 38, 12),
  beauty: petals(4, 24, 25),
  skincare: petals(4, 24, 25),
  fragrances: <path d="M50 0C64 22 90 38 90 62a40 38 0 0 1-80 0C10 38 36 22 50 0Z" />,
  furniture: <path d="M6 100V48a44 44 0 0 1 88 0v52H66V50a16 16 0 0 0-32 0v50Z" />,
  'home-decoration': <polygon points={star(12, 35)} />,
  'kitchen-accessories': <path d="M50 50V0a50 50 0 0 1 50 50H50v50A50 50 0 0 1 0 50h50ZM0 0h50v50A50 50 0 0 1 0 0Zm100 100H50V50a50 50 0 0 1 50 50Z" />,
  burst: <polygon points={star(20, 42)} />,
};

const Shape = ({ name, className = '' }) => (
  <svg className={`shape ${className}`} viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">
    {SHAPES[name?.toLowerCase()] || <circle cx="50" cy="50" r="50" />}
  </svg>
);

export default Shape;
