import React, { useState } from 'react';
import { Pencil, Plus, Search, Tag, Trash2 } from 'lucide-react';
import { ITEM_TYPES, money } from '../lib/finance.js';
import ItemForm from './ItemForm.jsx';
import { ConfirmDialog, EmptyState, btn, inputCls } from './ui.jsx';

// The price list: everything that can be clicked onto an estimate or invoice.
export default function ItemsView({ items, setItems, showToast, canEdit = true }) {
  const [query, setQuery] = useState('');
  const [type, setType] = useState('All');
  const [category, setCategory] = useState('All');
  const categories = [...new Set(items.map((i) => i.category).filter(Boolean))];
  const [editing, setEditing] = useState(null); // an item, or 'new'
  const [deleting, setDeleting] = useState(null);

  const q = query.trim().toLowerCase();
  const shown = items
    .filter((i) => type === 'All' || i.type === type)
    .filter((i) => category === 'All' || i.category === category)
    .filter((i) => !q || [i.name, i.sku, i.description, i.category, i.group].some((s) => String(s || '').toLowerCase().includes(q)));

  const save = (item) => {
    setItems((list) => (list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item]));
    setEditing(null);
    showToast(editing === 'new' ? 'Item added to price list' : 'Item saved');
  };
  const toggleActive = (item) => setItems((list) => list.map((x) => (x.id === item.id ? { ...x, active: !x.active } : x)));

  return (
    <div className="p-3 sm:p-6 max-w-6xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Products &amp; services</h2>
          <p className="text-sm text-slate-500">Your price list, at standard (non-member) rates. Active items appear as click-to-add buttons on estimates and invoices.{canEdit ? '' : ' Only an administrator can change it.'}</p>
        </div>
        {canEdit && <button type="button" className={btn.primary} onClick={() => setEditing('new')}><Plus size={16} /> New item</button>}
      </div>

      <div className="flex flex-col sm:flex-row gap-2 mb-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className={`${inputCls} pl-8`} placeholder="Search items" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search items" />
        </div>
        {categories.length > 0 && (
          <select className={`${inputCls} sm:w-64`} value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by section">
            <option value="All">All sections ({items.length})</option>
            {categories.map((c) => <option key={c} value={c}>{c} ({items.filter((i) => i.category === c).length})</option>)}
          </select>
        )}
        <select className={`${inputCls} sm:w-48`} value={type} onChange={(e) => setType(e.target.value)} aria-label="Filter by type">
          <option>All</option>
          {[...new Set([...ITEM_TYPES, ...items.map((i) => i.type)])].map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
        {shown.length === 0 ? (
          <EmptyState icon={Tag} title={items.length === 0 ? 'No items yet' : 'No items match'} action={items.length === 0 && canEdit && <button type="button" className={btn.primary} onClick={() => setEditing('new')}><Plus size={16} /> Add your first item</button>}>
            {items.length === 0 ? 'Add the services and materials you sell most so they are one click away.' : 'Try a different search or type.'}
          </EmptyState>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-100 text-slate-500 uppercase font-bold text-xs">
              <tr>
                <th className="p-3">Item</th>
                <th className="p-3">Type</th>
                <th className="p-3 text-right">Price</th>
                <th className="p-3 text-right">Your cost</th>
                <th className="p-3 text-center">Taxed</th>
                <th className="p-3 text-center">Click-to-add</th>
                <th className="p-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {shown.map((i) => (
                <tr key={i.id} className={`border-t border-slate-100 hover:bg-slate-50 ${i.active ? '' : 'opacity-60'}`}>
                  <td className="p-3 min-w-[200px]">
                    {canEdit ? <button type="button" className="font-bold text-slate-800 hover:text-green-700 text-left" onClick={() => setEditing(i)}>{i.name}</button> : <span className="font-bold text-slate-800">{i.name}</span>}
                    {(i.category || i.group || i.sku || i.description) && <div className="text-xs text-slate-500">{[i.category, i.group, i.sku, i.description].filter(Boolean).join(' · ')}</div>}
                    {i.memberRate != null && <div className="text-xs text-emerald-700">Fire Shield members: {money(i.memberRate)} fixed{i.memberRateInferno != null ? `, Inferno ${money(i.memberRateInferno)}` : ''}</div>}
                  </td>
                  <td className="p-3 whitespace-nowrap text-slate-600">{i.type}</td>
                  <td className="p-3 text-right whitespace-nowrap font-bold">{money(i.rate)}<span className="font-normal text-slate-400"> / {i.unit}</span></td>
                  <td className="p-3 text-right whitespace-nowrap text-slate-600">{i.cost ? money(i.cost) : '—'}</td>
                  <td className="p-3 text-center">{i.taxable ? 'Yes' : 'No'}</td>
                  <td className="p-3 text-center">
                    <input type="checkbox" className="h-4 w-4 accent-green-600" checked={i.active} onChange={() => toggleActive(i)} disabled={!canEdit} aria-label={`Show ${i.name} in click-to-add`} />
                  </td>
                  <td className="p-3 text-right whitespace-nowrap">
                    {canEdit && <button type="button" className="p-2 text-slate-500 hover:text-slate-800" onClick={() => setEditing(i)} aria-label={`Edit ${i.name}`}><Pencil size={16} /></button>}
                    {canEdit && <button type="button" className="p-2 text-red-400 hover:text-red-600" onClick={() => setDeleting(i)} aria-label={`Delete ${i.name}`}><Trash2 size={16} /></button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {editing && <ItemForm item={editing === 'new' ? null : editing} onSave={save} onClose={() => setEditing(null)} />}
      {deleting && (
        <ConfirmDialog
          title="Delete item?"
          message={`"${deleting.name}" will be removed from the price list. Estimates and invoices that already use it keep their own copy.`}
          onCancel={() => setDeleting(null)}
          onConfirm={() => { setItems((list) => list.filter((x) => x.id !== deleting.id)); setDeleting(null); showToast('Item deleted'); }}
        />
      )}
    </div>
  );
}
