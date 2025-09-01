
import React, { useEffect, useState } from "react";
import Header from "./components/Header.jsx";
import QuoteCard from "./components/QuoteCard.jsx";
import Designer from "./components/Designer.jsx";
import * as DB from "./utils/idb.js";
import { shareQuote } from "./utils/share.js";

const useHaptics = () => (pattern=10) => { try { navigator.vibrate && navigator.vibrate(pattern); } catch {} };

export default function App(){
  const [quotes, setQuotes] = useState([]);
  const [current, setCurrent] = useState(null);
  const [saved, setSaved] = useState([]);
  const [loading, setLoading] = useState(true);
  const [designerOpen, setDesignerOpen] = useState(false);
  const [productType, setProductType] = useState('mug');
  const [proUnlocked, setProUnlocked] = useState(false);
  const [bannerSeen, setBannerSeen] = useState(false);
  const haptic = useHaptics();

  useEffect(() => {
    (async () => {
      const [seed, savedQuotes, pro, seen] = await Promise.all([
        fetch('/src/assets/quotes.json').then(r => r.json()).catch(() => []),
        DB.getAll('quotes').catch(() => []),
        DB.getSetting('proUnlocked').then(Boolean).catch(() => false),
        DB.getSetting('onboardingSeen').then(Boolean).catch(() => false)
      ]);
      setQuotes(seed);
      if (seed.length) setCurrent(seed[0]);
      setSaved(savedQuotes);
      setProUnlocked(!!pro);
      setBannerSeen(!!seen);
      setLoading(false);
    })();
  }, []);

  const nextQuote = () => {
    haptic(8);
    setCurrent(q => {
      if (!q || quotes.length === 0) return q;
      const idx = quotes.findIndex(x => x.id === q.id);
      return quotes[(idx + 1) % quotes.length];
    });
  };

  const randomQuote = () => {
    haptic(12);
    if (!quotes.length) return;
    const idx = Math.floor(Math.random() * quotes.length);
    setCurrent(quotes[idx]);
  };

  const saveCurrent = async () => {
    haptic(6);
    if (!current) return;
    await DB.put('quotes', current);
    const all = await DB.getAll('quotes');
    setSaved(all);
  };

  const removeSaved = async (id) => {
    haptic(4);
    await DB.del('quotes', id);
    const all = await DB.getAll('quotes');
    setSaved(all);
  };

  const onShare = async () => {
    haptic(10);
    if (!current) return;
    await shareQuote(current);
  };

  const openDesigner = (type) => { setProductType(type); setDesignerOpen(true); };

  const handlePurchaseSuccess = async () => {
    await DB.setSetting('proUnlocked', true);
    setProUnlocked(true);
  };

  const exportData = async () => {
    const exported = await DB.exportAll();
    const blob = new Blob([JSON.stringify(exported, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement('a'), { href: url, download: 'quoted-export.json' });
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  };

  const importData = async (file) => {
    const txt = await file.text();
    const json = JSON.parse(txt);
    await DB.importAll(json);
    setSaved(await DB.getAll('quotes'));
    setProUnlocked(!!(await DB.getSetting('proUnlocked')));
  };

  const resetData = async () => {
    if (!confirm('Reset all data? Saved quotes and Pro status will be cleared.')) return;
    await DB.resetAll();
    setSaved([]);
    setProUnlocked(false);
  };

  return (
    <div id="app" className="container">
      <Header proUnlocked={proUnlocked} onPurchaseSuccess={handlePurchaseSuccess} />
      <div className="grid grid-cols-2" style={{marginTop: 12}}>
        <section className="card quote-card" aria-labelledby="quote-title">
          <h2 id="quote-title" className="section-title" style={{display:'flex',alignItems:'center',gap:8}}>
            Today’s Quote <span className="badge">Offline-ready</span>
          </h2>

          {loading ? <div className="skeleton" aria-hidden="true"></div> : (current ? <QuoteCard quote={current} /> : <p className="small">No quotes loaded.</p>)}

          <div className="toolbar" aria-label="Quote actions">
            <button className="btn" onClick={randomQuote} aria-label="Random quote">Shuffle</button>
            <button className="btn" onClick={nextQuote} aria-label="Next quote">Next</button>
            <button className="btn primary" onClick={saveCurrent} aria-label="Save quote">Save</button>
            <button className="btn" onClick={onShare} aria-label="Share quote">Share</button>
            <button className="btn" onClick={() => openDesigner('mug')} aria-label="Add to mug">On a Mug</button>
            <button className="btn" onClick={() => openDesigner('tshirt')} aria-label="Add to T-shirt">On a T-shirt</button>
          </div>

          <div role="region" aria-label="Ads or affiliates" className="ads-placeholder" style={{marginTop:12}}>
            Ad / affiliate placeholder (300×100)
          </div>
        </section>

        <aside className="card" aria-labelledby="saved-title">
          <h2 id="saved-title" className="section-title">Saved Quotes</h2>
          <div className="list" role="list">
            {saved.length === 0 && <p className="small">You haven’t saved any quotes yet.</p>}
            {saved.map(q => (
              <div className="list-item" role="listitem" key={q.id}>
                <div style={{display:'grid',gap:2}}>
                  <strong>{q.text}</strong>
                  <span className="small">— {q.author || 'Unknown'}</span>
                </div>
                <div className="actions">
                  <button className="btn" onClick={() => shareQuote(q)}>Share</button>
                  <button className="btn" onClick={() => removeSaved(q.id)} title="Remove">Delete</button>
                </div>
              </div>
            ))}
          </div>

          <hr style={{borderColor:'#ffffff18', margin:'12px 0'}} />

          <h3 className="section-title">Data</h3>
          <div className="toolbar">
            <button className="btn" onClick={exportData}>Export JSON</button>
            <label className="btn">
              Import JSON
              <input type="file" accept="application/json" hidden onChange={e=> e.target.files?.[0] && importData(e.target.files[0])} />
            </label>
            <button className="btn" onClick={resetData}>Reset</button>
          </div>

          <h3 className="section-title" style={{marginTop:12}}>Pro features</h3>
          <p className="small">{proUnlocked ? 'Pro unlocked — enjoy hi-res exports and bonus themes.' : 'Unlock hi-res exports and bonus packs.'}</p>
          {!proUnlocked && <div id="paypal-container" className="toolbar"></div>}
        </aside>
      </div>

      <Designer open={designerOpen} onClose={() => setDesignerOpen(false)} productType={productType} quote={current} proUnlocked={proUnlocked} />

      <footer className="footer">
        <div>© 2025 Quoted • <a href="/privacy/PRIVACY.md" style={{color:'#ffd166'}}>Privacy</a></div>
      </footer>
    </div>
  );
}
