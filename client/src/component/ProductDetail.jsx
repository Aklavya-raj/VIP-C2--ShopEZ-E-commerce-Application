import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../utils/api';
import { useCart } from '../context/CartContext';
import { cachedProduct, categoryLabel, colors, flyToCart, rupees, salePrice } from '../utils/shop';
import Shape from './Shape';
import { Icon, LoadError, Loading, Photo, Price, Rating, RollingPrice, Stepper } from './ui';

const ProductDetail = () => {
  const { id } = useParams();
  const { add, qtyOf } = useCart();
  const photo = useRef();
  const latest = useRef(id);
  const [product, setProduct] = useState(() => cachedProduct(id));
  const [failed, setFailed] = useState(false);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);

  const load = useCallback(async () => {
    latest.current = id;
    setFailed(false);
    try {
      const { data } = await api.get(`/products/${id}`);
      if (latest.current === id) setProduct(data);
    } catch {
      if (latest.current === id && !cachedProduct(id)) setFailed(true);
    }
  }, [id]);

  useEffect(() => {
    setProduct(cachedProduct(id));
    setQty(1);
    load();
  }, [id, load]);

  if (failed) return <main className="page"><LoadError what="This product" retry={load}><Link className="btn btn-quiet" to="/">Back to the store</Link></LoadError></main>;
  if (!product) return <Loading>Loading product</Loading>;

  const price = salePrice(product);
  const saved = product.price - price;
  const stock = product.countInStock;
  const inCart = qtyOf(product._id);
  const left = Math.max(0, stock - inCart);
  const state = stock === 0 ? 'out' : left === 0 ? 'max' : 'open';
  const amount = Math.min(qty, Math.max(1, left));

  const handleAdd = async () => {
    setAdding(true);
    if (await add(product, amount)) { flyToCart(photo.current); setQty(1); }
    setAdding(false);
  };

  return (
    <main className="product" style={colors(product.category)}>
      <div className={`product-stage ${state === 'out' ? 'is-out' : ''}`}>
        <Link className="product-back" to={`/?category=${encodeURIComponent(product.category)}`}>
          <Icon name="back" size={18} />{categoryLabel(product.category)}
        </Link>
        <Shape key={id} name={product.category} className="stage-shape" />
        <Photo ref={photo} src={product.image} alt={product.name} category={product.category} />
      </div>

      <div className="product-info">
        <h1>{product.name}</h1>
        <div className="product-facts">
          {product.brand && product.brand !== 'Generic' && <span>By {product.brand}</span>}
          <Rating value={product.rating} count={product.numReviews} />
        </div>

        <section className="buy" aria-label="Buy this product">
          <div className="buy-price">
            <Price size="is-large">{rupees(price)}</Price>
            {saved > 0 && <p><s className="num"><span className="sr-only">Was </span>{rupees(product.price)}</s> <span className="save">You save {rupees(saved)}</span></p>}
          </div>
          <p className={`buy-stock is-${state}`}>
            {state === 'out' ? 'Sold out' : stock < 10 ? `Only ${stock} left` : `${stock} in stock`}
            {inCart > 0 && <Link to="/cart"><Icon name="check" size={16} />{inCart} in your cart</Link>}
          </p>
          {state !== 'out' && (
            <div className="buy-actions">
              {state === 'open' && <Stepper value={amount} max={left} onChange={setQty} label={product.name} disabled={adding} />}
              <button type="button" className="btn btn-lg" onClick={handleAdd} disabled={adding || state === 'max'}>
                {state === 'max' ? `All ${stock} are in your cart` : adding ? 'Adding…' : <>Add to cart <RollingPrice value={price * amount} /></>}
              </button>
            </div>
          )}
          {state !== 'out' && <p className="muted">Free delivery. Pay in cash when it arrives.</p>}
        </section>

        <p className="product-text">{product.description}</p>
      </div>
    </main>
  );
};

export default ProductDetail;
