import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { colors, prefersReducedMotion, rupees, salePrice, useOpenProduct } from '../utils/shop';
import Shape from './Shape';
import { Icon, Photo, Price } from './ui';

const DWELL = 4200; // ms each product holds the front of the window

// Photos carry different amounts of empty space. Finding the product inside its photo
// lets everything stand on the same shelf, whatever its shape.
const measure = (img) => {
  const S = 80;
  const canvas = Object.assign(document.createElement('canvas'), { width: S, height: S });
  const pen = canvas.getContext('2d', { willReadFrequently: true });
  pen.drawImage(img, 0, 0, S, S);
  const { data } = pen.getImageData(0, 0, S, S);
  let [l, t, r, b] = [S, S, 0, 0];
  for (let i = 0; i < S * S; i += 1) {
    if (data[i * 4 + 3] > 120) {
      const x = i % S;
      const y = Math.floor(i / S);
      l = Math.min(l, x); r = Math.max(r, x + 1);
      t = Math.min(t, y); b = Math.max(b, y + 1);
    }
  }
  if (r <= l || b <= t) return {};
  return {
    '--w': (r - l) / S, '--h': (b - t) / S, '--cx': (l + r) / 2 / S, '--below': 1 - b / S,
    '--ratio': img.naturalWidth / img.naturalHeight,
  };
};

const probe = (src, crossOrigin) => new Promise((resolve, reject) => {
  const img = new Image();
  if (crossOrigin) img.crossOrigin = crossOrigin;
  img.onload = () => resolve(img);
  img.onerror = reject;
  img.src = src;
});

// Checks each photo before its product may stand in the window: false means it won't
// load, an object says where the product sits in the photo.
const fits = new Map();
export const useWindowProducts = (products) => {
  const [, redraw] = useState(0);
  useEffect(() => {
    let live = true;
    products.filter((p) => !fits.has(p.image)).forEach(async ({ image }) => {
      let fit;
      try { fit = measure(await probe(image, 'anonymous')); } catch {
        // The host may only refuse to let us measure, so try it as a plain photo.
        fit = await probe(image).then(() => ({}), () => false);
      }
      fits.set(image, fit);
      if (live) redraw((n) => n + 1);
    });
    return () => { live = false; };
  }, [products]);
  return products.filter((p) => fits.get(p.image) !== false);
};

// The shop window, still lit. The conveyor brings one product at a time to the front;
// its neighbours wait in the dark at either side, and choosing one brings it forward.
const Belt = ({ products, linked = true }) => {
  const [step, setStep] = useState(0);
  const [stopped, setStopped] = useState(prefersReducedMotion);
  const [chosen, setChosen] = useState('');
  const resting = useRef(false); // pointer or keyboard is on the window
  const open = useOpenProduct();
  const n = products.length;

  useEffect(() => {
    if (stopped || n < 2) return undefined;
    const timer = setInterval(() => {
      if (!resting.current && !document.hidden) { setChosen(''); setStep((s) => s + 1); }
    }, DWELL);
    return () => clearInterval(timer);
  }, [stopped, n, step]); // restarts on every move, so a chosen product gets a full turn

  // Each product on show as [key, place, product]. Place 0 is the front. No product
  // appears twice: a pair trades places, and a lone product has no neighbours.
  const shown = useMemo(() => {
    const at = (k) => ((k % n) + n) % n;
    if (n === 2) return [0, 1].map((i) => [i, at(step) === i ? 0 : 1, products[i]]);
    return (n === 1 ? [0] : [-1, 0, 1, 2, -2].slice(0, n)).map((place) => [step + place, place, products[at(step + place)]]);
  }, [products, n, step]);

  const lead = shown.find(([, place]) => place === 0)?.[2];
  const rest = (value) => () => { resting.current = value; };
  const choose = (place, p) => {
    setStep((s) => s + place);
    setChosen(`${p.name}, ${rupees(salePrice(p))}`);
  };

  const ticket = lead && (
    <>
      <span className="shelf-name">{lead.name}</span>
      <Price>{rupees(salePrice(lead))}</Price>
      {linked && <span className="shelf-open">View<Icon name="next" size={16} /></span>}
    </>
  );

  return (
    <div className="window" style={{ ...colors(lead?.category), '--step': step }} {...(linked ? { role: 'group', 'aria-label': 'Shop window' } : {})}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') resting.current = true; }} onPointerLeave={rest(false)}
      onFocus={rest(true)} onBlur={rest(false)}>
      <div className="window-light" aria-hidden="true" />
      {lead && <Shape key={lead.category} name={lead.category} className="window-shape" />}
      <div className="window-belt" aria-hidden="true" />

      {shown.map(([key, place, p]) => {
        const photo = <Photo src={p.image} category={p.category} draggable="false" style={fits.get(p.image) || undefined} />;
        const props = { className: 'window-item', 'data-place': place, style: { '--place': place, ...colors(p.category) }, 'aria-hidden': true };
        return linked
          ? <Link key={key} {...props} to={`/product/${p._id}`} tabIndex={-1} onClick={(e) => open(e, p._id)}>{photo}</Link>
          : <div key={key} {...props}>{photo}</div>;
      })}

      {/* These stay put while products move through them, so keyboard focus is never lost. */}
      {linked && [-1, 1].map((side) => {
        const p = shown.find(([, place]) => place === side)?.[2];
        return p && (
          <button key={side} type="button" className="window-pick" style={{ '--place': side }} onClick={() => choose(side, p)}
            aria-label={`Show ${p.name}, ${rupees(salePrice(p))}`} />
        );
      })}

      {lead && (linked
        ? <Link key={lead._id} className="shelf-ticket" to={`/product/${lead._id}`}>{ticket}</Link>
        : <div key={lead._id} className="shelf-ticket" aria-hidden="true">{ticket}</div>)}
      {linked && <span className="sr-only" role="status">{chosen && `Now showing ${chosen}`}</span>}

      {n > 1 && (
        <button type="button" className="window-toggle" onClick={() => setStopped(!stopped)} aria-label={stopped ? 'Start the conveyor' : 'Stop the conveyor'}>
          <Icon name={stopped ? 'play' : 'pause'} size={18} />
        </button>
      )}
    </div>
  );
};

export default Belt;
