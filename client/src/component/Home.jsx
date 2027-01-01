import React, { Fragment, useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { biggestDeal, categoryLabel, colors, interleave, salePrice, useProducts } from '../utils/shop';
import Belt, { useWindowProducts } from './Belt';
import Shape from './Shape';
import { Feature, Footer, ProductTile } from './Showcase';
import { Empty, Icon, LoadError } from './ui';

const FEATURE_AFTER = 4; // tiles before the feature: leaves no gaps at 2, 3 or 4 columns

// Letters stretch from condensed to wide, one after another.
const StretchTitle = ({ text }) => {
  let n = 0;
  return (
    <h1 className="stretch" aria-label={text}>
      {text.split(' ').map((word, w) => (
        <Fragment key={w}>
          <span className="stretch-word" aria-hidden="true">
            {[...word].map((ch) => <span key={n} style={{ '--i': n++ }}>{ch}</span>)}
          </span>{' '}
        </Fragment>
      ))}
    </h1>
  );
};

const Home = () => {
  const { products, status, retry } = useProducts();
  const [params, setParams] = useSearchParams();
  const input = useRef();
  const aisles = useRef();
  const resultsHeading = useRef();
  const category = params.get('category') || '';
  const search = params.get('q') || '';
  const q = search.trim().toLowerCase();
  const browsing = !category && !q; // the window is only dressed when nothing is filtered

  const setParam = (key, value) => setParams((prev) => {
    const next = new URLSearchParams(prev);
    if (value) next.set(key, value); else next.delete(key);
    return next;
  }, { replace: true });

  const categories = useMemo(() => [...new Set(products.map((p) => p.category))], [products]);
  const mixed = useMemo(() => interleave(products), [products]);
  const deal = useMemo(() => biggestDeal(products), [products]);
  const candidates = useMemo(
    () => mixed.filter((p) => p.countInStock > 0 && p.image).slice(0, Math.max(6, categories.length * 2)), [mixed, categories]);
  const windowProducts = useWindowProducts(candidates);
  // With nothing fit to show, the window gives its space back to the catalog.
  const dressed = browsing && status !== 'error' && (status === 'loading' || windowProducts.length > 0);

  // On phones the aisles scroll sideways; keep the chosen one in view.
  useEffect(() => {
    const row = aisles.current;
    const chosen = row?.querySelector('[aria-pressed=true]');
    if (chosen) row.scrollTo({ left: chosen.offsetLeft - (row.clientWidth - chosen.offsetWidth) / 2, behavior: 'instant' });
  }, [category, categories]);

  const shown = useMemo(() => {
    if (browsing) return mixed;
    return products.filter((p) => (!category || p.category === category)
      && (!q || [p.name, p.category, categoryLabel(p.category), p.brand].some((t) => t?.toLowerCase().includes(q))));
  }, [browsing, mixed, products, category, q]);

  const sort = params.get('sort') || '';
  const featuredDeal = browsing && !sort ? deal : null;
  const tiles = useMemo(() => {
    if (sort === 'price-low') return [...shown].sort((a, b) => salePrice(a) - salePrice(b));
    if (sort === 'price-high') return [...shown].sort((a, b) => salePrice(b) - salePrice(a));
    if (sort === 'rating') return [...shown].sort((a, b) => b.rating - a.rating);
    return featuredDeal ? shown.filter((p) => p._id !== featuredDeal._id) : shown;
  }, [shown, sort, featuredDeal]);
  const title = q ? `“${search.trim()}”${category ? ` in ${categoryLabel(category).toLowerCase()}` : ''}` : categoryLabel(category);

  return (
    <main>
      <section className={`front ${dressed ? 'is-window' : browsing ? 'is-bare' : 'is-results'}`} style={colors(category)}>
        <div className="front-copy">
          {browsing ? <StretchTitle text="Fill your basket." /> : <h1>{title}</h1>}
          {browsing && <p className="delivery-note">Free delivery. Pay when it arrives.</p>}
          <form className="search" role="search" onSubmit={(e) => { e.preventDefault(); resultsHeading.current?.focus(); }}>
            <Icon name="search" />
            <input ref={input} type="search" enterKeyHint="search" aria-label="Search products" placeholder="Search products" value={search}
              onChange={(e) => setParam('q', e.target.value)} />
            {search && <button type="button" onClick={() => { setParam('q', ''); input.current.focus(); }} aria-label="Clear search"><Icon name="close" size={18} /></button>}
          </form>
          {browsing && <a className="browse-link" href="#catalog">Browse the shelves <span aria-hidden="true">↓</span></a>}
        </div>
        {dressed && <Belt products={windowProducts} />}
      </section>

      <section id="catalog" className="shop" aria-labelledby="shop-title">
        <div ref={aisles} className="aisles" role="group" aria-label="Aisles">
            {['', ...categories].map((c) => (
              <button key={c} type="button" aria-pressed={c === category} style={colors(c)} onClick={() => setParam('category', c)}>
                {c && <Shape name={c} />}{c ? categoryLabel(c) : 'All aisles'}
              </button>
            ))}
          </div>
        {status === 'error' ? <LoadError what="The store" retry={retry} /> : (
          <>
            <div className="shop-head">
              <h2 id="shop-title" ref={resultsHeading} tabIndex={-1}>{browsing ? 'All products' : 'Results'}</h2>
              <span role="status">{status === 'ready' ? `${shown.length} ${shown.length === 1 ? 'product' : 'products'}` : 'Loading'}</span>
              {status === 'ready' && shown.length > 0 && (
                <label className="sort-control"><span>Sort by</span>
                  <select value={sort} onChange={(e) => setParam('sort', e.target.value)}>
                    <option value="">Featured</option>
                    <option value="price-low">Price: low to high</option>
                    <option value="price-high">Price: high to low</option>
                    <option value="rating">Top rated</option>
                  </select>
                </label>
              )}
            </div>
            {status === 'loading' ? (
              <ul className="grid" aria-hidden="true">{Array.from({ length: 8 }, (_, i) => <li key={i} className="tile tile-blank"><div className="tile-photo" /><i /><i /></li>)}</ul>
            ) : shown.length === 0 ? (
              <Empty title={q ? 'No matches' : 'This aisle is empty'} action={(
                <>
                  {q && category && <button type="button" className="btn" onClick={() => setParam('category', '')}>Search all aisles</button>}
                  <button type="button" className={q && category ? 'btn btn-quiet' : 'btn'} onClick={() => setParams(sort ? { sort } : {}, { replace: true })}>Show all products</button>
                </>
              )}>
                {q ? `We couldn’t find ${title}. Try a shorter word or a brand name.` : 'There’s nothing in this aisle right now.'}
              </Empty>
            ) : (
              <ul className="grid">
                {tiles.map((p, i) => (
                  <Fragment key={p._id}>
                    {featuredDeal && i === Math.min(FEATURE_AFTER, tiles.length - 1) && <Feature product={deal} />}
                    <ProductTile product={p} />
                  </Fragment>
                ))}
                {featuredDeal && tiles.length === 0 && <Feature product={deal} />}
              </ul>
            )}
          </>
        )}
      </section>
      <Footer categories={categories} />
    </main>
  );
};

export default Home;
