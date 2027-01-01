import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { colors, flyToCart, rupees, salePrice, useOpenProduct } from '../utils/shop';
import Shape from './Shape';
import { Icon, Logo, Photo, Price, Rating } from './ui';

// One add control for the whole catalog. Its four states differ in wording, fill and icon.
export const useAdd = (product) => {
  const { add, qtyOf } = useCart();
  const photo = useRef();
  const [busy, setBusy] = useState(false);
  const inCart = qtyOf(product._id);
  const state = product.countInStock === 0 ? 'out' : inCart >= product.countInStock ? 'max' : inCart ? 'some' : 'none';
  const handleAdd = async () => {
    setBusy(true);
    if (await add(product)) flyToCart(photo.current); // only celebrate a real add
    setBusy(false);
  };
  return { photo, busy, inCart, state, handleAdd };
};

const AddButton = ({ product, state, busy, inCart, onAdd }) => {
  const text = { none: 'Add', some: 'Add', max: 'Max', out: 'Sold out' }[state];
  const label = {
    none: `Add ${product.name} to cart`,
    some: `Add another ${product.name}, ${inCart} in cart`,
    max: `${product.name}: maximum quantity, all ${product.countInStock} are in your cart`,
    out: `${product.name} is sold out`,
  }[state];
  return (
    <button type="button" className={`add add-${state}`} onClick={onAdd} disabled={busy || state === 'max' || state === 'out'} aria-label={label}>
      {(state === 'none' || state === 'some') && <Icon name="plus" size={16} />}{text}
    </button>
  );
};

const InCart = ({ state, inCart }) => (state === 'some' || state === 'max') && (
  <span key={inCart} className="in-cart"><Icon name="check" size={14} />{state === 'max' ? `All ${inCart} in cart` : `${inCart} in cart`}</span>
);

const Was = ({ product }) => {
  const price = salePrice(product);
  return price < product.price && (
    <><s className="num"><span className="sr-only">Was </span>{rupees(product.price)}</s>
      {product.discountPercentage >= 1 && <span className="off">{Math.round(product.discountPercentage)}% off</span>}</>
  );
};

export const ProductTile = ({ product }) => {
  const open = useOpenProduct();
  const { photo, state, busy, inCart, handleAdd } = useAdd(product);
  return (
    <li className={`tile tile-${state}`} style={colors(product.category)}>
      <Link className="tile-photo" to={`/product/${product._id}`} onClick={(e) => open(e, product._id)} tabIndex={-1} aria-hidden="true">
        <Shape name={product.category} />
        <Photo ref={photo} src={product.image} category={product.category} loading="lazy" />
        <InCart state={state} inCart={inCart} />
      </Link>
      <h3><Link to={`/product/${product._id}`}>{product.name}</Link></h3>
      <div className="tile-buy">
        <Price>{rupees(salePrice(product))}</Price>
        <AddButton product={product} state={state} busy={busy} inCart={inCart} onAdd={handleAdd} />
      </div>
      <div className="tile-was"><Was product={product} /><Rating value={product.rating} /></div>
    </li>
  );
};

// The single biggest discount, printed as a feature inside the grid.
export const Feature = ({ product }) => {
  const open = useOpenProduct();
  const { photo, state, busy, inCart, handleAdd } = useAdd(product);
  return (
    <li className="feature" style={colors(product.category)}>
      <div className="feature-copy">
        <p className="feature-off">{Math.round(product.discountPercentage)}% off</p>
        <h3><Link to={`/product/${product._id}`}>{product.name}</Link></h3>
        <p className="feature-note">Our biggest discount</p>
        <div className="tile-buy">
          <Price>{rupees(salePrice(product))}</Price>
          <AddButton product={product} state={state} busy={busy} inCart={inCart} onAdd={handleAdd} />
        </div>
        <s className="num"><span className="sr-only">Was </span>{rupees(product.price)}</s>
      </div>
      <Link className="feature-photo" to={`/product/${product._id}`} onClick={(e) => open(e, product._id)} tabIndex={-1} aria-hidden="true">
        <Shape name="burst" />
        <Photo ref={photo} src={product.image} category={product.category} />
        <InCart state={state} inCart={inCart} />
      </Link>
    </li>
  );
};

export const Footer = ({ categories }) => (
  <footer className="footer">
    <div className="footer-shapes" aria-hidden="true">
      {categories.map((c) => <span key={c} style={colors(c)}><Shape name={c} /></span>)}
    </div>
    <Logo />
    <p>Free delivery on every order. Pay in cash when it arrives.</p>
  </footer>
);
