// Plans: each is a set of floors drawn in the planner, linked to a customer or
// contractor, with an optional blueprint picture under each floor.
//
// Everything drawn carries a mark. "original" is what the plan showed to begin
// with and draws black; "change" is a correction or add-on and draws red.

import { hasSaved, loadSaved } from '../lib/storage.js';
import { todayISO, uid } from '../lib/finance.js';
import { normalizeFloorData } from './symbols.jsx';

export const MARK = { original: '#111827', change: '#DC2626' };
export const MARK_LABEL = { original: 'Original', change: 'Correction / add-on' };
export const COLOR_MODES = [
  { id: 'redline', label: 'Black and red', hint: 'Originals in black, corrections and add-ons in red.' },
  { id: 'symbol', label: 'Symbol colours', hint: 'Originals in each symbol’s own colour, corrections and add-ons in red.' },
];

export const FLOORS = [
  { id: 'basement', label: 'Basement' },
  { id: 'main', label: 'Main Floor' },
  { id: 'second', label: '2nd Floor' },
  { id: 'third', label: '3rd Floor' },
  { id: 'attic', label: 'Attic' },
];

const SAMPLE_WALLS = [
  { id: 'w1', type: 'wall', x1: 60, y1: 60, x2: 560, y2: 60, width: 6 },
  { id: 'w2', type: 'wall', x1: 560, y1: 60, x2: 560, y2: 460, width: 6 },
  { id: 'w3', type: 'wall', x1: 560, y1: 460, x2: 60, y2: 460, width: 6 },
  { id: 'w4', type: 'wall', x1: 60, y1: 460, x2: 60, y2: 60, width: 6 },
];

export const markOf = (el) => (el && el.mark === 'change' ? 'change' : 'original');
// The colour an element draws in. `own` is its colour when the plan uses symbol colours.
export const elementColor = (el, colorMode, own) => (markOf(el) === 'change' ? MARK.change : colorMode === 'symbol' ? own : MARK.original);

const num = (v, fallback) => (Number.isFinite(Number(v)) ? Number(v) : fallback);

const normalizeBlueprint = (b) =>
  b && typeof b === 'object' && b.fileId && num(b.w, 0) > 0 && num(b.h, 0) > 0
    ? {
        fileId: String(b.fileId),
        name: String(b.name || 'Blueprint'),
        page: num(b.page, 0),
        w: num(b.w, 1),
        h: num(b.h, 1),
        x: num(b.x, 0),
        y: num(b.y, 0),
        scale: num(b.scale, 1) > 0 ? num(b.scale, 1) : 1,
        opacity: Math.min(1, Math.max(0.1, num(b.opacity, 0.6))),
        hidden: !!b.hidden,
        scaled: !!b.scaled,
        addedAt: String(b.addedAt || ''),
      }
    : null;

export const newPlan = (details = {}) => ({
  id: uid('plan'),
  name: details.name || 'New plan',
  clientId: details.clientId ? String(details.clientId) : '',
  floors: normalizeFloorData(details.floors || {}),
  blueprints: {},
  colorMode: details.colorMode === 'symbol' ? 'symbol' : 'redline',
  marking: 'original',
  createdAt: todayISO(),
});

export const normalizePlan = (p) => {
  const blueprints = {};
  FLOORS.forEach(({ id }) => {
    const b = normalizeBlueprint(p.blueprints && p.blueprints[id]);
    if (b) blueprints[id] = b;
  });
  return {
    id: String(p.id || uid('plan')),
    name: String(p.name || 'Plan'),
    clientId: p.clientId ? String(p.clientId) : '',
    floors: normalizeFloorData(p.floors),
    blueprints,
    colorMode: p.colorMode === 'symbol' ? 'symbol' : 'redline',
    marking: p.marking === 'change' ? 'change' : 'original',
    createdAt: String(p.createdAt || todayISO()),
  };
};

const samplePlan = () => ({ ...newPlan({ name: 'Sample plan', floors: { main: SAMPLE_WALLS } }), id: 'plan-1' });

// There is always at least one plan to draw on.
export const normalizePlans = (list) => {
  const plans = (Array.isArray(list) ? list : []).filter((p) => p && typeof p === 'object').map(normalizePlan);
  return plans.length ? plans : [samplePlan()];
};

// First run of this version: the single drawing the planner used to keep becomes "Plan 1".
export const initialPlans = () => {
  if (hasSaved('floorData')) return [{ ...newPlan({ name: 'Plan 1', floors: loadSaved('floorData', {}) }), id: 'plan-1' }];
  return [samplePlan()];
};

export const plansFor = (plans, clientId) => plans.filter((p) => p.clientId && p.clientId === String(clientId));

export const elementsOf = (plan) => FLOORS.flatMap(({ id }) => plan.floors[id] || []);
export const planIsEmpty = (plan) => elementsOf(plan).length === 0 && Object.keys(plan.blueprints).length === 0;

// How many of each mark a list of elements holds, counting symbols only.
export const markCounts = (elements) => {
  const out = { original: 0, change: 0 };
  elements.forEach((el) => { if (el.type === 'device') out[markOf(el)] += 1; });
  return out;
};

// A summary of a plan's symbols for lists: [{ label, original, change }], most used first.
export const symbolTally = (elements) => {
  const rows = new Map();
  elements.forEach((el) => {
    if (el.type !== 'device') return;
    const label = el.label || 'Device';
    const row = rows.get(label) || { label, original: 0, change: 0 };
    row[markOf(el)] += 1;
    rows.set(label, row);
  });
  return [...rows.values()].sort((a, b) => b.original + b.change - (a.original + a.change) || a.label.localeCompare(b.label));
};

// Where a new blueprint goes: its long side is drawn 80 feet long, top-left on the sheet corner.
// The user sets the true size afterwards with two points a known distance apart.
export const placeBlueprint = (w, h, pixelsPerFoot) => ({ x: 0, y: 0, scale: (80 * pixelsPerFoot) / Math.max(w, h) });

export const blueprintBox = (b) => ({ x: b.x, y: b.y, w: b.w * b.scale, h: b.h * b.scale });

// Feet and inches as text, for the scale window.
export const feetText = (feet) => {
  const totalInches = Math.round(feet * 12);
  const ft = Math.floor(totalInches / 12), inches = totalInches % 12;
  return inches ? `${ft}' ${inches}"` : `${ft}'`;
};
