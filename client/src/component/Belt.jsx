import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { rupees, salePrice, useOpenProduct } from '../utils/shop';
import { Icon } from './ui';

const SLOT = 190;   // px each product occupies (matches .belt-item)
const SPEED = 55;   // px per second
const MIN_SLOTS = 15;

// A checkout conveyor carrying real products. The tread is painted on the moving
// track and the rollers turn at the matching speed, so it reads as one machine.
const Belt = ({ products, linked = true }) => {
  const [paused, setPaused] = useState(false);
  const open = useOpenProduct();
  const picks = products.slice(0, MIN_SLOTS);
  const slots = picks.length
    ? Array.from({ length: Math.max(MIN_SLOTS, picks.length) }, (_, i) => picks[i % picks.length])
    : [];

  const renderItem = (p, i, copy) => {
    const extra = copy || i >= picks.length;
    const body = (
      <>
        {linked && <span className="belt-tag">{p.name}<b>{rupees(salePrice(p))}</b></span>}
        <img src={p.image} alt={extra || !linked ? '' : p.name} style={{ '--i': i }} className={copy ? '' : 'drop'} draggable="false" />
      </>
    );
    const key = `${copy}-${i}`;
    return linked ? (
      <Link key={key} className="belt-item" to={`/product/${p._id}`} onClick={(e) => open(e, p._id)}
        tabIndex={extra ? -1 : undefined} aria-hidden={extra || undefined}>{body}</Link>
    ) : <div key={key} className="belt-item" aria-hidden="true">{body}</div>;
  };

  return (
    <div className={`belt ${paused ? 'is-paused' : ''}`}>
      <div className="belt-window">
        <div className="belt-track" style={{ '--run': `${Math.max(slots.length, MIN_SLOTS) * SLOT}px`, '--time': `${(Math.max(slots.length, MIN_SLOTS) * SLOT) / SPEED}s` }}>
          {slots.map((p, i) => renderItem(p, i, false))}
          {slots.map((p, i) => renderItem(p, i, true))}
        </div>
      </div>
      <div className="belt-rollers" aria-hidden="true">
        {Array.from({ length: 40 }, (_, i) => <i key={i} />)}
      </div>
      <button type="button" className="belt-toggle" onClick={() => setPaused(!paused)}>
        <Icon name={paused ? 'play' : 'pause'} size={16} />{paused ? 'Start belt' : 'Stop belt'}
      </button>
    </div>
  );
};

export default Belt;
