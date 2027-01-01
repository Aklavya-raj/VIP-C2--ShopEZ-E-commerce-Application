import React from 'react';
import { rupees, salePrice } from '../utils/shop';
import { RollingPrice } from './ui';

export const totals = (cart) => {
  const total = cart.reduce((n, l) => n + l.qty * salePrice(l.product), 0);
  const full = cart.reduce((n, l) => n + l.qty * l.product.price, 0);
  return { total, full, saved: full - total };
};

// The bill, shaped like a till receipt.
const Summary = ({ cart, showItems, children }) => {
  const { total, full, saved } = totals(cart);
  return (
    <aside className="receipt-wrap" aria-label="Order summary">
      <div className="receipt">
        <h2>Order summary</h2>
        {showItems && (
          <ul className="receipt-items">
            {cart.map(({ product, qty }) => (
              <li key={product._id}>
                <img src={product.image} alt="" />
                <span>{product.name}{qty > 1 && <em> × {qty}</em>}</span>
                <span className="num">{rupees(salePrice(product) * qty)}</span>
              </li>
            ))}
          </ul>
        )}
        <dl>
          <div><dt>Items</dt><dd><RollingPrice value={full} /></dd></div>
          {saved > 0 && <div className="save-row"><dt>Discount</dt><dd>−<RollingPrice value={saved} /></dd></div>}
          <div><dt>Delivery</dt><dd>Free</dd></div>
          <div className="receipt-total"><dt>Total</dt><dd><RollingPrice value={total} /></dd></div>
        </dl>
        {children}
      </div>
    </aside>
  );
};

export default Summary;
