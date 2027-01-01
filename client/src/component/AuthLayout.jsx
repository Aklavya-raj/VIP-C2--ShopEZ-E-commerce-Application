import React, { useMemo } from 'react';
import { interleave, useProducts } from '../utils/shop';
import Belt, { useWindowProducts } from './Belt';
import { Logo } from './ui';

const AuthLayout = ({ title, children }) => {
  const { products } = useProducts();
  const candidates = useMemo(() => interleave(products).filter((p) => p.countInStock > 0 && p.image).slice(0, 12), [products]);
  const picks = useWindowProducts(candidates);
  return (
    <main className="auth">
      <div className="auth-stage">
        <Logo />
        {picks.length > 0 && <Belt products={picks} linked={false} />}
      </div>
      <div className="auth-form"><h1>{title}</h1>{children}</div>
    </main>
  );
};

export default AuthLayout;
