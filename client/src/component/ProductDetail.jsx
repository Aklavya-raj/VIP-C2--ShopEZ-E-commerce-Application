import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../utils/api';
import { useCart } from '../context/CartContext';
import { cachedProduct, categoryLabel, fieldColor, flyToCart, rupees, salePrice } from '../utils/shop';
import { Icon, Loading, Rating, RollingPrice, Stepper } from './ui';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { add, qtyOf } = useCart();
  const photo = useRef();
  const [product, setProduct] = useState(() => cachedProduct(id));
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    let live = true;
    setProduct(cachedProduct(id));
    setQty(1);
    api.get(`/products/${id}`)
      .then(({ data }) => { if (live) setProduct(data); })
      .catch(() => { if (live && !cachedProduct(id)) navigate('/', { replace: true }); });
    return () => { live = false; };
  }, [id, navigate]);

  if (!product) return <Loading>Loading product</Loading>;

  const price = salePrice(product);
  const inCart = qtyOf(product._id);
  const left = product.countInStock - inCart;

  const handleAdd = async () => {
    setAdding(true);
    flyToCart(photo.current);
    if (await add(product, qty)) setQty(1);
    setAdding(false);
  };

  return (
    <main className="product" style={{ '--field': fieldColor(product.category) }}>
      <div className="product-stage">
        <Link className="product-back" to={`/?category=${encodeURIComponent(product.category)}`}>
          <Icon name="back" size={18} />{categoryLabel(product.category)}
        </Link>
        <img ref={photo} src={product.image} alt={product.name} />
      </div>

      <div className="product-info">
        <h1>{product.name}</h1>
        <div className="product-facts">
          {product.brand && product.brand !== 'Generic' && <span>By {product.brand}</span>}
          <Rating value={product.rating} count={product.numReviews} />
        </div>
        <p className="product-text">{product.description}</p>

        <div className="product-price">
          <strong className="num">{rupees(price)}</strong>
          {price < product.price && <><s className="num">{rupees(product.price)}</s><span className="save">You save {rupees(product.price - price)}</span></>}
        </div>

        {product.countInStock === 0 ? <p className="stock-out">Sold out right now.</p> : (
          <>
            <div className="product-buy">
              <Stepper value={qty} max={Math.max(1, left)} onChange={setQty} label={product.name} disabled={adding || left < 1} />
              <button type="button" className="btn btn-lg" onClick={handleAdd} disabled={adding || left < 1}>
                {left < 1 ? 'All in your cart' : <>Add to cart <RollingPrice value={price * qty} /></>}
              </button>
            </div>
            <p className="product-stock">
              {product.countInStock < 10 ? `Only ${product.countInStock} left.` : 'In stock.'} Free delivery.
              {inCart > 0 && <> <Link to="/cart">View {inCart} in cart</Link></>}
            </p>
          </>
        )}
      </div>
    </main>
  );
};

export default ProductDetail;
