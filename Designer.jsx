
import React, { useEffect, useRef, useState } from "react";

export default function Designer({ open, onClose, productType='mug', quote, proUnlocked }){
  const canvasRef = useRef(null);
  const [size, setSize] = useState(proUnlocked ? 2048 : 1024);
  const [bg, setBg] = useState('#111111');
  const [fg, setFg] = useState('#ffffff');
  const [font, setFont] = useState('Inter');

  useEffect(() => { if (open) draw(); }, [open, productType, quote, size, bg, fg, font]);

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas || !quote) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width = size;
    const H = canvas.height = size;
    ctx.fillStyle = bg; ctx.fillRect(0,0,W,H);
    ctx.fillStyle = '#222';
    if (productType === 'mug') {
      const r = W * 0.28;
      ctx.beginPath();
      // @ts-ignore
      ctx.roundRect(W*0.18, H*0.22, r*2.2, r*1.8, 20);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(W*0.68, H*0.5, r*0.55, -Math.PI/2, Math.PI/2);
      ctx.arc(W*0.68, H*0.5, r*0.35, Math.PI/2, -Math.PI/2, true);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(W*0.25, H*0.25);
      ctx.lineTo(W*0.4, H*0.18);
      ctx.lineTo(W*0.6, H*0.18);
      ctx.lineTo(W*0.75, H*0.25);
      ctx.lineTo(W*0.7, H*0.85);
      ctx.lineTo(W*0.3, H*0.85);
      ctx.closePath();
      ctx.fill();
    }
    const area = { x: W*0.25, y: H*0.35, w: W*0.5, h: H*0.3 };
    ctx.fillStyle = fg;
    const max = area.w * 0.9;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let sizePx = Math.min(64, Math.floor(area.w / 12));
    ctx.font = `bold ${sizePx}px ${font}`;
    const words = (`${quote.text}`).split(' ');
    const lines = [];
    let line = '';
    const measure = t => ctx.measureText(t).width;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (measure(test) < max) line = test; else { lines.push(line); line = w; }
    }
    if (line) lines.push(line);
    const centerY = area.y + area.h/2;
    const lineH = sizePx * 1.25;
    const startY = centerY - (lines.length-1)*lineH/2;
    lines.forEach((ln, i) => ctx.fillText(ln, W/2, startY + i*lineH));
    ctx.font = `italic ${Math.floor(sizePx*0.7)}px ${font}`;
    ctx.fillText(`— ${quote.author || 'Unknown'}`, W/2, area.y + area.h + lineH*0.6);
  };

  const download = () => {
    const url = canvasRef.current.toDataURL('image/png');
    const a = Object.assign(document.createElement('a'), { href: url, download: `quoted-${productType}.png` });
    document.body.appendChild(a); a.click(); a.remove();
  };

  if (!open) return null;
  return (
    <div role="dialog" aria-modal="true" aria-label="Product designer"
      style={{position:'fixed',inset:0,background:'#0009',display:'grid',placeItems:'center',zIndex:1000}}>
      <div className="card" style={{width:'min(96vw,960px)'}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:8,marginBottom:8}}>
          <strong>Designer — {productType === 'mug' ? 'Mug' : 'T-shirt'} mockup</strong>
          <div className="actions">
            <button className="btn" onClick={download}>Download PNG</button>
            <button className="btn" onClick={onClose}>Close</button>
          </div>
        </div>
        {!proUnlocked && (<p className="small" style={{color:'#ffd166'}}>Free mode exports at {size}px. Unlock Pro for 2048px in Settings.</p>)}
        <div className="toolbar" style={{marginBottom:8}}>
          <label className="btn">Foreground
            <input type="color" value={fg} onChange={e=>setFg(e.target.value)} hidden />
          </label>
          <label className="btn">Background
            <input type="color" value={bg} onChange={e=>setBg(e.target.value)} hidden />
          </label>
          <select className="btn" value={font} onChange={e=>setFont(e.target.value)} aria-label="Font">
            <option>Inter</option><option>Georgia</option><option>Cinzel</option><option>Times New Roman</option>
          </select>
          <select className="btn" value={productType} onChange={e=>setProductType(e.target.value)} aria-label="Product">
            <option value="mug">Mug</option><option value="tshirt">T-shirt</option>
          </select>
          <select className="btn" value={size} onChange={e=>setSize(parseInt(e.target.value))} aria-label="Export size">
            <option value={1024}>1024px</option>
            <option value={2048} disabled={!proUnlocked}>2048px (Pro)</option>
          </select>
        </div>
        <div style={{display:'grid',placeItems:'center',background:'#0f0f10',padding:8,borderRadius:12}}>
          <canvas ref={canvasRef} width={size} height={size} style={{width:'100%',height:'auto',maxHeight:'65vh',borderRadius:12}} />
        </div>
        <div className="small" style={{marginTop:8}}>
          Tip: Use the exported PNG in Printify/Printful product editors.
        </div>
      </div>
    </div>
  );
}
