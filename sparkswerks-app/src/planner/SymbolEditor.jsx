import React, { useState } from 'react';
import { Copy, Trash2 } from 'lucide-react';
import { Field, Modal, btn, inputCls } from '../financials/ui.jsx';
import { BASES, CATEGORY_COLORS, SWATCHES, SymbolPreview, normalizeSymbol } from './symbols.jsx';

const blank = (category) => ({ id: '', name: '', category: category || 'Receptacles', base: 'receptacle', text: '', color: CATEGORY_COLORS[category] || CATEGORY_COLORS.Receptacles, size: 'M', standard: false });

// Add a symbol, or change one: name, category, shape, letters, colour and size.
// `treatAsNew` with a symbol given means "start a new one from this copy".
export default function SymbolEditor({ symbol, treatAsNew = false, categories, usedCount = 0, onSave, onDelete, onDuplicate, onClose }) {
  const isNew = !symbol || treatAsNew;
  const [form, setForm] = useState(symbol ? { ...symbol } : blank(categories[0]));
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const set = (patch) => { setForm((f) => ({ ...f, ...patch })); setError(''); };
  const base = BASES[form.base] || BASES.circle;
  const lettersHint = base.text === 'sub' ? 'Shown small beside the S. Example: 3 for a three-way.' : base.text === 'inside' ? 'Shown inside the shape. Up to about 4 letters fits best.' : 'Shown beside the symbol. Example: GFI or WP.';

  const save = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setError('Give the symbol a name.');
    if (!form.category.trim()) return setError('Choose or type a category.');
    onSave(normalizeSymbol({ ...form, id: isNew ? '' : form.id, standard: isNew ? false : form.standard, name: form.name.trim(), category: form.category.trim(), text: String(form.text).trim() }), isNew);
  };

  return (
    <Modal
      wide
      title={isNew ? 'New symbol' : 'Edit symbol'}
      onClose={onClose}
      footer={
        <>
          {!isNew && (confirmDelete
            ? <><span className="text-xs text-slate-600 self-center mr-auto">{usedCount > 0 ? `Used ${usedCount} time${usedCount === 1 ? '' : 's'} on your plans. Those stay as they are.` : 'Remove it from the library?'}</span><button type="button" className={btn.danger} onClick={() => onDelete(symbol)}>Delete symbol</button><button type="button" className={btn.secondary} onClick={() => setConfirmDelete(false)}>Keep</button></>
            : <><button type="button" className={`${btn.secondary} text-red-600 mr-auto`} onClick={() => setConfirmDelete(true)}><Trash2 size={15} /> Delete</button><button type="button" className={btn.secondary} onClick={() => onDuplicate(symbol)}><Copy size={15} /> Duplicate</button></>)}
          {!confirmDelete && <button type="button" className={btn.secondary} onClick={onClose}>Cancel</button>}
          {!confirmDelete && <button type="submit" form="symbol-form" className={btn.primary}>{isNew ? 'Add symbol' : 'Save symbol'}</button>}
        </>
      }
    >
      <form id="symbol-form" onSubmit={save} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="sm:col-span-1 flex sm:flex-col items-center gap-3">
          <div className="w-28 h-28 shrink-0 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center" data-testid="symbol-preview"><SymbolPreview symbol={form} size={104} zoom={0.75} /></div>
          <p className="text-xs text-slate-500 sm:text-center">{form.name || 'New symbol'}<br /><span className="text-slate-400">{base.label}</span></p>
        </div>

        <div className="sm:col-span-2 grid grid-cols-2 gap-3 content-start">
          <Field label="Name" className="col-span-2">
            <input className={inputCls} value={form.name} onChange={(e) => set({ name: e.target.value })} placeholder="e.g. Pool light, 12 V" autoFocus={isNew} />
          </Field>
          <Field label="Category" hint="Pick one, or type a new one.">
            <input className={inputCls} list="symbol-categories" value={form.category} onChange={(e) => set({ category: e.target.value })} />
            <datalist id="symbol-categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
          </Field>
          <Field label="Letters" hint={lettersHint}>
            <input className={inputCls} value={form.text} maxLength={8} onChange={(e) => set({ text: e.target.value })} placeholder="Optional" />
          </Field>
          <div>
            <span className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-1">Size on plan</span>
            <div className="flex gap-1.5" role="radiogroup" aria-label="Size on plan">
              {[['S', 'Small'], ['M', 'Medium'], ['L', 'Large']].map(([id, label]) => (
                <button key={id} type="button" role="radio" aria-checked={form.size === id} onClick={() => set({ size: id })} className={`flex-1 px-2 py-1.5 rounded-md text-xs font-bold border ${form.size === id ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'}`}>{label}</button>
              ))}
            </div>
          </div>
          <div>
            <span className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-1">Colour</span>
            <div className="flex flex-wrap items-center gap-1.5">
              {SWATCHES.map((c) => (
                <button key={c} type="button" onClick={() => set({ color: c })} aria-label={`Colour ${c}`} aria-pressed={form.color.toLowerCase() === c.toLowerCase()} className={`w-6 h-6 rounded-full border-2 ${form.color.toLowerCase() === c.toLowerCase() ? 'border-slate-900 ring-2 ring-slate-300' : 'border-white ring-1 ring-slate-300'}`} style={{ backgroundColor: c }} />
              ))}
              <input type="color" value={form.color} onChange={(e) => set({ color: e.target.value })} aria-label="Custom colour" className="w-7 h-7 p-0 border border-slate-300 rounded cursor-pointer bg-white" />
            </div>
          </div>
        </div>

        <div className="sm:col-span-3">
          <span className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-1">Shape</span>
          <div className="grid grid-cols-6 sm:grid-cols-9 gap-1.5 max-h-44 overflow-y-auto p-1 border border-slate-200 rounded-lg bg-slate-50" role="radiogroup" aria-label="Shape" data-testid="shape-picker">
            {Object.entries(BASES).map(([id, b]) => (
              <button key={id} type="button" role="radio" aria-checked={form.base === id} aria-label={b.label} title={b.label} data-base={id} onClick={() => set({ base: id })} className={`aspect-square flex items-center justify-center rounded-md border bg-white ${form.base === id ? 'border-blue-500 ring-2 ring-blue-200' : 'border-slate-200 hover:border-blue-300'}`}>
                <SymbolPreview symbol={{ base: id, text: b.text === 'inside' ? 'A' : b.text === 'sub' ? '3' : '', color: form.color, size: 'M' }} size={30} />
              </button>
            ))}
          </div>
        </div>
        {error && <p className="sm:col-span-3 text-sm font-medium text-red-600" role="alert">{error}</p>}
      </form>
    </Modal>
  );
}
