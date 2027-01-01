import React, { useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { categoryLabel, fieldColor, flyToCart, rupees, salePrice, useOpenProduct, useProducts } from '../utils/shop';
import Belt from './Belt';
import { Empty, Icon, Rating } from './ui';

// Letters stretch from condensed to wide, one after another.
const StretchTitle = ({ text }) => {
  let n = 0;
  return (
    <h1 className="stretch" aria-label={text}>
      {text.split(' ').map((word, w) => (
        <span className="stretch-word" aria-hidden="true" key={w}>
          {[...word].map((ch) => <span key={n} style={{ '--i': n++ }}>{ch}</span>)}
        </span>
      ))}
    </h1>
  );
};

const ProductTile = ({ product }) => {
  const { add, qtyOf } = useCart();
  const open = useOpenProduct();
  const photo = useRef();
  const [busy, setBusy] = useState(false);
  const inCart = qtyOf(product._id);
  const price = salePrice(product);
  const soldOut = product.countInStock === 0;

  const handleAdd = async () => {
    setBusy(true);
    if (inCart < product.countInStock) flyToCart(photo.current);
    await add(product);
    setBusy(false);
  };

  return (
    <li className="tile" style={{ '--field': fieldColor(product.category) }}>
      <div className="tile-photo">
        <Link to={`/product/${product._id}`} onClick={(e) => open(e, product._id)} tabIndex={-1} aria-hidden="true">
          <img ref={photo} src={product.image} alt="" loading="lazy" />
        </Link>
        {product.discountPercentage >= 1 && <span className="tile-off">{Math.round(product.discountPercentage)}% off</span>}
        <button type="button" className={`tile-add ${inCart ? 'has-items' : ''}`} onClick={handleAdd} disabled={soldOut || busy}
          aria-label={soldOut ? `${product.name} is sold out` : `Add ${product.name} to cart${inCart ? `, ${inCart} in cart` : ''}`}>
          {soldOut ? 'Sold out' : inCart ? <span key={inCart} className="pop">{inCart}</span> : <Icon name="plus" />}
        </button>
      </div>
      <Link className="tile-name" to={`/product/${product._id}`}>{product.name}</Link>
      <div className="tile-meta">
        <span className="tile-price num">{rupees(price)}{price < product.price && <s>{rupees(product.price)}</s>}</span>
        <Rating value={product.rating} />
      </div>
    </li>
  );
};

const Home = () => {
  const { products, status, retry } = useProducts();
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || '';
  const search = params.get('q') || '';

  const setParam = (key, value) => setParams((prev) => {
    const next = new URLSearchParams(prev);
    if (value) next.set(key, value); else next.delete(key);
    return next;
  }, { replace: true });

  const categories = useMemo(() => [...new Set(products.map((p) => p.category))], [products]);

  const inCategory = useMemo(
    () => (category ? products.filter((p) => p.category === category) : products), [products, category]);

  // For the whole store, take turns between categories so the belt shows the range.
  const beltProducts = useMemo(() => {
    if (category) return inCategory;
    const groups = categories.map((c) => products.filter((p) => p.category === c));
    return groups.length ? Array.from({ length: 15 }, (_, i) => groups[i % groups.length][Math.floor(i / groups.length)]).filter(Boolean) : [];
  }, [products, categories, category, inCategory]);

  const q = search.trim().toLowerCase();
  const shown = q
    ? inCategory.filter((p) => [p.name, p.category, p.brand].some((t) => t?.toLowerCase().includes(q)))
    : inCategory;

  return (
    <main>
      <section className="hero" style={{ '--field': fieldColor(category) }}>
        <div className="hero-copy">
          <StretchTitle key={category} text={category ? categoryLabel(category) : 'Fill your basket'} />
          <p>{category
            ? `${inCategory.length} to choose from, delivered free.`
            : 'Groceries, kitchen, beauty and home. Delivered free, pay when it arrives.'}</p>
        </div>
        <Belt key={`belt-${category}`} products={beltProducts} />
      </section>

      <section className="shop" aria-label="Products">
        <div className="shop-bar">
          <div className="chips" role="group" aria-label="Category">
            {['', ...categories].map((c) => (
              <button key={c} type="button" className="chip" aria-pressed={c === category}
                style={{ '--field': fieldColor(c) }} onClick={() => setParam('category', c)}>
                {c ? categoryLabel(c) : 'Everything'}
              </button>
            ))}
          </div>
          <div className="search">
            <Icon name="search" />
            <input type="search" aria-label="Search products" placeholder="Search products" value={search}
              onChange={(e) => setParam('q', e.target.value)} />
          </div>
        </div>

        {status === 'error' ? (
          <Empty title="The store didn’t load" action={<button type="button" className="btn" onClick={retry}>Try again</button>}>
            We couldn’t reach the server. Check your connection, then try again.
          </Empty>
        ) : status === 'loading' ? (
          <ul className="grid" aria-label="Loading products">{Array.from({ length: 8 }, (_, i) => <li key={i} className="tile tile-blank"><div className="tile-photo" /></li>)}</ul>
        ) : shown.length === 0 ? (
          <Empty title={q ? `Nothing matches “${search}”` : 'No products here yet'}
            action={<button type="button" className="btn" onClick={() => setParams({}, { replace: true })}>Show everything</button>}>
            {category ? `You’re only looking in ${categoryLabel(category).toLowerCase()}. Try the whole store.` : 'Try a shorter word, or browse by category.'}
          </Empty>
        ) : (
          <ul className="grid">{shown.map((p) => <ProductTile key={p._id} product={p} />)}</ul>
        )}
      </section>
    </main>
  );
};

export default Home;
