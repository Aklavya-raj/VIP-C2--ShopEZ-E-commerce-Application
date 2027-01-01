import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { rupees } from '../utils/shop';
import { ReceiptDue, ReceiptItems } from './Summary';
import { Empty, LoadError, Loading } from './ui';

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

const reference = (id) => id.slice(-10).toUpperCase();

const Order = ({ order, isNew }) => {
  const { address, city, postalCode, country } = order.shippingAddress || {};
  return (
    <li className="receipt order">
      <div className="order-head">
        <div>
          <h2>{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</h2>
          <p className="muted">Order {reference(order._id)}</p>
        </div>
        <div className="order-tags">
          {isNew && <span className="status is-new">Just placed</span>}
          <span className={`status ${order.isDelivered ? 'is-done' : ''}`}>{order.isDelivered ? 'Delivered' : 'Processing'}</span>
        </div>
      </div>
      <ReceiptItems items={order.orderItems.map((item, i) => ({
        key: i, image: item.image, qty: item.qty, price: item.price,
        to: <Link to={`/product/${item.product}`}>{item.name}</Link>,
      }))} />
      <ReceiptDue label={order.isPaid || order.isDelivered ? 'Total' : 'Due on delivery, in cash'}>{rupees(order.totalPrice)}</ReceiptDue>
      {address && <p className="order-to muted">{order.isDelivered ? 'Delivered to' : 'Delivering to'} {[address, city, postalCode, country].filter(Boolean).join(', ')}</p>}
    </li>
  );
};

const OrderHistory = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [placed] = useState(state?.placed); // the ID the server gave the order just placed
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

  // The browser keeps this page's state through a reload, so drop it once it's been read.
  useEffect(() => {
    if (state?.placed) navigate('/orders', { replace: true, state: null });
  }, [state, navigate]);

  return (
    <main className="page page-narrow">
      {placed && (
        <div className="placed" role="status">
          <Parcel />
          <div><h2>Order placed</h2><p>Your reference is <strong className="num">{reference(placed)}</strong>. Have the cash ready when it arrives.</p></div>
        </div>
      )}
      <div className="page-head"><h1>Your orders</h1></div>

      {status === 'loading' ? <Loading>Loading your orders</Loading>
        : status === 'error' ? <LoadError what="Your orders" retry={load} />
          : orders.length === 0 ? (
            <Empty title="No orders yet" action={<Link className="btn" to="/">Browse the store</Link>}>Each order you place is kept here as a receipt.</Empty>
          ) : (
            <ol className="orders">{orders.map((order) => <Order key={order._id} order={order} isNew={order._id === placed} />)}</ol>
          )}
    </main>
  );
};

export default OrderHistory;
