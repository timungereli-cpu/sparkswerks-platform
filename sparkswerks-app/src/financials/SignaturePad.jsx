import React, { useEffect, useRef, useState } from 'react';
import { Eraser, PenLine } from 'lucide-react';
import { btn, inputCls } from './ui.jsx';

const OUT_WIDTH = 600; // the saved picture is scaled to this, so signatures stay small

// Where the customer signs with a finger or stylus, plus their printed name.
// `onAccept(image, name)` gets the signature as a PNG on a white background.
export default function SignaturePad({ onAccept, defaultName = '' }) {
  const canvasRef = useRef(null);
  const drawn = useRef(false);
  const [hasInk, setHasInk] = useState(false);
  const [name, setName] = useState(defaultName);
  const [problem, setProblem] = useState('');

  useEffect(() => {
    const c = canvasRef.current;
    const setup = () => {
      const dpr = window.devicePixelRatio || 1;
      const r = c.getBoundingClientRect();
      c.width = Math.max(1, Math.round(r.width * dpr));
      c.height = Math.max(1, Math.round(r.height * dpr));
      const ctx = c.getContext('2d');
      ctx.scale(dpr, dpr);
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#0A1A2B';
      drawn.current = false;
      setHasInk(false);
    };
    setup();
    let drawing = false;
    const ctx = () => c.getContext('2d');
    const pt = (e) => { const b = c.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
    const down = (e) => {
      e.preventDefault();
      drawing = true;
      try { c.setPointerCapture(e.pointerId); } catch (err) { /* not every pointer can be captured */ }
      const p = pt(e);
      const k = ctx();
      k.beginPath();
      k.moveTo(p.x, p.y);
      // A tap leaves a dot.
      k.lineTo(p.x + 0.1, p.y + 0.1);
      k.stroke();
      if (!drawn.current) { drawn.current = true; setHasInk(true); setProblem(''); }
    };
    const move = (e) => { if (!drawing) return; const p = pt(e); const k = ctx(); k.lineTo(p.x, p.y); k.stroke(); };
    const up = () => { drawing = false; };
    c.addEventListener('pointerdown', down);
    c.addEventListener('pointermove', move);
    c.addEventListener('pointerup', up);
    c.addEventListener('pointercancel', up);
    // Turning the phone changes the box size; start again rather than stretch the ink.
    let width = c.getBoundingClientRect().width;
    const onResize = () => { const w = c.getBoundingClientRect().width; if (Math.abs(w - width) > 1) { width = w; setup(); } };
    window.addEventListener('resize', onResize);
    c.__clear = setup;
    return () => {
      c.removeEventListener('pointerdown', down);
      c.removeEventListener('pointermove', move);
      c.removeEventListener('pointerup', up);
      c.removeEventListener('pointercancel', up);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const accept = () => {
    if (!drawn.current) { setProblem('Ask the customer to sign in the box first.'); return; }
    if (!name.trim()) { setProblem("Add the customer's printed name."); return; }
    const c = canvasRef.current;
    const scale = Math.min(1, OUT_WIDTH / c.width);
    const out = document.createElement('canvas');
    out.width = Math.round(c.width * scale);
    out.height = Math.round(c.height * scale);
    const o = out.getContext('2d');
    o.fillStyle = '#fff';
    o.fillRect(0, 0, out.width, out.height);
    o.drawImage(c, 0, 0, out.width, out.height);
    onAccept(out.toDataURL('image/png'), name.trim());
  };

  return (
    <div className="space-y-3">
      <div>
        <div className="flex items-center justify-between mb-1">
          <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Customer signature</span>
          {hasInk && <button type="button" className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-800" onClick={() => canvasRef.current.__clear()}><Eraser size={13} /> Clear</button>}
        </div>
        <div className="theme-light relative border border-dashed border-slate-400 rounded-lg bg-white">
          <canvas ref={canvasRef} className="block w-full h-36 cursor-crosshair rounded-lg" style={{ touchAction: 'none' }} data-testid="signature-pad" aria-label="Signature box" />
          {!hasInk && <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-sm text-slate-400">Sign here</div>}
        </div>
      </div>
      <label className="block">
        <span className="block text-[11px] font-bold uppercase tracking-wide text-slate-500 mb-1">Printed name</span>
        <input className={inputCls} value={name} onChange={(e) => { setName(e.target.value); setProblem(''); }} placeholder="Customer name" autoComplete="off" aria-label="Customer printed name" />
      </label>
      {problem && <p className="text-sm font-bold text-amber-700" role="alert">{problem}</p>}
      <button type="button" className={`${btn.primary} w-full justify-center`} onClick={accept} data-testid="accept-sign"><PenLine size={16} /> Accept &amp; sign</button>
    </div>
  );
}
