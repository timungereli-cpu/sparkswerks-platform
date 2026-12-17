import { todayISO } from '../lib/finance.js';
import { appList } from '../lib/lists.js';
import { loadSaved } from '../lib/storage.js';

// Inspections (the room-by-room maintenance and safety audit).
//
// Each customer has one inspection: their rooms, panels and disconnects,
// equipment, plus the date, inspector and notes. They are kept in one object
// keyed by the customer's id. An inspection recorded before customers were
// attached, or whose customer was later removed, sits under another key and
// shows as "not assigned" until it is given to a customer.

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
