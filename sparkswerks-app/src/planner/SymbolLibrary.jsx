import React, { useState } from 'react';
import { Pencil, Plus, Search } from 'lucide-react';
import { SymbolPreview } from './symbols.jsx';

// The planner's symbol library: search it, pick a symbol to place, or switch to
// edit mode to change one. On phones it is a strip along the bottom. `tint`
// draws every symbol in one colour: the colour new symbols will be placed in.
export default function SymbolLibrary({ symbols, selectedId, placing, onPick, onEdit, onNew, editMode, setEditMode, onRestore, onReset, tint = null }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const categories = [...new Set(symbols.map((s) => s.category))];
  const q = query.trim().toLowerCase();
  const shown = symbols.filter((s) => (category === 'All' || s.category === category) && (!q || s.name.toLowerCase().includes(q) || String(s.text).toLowerCase().includes(q) || s.category.toLowerCase().includes(q)));
  const groups = categories.map((c) => [c, shown.filter((s) => s.category === c)]).filter(([, list]) => list.length > 0);

  const tile = (s) => {
    const active = placing && selectedId === s.id;
    return (
      <button
        key={s.id}
        type="button"
        onClick={() => (editMode ? onEdit(s) : onPick(s))}
        title={s.name}
        aria-label={editMode ? `Edit ${s.name}` : `Place ${s.name}`}
        aria-pressed={editMode ? undefined : active}
        data-symbol={s.id}
        className={`relative shrink-0 w-[76px] sm:w-auto flex flex-col items-center gap-0.5 px-1 py-1.5 rounded-lg border transition ${active ? 'bg-blue-50 border-blue-400' : 'border-transparent hover:border-blue-200 hover:bg-blue-50'} ${editMode ? 'border-dashed !border-amber-300 bg-amber-50/40' : ''}`}
      >
        <SymbolPreview symbol={tint ? { ...s, color: tint } : s} size={40} zoom={1.15} />
        <span className="text-[10px] leading-tight text-slate-600 text-center w-full line-clamp-2 min-h-[24px]">{s.name}</span>
        {editMode && <Pencil size={11} className="absolute top-1 right-1 text-amber-600" aria-hidden="true" />}
      </button>
    );
  };

  return (
    <div className="shrink-0 sm:w-72 bg-white border-t sm:border-t-0 sm:border-l border-slate-200 flex flex-col min-h-0" data-testid="symbol-library">
      {/* One compact row on phones so the plan keeps its space; two rows on larger screens. */}
      <div className="p-2 sm:p-3 border-b border-slate-200 shrink-0 flex flex-wrap items-center gap-2">
        <h3 className="hidden sm:block order-1 flex-1 font-bold text-xs text-slate-500 uppercase tracking-wide">Symbols <span className="font-normal normal-case text-slate-400" data-testid="symbol-count">({symbols.length})</span></h3>
        <div className="order-3 sm:order-2 flex gap-1.5 shrink-0">
          <button type="button" onClick={onNew} aria-label="New symbol" className="inline-flex items-center gap-1 px-2 py-1.5 sm:py-1 rounded-md text-xs font-bold bg-blue-600 text-white hover:bg-blue-700"><Plus size={13} /> New</button>
          <button type="button" onClick={() => setEditMode(!editMode)} aria-pressed={editMode} aria-label={editMode ? 'Finish editing symbols' : 'Edit symbols'} className={`inline-flex items-center gap-1 px-2 py-1.5 sm:py-1 rounded-md text-xs font-bold border ${editMode ? 'bg-amber-100 text-amber-800 border-amber-300' : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'}`}><Pencil size={12} /> {editMode ? 'Done' : 'Edit'}</button>
        </div>
        <div className="order-2 sm:order-3 flex gap-2 flex-1 sm:basis-full min-w-0">
          <div className="relative flex-1 min-w-0">
            <Search size={14} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="w-full pl-7 pr-2 py-1.5 border border-slate-300 rounded-md text-base sm:text-sm bg-white text-slate-900 placeholder:text-slate-400" placeholder="Search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search symbols" />
          </div>
          <select className="w-[38%] sm:w-28 min-w-0 px-1.5 py-1.5 border border-slate-300 rounded-md text-base sm:text-sm bg-white text-slate-900" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Symbol category">
            <option>All</option>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        {editMode && <p className="order-4 basis-full text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded px-2 py-1">Editing: tap a symbol to change its name, shape, letters or colour.</p>}
      </div>

      {/* Phones: one row that scrolls sideways. Larger screens: a grid under category headings. */}
      <div className="sm:hidden flex gap-1 overflow-x-auto px-2 py-1" data-testid="symbol-strip">
        {shown.length === 0 ? <p className="text-xs text-slate-400 py-3 px-1">No symbols match.</p> : shown.map(tile)}
      </div>
      <div className="hidden sm:block flex-1 min-h-0 overflow-y-auto p-2" data-testid="symbol-grid">
        {groups.length === 0 && <p className="text-xs text-slate-400 py-3 px-1">No symbols match. Use New to add one.</p>}
        {groups.map(([name, list]) => (
          <section key={name} className="mb-3">
            <h4 className="px-1 mb-1 text-[11px] font-bold uppercase tracking-wide text-slate-400">{name} <span className="font-normal">({list.length})</span></h4>
            <div className="grid grid-cols-3 gap-1">{list.map(tile)}</div>
          </section>
        ))}
      </div>

      {editMode && (
        <div className="shrink-0 border-t border-slate-200 p-2 flex flex-wrap gap-1.5">
          <button type="button" onClick={onRestore} className="px-2 py-1 rounded-md text-xs font-bold bg-white text-slate-700 border border-slate-300 hover:bg-slate-50">Restore missing standard symbols</button>
          <button type="button" onClick={onReset} className="px-2 py-1 rounded-md text-xs font-bold bg-white text-red-600 border border-slate-300 hover:bg-red-50">Reset library</button>
        </div>
      )}
    </div>
  );
}
