import React from 'react';
import { X } from 'lucide-react';

// text-base on phones stops iOS zooming the page when a field is focused.
export const inputCls =
  'w-full px-2.5 py-2 border border-slate-300 rounded-md text-base sm:text-sm bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-green-600/30 focus:border-green-600';

const btnBase = 'inline-flex items-center justify-center gap-2 rounded-md text-sm font-bold transition disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap';
export const btn = {
  primary: `${btnBase} px-4 py-2 bg-green-600 text-white hover:bg-green-700`,
  secondary: `${btnBase} px-4 py-2 bg-white text-slate-700 border border-slate-300 hover:bg-slate-50`,
  danger: `${btnBase} px-4 py-2 bg-red-600 text-white hover:bg-red-700`,
  ghost: `${btnBase} px-3 py-2 text-slate-600 hover:bg-slate-100`,
  small: `${btnBase} px-2.5 py-1.5 bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 text-xs`,
};

export const Field = ({ label, hint, className = '', children }) => (
  <label className={`block ${className}`}>
    <span className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-1">{label}</span>
    {children}
    {hint && <span className="block text-xs text-slate-400 mt-1">{hint}</span>}
  </label>
);

export const Check = ({ label, checked, onChange, className = '' }) => (
  <label className={`flex items-center gap-2 text-sm text-slate-700 cursor-pointer ${className}`}>
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-green-600" />
    {label}
  </label>
);

const BADGE = {
  Paid: 'bg-emerald-100 text-emerald-800',
  Accepted: 'bg-emerald-100 text-emerald-800',
  Active: 'bg-emerald-100 text-emerald-800',
  Open: 'bg-blue-100 text-blue-800',
  Pending: 'bg-blue-100 text-blue-800',
  Partial: 'bg-amber-100 text-amber-800',
  Lead: 'bg-amber-100 text-amber-800',
  Expired: 'bg-orange-100 text-orange-800',
  Overdue: 'bg-red-100 text-red-800',
  Declined: 'bg-red-100 text-red-800',
  Invoiced: 'bg-violet-100 text-violet-800',
  Void: 'bg-slate-200 text-slate-600',
  Inactive: 'bg-slate-200 text-slate-600',
};
export const StatusBadge = ({ status, children }) => (
  <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold whitespace-nowrap ${BADGE[status] || 'bg-slate-100 text-slate-700'}`}>{children || status}</span>
);

// `top` lifts the window above the Worksheets and Home Files overlays.
export const Modal = ({ title, onClose, children, footer, wide = false, top = false }) => (
  <div className={`fixed inset-0 ${top ? 'z-[90]' : 'z-[60]'} bg-black/50 flex items-end sm:items-center justify-center sm:p-4 animate-in fade-in`} role="dialog" aria-modal="true" aria-label={title}>
    <div className={`bg-white w-full ${wide ? 'sm:max-w-2xl' : 'sm:max-w-lg'} max-h-full flex flex-col rounded-t-xl sm:rounded-xl shadow-2xl`}>
      <div className="flex justify-between items-center gap-3 px-5 py-3 border-b border-slate-200 shrink-0">
        <h2 className="text-lg font-bold text-slate-800">{title}</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="hover:bg-slate-100 p-2 rounded-full text-slate-500"><X size={18} /></button>
      </div>
      <div className="p-5 overflow-y-auto min-h-0">{children}</div>
      {footer && <div className="px-5 py-3 border-t border-slate-200 flex flex-wrap justify-end gap-2 shrink-0 bg-slate-50 sm:rounded-b-xl">{footer}</div>}
    </div>
  </div>
);

export const ConfirmDialog = ({ title, message, confirmLabel = 'Delete', tone = 'danger', onConfirm, onCancel, top = false }) => (
  <Modal
    title={title}
    top={top}
    onClose={onCancel}
    footer={
      <>
        <button type="button" className={btn.secondary} onClick={onCancel}>Cancel</button>
        <button type="button" className={tone === 'danger' ? btn.danger : btn.primary} onClick={onConfirm}>{confirmLabel}</button>
      </>
    }
  >
    <p className="text-sm text-slate-600">{message}</p>
  </Modal>
);

const TONE = {
  blue: 'border-t-blue-500',
  amber: 'border-t-amber-500',
  red: 'border-t-red-500',
  green: 'border-t-green-600',
  slate: 'border-t-slate-400',
};
export const MoneyTile = ({ label, amount, sub, tone = 'slate', active = false, onClick }) => {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`text-left bg-white rounded-lg border border-slate-200 border-t-4 ${TONE[tone]} px-4 py-3 min-w-0 ${onClick ? 'hover:shadow-md transition' : ''} ${active ? 'ring-2 ring-slate-800' : ''}`}
    >
      <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500 truncate">{label}</div>
      <div className="text-xl font-bold text-slate-900 truncate">{amount}</div>
      {sub && <div className="text-xs text-slate-500 truncate">{sub}</div>}
    </Tag>
  );
};

export const EmptyState = ({ icon: Icon, title, children, action }) => (
  <div className="text-center py-12 px-4">
    {Icon && <div className="mx-auto mb-3 w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center"><Icon size={22} /></div>}
    <p className="font-bold text-slate-700">{title}</p>
    {children && <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">{children}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);
