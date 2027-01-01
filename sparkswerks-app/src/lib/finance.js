import { appList } from './lists.js';
import { loadSaved } from './storage.js';

// ---------- small helpers ----------

export const uid = (prefix = 'id') => `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export const num = (v) => {
  const n = typeof v === 'number' ? v : parseFloat(v);
  return Number.isFinite(n) ? n : 0;
};

// Round to cents. The tiny nudge keeps values like 1.005 from rounding down.
export const round2 = (n) => {
  const v = num(n);
  return Math.sign(v) * Math.round(Math.abs(v) * 100 + 1e-7) / 100;
};

export const money = (n) => {
  const v = round2(n);
  const text = Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (v < 0 ? '-$' : '$') + text;
};

const pad = (n) => String(n).padStart(2, '0');
const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromISO = (iso) => {
  const [y, m, d] = String(iso).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};

// Dates are plain local calendar days (YYYY-MM-DD), never UTC timestamps.
export const todayISO = () => toISO(new Date());
export const addDays = (iso, days) => {
  const d = fromISO(iso || todayISO());
  d.setDate(d.getDate() + num(days));
  return toISO(d);
};
export const formatDate = (iso) => (iso ? fromISO(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '');
export const daysBetween = (fromIso, toIso) => Math.round((fromISO(toIso) - fromISO(fromIso)) / 86400000);

const parseLooseDate = (text) => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(text))) return text;
  const d = new Date(text);
  return Number.isNaN(d.getTime()) ? todayISO() : toISO(d);
};

// ---------- reference lists ----------

// These menus are editable in Settings > Lists (see ./lists.js). Each is a live
// array, so read it when rendering rather than copying it.
export const PAYMENT_METHODS = appList('paymentMethods', ['Check', 'Cash', 'Credit card', 'Bank transfer (ACH)', 'Zelle / Venmo', 'Other']);
export const ITEM_TYPES = appList('itemTypes', ['Service', 'Labor', 'Material', 'Equipment', 'Permit / fee', 'Other']);
export const ITEM_UNITS = appList('itemUnits', ['each', 'hour', 'foot', 'job', 'day', 'box', 'roll']);
export const CLIENT_TYPES = appList('clientTypes', ['Residential', 'Commercial', 'Builder / GC', 'Property manager', 'Other']);
export const LEAD_SOURCES = appList('leadSources', ['Referral', 'Repeat client', 'Google', 'Website', 'Social media', 'Yard sign / truck', 'Other']);
export const ACTIVITY_KINDS = appList('noteTypes', ['Note', 'Call', 'Email', 'Text', 'Site visit']);
// Not editable: the app's logic depends on these three.
export const CLIENT_STATUSES = ['Lead', 'Active', 'Inactive'];

// Payment terms are an editable list of names. The number of days comes from the
// number in the name ("Net 45" is 45 days; no number means due on receipt). The
// four original terms keep their short ids so documents saved earlier still match.
const TERM_NAMES = appList('paymentTerms', ['Due on receipt', 'Net 15', 'Net 30', 'Net 60']);
const ORIGINAL_TERM_IDS = { 'Due on receipt': 'receipt', 'Net 15': 'net15', 'Net 30': 'net30', 'Net 60': 'net60' };
export const termDays = (name) => {
  const m = /\d+/.exec(String(name));
  return m ? parseInt(m[0], 10) : 0;
};
export const getTerms = () => TERM_NAMES.map((label) => ({ id: ORIGINAL_TERM_IDS[label] || label, label, days: termDays(label) }));
export const termsLabel = (id) => {
  const found = getTerms().find((t) => t.id === id);
  if (found) return found.label;
  const original = Object.keys(ORIGINAL_TERM_IDS).find((name) => ORIGINAL_TERM_IDS[name] === id);
  // A term that was later renamed or removed still shows the name it was saved with.
  return original || (id && id !== 'custom' ? id : 'Custom');
};
export const dueDateFor = (dateIso, termsId) => {
  const t = getTerms().find((x) => x.id === termsId);
  return t ? addDays(dateIso, t.days) : null;
};

export const DEFAULT_COMPANY = {
  name: 'Spark\u26A1werks Electrical Service',
  street: '',
  cityStateZip: '',
  phone: '',
  email: '',
  website: '',
  license: '',
  taxRate: 0,
  taxLabel: 'Sales tax',
  defaultTerms: 'net30',
  estimateValidDays: 30,
  estimateMessage: 'Thank you for the opportunity to earn your business.',
  invoiceMessage: 'Thank you for your business.',
  paymentInstructions: '',
};

// ---------- totals ----------

// Amount at the standard (non-member) rate.
export const lineAmount = (line) => round2(num(line.qty) * num(line.rate));

// ---------- Fire Shield membership ----------

// Every price is stored at the standard rate. A member tier takes its percentage
// off each line, then rounds: whole-dollar prices to the dollar, others to the cent.
export const TIERS = {
  standard: { d: 0, name: 'Non-member', label: 'Non-member' },
  spark: { d: 0.1, name: 'Fire Shield Spark', label: 'Spark 10%' },
  blaze: { d: 0.12, name: 'Fire Shield Blaze', label: 'Blaze 12%' },
  inferno: { d: 0.15, name: 'Fire Shield Inferno', label: 'Inferno 15%' },
};
export const tierOf = (doc) => (doc && TIERS[doc.tier] ? doc.tier : 'standard');
export const DISPATCH_FEE = 49;
export const DISPATCH_CREDIT_MIN = 249;
export const BLAZE_MONTHLY = 59;

export const tierPrice = (rate, d) => {
  const n = num(rate);
  if (!d) return n;
  return Number.isInteger(n) ? Math.round(n * (1 - d)) : Math.round(n * (1 - d) * 100) / 100;
};

// What one unit of a line costs at a tier. Service-rate items carry a fixed
// member amount (`memberRate`, and `memberRateInferno` where Inferno differs)
// that replaces the percentage.
export const lineRate = (line, tier = 'standard') => {
  if (tier === 'standard' || !TIERS[tier]) return num(line.rate);
  if (tier === 'inferno' && line.memberRateInferno != null && line.memberRateInferno !== '') return num(line.memberRateInferno);
  if (line.memberRate != null && line.memberRate !== '') return num(line.memberRate);
  return tierPrice(line.rate, TIERS[tier].d);
};
export const lineNet = (line, tier = 'standard') => round2(num(line.qty) * lineRate(line, tier));

// Discount comes off before tax, spread evenly across the lines, so tax is only
// charged on the discounted price of the taxable lines.
export const calcTotals = (doc) => {
  const lines = doc.lines || [];
  const tier = tierOf(doc);
  // `subtotal` is at standard rates; `net` is after the member tier.
  const subtotal = round2(lines.reduce((sum, l) => sum + lineAmount(l), 0));
  const net = round2(lines.reduce((sum, l) => sum + lineNet(l, tier), 0));
  const memberDiscount = round2(subtotal - net);
  const taxableSubtotal = round2(lines.filter((l) => l.taxable).reduce((sum, l) => sum + lineNet(l, tier), 0));
  const discountValue = Math.max(0, num(doc.discountValue));
  const rawDiscount = doc.discountType === 'amount' ? discountValue : (net * Math.min(discountValue, 100)) / 100;
  const discount = round2(Math.min(Math.max(rawDiscount, 0), Math.max(net, 0)));
  const afterDiscount = round2(net - discount);
  // The business-hours dispatch fee is credited toward approved work of $249 or more.
  const dispatchCreditOk = afterDiscount >= DISPATCH_CREDIT_MIN;
  const dispatchCredit = doc.dispatchCredit && dispatchCreditOk ? DISPATCH_FEE : 0;
  const keep = net > 0 ? (afterDiscount - dispatchCredit) / net : 1;
  const taxable = round2(taxableSubtotal * keep);
  const tax = round2((taxable * Math.max(0, num(doc.taxRate))) / 100);
  const total = round2(afterDiscount - dispatchCredit + tax);
  const paid = round2((doc.payments || []).reduce((sum, p) => sum + num(p.amount), 0));
  return { tier, subtotal, net, memberDiscount, taxableSubtotal, discount, dispatchCredit, dispatchCreditOk, taxable, tax, total, paid, balance: round2(total - paid) };
};

// ---------- statuses ----------

export const invoiceStatus = (inv, today = todayISO()) => {
  if (inv.status === 'Void') return 'Void';
  const t = calcTotals(inv);
  if (t.balance <= 0 && (t.total > 0 || t.paid > 0)) return 'Paid';
  if (inv.dueDate && inv.dueDate < today) return 'Overdue';
  if (t.paid > 0) return 'Partial';
  return 'Open';
};

export const estimateStatus = (est, today = todayISO()) => {
  if (est.status === 'Pending' && est.expires && est.expires < today) return 'Expired';
  return est.status || 'Pending';
};

export const invoiceBalance = (inv) => (inv.status === 'Void' ? 0 : calcTotals(inv).balance);

// ---------- numbering ----------

export const nextNumber = (list, prefix) => {
  const highest = list.reduce((max, d) => Math.max(max, parseInt(String(d.number || '').replace(/\D/g, ''), 10) || 0), 1000);
  return `${prefix}-${highest + 1}`;
};

// ---------- addresses ----------

export const EMPTY_ADDRESS = { street: '', city: '', state: '', zip: '' };
export const addressLines = (a) => {
  if (!a) return [];
  const cityLine = [a.city, [a.state, a.zip].filter(Boolean).join(' ')].filter(Boolean).join(', ');
  return [a.street, cityLine].filter(Boolean);
};
export const isContractor = (c) => c?.kind === 'contractor';
export const contractorOf = (client, clients) =>
  client && client.contractorId !== '' && client.contractorId != null && !isContractor(client)
    ? clients.find((c) => isContractor(c) && String(c.id) === String(client.contractorId))
    : undefined;
export const customersOf = (contractorId, clients) => clients.filter((c) => !isContractor(c) && String(c.contractorId) === String(contractorId));

export const billToText = (c) => [c.name, c.company && c.company !== c.name ? c.company : '', ...addressLines(c.billing)].filter(Boolean).join('\n');
export const serviceAddressText = (c) => addressLines(c.serviceSame ? c.billing : c.service).join('\n');

// Who an estimate or invoice for this client is addressed to. A customer filed
// under a contractor is billed to the contractor (unless switched off), and the
// customer's own name and address become the job site.
export const billingFor = (client, clients = []) => {
  if (!client) return { payer: undefined, viaContractor: false, email: '', billTo: '', jobAddress: '', terms: '', taxExempt: false };
  const gc = client.billContractor !== false ? contractorOf(client, clients) : undefined;
  const payer = gc || client;
  const site = serviceAddressText(client);
  return {
    payer,
    viaContractor: !!gc,
    email: payer.email || '',
    billTo: billToText(payer),
    jobAddress: gc ? [client.name, site].filter(Boolean).join('\n') : site,
    terms: payer.terms || '',
    taxExempt: !!payer.taxExempt,
  };
};

// ---------- bringing older saved data up to date ----------

export const normalizeClient = (c) => ({
  id: c.id ?? uid('cl'),
  // 'contractor' is a builder or GC you work for; their customers are filed under them.
  kind: c.kind === 'contractor' ? 'contractor' : 'client',
  contractorId: c.kind === 'contractor' ? '' : c.contractorId ?? '',
  billContractor: c.billContractor ?? true,
  name: c.name || 'Unnamed client',
  company: c.company || '',
  contact: c.contact || '',
  email: c.email || '',
  phone: c.phone || '',
  mobile: c.mobile || '',
  type: c.type || 'Residential',
  status: c.status || 'Active',
  source: c.source || '',
  billing: { ...EMPTY_ADDRESS, ...(c.billing || { street: c.address || '' }) },
  serviceSame: c.serviceSame ?? true,
  service: { ...EMPTY_ADDRESS, ...(c.service || {}) },
  terms: c.terms || '',
  taxExempt: !!c.taxExempt,
  notes: c.notes || '',
  // Where the record came from, when it was copied in from another system.
  ...(c.hf ? { hf: c.hf } : {}),
  followUp: c.followUp || '',
  activity: Array.isArray(c.activity) ? c.activity : [],
  createdAt: c.createdAt || todayISO(),
});
export const normalizeClients = (list) => (Array.isArray(list) ? list.map(normalizeClient) : []);

// Fixed Fire Shield member amounts, kept only where an item has them.
export const memberRates = (x) => ({
  ...(x.memberRate != null && x.memberRate !== '' ? { memberRate: num(x.memberRate) } : {}),
  ...(x.memberRateInferno != null && x.memberRateInferno !== '' ? { memberRateInferno: num(x.memberRateInferno) } : {}),
});

// The first version stored the selling price in `cost`. Now `rate` is the price
// charged and `cost` is what the item costs the business.
export const normalizeItem = (i) => {
  const legacy = i.rate === undefined;
  const type = i.type || (String(i.id).startsWith('mat_') ? 'Material' : 'Service');
  return {
    id: i.id ?? uid('it'),
    name: i.name || 'Item',
    sku: i.sku || '',
    type,
    description: i.description || '',
    rate: round2(legacy ? i.cost : i.rate),
    cost: legacy ? 0 : round2(i.cost),
    unit: i.unit || 'each',
    taxable: i.taxable ?? type === 'Material',
    active: i.active ?? true,
    // Price book: section, table heading, row name and column it came from.
    category: i.category || '',
    group: i.group || '',
    base: i.base || '',
    variant: i.variant || '',
    ...memberRates(i),
  };
};
export const normalizeItems = (list) => (Array.isArray(list) ? list.map(normalizeItem) : []);

const normalizeLine = (l) => ({
  id: l.id || uid('ln'),
  itemId: l.itemId ?? '',
  name: l.name || '',
  description: l.description || '',
  qty: l.qty ?? 1,
  rate: l.rate ?? 0,
  taxable: !!l.taxable,
  ...memberRates(l),
  // A text row is a heading or a note between priced lines: no quantity, no price.
  ...(l.kind === 'text' ? { kind: 'text', sub: !!l.sub, qty: 0, rate: 0, taxable: false } : {}),
});

// First-version documents had a client name, a locale date string, and a flat
// list of items with one price each. Tax and discount stay at zero so the
// totals the user already saw do not change.
const upgradeLegacyDoc = (d, clients) => {
  const client = clients.find((c) => c.name === d.client);
  return {
    id: d.id,
    clientId: client ? client.id : '',
    clientName: d.client || '',
    email: client?.email || '',
    billTo: client ? billToText(normalizeClient(client)) : d.client || '',
    jobAddress: '',
    title: '',
    date: parseLooseDate(d.date),
    lines: (d.items || []).map((it) => normalizeLine({ itemId: it.id, name: it.name, qty: 1, rate: num(it.cost) })),
    discountType: 'percent',
    discountValue: 0,
    taxRate: 0,
    message: '',
    memo: '',
    sentAt: '',
  };
};

const withNumbers = (docs, prefix) => {
  let next = parseInt(nextNumber(docs, prefix).replace(/\D/g, ''), 10);
  return docs.map((d) => (d.number ? d : { ...d, number: `${prefix}-${next++}` }));
};

export const normalizeEstimates = (list) => {
  if (!Array.isArray(list)) return [];
  const clients = loadSaved('clients', []);
  const docs = list.map((d) => {
    if (Array.isArray(d.lines)) return { ...d, lines: d.lines.map(normalizeLine) };
    const base = upgradeLegacyDoc(d, clients);
    return { ...base, expires: addDays(base.date, 30), status: d.status === 'Invoiced' ? 'Invoiced' : 'Pending' };
  });
  return withNumbers(docs, 'EST');
};

export const normalizeInvoices = (list) => {
  if (!Array.isArray(list)) return [];
  const clients = loadSaved('clients', []);
  const docs = list.map((d) => {
    if (Array.isArray(d.lines)) return { ...d, lines: d.lines.map(normalizeLine), payments: Array.isArray(d.payments) ? d.payments : [] };
    const base = upgradeLegacyDoc(d, clients);
    const total = calcTotals(base).total;
    return {
      ...base,
      terms: 'custom',
      dueDate: d.dueDate ? parseLooseDate(d.dueDate) : addDays(base.date, 14),
      status: 'Open',
      estimateId: '',
      // The old version already wrote this payment into the bookkeeping list,
      // so it is flagged and not counted there a second time.
      payments: d.status === 'Paid' ? [{ id: uid('pay'), date: todayISO(), amount: total, method: 'Other', reference: '', note: 'Marked paid in an earlier version', legacy: true }] : [],
    };
  });
  return withNumbers(docs, 'INV');
};

// ---------- summaries ----------

export const salesSummary = (estimates, invoices, today = todayISO()) => {
  const out = {
    openEstimates: { count: 0, amount: 0 },
    unpaid: { count: 0, amount: 0 },
    overdue: { count: 0, amount: 0 },
    paid30: { count: 0, amount: 0 },
  };
  estimates.forEach((e) => {
    const s = estimateStatus(e, today);
    if (s === 'Pending' || s === 'Accepted') {
      out.openEstimates.count += 1;
      out.openEstimates.amount += calcTotals(e).total;
    }
  });
  const since = addDays(today, -30);
  invoices.forEach((inv) => {
    if (inv.status === 'Void') return;
    const s = invoiceStatus(inv, today);
    const balance = calcTotals(inv).balance;
    if (s === 'Open' || s === 'Partial' || s === 'Overdue') {
      out.unpaid.count += 1;
      out.unpaid.amount += balance;
    }
    if (s === 'Overdue') {
      out.overdue.count += 1;
      out.overdue.amount += balance;
    }
    (inv.payments || []).forEach((p) => {
      if (p.date >= since && p.date <= today) {
        out.paid30.count += 1;
        out.paid30.amount += num(p.amount);
      }
    });
  });
  Object.values(out).forEach((v) => { v.amount = round2(v.amount); });
  return out;
};

// Pass one id, or several to roll a contractor's customers into one figure.
export const clientSummary = (clientIds, estimates, invoices, today = todayISO()) => {
  const ids = [].concat(clientIds).map(String);
  const mine = (d) => ids.includes(String(d.clientId));
  const est = estimates.filter(mine);
  const inv = invoices.filter(mine);
  const s = salesSummary(est, inv, today);
  const billed = round2(inv.filter((i) => i.status !== 'Void').reduce((sum, i) => sum + calcTotals(i).total, 0));
  const paid = round2(inv.filter((i) => i.status !== 'Void').reduce((sum, i) => sum + calcTotals(i).paid, 0));
  return { ...s, billed, paid, estimateCount: est.length, invoiceCount: inv.length };
};

// Income rows for the bookkeeping screen, read straight from invoice payments.
export const paymentEntries = (invoices, clients) =>
  invoices
    .filter((inv) => inv.status !== 'Void')
    .flatMap((inv) =>
      (inv.payments || [])
        .filter((p) => !p.legacy)
        .map((p) => {
          const client = clients.find((c) => String(c.id) === String(inv.clientId));
          return {
            id: p.id,
            date: p.date,
            desc: `Payment: ${inv.number} (${client?.name || inv.clientName || 'Client'})${p.method ? ' · ' + p.method : ''}`,
            amount: num(p.amount),
            type: 'income',
            fromInvoice: inv.id,
          };
        })
    );
