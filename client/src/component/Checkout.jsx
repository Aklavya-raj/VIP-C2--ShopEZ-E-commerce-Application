import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useCart } from '../context/CartContext';
import { rupees, salePrice } from '../utils/shop';
import Summary, { totals } from './Summary';
import { Empty, Field, Loading } from './ui';

const Checkout = () => {
  const navigate = useNavigate();
  const { cart, status, clear, refresh } = useCart();
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');
  const [address, setAddress] = useState({ address: '', city: '', postalCode: '', country: '' });

  if (status === 'loading' && !placing) return <Loading>Loading your order</Loading>;
  if (status === 'error') return (
    <main className="page"><Empty title="Your order didn’t load" action={<button type="button" className="btn" onClick={refresh}>Try again</button>}>We couldn’t reach the server. Check your connection, then try again.</Empty></main>
  );
  if (cart.length === 0 && !placing) return <Navigate to="/cart" replace />;

  const { total } = totals(cart);
  const field = (key) => ({
    id: key, required: true, value: address[key],
    onChange: (e) => setAddress({ ...address, [key]: e.target.value }),
  });

  const placeOrder = async (e) => {
    e.preventDefault();
    setPlacing(true);
    setError('');
    try {
      await api.post('/orders', {
        orderItems: cart.map(({ product, qty }) => ({
          name: product.name, qty, image: product.image, price: salePrice(product), product: product._id,
        })),
        shippingAddress: address,
        paymentMethod: 'Cash On Delivery',
        itemsPrice: total, taxPrice: 0, shippingPrice: 0, totalPrice: total,
      });
    } catch {
      setError('Your order wasn’t placed. Check your connection and try again.');
      setPlacing(false);
      return;
    }
    // The order exists now, so a failed cart clear must not invite a second one.
    try { await clear(); } catch { /* cart stays as it was */ }
    navigate('/orders', { state: { placed: true }, replace: true });
  };

  return (
    <main className="page">
      <div className="page-head"><h1>Checkout</h1></div>
      <div className="split">
        <form className="form" onSubmit={placeOrder}>
          <h2>Where should we deliver?</h2>
          <Field label="Street address" autoComplete="street-address" {...field('address')} />
          <div className="field-row">
            <Field label="City" autoComplete="address-level2" {...field('city')} />
            <Field label="Postal code" autoComplete="postal-code" {...field('postalCode')} />
          </div>
          <Field label="Country" autoComplete="country-name" {...field('country')} />
          <h2>How you’ll pay</h2>
          <p className="pay"><strong>Cash on delivery</strong><span>Have {rupees(total)} ready when your order arrives.</span></p>
          {error && <p className="alert alert-error" role="alert">{error}</p>}
          <button type="submit" className="btn btn-lg btn-block" disabled={placing}>{placing ? 'Placing order…' : 'Place order'}</button>
        </form>
        <Summary cart={cart} showItems><Link className="link receipt-more" to="/cart">Edit cart</Link></Summary>
      </div>
    </main>
  );
};

export default Checkout;
