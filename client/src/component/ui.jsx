import React, { forwardRef, useEffect, useRef, useState } from 'react';
import { rupees, prefersReducedMotion } from '../utils/shop';
import Shape from './Shape';

const PATHS = {
  store: 'M4 10v10h16V10M3 10l2-6h14l2 6a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0',
  cart: 'M5 8h14l-1.2 12H6.2L5 8Zm4 0a3 3 0 0 1 6 0',
  orders: 'M4 8l8-4 8 4v8l-8 4-8-4V8Zm0 0 8 4 8-4M12 12v8',
  profile: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0',
  admin: 'M4 7h9m4 0h3M4 17h3m4 0h9M15 5v4M9 15v4',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 4 4',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  close: 'M6 6l12 12M18 6 6 18',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  back: 'M15 5l-7 7 7 7',
  pause: 'M9 6v12M15 6v12',
  play: 'M8 5l11 7-11 7V5Z',
  next: 'M9 5l7 7-7 7',
};
export const Icon = ({ name, size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={PATHS[name]} />
  </svg>
);

// The logo: an S made of the conveyor belt looped round its two rollers, and EZ on
// a price ticket. public/favicon.svg uses the same S.
const BELT = 'M47.01 18.02A17 17 0 1 0 32 43A17 17 0 1 1 16.99 67.98';
export const Logo = () => (
  <span className="logo" role="img" aria-label="ShopEZ">
    <svg viewBox="6.5 .5 51 85" aria-hidden="true">
      <path className="logo-belt" d={BELT} pathLength="100" />
      <path className="logo-tread" d={BELT} pathLength="100" />
      <circle cx="32" cy="26" r="5.5" /><circle cx="32" cy="60" r="5.5" />
    </svg>
    <span className="logo-word" aria-hidden="true">hop</span>
    <span className="logo-ticket" aria-hidden="true"><span>EZ</span></span>
  </span>
);

// A product photo that falls back to its category's shape when the image is missing.
const PhotoImage = forwardRef(({ src, alt = '', category, ...props }, ref) => {
  const [failed, setFailed] = useState(!src);
  if (!failed) return <img ref={ref} src={src} alt={alt} onError={() => setFailed(true)} {...props} />;
  return (
    <span className="photo-missing" {...(alt ? { role: 'img', 'aria-label': `${alt} (no photo)` } : {})}>
      <Shape name={category} /><span>No photo</span>
    </span>
  );
});
export const Photo = forwardRef((props, ref) => <PhotoImage key={props.src} ref={ref} {...props} />);

// The marigold shelf ticket. Every selling price in the shop is printed on one.
export const Price = ({ children, size = '' }) => <span className={`ticket-price num ${size}`}>{children}</span>;

export const LoadError = ({ what, retry, children }) => (
  <Empty title={`${what} didn’t load`} action={<><button type="button" className="btn" onClick={retry}>Try again</button>{children}</>}>
    We couldn’t reach the server. Check your connection, then try again.
  </Empty>
);

export const Rating = ({ value, count }) => (
  <span className="rating">
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="m12 2 3 6.6 7.2.8-5.4 4.8 1.5 7.1L12 17.7l-6.3 3.6 1.5-7.1L1.8 9.4 9 8.6 12 2Z" />
    </svg>
    <span><span className="sr-only">Rated </span>{Number(value).toFixed(1)}<span className="sr-only"> out of 5</span></span>
    {count != null && <span className="muted">{count} reviews</span>}
  </span>
);

export const Stepper = ({ value, max, onChange, disabled, label }) => (
  <div className="stepper" role="group" aria-label={`Quantity of ${label}`}>
    <button type="button" onClick={() => onChange(value - 1)} disabled={disabled || value <= 1} aria-label="One fewer"><Icon name="minus" size={16} /></button>
    <span key={value} aria-live="polite">{value}</span>
    <button type="button" onClick={() => onChange(value + 1)} disabled={disabled || value >= max} aria-label="One more"><Icon name="plus" size={16} /></button>
  </div>
);

// Money that counts to its new value when it changes.
export const RollingPrice = ({ value }) => {
  const [shown, setShown] = useState(value);
  const current = useRef(value);
  useEffect(() => {
    const from = current.current;
    if (from === value) return undefined;
    if (prefersReducedMotion()) { current.current = value; setShown(value); return undefined; }
    const start = performance.now();
    let frame;
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / 450));
      current.current = t === 1 ? value : from + (value - from) * (1 - (1 - t) ** 3);
      setShown(current.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <span className="num">{rupees(shown)}</span>;
};

export const Loading = ({ children }) => (
  <div className="loading" role="status"><span className="roller" /><span>{children}</span></div>
);

export const Empty = ({ title, children, action }) => (
  <div className="empty">
    <h2>{title}</h2>
    <p>{children}</p>
    {action}
  </div>
);

export const PasswordField = ({ label, id, ...props }) => {
  const [show, setShow] = useState(false);
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="password">
        <input id={id} type={show ? 'text' : 'password'} {...props} />
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? 'Hide' : 'Show'}</button>
      </div>
    </div>
  );
};

export const Field = ({ label, id, ...props }) => (
  <div className="field">
    <label htmlFor={id}>{label}</label>
    <input id={id} {...props} />
  </div>
);
