import React from 'react';
import { rupees, salePrice } from '../utils/shop';
import { Photo, RollingPrice } from './ui';

export const totals = (cart) => {
  const total = cart.reduce((n, l) => n + l.qty * salePrice(l.product), 0);
  const full = cart.reduce((n, l) => n + l.qty * l.product.price, 0);
  return { total, full, saved: full - total };
};

// Receipt parts, shared by the cart, checkout and past orders.
export const ReceiptItems = ({ items }) => (
  <ul className="receipt-items">
    {items.map(({ key, name, image, category, qty, price, to: Name }) => (
      <li key={key}>
        <Photo src={image} category={category} />
        <span className="receipt-name">{Name || name}<small className="num">{qty} × {rupees(price)}</small></span>
        <span className="num">{rupees(price * qty)}</span>
      </li>
    ))}
  </ul>
);

export const ReceiptDue = ({ label, children }) => (
  <p className="receipt-due"><span>{label}</span><strong className="num">{children}</strong></p>
);

const Summary = ({ cart, showItems, children }) => {
  const { total, full, saved } = totals(cart);
  const count = cart.reduce((n, l) => n + l.qty, 0);
  return (
    <aside className="receipt-wrap" aria-label="Order summary">
      <div className="receipt">
        <h2>Order summary</h2>
        {showItems && <ReceiptItems items={cart.map(({ product: p, qty }) => ({ key: p._id, name: p.name, image: p.image, category: p.category, qty, price: salePrice(p) }))} />}
        <dl>
          <div><dt>{count} {count === 1 ? 'item' : 'items'}{saved > 0 && ' at full price'}</dt><dd><RollingPrice value={full} /></dd></div>
          {saved > 0 && <div className="save"><dt>Discount</dt><dd className="num">−<RollingPrice value={saved} /></dd></div>}
          <div><dt>Delivery</dt><dd>Free</dd></div>
        </dl>
        <ReceiptDue label="Due on delivery, in cash"><RollingPrice value={total} /></ReceiptDue>
        {children}
      </div>
    </aside>
  );
};

export default Summary;
