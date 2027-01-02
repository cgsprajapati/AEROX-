import { useState } from 'react';

const img = (s = '') => (s.startsWith('/') ? `${process.env.PUBLIC_URL}${s}` : s);
const rs = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
const off = (p) => (Number(p.mrp) > Number(p.price) ? Math.round((1 - p.price / p.mrp) * 100) : 0);
const standardSizes = (p) => (p.mainCategory === 'shoes' ? ['6', '7', '8', '9', '10', '11', '12'] : p.mainCategory === 'clothing' ? ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'] : p.sizes || []);
const sizesOf = (p) => {
  const std = standardSizes(p);
  return (p.sizes || []).every((x) => std.includes(x)) ? std : p.sizes;
};
const isStandard = (p) => sizesOf(p).join() === standardSizes(p).join();
const has = (p, s) => (p.sizes || []).includes(s);
const CHEST = { XS: 36, S: 38, M: 40, L: 42, XL: 44, XXL: 46, XXXL: 48 };
const FOOT = { 6: 24.5, 7: 25.4, 8: 26.2, 9: 27.1, 10: 27.9, 11: 28.8, 12: 29.6 };
const line = { border: '1px solid #222', background: '#fff', color: '#222', padding: '12px', cursor: 'pointer', fontWeight: 600 };
const gold = { ...line, border: 0, color: '#fff', background: 'linear-gradient(90deg,#b07a2f,#d4b300)' };

const css = `
.pv-card{background:#142944;color:#fff;text-align:left;cursor:pointer;transition:transform .2s ease,box-shadow .3s ease;transform-style:preserve-3d}
.pv-img{transition:transform .3s ease}
@media (hover:hover){.pv-card:hover{box-shadow:0 24px 40px rgba(7,23,45,.3)}.pv-card:hover .pv-img{transform:translateZ(35px) translateY(-4px)}}
@media (prefers-reduced-motion:reduce){.pv-card,.pv-card .pv-img{transform:none!important;transition:none}}
.pv-img{position:relative;aspect-ratio:7/10;background:#eee}
.pv-img img{width:100%;height:100%;object-fit:cover;display:block}
.pv-sizes{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);display:flex;background:#fff;border:1px solid #222;opacity:0;white-space:nowrap}
.pv-card:hover .pv-sizes,.pv-card:focus-within .pv-sizes{opacity:1}
@media (hover:none){.pv-sizes{display:none}}
.pv-sizes button{border:0;background:none;color:#222;padding:6px 8px;cursor:pointer}
.pv-sizes button:disabled{color:#aaa;text-decoration:line-through}
.pv-page{background:#fff;color:#222;text-align:left;padding:24px 16px 0}
.pv-grid{display:flex;flex-wrap:wrap;gap:32px;max-width:1200px;margin:0 auto}
.pv-acc{border-top:1px solid #ddd;padding:16px 0}
.pv-acc summary{font-weight:700;cursor:pointer}
.pv-modal{position:fixed;inset:0;z-index:180;background:rgba(0,0,0,.5);display:flex;padding:16px;overflow:auto}
.pv-modal>div{margin:auto;width:100%;max-width:520px;background:#fff;color:#222;border-radius:12px;padding:24px}
`;

// 3D tilt (mouse only)
const tilt = (e) => {
  if (e.pointerType !== 'mouse') return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;
  el.style.transform = `perspective(900px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg) translateY(-6px)`;
};
const untilt = (e) => { e.currentTarget.style.transform = ''; };

export function ProductCard({ product: p, wished, onWish, onOpen }) {
  const stop = (fn) => (e) => { e.stopPropagation(); fn(); };
  return (
    <article className="pv-card" onClick={() => onOpen(p)} onPointerMove={tilt} onPointerLeave={untilt}>
      <style>{css}</style>
      <div className="pv-img">
        <img src={img(p.images?.[0])} alt={p.name} />
        <button type="button" aria-label="Wishlist" onClick={stop(() => onWish(p))} style={{ position: 'absolute', top: 6, right: 6, border: 0, background: 'none', color: '#222', fontSize: 22, cursor: 'pointer' }}>{wished ? '♥' : '♡'}</button>
        <div className="pv-sizes">
          {sizesOf(p).map((s) => <button type="button" key={s} disabled={!has(p, s)} onClick={stop(() => onOpen(p, s))}>{s}</button>)}
        </div>
      </div>
      <div style={{ padding: '10px 12px 14px' }}>
        <div style={{ fontSize: 11, color: '#AAB4C2', textTransform: 'uppercase' }}>{p.subCategory}</div>
        <div style={{ fontSize: 14, margin: '3px 0' }}>{p.name}</div>
        {off(p) > 0 && <s style={{ color: '#AAB4C2', marginRight: 8 }}>{rs(p.mrp)}</s>}
        <strong style={{ color: '#F5B544' }}>{rs(p.price)}</strong>
        {off(p) > 0 && <span style={{ color: '#ff8a8a', marginLeft: 8, fontSize: 12, fontWeight: 700 }}>{off(p)}% OFF</span>}
      </div>
    </article>
  );
}

function SizeModal({ type, product: p, onPick, onClose }) {
  const [inch, setInch] = useState(false);
  const [h, setH] = useState('');
  const [w, setW] = useState('');
  const [result, setResult] = useState('');
  const shoes = p.mainCategory === 'shoes';
  const find = (e) => {
    e.preventDefault();
    const order = ['S', 'M', 'L', 'XL', 'XXL'];
    let i = w < 58 ? 0 : w < 70 ? 1 : w < 82 ? 2 : w < 95 ? 3 : 4;
    if (h > 185) i = Math.min(i + 1, 4);
    setResult(order[i]);
  };
  return (
    <div className="pv-modal">
      <div>
        <button type="button" onClick={onClose} aria-label="Close" style={{ float: 'right', border: 0, background: 'none', color: '#222', fontSize: 20, cursor: 'pointer' }}>✕</button>
        <h2 style={{ marginTop: 0 }}>{type === 'chart' ? 'Size Chart' : 'Find your perfect fit'}</h2>
        {type === 'chart' ? (
          <>
            <button type="button" style={{ ...line, padding: '4px 12px' }} onClick={() => setInch(!inch)}>{inch ? 'in' : 'cm'} ⇄</button>
            <table style={{ width: '100%', textAlign: 'center', marginTop: 12 }}>
              <thead><tr><th>Size</th><th>{shoes ? 'Foot length' : 'Chest'}</th></tr></thead>
              <tbody>
                {sizesOf(p).filter((s) => (shoes ? FOOT[s] : CHEST[s])).map((s) => (
                  <tr key={s} onClick={() => has(p, s) && onPick(s)} style={{ cursor: has(p, s) ? 'pointer' : 'default', color: has(p, s) ? '#222' : '#aaa', height: 36 }}>
                    <td>{s}</td>
                    <td>{shoes ? (inch ? `${(FOOT[s] / 2.54).toFixed(1)} in` : `${FOOT[s]} cm`) : (inch ? `${CHEST[s]} in` : `${Math.round(CHEST[s] * 2.54)} cm`)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <small>General guide only. Fit can differ by product.</small>
          </>
        ) : (
          <form onSubmit={find} style={{ display: 'grid', gap: 12 }}>
            {[['Height (cm)', h, setH, 120, 220], ['Weight (kg)', w, setW, 35, 180]].map(([t, v, set, min, max]) => (
              <label key={t}>{t}<input type="number" required min={min} max={max} value={v} onChange={(e) => set(e.target.value)} style={{ display: 'block', width: '100%', boxSizing: 'border-box', padding: 10, background: '#fff', color: '#222', border: '1px solid #222' }} /></label>
            ))}
            <button type="submit" style={line}>FIND YOUR PERFECT FIT</button>
            {result && (
              <div>Estimated size: <strong>{result}</strong>{has(p, result) ? <button type="button" style={{ ...line, padding: '4px 10px', marginLeft: 10 }} onClick={() => onPick(result)}>Select</button> : ' (not available)'}</div>
            )}
          </form>
        )}
      </div>
    </div>
  );
}

export function ProductPage({ product: p, related, size, setSize, wished, onWish, onAdd, onBuy, onBack, onOpen }) {
  const [photo, setPhoto] = useState(0);
  const [modal, setModal] = useState('');
  const images = p.images || [];
  return (
    <div className="pv-page">
      <style>{css}</style>
      <div className="pv-grid">
        <div style={{ flex: '1 1 340px' }}>
          <img src={img(images[photo] || images[0])} alt={p.name} style={{ width: '100%', display: 'block' }} />
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            {images.length > 1 && images.map((s, i) => <img key={s} src={img(s)} alt="" onClick={() => setPhoto(i)} style={{ width: 60, border: i === photo ? '2px solid #b07a2f' : '1px solid #ddd', cursor: 'pointer' }} />)}
          </div>
        </div>
        <div style={{ flex: '1 1 380px' }}>
          <button type="button" onClick={onBack} style={{ border: 0, background: 'none', color: '#666', padding: 0, cursor: 'pointer' }}>{p.brand} › Products › {p.subCategory}</button>
          <h1 style={{ fontSize: 24, fontWeight: 500, borderBottom: '1px solid #ddd', paddingBottom: 12 }}>{p.name}</h1>
          {off(p) > 0 && <><small>MRP </small><s style={{ color: '#888', marginRight: 10 }}>{rs(p.mrp)}</s></>}
          <strong style={{ fontSize: 20 }}>{rs(p.price)}</strong>
          {off(p) > 0 && <strong style={{ color: '#b00020', marginLeft: 12 }}>{off(p)}% OFF</strong>}
          <div style={{ fontSize: 13, margin: '6px 0 14px' }}>Inclusive of all taxes</div>
          {p.mainCategory === 'clothing' && isStandard(p) && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f3f4f6', padding: 12 }}>
              <span>Not sure about your size?</span>
              <button type="button" onClick={() => setModal('fit')} style={{ ...line, padding: '6px 12px', background: '#17294d', color: '#fff' }}>FIND MY FIT</button>
            </div>
          )}
          <p>Size:</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {sizesOf(p).map((s) => <button type="button" key={s} disabled={!has(p, s)} onClick={() => setSize(s)} style={{ ...line, minWidth: 44, padding: 9, border: size === s ? '2px solid #b07a2f' : '1px solid #bbb', opacity: has(p, s) ? 1 : 0.4 }}>{s}</button>)}
          </div>
          {p.mainCategory !== 'accessories' && isStandard(p) && <button type="button" onClick={() => setModal('chart')} style={{ border: 0, background: 'none', color: '#222', textDecoration: 'underline', padding: '12px 0', cursor: 'pointer' }}>VIEW SIZE CHART</button>}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, borderTop: '1px solid #ddd', paddingTop: 16 }}>
            <button type="button" onClick={onBuy} style={{ ...gold, flexBasis: '100%' }}>BUY NOW</button>
            <button type="button" onClick={onAdd} style={{ ...line, flex: 1 }}>ADD TO BAG</button>
            <button type="button" onClick={() => onWish(p)} style={{ ...line, flex: 1 }}>{wished ? '♥ WISHLISTED' : '♡ ADD TO WISHLIST'}</button>
          </div>
          <div className="pv-acc" style={{ marginTop: 20 }}><strong>Product Description</strong><p>{p.description || `${p.brand} ${p.subCategory}.`}</p></div>
          <details className="pv-acc" open><summary>Product Details</summary><p>Brand: {p.brand}<br />Category: {p.subCategory}</p></details>
          <details className="pv-acc"><summary>Delivery, Returns and Exchange</summary><p>Delivery charges apply. Simple size exchange.</p></details>
          <div style={{ background: '#f3f4f6', display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', alignItems: 'center', gap: 10, padding: 10 }}>
            <select aria-label="Size" value={size} onChange={(e) => setSize(e.target.value)} style={{ ...line, padding: 10 }}>
              {(p.sizes || []).map((s) => <option key={s}>{s}</option>)}
            </select>
            <button type="button" onClick={onAdd} style={line}>ADD TO BAG</button>
            <button type="button" onClick={onBuy} style={gold}>BUY NOW</button>
          </div>
        </div>
      </div>
      <div style={{ margin: '24px -16px 0' }}>
      {related.length > 0 && (
        <div style={{ background: '#07172D', padding: '24px max(16px, calc(50% - 600px))' }}>
          <h2 style={{ color: '#fff' }}>You may also like</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 16 }}>
            {related.map((r) => <ProductCard key={r._id} product={r} wished={false} onWish={onWish} onOpen={onOpen} />)}
          </div>
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 16, maxWidth: 1200, margin: '0 auto', padding: '28px 16px', textAlign: 'center' }}>
        {[['DELIVERY', 'Delivery charges apply'], ['SECURE PAYMENT', '100% secure checkout'], ['EASY RETURNS', 'Simple size exchange'], ['24/7 SUPPORT', 'We’re here to help']].map(([t, d]) => (
          <div key={t}><strong>{t}</strong><div style={{ color: '#555', fontSize: 13 }}>{d}</div></div>
        ))}
      </div>
      </div>
      {modal && <SizeModal type={modal} product={p} onClose={() => setModal('')} onPick={(s) => { setSize(s); setModal(''); }} />}
    </div>
  );
}
