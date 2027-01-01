import React from 'react';
import { fieldColor, useProducts } from '../utils/shop';
import Belt from './Belt';
import { Logo } from './ui';

const AuthLayout = ({ title, children }) => {
  const { products } = useProducts();
  // Spread the picks across the catalogue so the belt shows more than one aisle.
  const step = Math.max(1, Math.floor(products.length / 15));
  const picks = products.filter((_, i) => i % step === 0);
  return (
    <main className="auth">
      <div className="auth-stage" style={{ '--field': fieldColor('') }}>
        <Logo />
        <Belt products={picks} linked={false} />
      </div>
      <div className="auth-panel">
        <div className="auth-form"><h1>{title}</h1>{children}</div>
      </div>
    </main>
  );
};

export default AuthLayout;
