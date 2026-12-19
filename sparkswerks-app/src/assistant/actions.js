// Turning what Claude proposes into entries in the app.
//
// Claude only ever proposes. `prepare` checks a proposal against what really
// exists (clients, rooms, the price list, the option lists) and describes it
// in plain words for the user; `apply` makes the entry once they accept, and
// hands back a way to undo it where that makes sense. Anything Claude sends
// that does not check out is dropped or flagged here, never trusted.

import { money, normalizeClient, uid } from '../lib/finance.js';
import { blankRoom } from '../inspections/inspections.js';
import { SCREENS } from './manual.js';

const text = (v, max = 200) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const longText = (v, max = 1000) => String(v ?? '').trim().slice(0, max);
const count = (v) => { const n = Math.round(Number(v)); return Number.isFinite(n) && n >= 0 && n <= 9999 ? n : null; };
const amount = (v) => { const raw = String(v ?? '').replace(/[$,\s]/g, ''); const n = Number(raw); return raw !== '' && Number.isFinite(n) && n >= 0 && n < 1e7 ? Math.round(n * 100) / 100 : null; };
const loose = (v) => String(v ?? '').toLowerCase().replace(/\binch(es)?\b|\bin\b/g, '"').replace(/recessed/g, 'recess').replace(/[^a-z0-9"]+/g, '');
const plural = (n, word) => `${n} ${n === 1 ? word : word.endsWith('switch') ? `${word}es` : `${word}s`}`;

// Finds one item by name: exactly, then ignoring punctuation, then as the only one containing it.
export const findByName = (list, name, key = (x) => x.name) => {
  const want = text(name).toLowerCase();
  if (!want) return null;
  const exact = list.find((x) => String(key(x)).toLowerCase() === want);
  if (exact) return exact;
  const l = loose(want);
  const near = list.filter((x) => loose(key(x)) === l);
  if (near.length === 1) return near[0];
  // A short fragment would match almost anything, so it has to be a real part of the name.
  if (want.length < 4) return null;
  const within = list.filter((x) => String(key(x)).toLowerCase().includes(want));
  return within.length === 1 ? within[0] : null;
};
const fromList = (list, value) => list.find((x) => String(x).toLowerCase() === text(value).toLowerCase()) || list.find((x) => loose(x) === loose(value)) || null;

const DEVICES = [
  ['receptacles', 'receptacle'],
  ['switch1p', 'single-pole switch'],
  ['switch3w', '3-way switch'],
  ['switch4w', '4-way switch'],
  ['smoke', 'smoke alarm'],
  ['co', 'CO alarm'],
];
const HAS_COLOR = ['receptacles', 'switch1p', 'switch3w', 'switch4w'];

// ---------- checking a proposal ----------

const bad = (title, problem) => ({ ok: false, title, lines: [], problem });

const targetInspection = (raw, app) => {
  if (app.inspection) return { inspection: app.inspection, who: app.inspection.clientName || 'the open inspection' };
  const client = findByName(app.clients, raw.customer || raw.client);
  if (client) return { clientId: client.id, who: client.name };
  return null;
};

const prepareClient = (raw, app) => {
  const name = text(raw.name, 120);
  if (!name) return null;
  if (app.clients.some((c) => c.name.toLowerCase() === name.toLowerCase())) return bad(`Add client: ${name}`, `${name} is already in your clients.`);
  const contractor = raw.kind === 'contractor';
  const gcName = text(raw.contractor, 120);
  const gc = !contractor && gcName ? findByName(app.clients.filter((c) => c.kind === 'contractor'), gcName) : null;
  const billing = { street: text(raw.street), city: text(raw.city, 80), state: text(raw.state, 20), zip: text(raw.zip, 12) };
  const data = { name, kind: contractor ? 'contractor' : 'client', contractorId: gc ? gc.id : '', phone: text(raw.phone, 40), mobile: text(raw.mobile, 40), email: text(raw.email, 120), billing, notes: longText(raw.notes), ...(contractor ? { type: 'Builder / GC' } : {}) };
  const where = [billing.street, [billing.city, billing.state].filter(Boolean).join(', '), billing.zip].filter(Boolean).join(' ');
  const lines = [
    contractor ? 'Contractor' : gc ? `Customer, filed under ${gc.name}` : 'Client',
    data.phone && `Phone ${data.phone}`, data.mobile && `Mobile ${data.mobile}`, data.email, where, data.notes && `Note: ${data.notes}`,
  ].filter(Boolean);
  const warn = !contractor && gcName && !gc ? `${gcName} is not one of your contractors, so this client will not be filed under anyone.` : '';
  return { ok: true, type: 'add_client', title: `Add ${contractor ? 'contractor' : 'client'}: ${name}`, lines, warn, button: 'Add client', data };
};

const prepareRoom = (raw, app) => {
  const roomName = text(raw.room, 80);
  if (!roomName) return null;
  const target = targetInspection(raw, app);
  if (!target) return bad(`Room entry: ${roomName}`, 'Open an inspection first, or say which customer this is for.');
  // The rooms it would go into: the open inspection's, or the named customer's latest (or a new inspection's).
  const rooms = target.inspection ? target.inspection.rooms : app.roomsFor(target.clientId);
  const existing = findByName(rooms, roomName);
  const mode = raw.mode === 'add' ? 'add' : 'set';
  const lines = [], devices = {};
  let warn = '';
  DEVICES.forEach(([key, word]) => {
    const given = raw[key];
    if (given == null) return;
    const n = count(typeof given === 'object' ? given.count : given);
    if (n == null) return;
    const wanted = typeof given === 'object' ? text(given.color, 40) : '';
    const color = HAS_COLOR.includes(key) && wanted ? fromList(app.lists.colors, wanted) : null;
    if (wanted && HAS_COLOR.includes(key) && !color) warn = `${wanted} is not in your colour list, so the colour was left as it is.`;
    if (n === 0 && mode === 'add') return;
    devices[key] = { count: n, color };
    lines.push(`${mode === 'add' ? '+' : ''}${plural(n, word)}${color ? `, ${color}` : ''}`);
  });
  const fixtures = (Array.isArray(raw.fixtures) ? raw.fixtures : []).map((f) => {
    const type = text(f && f.type, 60);
    if (!type) return null;
    return { type: fromList(app.lists.fixtureTypes, type) || type, count: count(f.count) || 1, base: text(f.base, 20), watts: text(f.watts, 12).replace(/\s*w(atts?)?$/i, ''), color: text(f.color, 20) };
  }).filter(Boolean).slice(0, 40);
  fixtures.forEach((f) => lines.push(`${f.count} × ${f.type}${[f.base, f.watts && `${f.watts} W`, f.color].filter(Boolean).length ? ` (${[f.base, f.watts && `${f.watts} W`, f.color].filter(Boolean).join(', ')})` : ''}`));
  const controls = (Array.isArray(raw.controls) ? raw.controls : []).map((c) => {
    const type = text(c && c.type, 60);
    if (!type) return null;
    return { type: fromList(app.lists.controlTypes, type) || type, count: count(c.count) || 1, color: fromList(app.lists.colors, c.color) || app.lists.colors[0] || 'White' };
  }).filter(Boolean).slice(0, 40);
  controls.forEach((c) => lines.push(`${c.count} × ${c.type}, ${c.color}`));
  const note = longText(raw.note || raw.notes);
  if (note) lines.push(`Note: ${note}`);
  if (!lines.length) return bad(`Room entry: ${roomName}`, 'There was nothing to enter for this room.');
  const name = existing ? existing.name : roomName;
  return {
    ok: true, type: 'room_entry', title: `${name}${existing ? '' : ' (new room)'}`, sub: `Inspection for ${target.who}${mode === 'add' ? ' · added to what is there' : ''}`,
    lines, warn, button: 'Enter in room', data: { ...target, inspectionId: target.inspection ? target.inspection.id : null, roomName: name, mode, devices, fixtures, controls, note },
  };
};

const prepareEquipment = (raw, app) => {
  const name = text(raw.name, 80);
  if (!name) return null;
  const target = targetInspection(raw, app);
  if (!target) return bad(`Equipment: ${name}`, 'Open an inspection first, or say which customer this is for.');
  const volts = fromList(app.lists.volts, raw.volts) || fromList(app.lists.volts, `${text(raw.volts).replace(/\s*v(olts?)?$/i, '')}V`) || '';
  const data = { ...target, inspectionId: target.inspection ? target.inspection.id : null, item: { name, type: text(raw.kind || raw.category, 40), volts: volts || app.lists.volts[0] || '120V', amps: text(raw.amps, 12).replace(/\s*a(mps?)?$/i, ''), watts: text(raw.watts, 12), model: text(raw.model, 60), serial: text(raw.serial, 60) } };
  const i = data.item;
  const lines = [[volts, i.amps && `${i.amps} A`].filter(Boolean).join(', '), i.model && `Model ${i.model}`, i.serial && `Serial ${i.serial}`].filter(Boolean);
  return { ok: true, type: 'add_equipment', title: `Equipment: ${name}`, sub: `Inspection for ${target.who}`, lines, button: 'Add equipment', data };
};

const prepareDocument = (raw, app) => {
  const kind = raw.type === 'invoice' ? 'invoice' : 'estimate';
  const clientName = text(raw.client || raw.customer, 120);
  const client = findByName(app.clients, clientName);
  let warn = clientName && !client ? `${clientName} is not in your clients yet. The draft opens with no client chosen.` : '';
  const lines = (Array.isArray(raw.lines) ? raw.lines : []).map((l) => {
    const name = text(l && l.name, 120);
    if (!name) return null;
    const item = findByName(app.items, name);
    const stated = l.rate == null || l.rate === '' ? null : amount(l.rate);
    const qty = Number(l.qty) > 0 && Number(l.qty) < 100000 ? Math.round(Number(l.qty) * 100) / 100 : 1;
    const rate = stated != null ? stated : item ? item.rate : 0;
    return { itemId: item ? item.id : '', name: item ? item.name : name, description: text(l.description, 300) || (item ? item.description : ''), qty, rate, taxable: item ? !!item.taxable : false, unpriced: stated == null && !item };
  }).filter(Boolean).slice(0, 60);
  if (!lines.length) return bad(`New ${kind}`, 'There were no lines to put on it.');
  if (lines.some((l) => l.unpriced)) warn = [warn, 'Lines with no price are not in your price list. Set their rate in the draft.'].filter(Boolean).join(' ');
  const total = lines.reduce((sum, l) => sum + l.qty * l.rate, 0);
  return {
    ok: true, type: kind, title: `${kind === 'invoice' ? 'Invoice' : 'Estimate'}${client ? ` for ${client.name}` : ''}`, sub: text(raw.title, 120),
    lines: [...lines.map((l) => `${l.qty} × ${l.name}  ${l.unpriced ? 'no price yet' : money(l.qty * l.rate)}`), `Before tax and discount: ${money(total)}`],
    warn, button: 'Open as a draft', noUndo: true,
    data: { kind, clientId: client ? client.id : '', clientName: client ? client.name : '', title: text(raw.title, 120), lines: lines.map(({ unpriced, ...l }) => l) },
  };
};

const TIME = /^([01]?\d|2[0-3]):[0-5]\d$/;
const prepareWorksheet = (raw, app) => {
  if (!app.templates.length) return bad('Worksheet', 'Worksheets are not available here.');
  const template = findByName(app.templates, raw.template) || app.templates[0];
  const clientName = text(raw.client || raw.customer, 120);
  const client = findByName(app.clients, clientName);
  const warn = clientName && !client ? `${clientName} is not in your clients yet. Choose the client on the worksheet.` : '';
  const extra = [];
  const items = (Array.isArray(raw.items) ? raw.items : []).map((i) => {
    const said = text(i && i.item, 80);
    if (!said) return null;
    const match = template.items.find((n) => n.toLowerCase() === said.toLowerCase()) || template.items.find((n) => loose(n) === loose(said)) || null;
    const qty = count(i.qty) || 1;
    if (!match) { extra.push(`${qty} × ${said}${i.location ? ` (${text(i.location, 60)})` : ''}`); return null; }
    return { item: match, subType: '', subType2: '', action: fromList(template.actions, i.action) || template.actions[0] || '', qty: String(qty), location: text(i.location, 60), desc: text(i.notes || i.desc, 200) };
  }).filter(Boolean).slice(0, 60);
  const materials = (Array.isArray(raw.materials) ? raw.materials : []).map((m) => {
    const name = text(m && m.name, 120);
    if (!name) return null;
    const price = amount(m.price);
    return { kind: 'other', name, qty: String(count(m.qty) || 1), price: price == null ? '' : String(price) };
  }).filter(Boolean).slice(0, 60);
  const notes = [longText(raw.notes), extra.length ? `Also: ${extra.join('; ')}` : ''].filter(Boolean).join('\n');
  if (!items.length && !materials.length && !notes) return bad(`${template.name} worksheet`, 'There was nothing to put on it.');
  const date = /^\d{4}-\d{2}-\d{2}$/.test(text(raw.date)) ? text(raw.date) : app.today;
  const data = { templateId: template.id, clientId: client ? client.id : '', clientName: client ? client.name : '', date, workType: fromList(template.workTypes, raw.workType) || '', tech: text(raw.tech, 60), start: TIME.test(text(raw.start)) ? text(raw.start).padStart(5, '0') : '', finish: TIME.test(text(raw.finish)) ? text(raw.finish).padStart(5, '0') : '', items, materials, notes };
  const lines = [
    [data.start && data.finish ? `${data.start} to ${data.finish}` : '', data.tech && `Tech ${data.tech}`, data.workType].filter(Boolean).join(' · '),
    ...items.map((i) => `${i.action ? `${i.action} ` : ''}${i.qty} × ${i.item}${i.location ? ` (${i.location})` : ''}`),
    ...materials.map((m) => `Material: ${m.qty} × ${m.name}${m.price ? ` at ${money(m.price)}` : ''}`),
    notes && `Notes: ${notes}`,
  ].filter(Boolean);
  return { ok: true, type: 'worksheet', title: `${template.name} worksheet${client ? ` for ${client.name}` : ''}`, sub: date, lines, warn: [warn, extra.length ? 'Items that are not on this worksheet type were put in the notes.' : ''].filter(Boolean).join(' '), button: 'Create draft worksheet', data };
};

const prepareGoTo = (raw) => {
  const screen = text(raw.screen, 30).toLowerCase();
  if (!SCREENS[screen]) return null;
  return { ok: true, type: 'go_to', title: `Go to ${SCREENS[screen]}`, lines: [], button: 'Take me there', noUndo: true, quiet: true, data: { screen } };
};

// Returns a card for the user, or null when the proposal is not something the app can do.
export const prepare = (raw, app) => {
  try {
    switch (raw.type) {
      case 'add_client': return prepareClient(raw, app);
      case 'room_entry': return prepareRoom(raw, app);
      case 'add_equipment': return prepareEquipment(raw, app);
      case 'estimate': case 'invoice': return prepareDocument(raw, app);
      case 'worksheet': return prepareWorksheet(raw, app);
      case 'go_to': return prepareGoTo(raw);
      default: return null;
    }
  } catch (err) {
    return null;
  }
};

// ---------- making the entry ----------

// Applies a room entry to a room, returning the changed room.
export const enterRoom = (room, { mode, devices, fixtures, controls, note }) => {
  const deviceCounts = { ...(room.deviceCounts || {}) };
  Object.entries(devices).forEach(([key, d]) => {
    const now = deviceCounts[key] || (HAS_COLOR.includes(key) ? { count: 0, color: 'White' } : { count: 0 });
    const next = mode === 'add' ? (Number(now.count) || 0) + d.count : d.count;
    deviceCounts[key] = { ...now, count: next, ...(d.color ? { color: d.color } : {}) };
  });
  return {
    ...room,
    deviceCounts,
    fixtures: [...(room.fixtures || []), ...fixtures.map((f) => ({ id: uid('fx'), type: f.type, base: f.base, watts: f.watts, lumens: '', color: f.color, count: f.count }))],
    controls: [...(room.controls || []), ...controls.map((c) => ({ id: uid('ct'), type: c.type, color: c.color, count: c.count }))],
    notes: note ? [String(room.notes || '').trim(), note].filter(Boolean).join('\n') : room.notes,
    isNoteOpen: note ? true : room.isNoteOpen,
  };
};

// Resolves { message, undo?, open? }. `undo` puts things back as they were.
export const apply = (card, app) => {
  const d = card.data;
  if (card.type === 'add_client') {
    const client = normalizeClient({ ...d, id: uid('cl'), status: 'Active' });
    app.addClient(client);
    return { message: `${client.name} added to your clients`, undo: () => app.removeClient(client.id), open: () => app.openClient(client.id), openLabel: 'Open record' };
  }
  if (card.type === 'room_entry' || card.type === 'add_equipment') {
    const id = d.inspectionId || app.ensureInspection(d.clientId);
    if (card.type === 'add_equipment') {
      const item = { id: uid('eq'), ...d.item };
      app.patchInspection(id, (rec) => ({ ...rec, equipment: [...rec.equipment, item] }));
      return { message: `${item.name} added to the equipment list`, undo: () => app.patchInspection(id, (rec) => ({ ...rec, equipment: rec.equipment.filter((e) => e.id !== item.id) })), open: () => app.showInspection(id, 'equipment'), openLabel: 'Show it' };
    }
    const newId = uid('room');
    let before = null, roomId = null, wasNew = false;
    app.patchInspection(id, (rec) => {
      const found = findByName(rec.rooms, d.roomName);
      wasNew = !found;
      roomId = found ? found.id : newId;
      before = found || null;
      const next = enterRoom(found || blankRoom(d.roomName, newId), d);
      return { ...rec, rooms: found ? rec.rooms.map((r) => (r.id === found.id ? next : r)) : [...rec.rooms, next] };
    });
    return {
      message: `Entered in ${d.roomName}`,
      undo: () => app.patchInspection(id, (rec) => ({ ...rec, rooms: wasNew ? rec.rooms.filter((r) => r.id !== roomId) : rec.rooms.map((r) => (r.id === roomId && before ? before : r)) })),
      open: () => app.showInspection(id, 'rooms', roomId || newId), openLabel: 'Show the room',
    };
  }
  if (card.type === 'estimate' || card.type === 'invoice') {
    app.openDraft(d.kind, d);
    return { message: 'Draft opened. Check it, then save.' };
  }
  if (card.type === 'worksheet') {
    const id = app.createWorksheet(d);
    if (!id) return { message: 'The worksheet could not be created', failed: true };
    return { message: 'Draft worksheet created', undo: () => app.removeWorksheet(id), open: () => app.openWorksheet(id), openLabel: 'Open it' };
  }
  if (card.type === 'go_to') {
    app.goTo(d.screen);
    return { message: '' };
  }
  return { message: 'That could not be done', failed: true };
};
