import { todayISO, uid } from '../lib/finance.js';
import { appList } from '../lib/lists.js';
import { hasSaved, loadSaved } from '../lib/storage.js';

// Inspections (the room-by-room maintenance and safety audit).
//
// A customer can have any number of dated inspections. Each is one record:
// who it is for (`clientKey`, the customer's id), their rooms, panels and
// disconnects, equipment, plus the date, inspector and notes. All of them are
// kept in one list, the inspection log. A record made before customers were
// attached, or whose customer was later removed, has no matching customer and
// shows as "not assigned" until it is given to one.

export const UNASSIGNED = '_unassigned';

// The room list every new inspection starts with. Editable in Settings > Lists.
export const DEFAULT_ROOMS = appList('defaultRooms', [
  'Foyer / Entry', 'Living Room', 'Great Room', 'Kitchen', 'Breakfast Nook', 'Scullery / Pantry',
  'Dining Room', 'Mud Room', 'Study / Office',
  'Master Suite', 'Master Bath', 'His Closet Master', 'Her Closet Master',
  'Main Level Bed 1', 'Main Level Bath 1', 'Main Level Bed 2', 'Main Level Bath 2', 'Main Level Bed 3', 'Main Level Bath 3',
  '2nd Floor Bed 1', '2nd Floor Bath 1', '2nd Floor Bed 2', '2nd Floor Bath 2', '2nd Floor Bed 3', '2nd Floor Bath 3',
  'Basement Bed 1', 'Basement Bath 1', 'Basement Bed 2', 'Basement Bath 2', 'Basement Bed 3', 'Basement Bath 3',
  'Theater / Media', 'Wine Cellar', 'Gym / Wellness', 'Mechanical Room', 'Exterior / Landscape',
  'Garage', 'Garage Closet 1', 'Garage Closet 2', 'Garage Closet 3', 'Garage Work Bench',
  'Guest House Garage', 'Guest House Living', 'Guest House Kitchen', 'Guest House Dining',
  'Guest House Bed 1', 'Guest House Bath 1', 'Guest House Bed 2', 'Guest House Bath 2',
]);

export const HEALTH_GROUPS = [
  ['disconnects', 'Main disconnects'],
  ['mainPanels', 'Main panels'],
  ['subPanels', 'Sub panels'],
  ['disconnects60', '60 amp disconnects'],
  ['acPanels', 'A/C panels'],
  ['poolPanels', 'Pool panels'],
];
const emptyHealth = () => Object.fromEntries(HEALTH_GROUPS.map(([key]) => [key, []]));
const blankCounts = () => ({ receptacles: { count: 0, color: 'White' }, switch1p: { count: 0, color: 'White' }, switch3w: { count: 0, color: 'White' }, switch4w: { count: 0, color: 'White' }, smoke: { count: 0 }, co: { count: 0 } });
export const blankRoom = (name, id) => ({ id, name, fixtures: [], controls: [], isNoteOpen: false, notes: '', deviceCounts: blankCounts() });

export const blankInspection = () => ({
  rooms: DEFAULT_ROOMS.map((name, i) => blankRoom(name, `def-${i}`)),
  health: emptyHealth(),
  equipment: [],
  date: todayISO(),
  inspector: '',
  notes: '',
});

export const roomHasData = (r) =>
  Object.values(r.deviceCounts || {}).some((d) => Number(d?.count) > 0) || (r.fixtures || []).length > 0 || (r.controls || []).length > 0 || String(r.notes || '').trim().length > 0;

// Which torque fields a record of each kind actually shows on screen.
const torqueFieldsFor = (group) => (group === 'mainPanels' || group === 'subPanels' ? ['torqueMainLugs', 'torqueNeutral', 'torqueNeutralBar', 'torqueGroundBar', 'torqueMainBreaker'] : ['torque']);

// Headline numbers for the list and the report.
export const inspectionStats = (ins) => {
  const health = ins.health || {};
  const items = HEALTH_GROUPS.flatMap(([key]) => (health[key] || []).map((p) => ({ group: key, p })));
  const unchecked = items.reduce((n, { group, p }) => n + torqueFieldsFor(group).filter((f) => (p[f] || 'Not checked') === 'Not checked').length, 0);
  return {
    rooms: (ins.rooms || []).filter(roomHasData).length,
    totalRooms: (ins.rooms || []).length,
    panels: items.length,
    equipment: (ins.equipment || []).filter((e) => e && (e.name || e.model || e.serial)).length,
    unchecked,
  };
};
export const inspectionHasData = (ins) => { const s = inspectionStats(ins); return s.rooms + s.panels + s.equipment > 0 || !!String(ins.notes || '').trim(); };
export const panelTorqueFields = torqueFieldsFor;
export const TORQUE_LABELS = { torque: 'Torque', torqueMainLugs: 'Main lugs', torqueNeutral: 'Main neutral', torqueNeutralBar: 'Neutral bar', torqueGroundBar: 'Ground bar', torqueMainBreaker: 'Main breaker' };

export const normalizeInspection = (ins) => ({
  rooms: Array.isArray(ins?.rooms) ? ins.rooms : [],
  health: { ...emptyHealth(), ...(ins?.health && typeof ins.health === 'object' ? ins.health : {}) },
  equipment: Array.isArray(ins?.equipment) ? ins.equipment : [],
  date: ins?.date || todayISO(),
  inspector: ins?.inspector || '',
  notes: ins?.notes || '',
});
export const normalizeInspections = (map) =>
  map && typeof map === 'object' && !Array.isArray(map) ? Object.fromEntries(Object.entries(map).map(([key, ins]) => [key, normalizeInspection(ins)])) : {};

// The first time this version loads: the app used to keep a single inspection
// with no customer. If anything was recorded in it, keep it as "not assigned".
export const initialInspections = () => {
  if (loadSaved('inspections', null) !== null) return {};
  // loadSaved only returns what was saved when it has the same shape as the fallback,
  // so each fallback here is an empty value of the right kind.
  const rooms = loadSaved('roomList', []);
  const health = loadSaved('systemHealth', {});
  const equipment = loadSaved('equipmentLog', []);
  if (rooms.length === 0 && Object.keys(health).length === 0 && equipment.length === 0) return {};
  const old = normalizeInspection({ rooms: rooms.length ? rooms : blankInspection().rooms, health, equipment });
  const renamed = rooms.length > 0 && (rooms.length !== DEFAULT_ROOMS.length || rooms.some((r, i) => r.name !== DEFAULT_ROOMS[i]));
  return inspectionHasData(old) || renamed ? { [UNASSIGNED]: old } : {};
};

// ---------- the inspection log: every inspection, for every customer ----------

export const normalizeInspectionRecord = (r) => ({ id: r?.id || uid('insp'), clientKey: String(r?.clientKey ?? UNASSIGNED), ...normalizeInspection(r) });
export const normalizeInspectionLog = (list) => (Array.isArray(list) ? list.map(normalizeInspectionRecord) : []);

// First load of this version: the previous one kept a single inspection per
// customer in an object keyed by customer id. Turn each into a record.
export const initialInspectionLog = () => {
  if (hasSaved('inspectionLog')) return [];
  const map = hasSaved('inspections') ? normalizeInspections(loadSaved('inspections', {})) : initialInspections();
  return Object.entries(map).map(([clientKey, ins]) => ({ id: uid('insp'), clientKey, ...ins }));
};

// A customer's inspections, newest first. Same-day ones keep the order they were made in, newest first.
export const inspectionsFor = (log, clientKey) =>
  log
    .map((r, i) => ({ r, i }))
    .filter(({ r }) => r.clientKey === String(clientKey))
    .sort((a, b) => String(b.r.date).localeCompare(String(a.r.date)) || b.i - a.i)
    .map(({ r }) => r);
export const latestInspection = (log, clientKey) => inspectionsFor(log, clientKey)[0] || null;

const clone = (v) => JSON.parse(JSON.stringify(v));
// A repeat visit starts from the last record of the home (rooms, panels,
// equipment) but every torque check goes back to "Not checked", because each
// inspection has to verify them again.
export const copyForward = (prev, clientKey) => {
  const health = clone(prev.health);
  Object.keys(health).forEach((group) => {
    health[group] = (health[group] || []).map((p) => {
      const next = { ...p };
      Object.keys(TORQUE_LABELS).forEach((f) => { if (f in next) next[f] = 'Not checked'; });
      if (Array.isArray(next.circuits)) next.circuits = next.circuits.map((c) => (c && c.torque ? { ...c, torque: 'Not checked' } : c));
      return next;
    });
  });
  return {
    id: uid('insp'),
    clientKey: String(clientKey),
    rooms: clone(prev.rooms).map((r) => ({ ...r, isNoteOpen: false })),
    health,
    equipment: clone(prev.equipment),
    date: todayISO(),
    inspector: prev.inspector || '',
    notes: '',
  };
};

// ---------- totals across rooms ----------

const DEVICE_NAMES = { receptacles: 'Receptacles', switch1p: 'Single-pole switches', switch3w: '3-way switches', switch4w: '4-way switches', smoke: 'Smoke alarms', co: 'CO alarms' };
const same = (v) => String(v ?? '').trim().toLowerCase();
const shown = (v) => String(v ?? '').trim();
const capitals = (v) => (String(v).match(/[A-Z]/g) || []).length;

// Adds up every item that matches on all of its fields, across all rooms.
// Two rooms with "6 in Recess, BR30, 9 W, 2700K" count as one line; a different
// wattage or colour is its own line. Returns three groups, each line with its
// total quantity and the rooms it came from.
export const roomTotals = (rooms) => {
  const groups = { devices: new Map(), controls: new Map(), fixtures: new Map() };
  const add = (group, key, item, detail, qty, room) => {
    if (!(qty > 0)) return;
    const line = groups[group].get(key) || { item, detail, qty: 0, rooms: [] };
    // Matching ignores capitals, so "br30" and "BR30" are one line. Show the better-capitalised spelling.
    if (capitals(detail) > capitals(line.detail)) line.detail = detail;
    if (capitals(item) > capitals(line.item)) line.item = item;
    line.qty += qty;
    if (!line.rooms.includes(room)) line.rooms.push(room);
    groups[group].set(key, line);
  };
  (rooms || []).forEach((r) => {
    Object.entries(r.deviceCounts || {}).forEach(([type, d]) => {
      const colour = type === 'smoke' || type === 'co' ? '' : shown(d?.color);
      add('devices', `${type}|${same(colour)}`, DEVICE_NAMES[type] || type, colour, Number(d?.count) || 0, r.name);
    });
    (r.controls || []).forEach((c) => add('controls', `${same(c.type)}|${same(c.color)}`, shown(c.type) || 'Control', shown(c.color), Number(c.count) || 0, r.name));
    (r.fixtures || []).forEach((f) => {
      const detail = [shown(f.base), shown(f.watts) && `${shown(f.watts)} W`, shown(f.color), shown(f.lumens) && `${shown(f.lumens)} lm`].filter(Boolean).join(', ');
      add('fixtures', [f.type, f.base, f.watts, f.color, f.lumens].map(same).join('|'), shown(f.type) || 'Fixture', detail, Number(f.count) || 0, r.name);
    });
  });
  const list = (m) => [...m.values()];
  const out = { devices: list(groups.devices), controls: list(groups.controls), fixtures: list(groups.fixtures) };
  out.count = out.devices.length + out.controls.length + out.fixtures.length;
  out.sum = (lines) => lines.reduce((n, l) => n + l.qty, 0);
  return out;
};
