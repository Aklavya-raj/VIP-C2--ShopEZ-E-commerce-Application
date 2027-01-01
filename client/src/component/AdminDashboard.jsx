import React, { useState } from 'react';
import { categoryLabel, colors, rupees, useProducts } from '../utils/shop';
import { Empty, Icon, LoadError, Loading, Photo } from './ui';

const AdminDashboard = () => {
  const { products, status, retry } = useProducts();
  const [search, setSearch] = useState('');

  if (status === 'loading') return <Loading>Loading inventory</Loading>;
  if (status === 'error') return <main className="page"><LoadError what="Inventory" retry={retry} /></main>;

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
        <div className="table-wrap">
          <table>
            <thead><tr><th scope="col">Product</th><th scope="col" className="wide">Category</th><th scope="col" className="wider">Brand</th><th scope="col" className="right">Price</th><th scope="col" className="right wide">Discount</th><th scope="col">Stock</th><th scope="col" className="right wider">Rating</th></tr></thead>
            <tbody>
              {shown.map((p) => (
                <tr key={p._id} style={colors(p.category)}>
                  <th scope="row">
                    <div className="cell-product">
                      <span className="thumb thumb-sm"><Photo src={p.image} category={p.category} loading="lazy" /></span>
                      <span>{p.name}<small>{categoryLabel(p.category)}, {p.brand}</small></span>
                    </div>
                  </th>
                  <td className="wide">{categoryLabel(p.category)}</td>
                  <td className="wider">{p.brand}</td>
                  <td className="right num"><strong>{rupees(p.price)}</strong></td>
                  <td className="right num wide">{p.discountPercentage >= 1 ? `${Math.round(p.discountPercentage)}%` : 'None'}</td>
                  <td>
                    <div className={`stock ${p.countInStock < 5 ? 'is-low' : ''}`}>
                      <span className="num">{p.countInStock}</span><i style={{ '--level': p.countInStock / most }} />
                      {p.countInStock < 5 && <em>{p.countInStock === 0 ? 'Sold out' : 'Low'}</em>}
                    </div>
                  </td>
                  <td className="right num wider">{p.rating.toFixed(1)}</td>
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
