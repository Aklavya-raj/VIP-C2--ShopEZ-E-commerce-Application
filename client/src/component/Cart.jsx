import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { fieldColor, prefersReducedMotion, rupees, salePrice } from '../utils/shop';
import Summary from './Summary';
import { Empty, Loading, Stepper } from './ui';

const CartLine = ({ line: { product, qty } }) => {
  const { setQty, remove } = useCart();
  const [busy, setBusy] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const price = salePrice(product);

  const change = async (next) => { setBusy(true); await setQty(product._id, next); setBusy(false); };
  const handleRemove = async () => {
    setLeaving(true);
    if (!prefersReducedMotion()) await new Promise((r) => setTimeout(r, 260));
    await remove(product._id);
    setLeaving(false); // only still mounted if removing failed
  };

  return (
    <li className={`line-wrap ${leaving ? 'is-leaving' : ''}`}>
      <div className="line">
        <Link to={`/product/${product._id}`} className="thumb" style={{ '--field': fieldColor(product.category) }} tabIndex={-1} aria-hidden="true">
          <img src={product.image} alt="" />
        </Link>
        <div className="line-info">
          <Link to={`/product/${product._id}`}>{product.name}</Link>
          <span className="muted num">{rupees(price)} each</span>
          <div className="line-actions">
            <Stepper value={qty} max={product.countInStock} onChange={change} disabled={busy || leaving} label={product.name} />
            <button type="button" className="link" onClick={handleRemove} disabled={leaving} aria-label={`Remove ${product.name}`}>Remove</button>
          </div>
        </div>
        <div className="line-price num">{rupees(price * qty)}{price < product.price && <s>{rupees(product.price * qty)}</s>}</div>
      </div>
    </li>
  );
};

const Cart = () => {
  const { cart, count, status, refresh } = useCart();

  if (status === 'loading' && cart.length === 0) return <Loading>Loading your cart</Loading>;
  if (status === 'error' && cart.length === 0) return (
    <main className="page"><Empty title="Your cart didn’t load" action={<button type="button" className="btn" onClick={refresh}>Try again</button>}>We couldn’t reach the server. Check your connection, then try again.</Empty></main>
  );
  if (cart.length === 0) return (
    <main className="page"><Empty title="Your cart is empty" action={<Link className="btn" to="/">Browse the store</Link>}>Tap the plus on any product to add it here.</Empty></main>
  );

  return (
    <main className="page">
      <div className="page-head"><h1>Your cart</h1><p>{count} {count === 1 ? 'item' : 'items'}</p></div>
      <div className="split">
        <ul className="lines">{cart.map((line) => <CartLine key={line.product._id} line={line} />)}</ul>
        <Summary cart={cart}>
          <Link className="btn btn-lg btn-block" to="/checkout">Go to checkout</Link>
          <Link className="link receipt-more" to="/">Keep shopping</Link>
        </Summary>
      </div>
    </main>
  );
};

export default Cart;
