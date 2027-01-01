// Converts a Housefilez export into Sparkswerks Business Suite records.
//
//   node tools/housefilez-import.mjs export.json records.json
//
// export.json is { customers, contractors, documents } for one company, as the
// Housefilez tables hold them. records.json is rows for the suite's `records`
// table. Ids are the Housefilez ids with a prefix, so running it again produces
// the same ids: rows already copied are skipped on insert, never overwritten.
// No customer data belongs in this repository; keep both files out of it.
import { readFileSync, writeFileSync } from 'node:fs';

const [, , inFile, outFile] = process.argv;
const src = JSON.parse(readFileSync(inFile, 'utf8'));
src.customers ||= []; src.contractors ||= []; src.documents ||= []; src.worksheets ||= [];
const num = (v) => { const n = parseFloat(v); return Number.isFinite(n) ? n : 0; };
const round2 = (n) => Math.round(n * 100 + 1e-7) / 100;
const text = (v) => String(v ?? '').trim();
const day = (v) => text(v).slice(0, 10);
const lines = (...parts) => parts.map(text).filter(Boolean).join('\n');
const cityLine = (city, state, zip) => [text(city), [text(state), text(zip)].filter(Boolean).join(' ')].filter(Boolean).join(', ');
const TERMS = { 'Due on receipt': 'receipt', 'Net 15': 'net15', 'Net 30': 'net30', 'Net 60': 'net60' };

const customersById = new Map(src.customers.map((c) => [c.id, c]));
const contractorsById = new Map(src.contractors.map((c) => [c.id, c]));
// A customer is billed through their contractor when Housefilez invoiced them that way.
const billedVia = new Set(src.documents.filter((d) => d.contractor_id).map((d) => d.customer_id));

const clients = [];
src.contractors.forEach((k) => {
  clients.push({
    id: `hfc_${k.id}`, kind: 'contractor', contractorId: '', billContractor: true,
    name: text(k.name) || lines(k.first_name, k.last_name).replace('\n', ' ') || 'Unnamed contractor',
    company: '', contact: [text(k.first_name), text(k.last_name)].filter(Boolean).join(' '),
    email: text(k.email), phone: text(k.phone), mobile: text(k.mobile),
    type: 'Builder / GC', status: 'Active', source: '',
    billing: { street: text(k.address), city: text(k.city), state: text(k.state), zip: text(k.zip) },
    serviceSame: true, service: { street: '', city: '', state: '', zip: '' },
    terms: TERMS[text(k.terms)] || '', taxExempt: false,
    notes: lines(k.notes, k.trade && `Trade: ${text(k.trade)}`, k.license_number && `License: ${text(k.license_number)}`, k.account_number && `Account no.: ${text(k.account_number)}`, k.website && `Website: ${text(k.website)}`, k.fax && `Fax: ${text(k.fax)}`),
    followUp: '', activity: [], createdAt: day(k.created_at), hf: { source: 'housefilez', table: 'contractors', id: k.id },
  });
});
src.customers.forEach((c) => {
  const parent = c.parent_customer_id && customersById.get(c.parent_customer_id);
  const site = { street: text(c.address), city: text(c.city), state: text(c.state), zip: text(c.zip) };
  const hasBilling = !!text(c.bill_address);
  clients.push({
    id: `hf_${c.id}`, kind: 'client',
    contractorId: c.linked_contractor_id && contractorsById.has(c.linked_contractor_id) ? `hfc_${c.linked_contractor_id}` : '',
    billContractor: billedVia.has(c.id),
    name: text(c.display_name) || text(c.name) || [text(c.first_name), text(c.last_name)].filter(Boolean).join(' ') || 'Unnamed customer',
    company: text(c.company_name), contact: '',
    email: text(c.email), phone: text(c.phone), mobile: text(c.mobile),
    type: 'Residential', status: 'Active', source: '',
    billing: hasBilling ? { street: text(c.bill_address), city: text(c.bill_city), state: text(c.bill_state), zip: text(c.bill_zip) } : site,
    serviceSame: !hasBilling, service: hasBilling ? site : { street: '', city: '', state: '', zip: '' },
    terms: TERMS[text(c.terms)] || '', taxExempt: !!c.tax_exempt,
    notes: lines(c.notes,
      parent && `Sub-account of ${text(parent.name)}`,
      (c.secondary_name || c.secondary_phone || c.secondary_email) && `Second contact: ${[text(c.secondary_name), text(c.secondary_phone), text(c.secondary_email)].filter(Boolean).join(', ')}`,
      c.account_number && `Account no.: ${text(c.account_number)}`, c.resale_number && `Resale no.: ${text(c.resale_number)}`,
      c.payment_method && `Preferred payment: ${text(c.payment_method)}`, c.website && `Website: ${text(c.website)}`, c.fax && `Fax: ${text(c.fax)}`),
    followUp: '', activity: [], createdAt: day(c.created_at), hf: { source: 'housefilez', table: 'customers', id: c.id },
  });
});

const toLine = (l, docId, i) => (l.kind === 'text'
  ? { id: `hfl_${docId.slice(0, 8)}_${i}`, kind: 'text', sub: !!l.sub, itemId: '', name: text(l.description), description: '', qty: 0, rate: 0, taxable: false }
  : { id: `hfl_${docId.slice(0, 8)}_${i}`, itemId: '', name: text(l.description), description: '', qty: num(l.qty), rate: num(l.rate), taxable: !!l.taxable });

const estimates = [];
const invoices = [];
const check = { invoiced: 0, paid: 0, mismatchPaid: 0, lines: 0, textLines: 0, payments: 0 };
src.documents.forEach((d) => {
  const customer = customersById.get(d.customer_id);
  const contractor = d.contractor_id && contractorsById.get(d.contractor_id);
  const siteAddress = text(d.address) || (customer ? text(customer.address) : '');
  const docLines = (d.line_items || []).map((l, i) => toLine(l, d.id, i)).filter((l) => l.name || l.rate);
  const base = {
    id: `hf_${d.id}`, number: text(d.number),
    clientId: d.customer_id ? `hf_${d.customer_id}` : '', clientName: text(d.customer_name) || (customer ? text(customer.name) : ''),
    email: text(d.email),
    billTo: contractor ? lines(d.contractor_name || contractor.name, contractor.address, cityLine(contractor.city, contractor.state, contractor.zip)) : lines(d.customer_name, siteAddress),
    jobAddress: contractor ? lines(d.customer_name, siteAddress) : siteAddress,
    title: text(d.division), poNumber: text(d.po_number), date: day(d.doc_date), lines: docLines,
    discountType: 'amount', discountValue: num(d.discount), taxRate: num(d.tax_rate), tier: 'standard', dispatchCredit: false,
    message: text(d.customer_note), memo: lines('Copied from Housefilez', (d.tags || []).length && `Tags: ${d.tags.join(', ')}`, d.payment_options && `Payment options: ${text(d.payment_options)}`),
    sentAt: d.status === 'sent' ? day(d.doc_date) : '',
    hf: { source: 'housefilez', table: 'documents', id: d.id, status: d.status, tags: d.tags || [] },
  };
  check.lines += docLines.filter((l) => l.kind !== 'text').length;
  check.textLines += docLines.filter((l) => l.kind === 'text').length;
  if (d.type === 'estimate') {
    const expires = new Date(`${base.date}T00:00:00Z`); expires.setUTCDate(expires.getUTCDate() + 30);
    estimates.push({ ...base, expires: expires.toISOString().slice(0, 10), status: d.accepted_at ? 'Accepted' : 'Pending', signature: null });
    return;
  }
  const payments = (d.payments || []).map((p) => ({ id: `hfp_${p.id}`, date: day(p.date || p.at), amount: num(p.amount), method: text(p.method) || 'Other', reference: '', note: text(p.note) }));
  const subtotal = round2(docLines.reduce((s, l) => s + round2(l.qty * l.rate), 0));
  const taxable = round2(docLines.filter((l) => l.taxable).reduce((s, l) => s + round2(l.qty * l.rate), 0));
  const total = round2(subtotal - base.discountValue + round2((taxable * (subtotal ? 1 - base.discountValue / subtotal : 1) * base.taxRate) / 100));
  const paid = round2(payments.reduce((s, p) => s + p.amount, 0));
  check.invoiced = round2(check.invoiced + total); check.paid = round2(check.paid + paid); check.payments += payments.length;
  if (paid !== round2(num(d.amount_paid))) check.mismatchPaid += 1;
  invoices.push({ ...base, terms: 'custom', dueDate: day(d.due_date) || base.date, status: 'Open', estimateId: '', payments });
});

// Worksheets. Housefilez and the suite share the same item and material layout.
// Photos and receipts stay in Housefilez storage; their locations are kept on the
// record (`hf.photos`, `hf.receipts`) so they can be brought over later.
const worksheets = src.worksheets.map((w) => {
  const crew = Array.isArray(w.crew) ? w.crew : [];
  const stored = (list) => (Array.isArray(list) ? list : []).filter((p) => p && p !== 'inline');
  const pictures = (Array.isArray(w.photos) ? w.photos.length : 0);
  const receipts = (Array.isArray(w.receipts) ? w.receipts.length : 0);
  return {
    id: `hf_${w.id}`, templateId: 'electrical', po: text(w.po_number), date: day(w.work_date),
    start: text(w.start_time), finish: text(w.finish_time), noLunch: !!w.no_lunch, crew: String(1 + crew.length),
    tech: text(w.assignee) || text(w.created_by_name),
    clientId: w.customer_id ? `hf_${w.customer_id}` : '', clientName: text(w.customer_name), workType: text(w.work_type),
    items: (Array.isArray(w.items) ? w.items : []).map((i) => ({ item: text(i.item), subType: text(i.subType), subType2: text(i.subType2), action: text(i.action), qty: text(i.qty) || '1', location: text(i.location), desc: text(i.desc) })),
    materials: Array.isArray(w.materials) ? w.materials : [],
    statuses: (Array.isArray(w.statuses) ? w.statuses : []).map(text).filter(Boolean),
    notes: lines(w.notes,
      w.contractor_name && `Contractor: ${text(w.contractor_name)}`,
      crew.length && `Crew: ${crew.map((c) => `${text(c.name)}${c.startTime ? ` (${c.startTime}–${c.finishTime || ''})` : ''}`).join(', ')}`,
      (w.tags || []).length && `Tags: ${w.tags.join(', ')}`,
      w.template_name && w.template_name !== 'Electrical Daily Worksheet' && `Housefilez worksheet type: ${text(w.template_name)}`,
      (pictures || receipts) && `${pictures} photo${pictures === 1 ? '' : 's'} and ${receipts} receipt${receipts === 1 ? '' : 's'} are in Housefilez.`),
    rate: text(w.labor_rate), status: w.status === 'filed' ? 'filed' : 'draft', createdAt: text(w.created_at),
    ...(w.status === 'filed' ? { filedAt: text(w.created_at) } : {}),
    ...(w.invoice_id ? { invoiceId: `hf_${w.invoice_id}`, invoiceNumber: text(w.invoice_number) } : {}),
    hf: { source: 'housefilez', table: 'worksheets', id: w.id, laborMinutes: w.labor_minutes || 0, photos: stored(w.photos), receipts: stored(w.receipts) },
  };
});

const rows = [
  ...worksheets.map((data) => ({ collection: 'worksheets', id: data.id, data })),
  ...clients.map((data) => ({ collection: 'clients', id: data.id, data })),
  ...estimates.map((data) => ({ collection: 'estimates', id: data.id, data })),
  ...invoices.map((data) => ({ collection: 'invoices', id: data.id, data })),
];
writeFileSync(outFile, JSON.stringify(rows));
const size = (k) => Math.round(JSON.stringify(rows.filter((r) => r.collection === k).map((r) => r.data)).length / 1024);
console.log(JSON.stringify({
  clients: clients.filter((c) => c.kind === 'client').length, contractors: clients.filter((c) => c.kind === 'contractor').length,
  filedUnderContractor: clients.filter((c) => c.contractorId).length, billedViaContractor: clients.filter((c) => c.contractorId && c.billContractor).length,
  estimates: estimates.length, invoices: invoices.length, ...check, outstanding: round2(check.invoiced - check.paid),
  unpaidInvoices: invoices.filter((i) => i.payments.length === 0).length, docsWithoutClient: [...estimates, ...invoices].filter((d) => !d.clientId).length,
  worksheets: worksheets.length, worksheetsFiled: worksheets.filter((w) => w.status === 'filed').length, worksheetsInvoiced: worksheets.filter((w) => w.invoiceId).length, worksheetsWithCustomer: worksheets.filter((w) => w.clientId).length,
  worksheetItems: worksheets.reduce((n, w) => n + w.items.length, 0), worksheetMaterials: worksheets.reduce((n, w) => n + w.materials.length, 0),
  worksheetPhotosLeft: worksheets.reduce((n, w) => n + w.hf.photos.length, 0), worksheetReceiptsLeft: worksheets.reduce((n, w) => n + w.hf.receipts.length, 0),
  kb: { clients: size('clients'), estimates: size('estimates'), invoices: size('invoices'), worksheets: size('worksheets') },
}, null, 1));
