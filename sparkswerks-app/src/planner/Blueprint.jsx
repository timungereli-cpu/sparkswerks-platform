import React, { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Maximize2, Minus, Move, Plus, Ruler, Trash2, Upload, X } from 'lucide-react';
import { Check, Field, Modal, btn, inputCls } from '../financials/ui.jsx';
import { MAX_FILE_BYTES, fileSize } from '../lib/documents.js';
import { isContractor } from '../lib/finance.js';
import { clientLabel } from '../inspections/InspectionBar.jsx';
import { BLUEPRINT_ACCEPT, MAX_BLUEPRINT_BYTES, canvasPreview, canvasToBlob, isImageFile, isPdfFile, openPdf, renderImage, renderPdfPage } from './blueprint.js';
import { FLOORS, feetText } from './plans.js';

const blue = `${btn.primary} !bg-blue-600 hover:!bg-blue-700`;

// Choose a blueprint (a PDF sheet or a picture), the floor it shows and who the plan is for.
// onSave receives { blob, w, h, name, page, floor, clientId, file, keepOriginal }.
export function BlueprintUpload({ plan, floor, clients, replacing, onSave, onClose }) {
  const [file, setFile] = useState(null);
  const [pdf, setPdf] = useState(null); // { doc, pages }
  const [page, setPage] = useState(1);
  const [canvas, setCanvas] = useState(null);
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [toFloor, setToFloor] = useState(floor);
  const [clientId, setClientId] = useState(plan.clientId);
  const [keepOriginal, setKeepOriginal] = useState(true);
  const job = useRef(0);

  const sorted = [...clients].sort((a, b) => a.name.localeCompare(b.name));
  const customers = sorted.filter((c) => !isContractor(c));
  const contractors = sorted.filter(isContractor);
  const picked = clients.find((c) => String(c.id) === clientId);
  const tooBigToFile = file && file.size > MAX_FILE_BYTES;
  const occupied = plan.blueprints[toFloor] && !(replacing && toFloor === floor);

  const show = (c) => { setCanvas(c); setPreview(canvasPreview(c)); };

  const choose = async (picked) => {
    const id = ++job.current;
    setError(''); setCanvas(null); setPreview(''); setPdf(null); setPage(1); setFile(picked || null);
    if (!picked) return;
    if (picked.size > MAX_BLUEPRINT_BYTES) return setError(`That file is ${fileSize(picked.size)}. A blueprint can be up to ${fileSize(MAX_BLUEPRINT_BYTES)}.`);
    if (!isPdfFile(picked) && !isImageFile(picked)) return setError('Choose a PDF or an image (JPG, PNG, WebP).');
    try {
      if (isPdfFile(picked)) {
        setBusy('Opening the PDF…');
        const opened = await openPdf(picked);
        if (id !== job.current) return;
        setPdf(opened);
        setBusy('Drawing page 1…');
        const c = await renderPdfPage(opened.doc, 1);
        if (id !== job.current) return;
        show(c);
      } else {
        setBusy('Reading the picture…');
        const c = await renderImage(picked);
        if (id !== job.current) return;
        show(c);
      }
    } catch (err) {
      if (id !== job.current) return;
      setError(isPdfFile(picked) ? 'That PDF could not be opened. If it is password-protected, save an unlocked copy or upload a picture of the sheet instead.' : 'That picture could not be read. Try a JPG or PNG.');
    } finally {
      if (id === job.current) setBusy('');
    }
  };

  const turnTo = async (n) => {
    if (!pdf) return;
    const next = Math.min(pdf.pages, Math.max(1, n));
    const id = ++job.current;
    setPage(next); setError(''); setBusy(`Drawing page ${next}…`);
    try {
      const c = await renderPdfPage(pdf.doc, next);
      if (id === job.current) show(c);
    } catch (err) {
      if (id === job.current) setError('That page could not be drawn.');
    } finally {
      if (id === job.current) setBusy('');
    }
  };

  useEffect(() => () => { job.current += 1; }, []);

  const save = async () => {
    if (!canvas || busy) return;
    setBusy('Saving…');
    try {
      const blob = await canvasToBlob(canvas);
      await onSave({ blob, w: canvas.width, h: canvas.height, name: file.name, page: pdf ? page : 0, floor: toFloor, clientId, file, keepOriginal: !!picked && keepOriginal && !tooBigToFile });
    } catch (err) {
      setError('The blueprint could not be saved. Try a smaller file.');
      setBusy('');
    }
  };

  return (
    <Modal
      title={replacing ? 'Replace the blueprint' : 'Add a blueprint'}
      wide
      onClose={onClose}
      footer={
        <>
          <button type="button" className={btn.secondary} onClick={onClose}>Cancel</button>
          <button type="button" className={blue} disabled={!canvas || !!busy} onClick={save} data-testid="blueprint-save">{busy === 'Saving…' ? 'Saving…' : 'Put it on the plan'}</button>
        </>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" data-testid="blueprint-upload">
        <div className="min-w-0 space-y-3">
          <label className="block">
            <span className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-1">Blueprint file</span>
            <span className="flex items-center gap-2 px-3 py-2.5 border-2 border-dashed border-slate-300 rounded-md text-sm text-slate-700 cursor-pointer hover:border-blue-400 hover:bg-blue-50">
              <Upload size={16} className="shrink-0 text-blue-600" />
              <span className="truncate">{file ? file.name : 'Choose a PDF or picture'}</span>
              <input id="blueprint-file" type="file" accept={BLUEPRINT_ACCEPT} className="sr-only" onChange={(e) => choose(e.target.files && e.target.files[0])} />
            </span>
            <span className="block text-xs text-slate-400 mt-1">PDF, JPG or PNG, up to {fileSize(MAX_BLUEPRINT_BYTES)}. One sheet goes on one floor.</span>
          </label>
          {pdf && pdf.pages > 1 && (
            <div>
              <label htmlFor="blueprint-page" className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-1">Page (this PDF has {pdf.pages})</label>
              <div className="flex items-center gap-2">
                <button type="button" className={btn.small} onClick={() => turnTo(page - 1)} disabled={page <= 1 || !!busy} aria-label="Previous page"><Minus size={14} /></button>
                <select id="blueprint-page" className={`${inputCls} !w-auto`} value={page} onChange={(e) => turnTo(Number(e.target.value))} disabled={!!busy}>
                  {Array.from({ length: pdf.pages }, (_, i) => <option key={i + 1} value={i + 1}>Page {i + 1}</option>)}
                </select>
                <button type="button" className={btn.small} onClick={() => turnTo(page + 1)} disabled={page >= pdf.pages || !!busy} aria-label="Next page"><Plus size={14} /></button>
              </div>
            </div>
          )}
          <Field label="Floor">
            <select id="blueprint-floor" className={inputCls} value={toFloor} onChange={(e) => setToFloor(e.target.value)}>
              {FLOORS.map((f) => <option key={f.id} value={f.id}>{f.label}{plan.blueprints[f.id] ? ' (has a blueprint)' : ''}</option>)}
            </select>
          </Field>
          {occupied && <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded px-2 py-1.5">That floor already has a blueprint. This one will replace it; what is drawn on the floor stays.</p>}
          <Field label="Customer or contractor" hint={picked ? undefined : 'Link the plan so the blueprint is filed with their record.'}>
            <select id="blueprint-client" className={inputCls} value={clientId} onChange={(e) => setClientId(e.target.value)}>
              <option value="">Not linked</option>
              {customers.length > 0 && <optgroup label="Customers">{customers.map((c) => <option key={c.id} value={String(c.id)}>{clientLabel(c, clients)}</option>)}</optgroup>}
              {contractors.length > 0 && <optgroup label="Contractors">{contractors.map((c) => <option key={c.id} value={String(c.id)}>{c.name}</option>)}</optgroup>}
            </select>
          </Field>
          {picked && (
            tooBigToFile
              ? <p className="text-xs text-slate-500">The original is over {fileSize(MAX_FILE_BYTES)}, so only the plan picture is kept, not a copy in {picked.name}’s Files.</p>
              : <Check label={`Also keep the original in ${picked.name}’s Files, under Plans / drawings`} checked={keepOriginal} onChange={setKeepOriginal} />
          )}
        </div>
        <div className="min-w-0">
          <span className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-1">Preview</span>
          <div className="relative border border-slate-200 rounded-md bg-slate-50 min-h-[12rem] flex items-center justify-center overflow-hidden">
            {preview ? <img src={preview} alt={`Preview of ${file ? file.name : 'the blueprint'}`} className="max-w-full max-h-72 object-contain" data-testid="blueprint-preview" /> : <span className="text-sm text-slate-400 px-4 text-center">{busy || 'The sheet appears here once you choose a file.'}</span>}
            {preview && busy && <span className="absolute inset-0 bg-white/70 flex items-center justify-center text-sm font-bold text-slate-700">{busy}</span>}
          </div>
          {error && <p role="alert" className="mt-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded px-2.5 py-2" data-testid="blueprint-error">{error}</p>}
          <p className="text-xs text-slate-500 mt-2">It is drawn under the plan as a guide. Afterwards use <b>Set scale</b> to make it true to size: mark two points a known distance apart.</p>
        </div>
      </div>
    </Modal>
  );
}

const tool = 'inline-flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md text-xs font-bold border whitespace-nowrap';
const toolOff = `${tool} border-slate-300 bg-white text-slate-700 hover:bg-slate-50`;
const toolOn = `${tool} border-blue-500 bg-blue-600 text-white`;

// The floating controls for the blueprint under the current floor.
export function BlueprintPanel({ blueprint, missing, mode, setMode, onPatch, onResize, onFit, onReplace, onRemove, onClose }) {
  const [confirming, setConfirming] = useState(false);
  // While marking points or dragging, shrink to a strip so the sheet is not covered.
  if (mode === 'bpscale' || mode === 'bpmove') {
    return (
      <div className="no-print absolute bottom-16 left-1/2 -translate-x-1/2 z-20 w-max max-w-[calc(100%-4rem)] bg-white border border-blue-300 rounded-lg shadow-lg pl-3 pr-1.5 py-1.5 flex items-center gap-2 text-xs text-slate-700" data-testid="blueprint-panel">
        {mode === 'bpscale' ? <Ruler size={14} className="shrink-0 text-blue-600" /> : <Move size={14} className="shrink-0 text-blue-600" />}
        <span className="min-w-0">{mode === 'bpscale' ? 'Tap two points a known distance apart, such as the ends of a dimensioned wall.' : 'Drag the blueprint to line it up.'}</span>
        <button type="button" className={toolOn} onClick={() => setMode('select')} data-testid={mode === 'bpscale' ? 'blueprint-scale' : 'blueprint-move'}>{mode === 'bpscale' ? 'Cancel' : 'Done'}</button>
      </div>
    );
  }
  return (
    <div className="no-print absolute top-[4.25rem] right-8 left-8 sm:left-auto sm:w-72 z-20 bg-white border border-slate-300 rounded-lg shadow-lg p-2 sm:p-2.5 space-y-1.5 sm:space-y-2" data-testid="blueprint-panel">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs font-bold text-slate-800 truncate" title={blueprint.name}>{blueprint.name}{blueprint.page ? ` · page ${blueprint.page}` : ''}</div>
          <div className="text-[11px] text-slate-500 truncate" data-testid="blueprint-size">{feetText(blueprint.w * blueprint.scale / 20)} × {feetText(blueprint.h * blueprint.scale / 20)} on the plan{blueprint.scaled ? '' : ' · scale not set'}</div>
        </div>
        <button type="button" onClick={onClose} aria-label="Close blueprint controls" className="p-1 rounded hover:bg-slate-100 text-slate-500"><X size={15} /></button>
      </div>
      {missing && <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded px-2 py-1.5">The picture for this blueprint is no longer on this device. Use Replace to upload it again.</p>}
      <label className="flex items-center gap-2 text-xs font-bold text-slate-600">
        <span className="shrink-0 w-12">Fade</span>
        <input type="range" min="10" max="100" step="5" value={Math.round(blueprint.opacity * 100)} onChange={(e) => onPatch({ opacity: Number(e.target.value) / 100 })} className="flex-1 min-w-0 accent-blue-600" aria-label="Blueprint strength" />
        <span className="shrink-0 w-9 text-right font-normal text-slate-500">{Math.round(blueprint.opacity * 100)}%</span>
      </label>
      {/* Phones: one row that scrolls sideways, so the sheet stays visible. */}
      <div className="flex flex-nowrap sm:flex-wrap gap-1.5 overflow-x-auto sm:overflow-visible -mx-0.5 px-0.5">
        <button type="button" className={toolOff} onClick={() => setMode('bpscale')} data-testid="blueprint-scale"><Ruler size={13} /> Set scale</button>
        <button type="button" className={toolOff} onClick={() => setMode('bpmove')} data-testid="blueprint-move"><Move size={13} /> Move</button>
        <button type="button" className={toolOff} onClick={() => onResize(1 / 1.05)} aria-label="Make the blueprint smaller"><Minus size={13} /></button>
        <button type="button" className={toolOff} onClick={() => onResize(1.05)} aria-label="Make the blueprint larger"><Plus size={13} /></button>
        <button type="button" className={toolOff} onClick={onFit} data-testid="blueprint-fit"><Maximize2 size={13} /> Fit</button>
        <button type="button" className={toolOff} aria-pressed={!!blueprint.hidden} onClick={() => onPatch({ hidden: !blueprint.hidden })} data-testid="blueprint-hide">{blueprint.hidden ? <Eye size={13} /> : <EyeOff size={13} />} {blueprint.hidden ? 'Show' : 'Hide'}</button>
        <span className="hidden sm:block basis-full h-px bg-slate-100" />
        {confirming ? (
          <>
            <span className="shrink-0 self-center text-xs text-slate-700 whitespace-nowrap">Remove this blueprint?</span>
            <button type="button" className={`${tool} border-red-600 bg-red-600 text-white`} onClick={onRemove} data-testid="blueprint-remove-confirm">Remove</button>
            <button type="button" className={toolOff} onClick={() => setConfirming(false)}>Keep</button>
          </>
        ) : (
          <>
            <button type="button" className={toolOff} onClick={onReplace}><Upload size={13} /> Replace</button>
            <button type="button" className={`${toolOff} !text-red-600`} onClick={() => setConfirming(true)} data-testid="blueprint-remove"><Trash2 size={13} /> Remove</button>
          </>
        )}
      </div>
    </div>
  );
}

// Asks how far apart the two marked points really are.
export function ScaleWindow({ currentFeet, onApply, onClose }) {
  const [feet, setFeet] = useState('');
  const [inches, setInches] = useState('');
  const total = (Number(feet) || 0) + (Number(inches) || 0) / 12;
  return (
    <Modal
      title="Set the blueprint’s scale"
      onClose={onClose}
      footer={
        <>
          <button type="button" className={btn.secondary} onClick={onClose}>Cancel</button>
          <button type="submit" form="blueprint-scale-form" className={blue} disabled={!(total > 0)}>Set scale</button>
        </>
      }
    >
      <form id="blueprint-scale-form" onSubmit={(e) => { e.preventDefault(); if (total > 0) onApply(total); }} className="space-y-3">
        <p className="text-sm text-slate-600">How far apart are the two points you marked, in real life? They measure {feetText(currentFeet)} on the plan now.</p>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Feet"><input id="scale-feet" className={inputCls} inputMode="decimal" value={feet} onChange={(e) => setFeet(e.target.value.replace(/[^0-9.]/g, ''))} autoFocus /></Field>
          <Field label="Inches"><input id="scale-inches" className={inputCls} inputMode="decimal" value={inches} onChange={(e) => setInches(e.target.value.replace(/[^0-9.]/g, ''))} /></Field>
        </div>
        <p className="text-xs text-slate-500">The blueprint is resized so that distance is right. What you have already drawn does not move.</p>
      </form>
    </Modal>
  );
}
