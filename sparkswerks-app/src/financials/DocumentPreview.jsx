import React from 'react';
import { ArrowLeft, Printer } from 'lucide-react';
import { TIERS, calcTotals, estimateStatus, formatDate, invoiceStatus, lineNet, lineRate, money, num, termsLabel } from '../lib/finance.js';
import { btn } from './ui.jsx';

// True when the app is shown inside another page (such as a preview frame),
// where browsers ignore the print command.
const embedded = (() => {
  try { return window.self !== window.top; } catch (err) { return true; }
})();

const Lines = ({ text, className = '' }) => (
  <div className={className}>{String(text || '').split('\n').filter(Boolean).map((line, i) => <div key={i}>{line}</div>)}</div>
);

// The estimate or invoice as the client sees it, laid out for printing.
export default function DocumentPreview({ kind, doc, company, onClose, showToast }) {
  const isInvoice = kind === 'invoice';
  const t = calcTotals(doc);
  const status = isInvoice ? invoiceStatus(doc) : estimateStatus(doc);

  const print = () => {
    if (embedded) return showToast('Printing works once the app runs on its own website');
    window.print();
  };

  return (
    <div className="print-overlay fixed inset-0 z-[55] bg-slate-600 overflow-y-auto animate-in fade-in" role="dialog" aria-modal="true" aria-label={`${isInvoice ? 'Invoice' : 'Estimate'} preview`}>
      <div className="no-print sticky top-0 z-10 bg-slate-800 text-white px-3 sm:px-6 py-3 flex items-center justify-between gap-2">
        <button type="button" className="inline-flex items-center gap-2 px-3 py-2 rounded-md text-sm font-bold hover:bg-slate-700" onClick={onClose}><ArrowLeft size={16} /> Back</button>
        <span className="text-sm text-slate-300 truncate">{isInvoice ? 'Invoice' : 'Estimate'} {doc.number}</span>
        <button type="button" className={btn.primary} onClick={print}><Printer size={16} /> Print / save PDF</button>
      </div>

      <div className="print-sheet theme-light relative bg-white text-slate-900 max-w-[850px] mx-auto my-4 sm:my-8 p-6 sm:p-12 shadow-2xl text-sm" data-testid="sheet">
        {isInvoice && (status === 'Paid' || status === 'Void') && (
          <div className={`absolute top-28 right-10 rotate-[-14deg] border-4 rounded px-4 py-1 text-3xl font-black tracking-widest opacity-60 ${status === 'Paid' ? 'border-emerald-600 text-emerald-600' : 'border-slate-500 text-slate-500'}`}>{status.toUpperCase()}</div>
        )}

        <div className="flex flex-col sm:flex-row justify-between gap-6 pb-6 border-b-2 border-slate-800">
          <div>
            <div className="text-2xl font-bold">{company.name || 'Your company'}</div>
            <div className="text-slate-600 mt-1">
              {company.street && <div>{company.street}</div>}
              {company.cityStateZip && <div>{company.cityStateZip}</div>}
              {company.phone && <div>{company.phone}</div>}
              {company.email && <div>{company.email}</div>}
              {company.website && <div>{company.website}</div>}
              {company.license && <div>License {company.license}</div>}
            </div>
          </div>
          <div className="sm:text-right">
            <div className="text-3xl font-bold tracking-wide text-slate-800">{isInvoice ? 'INVOICE' : 'ESTIMATE'}</div>
            <table className="sm:ml-auto mt-2">
              <tbody>
                <tr><td className="pr-4 text-slate-500">Number</td><td className="font-bold">{doc.number}</td></tr>
                <tr><td className="pr-4 text-slate-500">Date</td><td>{formatDate(doc.date)}</td></tr>
                {isInvoice ? (
                  <>
                    <tr><td className="pr-4 text-slate-500">Terms</td><td>{termsLabel(doc.terms) === 'Custom' ? 'See due date' : termsLabel(doc.terms)}</td></tr>
                    <tr><td className="pr-4 text-slate-500">Due</td><td className="font-bold">{formatDate(doc.dueDate)}</td></tr>
                  </>
                ) : (
                  <tr><td className="pr-4 text-slate-500">Valid until</td><td>{formatDate(doc.expires)}</td></tr>
                )}
                {doc.poNumber && <tr><td className="pr-4 text-slate-500">PO</td><td>{doc.poNumber}</td></tr>}
                {(!isInvoice || t.tier !== 'standard') && <tr><td className="pr-4 text-slate-500">Rate tier</td><td>{TIERS[t.tier].name}</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500 mb-1">{isInvoice ? 'Bill to' : 'Prepared for'}</div>
            <Lines text={doc.billTo || doc.clientName} className="font-medium" />
            {doc.email && <div className="text-slate-600">{doc.email}</div>}
          </div>
          {(doc.jobAddress || doc.title) && (
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500 mb-1">Job</div>
              {doc.title && <div className="font-medium">{doc.title}</div>}
              <Lines text={doc.jobAddress} className="text-slate-600" />
            </div>
          )}
        </div>

        <table className="w-full">
          <thead>
            <tr className="bg-slate-800 text-white text-left text-xs uppercase tracking-wide">
              <th className="p-2 pl-3">Description</th>
              <th className="p-2 text-right w-16">Qty</th>
              <th className="p-2 text-right w-24">Rate</th>
              <th className="p-2 pr-3 text-right w-28">Amount</th>
            </tr>
          </thead>
          <tbody>
            {doc.lines.map((l) => l.kind === 'text' ? (
              <tr key={l.id} className="align-top">
                <td colSpan={4} className={l.sub ? 'px-2 pl-6 pb-1 text-slate-600' : 'p-2 pl-3 pb-0.5 font-bold'}>{l.name}</td>
              </tr>
            ) : (
              <tr key={l.id} className="border-b border-slate-200 align-top">
                <td className="p-2 pl-3">
                  <div className="font-bold">{l.name}{l.taxable && num(doc.taxRate) ? <span className="font-normal text-slate-400"> *</span> : null}</div>
                  {l.description && <div className="text-slate-600">{l.description}</div>}
                </td>
                <td className="p-2 text-right">{l.qty}</td>
                <td className="p-2 text-right">{money(lineRate(l, t.tier))}</td>
                <td className="p-2 pr-3 text-right font-medium">{money(lineNet(l, t.tier))}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex flex-col sm:flex-row justify-between gap-6 mt-6">
          <div className="sm:max-w-[55%] space-y-3">
            {doc.message && <Lines text={doc.message} className="text-slate-700" />}
            {isInvoice && company.paymentInstructions && (
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500 mb-1">How to pay</div>
                <Lines text={company.paymentInstructions} className="text-slate-700" />
              </div>
            )}
            {t.tax > 0 && <div className="text-xs text-slate-400">* Taxable item</div>}
          </div>
          <table className="sm:w-72 shrink-0 self-start">
            <tbody>
              <tr><td className="py-1 text-slate-600">{t.memberDiscount !== 0 ? 'Subtotal at standard rates' : 'Subtotal'}</td><td className="py-1 text-right">{money(t.subtotal)}</td></tr>
              {t.memberDiscount !== 0 && <tr><td className="py-1 text-slate-600">{TIERS[t.tier].name} discount</td><td className="py-1 text-right" data-testid="sheet-member-discount">{money(-t.memberDiscount)}</td></tr>}
              {t.discount > 0 && <tr><td className="py-1 text-slate-600">Discount{doc.discountType === 'percent' ? ` (${doc.discountValue}%)` : ''}</td><td className="py-1 text-right">{money(-t.discount)}</td></tr>}
              {t.dispatchCredit > 0 && <tr><td className="py-1 text-slate-600">Dispatch fee credited</td><td className="py-1 text-right" data-testid="sheet-dispatch-credit">{money(-t.dispatchCredit)}</td></tr>}
              {(t.tax > 0 || num(doc.taxRate) > 0) && <tr><td className="py-1 text-slate-600">{company.taxLabel || 'Sales tax'} ({num(doc.taxRate)}%)</td><td className="py-1 text-right">{money(t.tax)}</td></tr>}
              <tr className="border-t-2 border-slate-800"><td className="py-2 font-bold text-base">Total</td><td className="py-2 text-right font-bold text-base" data-testid="sheet-total">{money(t.total)}</td></tr>
              {isInvoice && t.paid > 0 && <tr><td className="py-1 text-slate-600">Payments received</td><td className="py-1 text-right">{money(-t.paid)}</td></tr>}
              {isInvoice && <tr className="bg-slate-100"><td className="py-2 pl-2 font-bold">Balance due</td><td className="py-2 pr-2 text-right font-bold" data-testid="sheet-balance">{money(doc.status === 'Void' ? 0 : t.balance)}</td></tr>}
            </tbody>
          </table>
        </div>

        {!isInvoice && doc.signature && (
          <div className="mt-10 border border-slate-300 rounded p-4 inline-block" data-testid="sheet-signature">
            <img src={doc.signature.image} alt="Customer signature" className="max-h-20 block" />
            <div className="font-bold mt-1">Accepted by {doc.signature.name}</div>
            <div className="text-xs text-slate-500">{doc.signature.atText}</div>
          </div>
        )}
        {!isInvoice && !doc.signature && (
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-8 text-slate-600">
            <div><div className="border-b border-slate-400 h-8" /><div className="text-xs mt-1">Accepted by (signature)</div></div>
            <div><div className="border-b border-slate-400 h-8" /><div className="text-xs mt-1">Date</div></div>
          </div>
        )}
        {!isInvoice && (
          <p className="mt-6 text-xs text-slate-500 leading-relaxed" data-testid="sheet-fine-print">The price approved above is the price you pay. No change orders without your written approval. Anything that changes the scope is repriced and re-approved before we proceed. Rates quoted from the Spark⚡werks 2026–2027 price book.</p>
        )}
      </div>
    </div>
  );
}
