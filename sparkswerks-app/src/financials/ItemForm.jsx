import React, { useState } from 'react';
import { ITEM_TYPES, ITEM_UNITS, money, num, round2, uid } from '../lib/finance.js';
import { optionsWith } from '../lib/lists.js';
import { Check, Field, Modal, btn, inputCls } from './ui.jsx';

// Add or edit one entry in the price list.
export default function ItemForm({ item, onSave, onClose }) {
  const isNew = !item;
  const [form, setForm] = useState(
    item
      ? { ...item, rate: String(item.rate), cost: item.cost ? String(item.cost) : '' }
      : { name: '', sku: '', type: ITEM_TYPES[0] || 'Service', description: '', rate: '', cost: '', unit: ITEM_UNITS[0] || 'each', taxable: false, active: true }
  );
  const [error, setError] = useState('');
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  const rate = num(form.rate);
  const cost = num(form.cost);
  const margin = rate > 0 && cost > 0 ? Math.round(((rate - cost) / rate) * 100) : null;

  const save = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setError('Give the item a name.');
    if (form.rate === '' || rate < 0) return setError('Enter the price you charge. Use 0 if it varies by job.');
    if (cost < 0) return setError('Cost cannot be negative.');
    const name = form.name.trim();
    // A renamed price-book item is shown under its new name, not the row it was imported from.
    const renamed = item && item.name !== name ? { base: name, variant: '' } : {};
    onSave({ ...form, ...renamed, category: String(form.category || '').trim(), id: item?.id ?? uid('it'), name, sku: form.sku.trim(), description: form.description.trim(), rate: round2(rate), cost: round2(cost) });
  };

  return (
    <Modal
      title={isNew ? 'New item' : 'Edit item'}
      onClose={onClose}
      footer={
        <>
          <button type="button" className={btn.secondary} onClick={onClose}>Cancel</button>
          <button type="submit" form="item-form" className={btn.primary}>{isNew ? 'Add item' : 'Save item'}</button>
        </>
      }
    >
      <form id="item-form" onSubmit={save} className="grid grid-cols-2 gap-3">
        <Field label="Name" className="col-span-2">
          <input className={inputCls} value={form.name} onChange={(e) => set({ name: e.target.value })} placeholder="e.g. Install GFCI receptacle" autoFocus />
        </Field>
        <Field label="Section" hint="Groups the item on estimates, e.g. Recessed Lighting." className="col-span-2">
          <input className={inputCls} value={form.category || ''} onChange={(e) => set({ category: e.target.value })} placeholder="Optional" />
        </Field>
        <Field label="Type">
          <select
            className={inputCls}
            value={form.type}
            onChange={(e) => set({ type: e.target.value, ...(isNew ? { taxable: e.target.value === 'Material' || e.target.value === 'Equipment' } : {}) })}
          >
            {optionsWith(ITEM_TYPES, form.type).map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
        <Field label="SKU / code">
          <input className={inputCls} value={form.sku} onChange={(e) => set({ sku: e.target.value })} placeholder="Optional" />
        </Field>
        <Field label="Description on estimates and invoices" className="col-span-2">
          <textarea className={inputCls} rows={2} value={form.description} onChange={(e) => set({ description: e.target.value })} placeholder="What the client sees under the item name" />
        </Field>
        <Field label="Price you charge">
          <input className={inputCls} type="number" inputMode="decimal" min="0" step="0.01" value={form.rate} onChange={(e) => set({ rate: e.target.value })} placeholder="0.00" />
        </Field>
        <Field label="Per">
          <select className={inputCls} value={form.unit} onChange={(e) => set({ unit: e.target.value })}>
            {optionsWith(ITEM_UNITS, form.unit).map((u) => <option key={u}>{u}</option>)}
          </select>
        </Field>
        <Field label="Your cost" hint={margin === null ? 'Optional. Never shown to clients.' : `Margin ${margin}% (${money(rate - cost)} per ${form.unit})`} className="col-span-2 sm:col-span-1">
          <input className={inputCls} type="number" inputMode="decimal" min="0" step="0.01" value={form.cost} onChange={(e) => set({ cost: e.target.value })} placeholder="0.00" />
        </Field>
        <div className="col-span-2 sm:col-span-1 flex flex-col justify-center gap-2 sm:pt-4">
          <Check label="Charge sales tax on this item" checked={form.taxable} onChange={(v) => set({ taxable: v })} />
          <Check label="Show in click-to-add" checked={form.active} onChange={(v) => set({ active: v })} />
        </div>
        {error && <p className="col-span-2 text-sm font-medium text-red-600" role="alert">{error}</p>}
      </form>
    </Modal>
  );
}
