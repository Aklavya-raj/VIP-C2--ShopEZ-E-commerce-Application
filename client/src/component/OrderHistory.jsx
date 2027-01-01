import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../utils/api';
import { rupees } from '../utils/shop';
import { Empty, Loading } from './ui';

// A parcel that drops, closes its flaps and gets taped.
const Parcel = () => (
  <svg className="parcel" viewBox="0 0 120 120" aria-hidden="true">
    <g className="parcel-box">
      <path className="flap flap-l" d="M20 48h40v-8H26z" />
      <path className="flap flap-r" d="M100 48H60v-8h34z" />
      <rect x="20" y="48" width="80" height="56" rx="3" />
      <rect className="tape" x="54" y="40" width="12" height="34" />
    </g>
  </svg>
);

const OrderHistory = () => {
  const { state } = useLocation();
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('loading');

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      const { data } = await api.get('/orders/myorders');
      setOrders([...data].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  return (
    <main className="page page-narrow">
      {state?.placed && (
        <div className="placed" role="status">
          <Parcel />
          <div><h2>Order placed</h2><p>We’re packing it now. You’ll pay in cash when it arrives.</p></div>
        </div>
      )}
      <div className="page-head"><h1>Your orders</h1></div>

      {status === 'loading' ? <Loading>Loading your orders</Loading>
        : status === 'error' ? (
          <Empty title="Your orders didn’t load" action={<button type="button" className="btn" onClick={load}>Try again</button>}>We couldn’t reach the server. Check your connection, then try again.</Empty>
        ) : orders.length === 0 ? (
          <Empty title="No orders yet" action={<Link className="btn" to="/">Browse the store</Link>}>Anything you order will be listed here with its delivery status.</Empty>
        ) : (
          <ol className="orders">
            {orders.map((order) => (
              <li key={order._id} className="order">
                <div className="order-head">
                  <div>
                    <h2>{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</h2>
                    <span className="muted">Order {order._id.slice(-10).toUpperCase()}</span>
                  </div>
                  <span className={`status ${order.isDelivered ? 'is-done' : ''}`}>{order.isDelivered ? 'Delivered' : 'Processing'}</span>
                </div>
                <ul>
                  {order.orderItems.map((item, i) => (
                    <li key={i} className="order-item">
                      <Link to={`/product/${item.product}`} className="thumb thumb-sm" tabIndex={-1} aria-hidden="true"><img src={item.image} alt="" /></Link>
                      <Link to={`/product/${item.product}`}>{item.name}</Link>
                      <span className="muted num">{item.qty} × {rupees(item.price)}</span>
                      <span className="num">{rupees(item.qty * item.price)}</span>
                    </li>
                  ))}
                </ul>
                <p className="order-total"><span>Total</span><strong className="num">{rupees(order.totalPrice)}</strong></p>
              </li>
            ))}
          </ol>
        )}
    </main>
  );
};

export default OrderHistory;
