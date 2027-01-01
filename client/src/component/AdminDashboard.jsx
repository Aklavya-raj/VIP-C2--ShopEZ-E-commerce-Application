import React, { useState } from 'react';
import { categoryLabel, fieldColor, rupees, useProducts } from '../utils/shop';
import { Empty, Icon, Loading } from './ui';

const AdminDashboard = () => {
  const { products, status, retry } = useProducts();
  const [search, setSearch] = useState('');

  if (status === 'loading') return <Loading>Loading inventory</Loading>;
  if (status === 'error') return (
    <main className="page"><Empty title="Inventory didn’t load" action={<button type="button" className="btn" onClick={retry}>Try again</button>}>We couldn’t reach the server. Check your connection, then try again.</Empty></main>
  );

  const q = search.trim().toLowerCase();
  const shown = products.filter((p) => [p.name, p.category, p.brand].some((t) => t?.toLowerCase().includes(q)));
  const most = Math.max(1, ...products.map((p) => p.countInStock));
  const stats = [
    ['Products', products.length],
    ['Categories', new Set(products.map((p) => p.category)).size],
    ['Units in stock', products.reduce((n, p) => n + p.countInStock, 0).toLocaleString('en-IN')],
    ['Sold out', products.filter((p) => p.countInStock === 0).length],
  ];

  return (
    <main className="page">
      <div className="page-head"><h1>Inventory</h1></div>
      <dl className="stats">{stats.map(([label, value]) => <div key={label}><dt>{label}</dt><dd className="num">{value}</dd></div>)}</dl>
      <div className="table-bar">
        <div className="search"><Icon name="search" /><input type="search" aria-label="Search inventory" placeholder="Search inventory" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
        <span className="muted">Showing {shown.length} of {products.length}</span>
      </div>
      {shown.length === 0 ? <Empty title={`Nothing matches “${search}”`}>Try a product name, category or brand.</Empty> : (
        <div className="table-wrap" tabIndex={0} role="region" aria-label="Inventory table">
          <table>
            <thead><tr><th>Product</th><th>Category</th><th>Brand</th><th className="right">Price</th><th className="right">Discount</th><th>Stock</th><th className="right">Rating</th></tr></thead>
            <tbody>
              {shown.map((p) => (
                <tr key={p._id} style={{ '--field': fieldColor(p.category) }}>
                  <td><div className="cell-product"><span className="thumb thumb-sm"><img src={p.image} alt="" loading="lazy" /></span>{p.name}</div></td>
                  <td>{categoryLabel(p.category)}</td>
                  <td>{p.brand}</td>
                  <td className="right num">{rupees(p.price)}</td>
                  <td className="right num">{Math.round(p.discountPercentage)}%</td>
                  <td>
                    <div className={`stock ${p.countInStock < 5 ? 'is-low' : ''}`}>
                      <span className="num">{p.countInStock}</span><i style={{ '--level': p.countInStock / most }} />
                      {p.countInStock < 5 && <em>{p.countInStock === 0 ? 'Sold out' : 'Low'}</em>}
                    </div>
                  </td>
                  <td className="right num">{p.rating.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
};

export default AdminDashboard;
