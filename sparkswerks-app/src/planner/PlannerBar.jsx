import React, { useState } from 'react';
import { FileUp, Image as ImageIcon, Plus, Settings2, Trash2 } from 'lucide-react';
import { Field, Modal, btn, inputCls } from '../financials/ui.jsx';
import { contractorOf, formatDate, isContractor } from '../lib/finance.js';
import { clientLabel } from '../inspections/InspectionBar.jsx';
import { COLOR_MODES, FLOORS, MARK, MARK_LABEL, elementsOf, markCounts } from './plans.js';

const select = 'shrink-0 px-2 py-1.5 border border-slate-300 rounded-md text-base sm:text-sm bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500';
const barBtn = 'shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-sm font-bold border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 whitespace-nowrap';

export const Dot = ({ mark, size = 10 }) => (
  <span aria-hidden="true" className="inline-block rounded-full shrink-0" style={{ width: size, height: size, background: MARK[mark] }} />
);

// Who a plan is for, as text: the customer, and their contractor if they have one.
export const planWho = (plan, clients) => {
  const client = clients.find((c) => String(c.id) === plan.clientId);
  if (!client) return null;
  const gc = contractorOf(client, clients);
  return { client, contractor: isContractor(client) ? null : gc };
};

// The strip above the drawing: which plan and floor, who it is for, what colour
// new items are drawn in, and the blueprint.
export default function PlannerBar({ plans, plan, clients, floor, setFloor, onSelect, onNew, onDetails, onMarking, hasBlueprint, onBlueprint }) {
  const who = planWho(plan, clients);
  const nameOf = (p) => {
    const c = clients.find((x) => String(x.id) === p.clientId);
    return `${p.name}${c ? ` · ${c.name}` : ''}`;
  };
  return (
    <div className="no-print shrink-0 bg-white border-b border-slate-200 flex items-center gap-2 px-2 py-1.5 overflow-x-auto" data-testid="planner-bar">
      <select className={`${select} max-w-[11rem] sm:max-w-[16rem]`} value={plan.id} onChange={(e) => onSelect(e.target.value)} aria-label="Plan" data-testid="plan-select">
        {plans.map((p) => <option key={p.id} value={p.id}>{nameOf(p)}</option>)}
      </select>
      <button type="button" className={barBtn} onClick={onDetails} aria-label="Plan details" title="Plan details: name, customer, colours"><Settings2 size={15} /><span className="hidden lg:inline">Details</span></button>
      <button type="button" className={barBtn} onClick={onNew} aria-label="New plan"><Plus size={15} /><span className="hidden lg:inline">New plan</span></button>
      <button type="button" onClick={onDetails} className="shrink-0 hidden md:inline-flex flex-col items-start text-left px-2 py-0.5 rounded-md hover:bg-slate-50 max-w-[15rem]" data-testid="plan-who" title="Change who this plan is for">
        {who ? (
          <>
            <span className="text-xs font-bold text-slate-800 truncate max-w-full">{who.client.name}{isContractor(who.client) ? ' (contractor)' : ''}</span>
            <span className="text-[11px] text-slate-500 truncate max-w-full">{who.contractor ? `Contractor: ${who.contractor.name}` : isContractor(who.client) ? 'Linked to this contractor' : 'No contractor'}</span>
          </>
        ) : (
          <span className="text-xs font-bold text-amber-700">Not linked to a customer</span>
        )}
      </button>
      <span className="shrink-0 w-px h-6 bg-slate-200" />
      <select className={select} value={floor} onChange={(e) => setFloor(e.target.value)} aria-label="Floor" data-testid="floor-select">
        {FLOORS.map((f) => <option key={f.id} value={f.id}>{f.label}{(plan.floors[f.id] || []).length || plan.blueprints[f.id] ? ' •' : ''}</option>)}
      </select>
      <div role="group" aria-label="Draw new items as" className="shrink-0 inline-flex rounded-md border border-slate-300 overflow-hidden" data-testid="marking">
        {['original', 'change'].map((m) => (
          <button
            key={m} type="button" data-mark={m} aria-pressed={plan.marking === m} onClick={() => onMarking(m)}
            title={m === 'original' ? 'New items are drawn in black, as part of the original plan' : 'New items are drawn in red, as corrections or add-ons'}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-sm font-bold whitespace-nowrap ${plan.marking === m ? (m === 'change' ? 'bg-red-600 text-white' : 'bg-slate-900 text-white') : 'bg-white text-slate-600 hover:bg-slate-50'}`}
          >
            <span aria-hidden="true" className="inline-block w-2.5 h-2.5 rounded-full border border-white/70" style={{ background: MARK[m] }} />
            <span>{m === 'original' ? 'Original' : <>Correction<span className="hidden sm:inline"> / add-on</span></>}</span>
          </button>
        ))}
      </div>
      <button type="button" className={barBtn} onClick={onBlueprint} data-testid="blueprint-button">
        {hasBlueprint ? <ImageIcon size={15} /> : <FileUp size={15} />}{hasBlueprint ? 'Blueprint' : 'Add blueprint'}
      </button>
    </div>
  );
}

// Name, customer and colours for a plan. With no `plan` it makes a new one.
export function PlanDetails({ plan, plans, clients, defaultClientId = '', onSave, onDelete, onClose }) {
  const [name, setName] = useState(plan ? plan.name : '');
  const [clientId, setClientId] = useState(plan ? plan.clientId : String(defaultClientId || ''));
  const [colorMode, setColorMode] = useState(plan ? plan.colorMode : 'redline');
  const [confirming, setConfirming] = useState(false);
  const sorted = [...clients].sort((a, b) => a.name.localeCompare(b.name));
  const contractors = sorted.filter(isContractor);
  const customers = sorted.filter((c) => !isContractor(c));
  const picked = clients.find((c) => String(c.id) === clientId);
  const gc = picked && !isContractor(picked) ? contractorOf(picked, clients) : null;
  const counts = plan ? markCounts(elementsOf(plan)) : null;
  const sheets = plan ? FLOORS.filter((f) => plan.blueprints[f.id]).map((f) => f.label) : [];
  const fallbackName = picked ? `${picked.name} plan` : `Plan ${plans.length + 1}`;

  const submit = (e) => {
    e.preventDefault();
    onSave({ name: name.trim() || fallbackName, clientId, colorMode });
  };

  return (
    <Modal
      title={plan ? 'Plan details' : 'New plan'}
      onClose={onClose}
      footer={
        <>
          {plan && onDelete && !confirming && <button type="button" className={`${btn.ghost} mr-auto !text-red-600`} onClick={() => setConfirming(true)}><Trash2 size={15} /> Delete plan</button>}
          {confirming && (
            <span className="mr-auto flex flex-wrap items-center gap-2 text-sm text-slate-700">
              Delete this plan and its blueprints?
              <button type="button" className={btn.danger} onClick={onDelete}>Delete</button>
              <button type="button" className={btn.secondary} onClick={() => setConfirming(false)}>Keep</button>
            </span>
          )}
          {!confirming && <button type="button" className={btn.secondary} onClick={onClose}>Cancel</button>}
          {!confirming && <button type="submit" form="plan-details" className={`${btn.primary} !bg-blue-600 hover:!bg-blue-700`}>{plan ? 'Save' : 'Create plan'}</button>}
        </>
      }
    >
      <form id="plan-details" onSubmit={submit} className="grid grid-cols-1 gap-4">
        <Field label="Plan name">
          <input id="plan-name" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder={fallbackName} autoComplete="off" />
        </Field>
        <Field label="Customer or contractor" hint={picked ? (gc ? `Filed under contractor ${gc.name}.` : isContractor(picked) ? 'This plan is linked to the contractor.' : 'This customer has no contractor.') : 'Link the plan so it appears on their record and in their Home Files.'}>
          <select id="plan-client" className={inputCls} value={clientId} onChange={(e) => setClientId(e.target.value)}>
            <option value="">Not linked</option>
            {customers.length > 0 && <optgroup label="Customers">{customers.map((c) => <option key={c.id} value={String(c.id)}>{clientLabel(c, clients)}</option>)}</optgroup>}
            {contractors.length > 0 && <optgroup label="Contractors">{contractors.map((c) => <option key={c.id} value={String(c.id)}>{c.name}</option>)}</optgroup>}
          </select>
        </Field>
        <fieldset>
          <legend className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-1">Colours</legend>
          <div className="grid gap-2">
            {COLOR_MODES.map((m) => (
              <label key={m.id} className={`flex items-start gap-2 p-2.5 rounded-md border cursor-pointer ${colorMode === m.id ? 'border-blue-400 bg-blue-50' : 'border-slate-200'}`}>
                <input type="radio" name="plan-colours" value={m.id} checked={colorMode === m.id} onChange={() => setColorMode(m.id)} className="mt-1 accent-blue-600" />
                <span><span className="block text-sm font-bold text-slate-800">{m.label}</span><span className="block text-xs text-slate-500">{m.hint}</span></span>
              </label>
            ))}
          </div>
        </fieldset>
        {plan && (
          <p className="text-xs text-slate-500" data-testid="plan-summary">
            Started {formatDate(plan.createdAt)}. {counts.original + counts.change} symbol{counts.original + counts.change === 1 ? '' : 's'} placed: {counts.original} original, {counts.change} correction{counts.change === 1 ? '' : 's'} or add-on{counts.change === 1 ? '' : 's'}.
            {sheets.length > 0 ? ` Blueprint on: ${sheets.join(', ')}.` : ' No blueprint yet.'}
          </p>
        )}
      </form>
    </Modal>
  );
}

// The key drawn over the plan: what black and red mean, with a count of each on this floor.
export function PlanLegend({ counts }) {
  return (
    <div className="absolute top-8 right-8 z-10 pointer-events-none bg-white/90 border border-slate-200 rounded-md px-2 py-1 text-[11px] font-bold text-slate-700 flex items-center gap-3 shadow-sm" data-testid="plan-legend">
      <span className="inline-flex items-center gap-1"><Dot mark="original" size={8} /> {MARK_LABEL.original} <span data-testid="count-original">{counts.original}</span></span>
      <span className="inline-flex items-center gap-1"><Dot mark="change" size={8} /> <span className="hidden sm:inline">{MARK_LABEL.change}</span><span className="sm:hidden">Correction</span> <span data-testid="count-change">{counts.change}</span></span>
    </div>
  );
}
