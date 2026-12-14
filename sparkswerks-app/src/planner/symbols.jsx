import React from 'react';

// Electrical plan symbols for the planner.
//
// Every symbol is a base shape plus optional letters, a colour and a size. The
// standard library below and anything the user adds use the same form, so all
// of it can be edited. The shapes follow common plan-drawing convention (the
// style of ANSI Y32.9 / NECA 100 legends): a circle with two lines is a duplex
// receptacle, the letter S with a subscript is a switch, and so on. Offices
// differ in the details, which is why the library is editable.

const STROKE = 1.8;

// Each base: label for the editor, where its letters go, and how it is drawn
// (centred on 0,0 inside roughly a 24 px box). `c` is the symbol colour.
export const BASES = {
  receptacle: { label: 'Duplex receptacle', text: 'beside', draw: () => <><circle r="8" /><line x1="-12" y1="-2.6" x2="12" y2="-2.6" /><line x1="-12" y1="2.6" x2="12" y2="2.6" /></> },
  receptacleSingle: { label: 'Single receptacle', text: 'beside', draw: () => <><circle r="8" /><line x1="-12" y1="0" x2="12" y2="0" /></> },
  receptacleQuad: { label: 'Quad receptacle', text: 'beside', draw: () => <><circle r="8" /><line x1="-12" y1="-2.6" x2="12" y2="-2.6" /><line x1="-12" y1="2.6" x2="12" y2="2.6" /><line x1="-2.6" y1="-12" x2="-2.6" y2="12" /><line x1="2.6" y1="-12" x2="2.6" y2="12" /></> },
  receptacle240: { label: '240 V receptacle', text: 'beside', draw: () => <><circle r="8" /><line x1="-12" y1="-4" x2="12" y2="-4" /><line x1="-12" y1="0" x2="12" y2="0" /><line x1="-12" y1="4" x2="12" y2="4" /></> },
  receptacleSwitched: { label: 'Half-switched receptacle', text: 'beside', draw: (c) => <><circle r="8" /><path d="M -8 0 A 8 8 0 0 0 8 0 Z" fill={c} /><line x1="-12" y1="-2.6" x2="12" y2="-2.6" /><line x1="-12" y1="2.6" x2="12" y2="2.6" stroke="#fff" /></> },
  receptacleFloor: { label: 'Floor receptacle', text: 'beside', draw: () => <><rect x="-11" y="-11" width="22" height="22" /><circle r="7" /><line x1="-9.5" y1="-2.4" x2="9.5" y2="-2.4" /><line x1="-9.5" y1="2.4" x2="9.5" y2="2.4" /></> },
  special: { label: 'Special-purpose outlet', text: 'beside', draw: (c) => <><circle r="9" /><polygon points="0,-6 5.5,4 -5.5,4" fill={c} /></> },
  switch: { label: 'Switch (letter S)', text: 'sub', draw: () => <rect x="-9" y="-10" width="20" height="20" stroke="none" fill="#fff" fillOpacity="0.01" /> },
  light: { label: 'Ceiling light', text: 'beside', draw: () => <><circle r="7" /><line x1="0" y1="-7" x2="0" y2="-12" /><line x1="0" y1="7" x2="0" y2="12" /><line x1="-7" y1="0" x2="-12" y2="0" /><line x1="7" y1="0" x2="12" y2="0" /></> },
  recessed: { label: 'Recessed light', text: 'beside', draw: () => <><circle r="9" /><circle r="5" /></> },
  wallLight: { label: 'Wall light', text: 'beside', draw: () => <><line x1="-9" y1="10" x2="9" y2="10" strokeWidth="2.4" /><line x1="0" y1="6" x2="0" y2="10" /><circle r="6" /></> },
  fluorescent: { label: 'Strip light', text: 'beside', draw: () => <rect x="-17" y="-4" width="34" height="8" /> },
  troffer: { label: 'Troffer', text: 'beside', draw: () => <><rect x="-16" y="-9" width="32" height="18" /><line x1="-16" y1="9" x2="16" y2="-9" /></> },
  track: { label: 'Track light', text: 'beside', draw: () => <><line x1="-16" y1="0" x2="16" y2="0" strokeWidth="2.6" /><circle cx="-10" r="3" /><circle cx="0" r="3" /><circle cx="10" r="3" /></> },
  fan: { label: 'Ceiling fan', text: 'beside', draw: () => <>{[0, 120, 240].map((a) => <ellipse key={a} cx="8.5" cy="0" rx="6" ry="3" transform={`rotate(${a})`} />)}<circle r="3.5" /></> },
  exhaust: { label: 'Exhaust fan', text: 'beside', draw: () => <><rect x="-10" y="-10" width="20" height="20" /><circle r="6" /><line x1="-4.2" y1="-4.2" x2="4.2" y2="4.2" /><line x1="-4.2" y1="4.2" x2="4.2" y2="-4.2" /></> },
  circle: { label: 'Circle with letters', text: 'inside', draw: () => <circle r="10" /> },
  circleFilled: { label: 'Solid circle', text: 'inside', inverse: true, draw: (c) => <circle r="10" fill={c} /> },
  square: { label: 'Square with letters', text: 'inside', draw: () => <rect x="-10" y="-10" width="20" height="20" /> },
  squareFilled: { label: 'Solid square', text: 'inside', inverse: true, draw: (c) => <rect x="-10" y="-10" width="20" height="20" fill={c} /> },
  rect: { label: 'Box with letters', text: 'inside', draw: () => <rect x="-15" y="-9" width="30" height="18" /> },
  triangle: { label: 'Triangle', text: 'beside', draw: () => <polygon points="0,-10 10,8 -10,8" /> },
  triangleFilled: { label: 'Solid triangle', text: 'beside', draw: (c) => <polygon points="0,-10 10,8 -10,8" fill={c} /> },
  diamond: { label: 'Diamond with letters', text: 'inside', draw: () => <polygon points="0,-12 12,0 0,12 -12,0" /> },
  hexagon: { label: 'Hexagon with letters', text: 'inside', draw: () => <polygon points="12,0 6,10.4 -6,10.4 -12,0 -6,-10.4 6,-10.4" /> },
  panel: { label: 'Panel (solid)', text: 'beside', draw: (c) => <rect x="-15" y="-6" width="30" height="12" fill={c} /> },
  panelHalf: { label: 'Panel (half shaded)', text: 'beside', draw: (c) => <><rect x="-15" y="-6" width="30" height="12" /><polygon points="-15,-6 15,-6 -15,6" fill={c} /></> },
  disconnect: { label: 'Disconnect switch', text: 'beside', draw: (c) => <><rect x="-10" y="-10" width="20" height="20" /><line x1="-6" y1="5" x2="5" y2="-5" /><circle cx="-6" cy="5" r="1.6" fill={c} /><circle cx="6" cy="5" r="1.6" fill={c} /></> },
  transformer: { label: 'Transformer', text: 'beside', draw: () => <><circle cx="-4" r="6.5" /><circle cx="4" r="6.5" fill="none" /></> },
  ground: { label: 'Ground', text: 'beside', draw: () => <><line x1="0" y1="-10" x2="0" y2="0" /><line x1="-9" y1="0" x2="9" y2="0" /><line x1="-6" y1="4" x2="6" y2="4" /><line x1="-3" y1="8" x2="3" y2="8" /></> },
  pushbutton: { label: 'Push button', text: 'beside', draw: (c) => <><circle r="7" /><circle r="2.6" fill={c} /></> },
  exit: { label: 'Exit sign', text: 'beside', draw: () => <><circle r="9" /><line x1="-6.4" y1="-6.4" x2="6.4" y2="6.4" /><line x1="-6.4" y1="6.4" x2="6.4" y2="-6.4" /></> },
  emergency: { label: 'Emergency light', text: 'beside', draw: () => <><rect x="-11" y="-2" width="22" height="10" /><circle cx="-6" cy="-6" r="4" /><circle cx="6" cy="-6" r="4" /></> },
  flood: { label: 'Flood light', text: 'beside', draw: () => <><polygon points="-2,-1 -12,-5 -7,-12" /><polygon points="2,-1 12,-5 7,-12" /><circle cy="3" r="5" /></> },
  camera: { label: 'Camera', text: 'beside', draw: () => <><rect x="-11" y="-6" width="16" height="12" /><polygon points="5,0 12,-6 12,6" /></> },
  text: { label: 'Letters only', text: 'inside', draw: () => <rect x="-12" y="-9" width="24" height="18" stroke="none" fill="#fff" fillOpacity="0.01" /> },
};

export const SIZES = { S: 0.8, M: 1, L: 1.35 };
export const symbolScale = (s) => SIZES[s?.size] || 1;
export const hitRadius = (s) => 14 * symbolScale(s);

const insideFont = (n) => (n <= 1 ? 12 : n === 2 ? 10 : n === 3 ? 8 : n === 4 ? 6.6 : 5.4);

// Draws one symbol centred on 0,0. The shape turns with `rotation`; the letters stay upright.
export function SymbolGlyph({ symbol, rotation = 0 }) {
  const base = BASES[symbol.base] || BASES.circle;
  const c = symbol.color || '#1F2937';
  const text = String(symbol.text || '');
  const k = symbolScale(symbol);
  const textStyle = { pointerEvents: 'none', fontFamily: 'ui-sans-serif, system-ui, sans-serif', fontWeight: 700 };
  return (
    <g transform={`scale(${k})`}>
      <g transform={rotation ? `rotate(${rotation})` : undefined} fill="#fff" stroke={c} strokeWidth={STROKE} strokeLinecap="round" strokeLinejoin="round">
        {base.draw(c)}
      </g>
      {base.text === 'inside' && text && (
        <text y={insideFont(text.length) * 0.36} textAnchor="middle" fontSize={insideFont(text.length)} fill={base.inverse ? '#fff' : c} style={textStyle}>{text}</text>
      )}
      {base.text === 'beside' && text && (
        <text x="8.5" y="15.5" textAnchor="start" fontSize="8.5" fill={c} stroke="#fff" strokeWidth="2.4" paintOrder="stroke" style={textStyle}>{text}</text>
      )}
      {base.text === 'sub' && (
        <>
          <text x={text ? -2 : 0} y="5.5" textAnchor="middle" fontSize="16" fill={c} stroke="#fff" strokeWidth="2.4" paintOrder="stroke" style={textStyle}>S</text>
          {text && <text x="4" y="9.5" textAnchor="start" fontSize="8.5" fill={c} stroke="#fff" strokeWidth="2.4" paintOrder="stroke" style={textStyle}>{text}</text>}
        </>
      )}
    </g>
  );
}

// A small picture of a symbol for buttons and previews.
export function SymbolPreview({ symbol, size = 40, zoom = 1 }) {
  const half = 22 / zoom;
  return (
    <svg width={size} height={size} viewBox={`${-half} ${-half} ${half * 2} ${half * 2}`} aria-hidden="true" style={{ overflow: 'visible' }}>
      <SymbolGlyph symbol={symbol} />
    </svg>
  );
}

// ---------- the standard library ----------

export const CATEGORY_COLORS = {
  Receptacles: '#1D4ED8',
  Switches: '#047857',
  Lighting: '#B45309',
  Fans: '#6D28D9',
  'Fire & safety': '#DC2626',
  'Low voltage': '#0E7490',
  'Service & panels': '#1F2937',
  Equipment: '#7C2D12',
  'Gates & access': '#4338CA',
  'Audio visual': '#BE185D',
};
export const SWATCHES = ['#1D4ED8', '#047857', '#B45309', '#6D28D9', '#DC2626', '#0E7490', '#1F2937', '#7C2D12', '#4338CA', '#BE185D', '#64748B', '#000000'];

// [id, name, base, letters]
const LIBRARY = {
  Receptacles: [
    ['rec-duplex', 'Duplex receptacle', 'receptacle', ''],
    ['rec-duplex-20', 'Duplex receptacle, 20 A', 'receptacle', '20'],
    ['rec-gfci', 'GFCI receptacle', 'receptacle', 'GFI'],
    ['rec-afci', 'AFCI receptacle', 'receptacle', 'AF'],
    ['rec-wp', 'Weatherproof receptacle', 'receptacle', 'WP'],
    ['rec-wp-gfci', 'Weatherproof GFCI receptacle', 'receptacle', 'WP GFI'],
    ['rec-tr', 'Tamper-resistant receptacle', 'receptacle', 'TR'],
    ['rec-single', 'Single receptacle', 'receptacleSingle', ''],
    ['rec-quad', 'Quad (fourplex) receptacle', 'receptacleQuad', ''],
    ['rec-switched', 'Half-switched receptacle', 'receptacleSwitched', ''],
    ['rec-floor', 'Floor receptacle', 'receptacleFloor', ''],
    ['rec-ceiling', 'Ceiling receptacle', 'receptacle', 'C'],
    ['rec-counter', 'Above-counter receptacle', 'receptacle', 'AC'],
    ['rec-usb', 'USB receptacle', 'receptacle', 'USB'],
    ['rec-dedicated', 'Dedicated-circuit receptacle', 'receptacle', 'D'],
    ['rec-ig', 'Isolated-ground receptacle', 'receptacle', 'IG'],
    ['rec-240', '240 V receptacle', 'receptacle240', ''],
    ['rec-range', 'Range receptacle, 50 A', 'receptacle240', 'R'],
    ['rec-dryer', 'Dryer receptacle, 30 A', 'receptacle240', 'D'],
    ['rec-ev', 'EV charger receptacle', 'receptacle240', 'EV'],
    ['rec-welder', 'Welder receptacle', 'receptacle240', 'W'],
    ['rec-special', 'Special-purpose outlet', 'special', ''],
    ['rec-fridge', 'Refrigerator receptacle', 'receptacle', 'REF'],
    ['rec-micro', 'Microwave receptacle', 'receptacle', 'MW'],
    ['rec-dw', 'Dishwasher receptacle', 'receptacle', 'DW'],
    ['rec-disposal', 'Disposal receptacle', 'receptacle', 'GD'],
    ['rec-washer', 'Washer receptacle', 'receptacle', 'WM'],
    ['rec-gdo', 'Garage door opener receptacle', 'receptacle', 'GDO'],
    ['rec-jbox', 'Junction box', 'circle', 'J'],
    ['rec-blank', 'Blank cover / future', 'circle', 'B'],
  ],
  Switches: [
    ['sw-single', 'Single-pole switch', 'switch', ''],
    ['sw-double', 'Double-pole switch', 'switch', '2'],
    ['sw-3way', 'Three-way switch', 'switch', '3'],
    ['sw-4way', 'Four-way switch', 'switch', '4'],
    ['sw-dimmer', 'Dimmer switch', 'switch', 'D'],
    ['sw-3way-dimmer', 'Three-way dimmer', 'switch', '3D'],
    ['sw-pilot', 'Switch with pilot light', 'switch', 'P'],
    ['sw-key', 'Key-operated switch', 'switch', 'K'],
    ['sw-timer', 'Timer switch', 'switch', 'T'],
    ['sw-occupancy', 'Occupancy sensor switch', 'switch', 'OS'],
    ['sw-vacancy', 'Vacancy sensor switch', 'switch', 'VS'],
    ['sw-fan', 'Fan speed control', 'switch', 'F'],
    ['sw-wp', 'Weatherproof switch', 'switch', 'WP'],
    ['sw-lv', 'Low-voltage switch', 'switch', 'LV'],
    ['sw-jamb', 'Door jamb switch', 'switch', 'J'],
    ['sw-motor', 'Motor-rated switch', 'switch', 'M'],
    ['sw-photocell', 'Photocell', 'circle', 'PC'],
    ['sw-keypad', 'Lighting control keypad', 'square', 'LK'],
  ],
  Lighting: [
    ['lt-ceiling', 'Ceiling light', 'light', ''],
    ['lt-recessed', 'Recessed light', 'recessed', ''],
    ['lt-recessed-4', 'Recessed light, 4 in', 'recessed', '4'],
    ['lt-recessed-6', 'Recessed light, 6 in', 'recessed', '6'],
    ['lt-wafer', 'Wafer / LED disc light', 'recessed', 'W'],
    ['lt-eyeball', 'Adjustable recessed (eyeball)', 'recessed', 'A'],
    ['lt-shower', 'Wet-location recessed', 'recessed', 'WL'],
    ['lt-wall', 'Wall sconce', 'wallLight', ''],
    ['lt-vanity', 'Vanity light', 'wallLight', 'V'],
    ['lt-exterior', 'Exterior wall light', 'wallLight', 'WP'],
    ['lt-pendant', 'Pendant', 'circle', 'P'],
    ['lt-chandelier', 'Chandelier', 'circle', 'CH'],
    ['lt-strip', 'LED / fluorescent strip', 'fluorescent', ''],
    ['lt-undercab', 'Under-cabinet light', 'fluorescent', 'UC'],
    ['lt-tape', 'LED tape', 'fluorescent', 'LED'],
    ['lt-troffer-24', 'Troffer, 2 x 4', 'troffer', '2x4'],
    ['lt-troffer-22', 'Troffer, 2 x 2', 'troffer', '2x2'],
    ['lt-track', 'Track light', 'track', ''],
    ['lt-closet', 'Closet light', 'light', 'CL'],
    ['lt-pullchain', 'Pull-chain light', 'light', 'PC'],
    ['lt-flood', 'Flood light', 'flood', ''],
    ['lt-flood-motion', 'Motion flood light', 'flood', 'M'],
    ['lt-post', 'Post light', 'circle', 'PL'],
    ['lt-landscape', 'Landscape / path light', 'light', 'LS'],
    ['lt-step', 'Step light', 'square', 'SL'],
    ['lt-emergency', 'Emergency light', 'emergency', ''],
    ['lt-exit', 'Exit sign', 'exit', ''],
    ['lt-exit-em', 'Exit sign with emergency light', 'exit', 'EM'],
    ['lt-night', 'Night light', 'light', 'NL'],
  ],
  Fans: [
    ['fan-ceiling', 'Ceiling fan', 'fan', ''],
    ['fan-ceiling-light', 'Ceiling fan with light', 'fan', 'L'],
    ['fan-exhaust', 'Exhaust fan', 'exhaust', ''],
    ['fan-exhaust-light', 'Exhaust fan with light', 'exhaust', 'L'],
    ['fan-exhaust-heat', 'Exhaust fan with heater', 'exhaust', 'H'],
    ['fan-attic', 'Attic / whole-house fan', 'exhaust', 'AF'],
  ],
  'Fire & safety': [
    ['sf-smoke', 'Smoke alarm', 'square', 'SD'],
    ['sf-co', 'Carbon monoxide alarm', 'square', 'CO'],
    ['sf-combo', 'Smoke / CO combination alarm', 'square', 'S/CO'],
    ['sf-heat', 'Heat detector', 'square', 'HD'],
    ['sf-horn', 'Horn / strobe', 'circle', 'HS'],
    ['sf-pull', 'Fire alarm pull station', 'squareFilled', 'F'],
    ['sf-facp', 'Fire alarm control panel', 'rect', 'FACP'],
  ],
  'Low voltage': [
    ['lv-phone', 'Telephone outlet', 'triangle', ''],
    ['lv-data', 'Data outlet', 'triangleFilled', ''],
    ['lv-data-2', 'Data outlet, 2 port', 'triangleFilled', '2'],
    ['lv-tv', 'TV / coax outlet', 'square', 'TV'],
    ['lv-thermostat', 'Thermostat', 'circle', 'T'],
    ['lv-doorbell', 'Doorbell button', 'pushbutton', ''],
    ['lv-chime', 'Doorbell chime', 'square', 'CH'],
    ['lv-bell-xfmr', 'Doorbell transformer', 'transformer', 'DB'],
    ['lv-intercom', 'Intercom', 'square', 'IC'],
    ['lv-camera', 'Camera', 'camera', ''],
    ['lv-wap', 'Wi-Fi access point', 'circle', 'AP'],
    ['lv-network', 'Network panel', 'rect', 'NET'],
    ['lv-keypad', 'Security keypad', 'square', 'KP'],
    ['lv-motion', 'Motion sensor', 'diamond', 'M'],
    ['lv-contact', 'Door / window contact', 'diamond', 'C'],
    ['lv-xfmr', 'Low-voltage transformer', 'transformer', 'LV'],
    ['lv-vac', 'Central vacuum outlet', 'circle', 'CV'],
  ],
  'Service & panels': [
    ['pnl-main', 'Main panel', 'panel', 'MP'],
    ['pnl-sub', 'Sub panel', 'panel', 'SP'],
    ['pnl-flush', 'Flush-mounted panel', 'panelHalf', ''],
    ['pnl-meter', 'Meter', 'circle', 'M'],
    ['pnl-meter-main', 'Meter / main combination', 'rect', 'MM'],
    ['pnl-disconnect', 'Disconnect switch', 'disconnect', ''],
    ['pnl-fused', 'Fused disconnect', 'disconnect', 'F'],
    ['pnl-ac-disc', 'A/C disconnect', 'disconnect', 'AC'],
    ['pnl-ats', 'Transfer switch', 'rect', 'ATS'],
    ['pnl-generator', 'Generator', 'circle', 'G'],
    ['pnl-inlet', 'Generator inlet', 'circle', 'GI'],
    ['pnl-xfmr', 'Transformer', 'transformer', ''],
    ['pnl-surge', 'Surge protector', 'rect', 'SPD'],
    ['pnl-ground', 'Ground rod', 'ground', ''],
    ['pnl-service', 'Service entrance', 'circle', 'SE'],
    ['pnl-inverter', 'Solar inverter', 'rect', 'INV'],
    ['pnl-battery', 'Battery storage', 'rect', 'ESS'],
    ['pnl-ev', 'EV charger, hard-wired', 'rect', 'EV'],
    ['pnl-pool', 'Pool panel', 'panel', 'PP'],
  ],
  Equipment: [
    ['eq-motor', 'Motor', 'circle', 'MTR'],
    ['eq-wh', 'Water heater', 'circle', 'WH'],
    ['eq-range', 'Range', 'rect', 'RNG'],
    ['eq-cooktop', 'Cooktop', 'rect', 'CT'],
    ['eq-oven', 'Wall oven', 'rect', 'OV'],
    ['eq-dryer', 'Dryer', 'rect', 'DRY'],
    ['eq-washer', 'Washer', 'rect', 'WSH'],
    ['eq-dishwasher', 'Dishwasher', 'rect', 'DW'],
    ['eq-disposal', 'Disposal', 'circle', 'GD'],
    ['eq-fridge', 'Refrigerator', 'rect', 'REF'],
    ['eq-furnace', 'Furnace / air handler', 'rect', 'AHU'],
    ['eq-condenser', 'A/C condenser', 'rect', 'CU'],
    ['eq-heatpump', 'Heat pump', 'rect', 'HP'],
    ['eq-minisplit', 'Mini-split', 'rect', 'MS'],
    ['eq-baseboard', 'Baseboard heater', 'fluorescent', 'BB'],
    ['eq-sump', 'Sump pump', 'circle', 'SMP'],
    ['eq-well', 'Well pump', 'circle', 'WP'],
    ['eq-pool-pump', 'Pool pump', 'circle', 'PP'],
    ['eq-spa', 'Hot tub / spa', 'rect', 'SPA'],
    ['eq-sauna', 'Sauna / steam unit', 'rect', 'SAU'],
    ['eq-gdo', 'Garage door opener', 'rect', 'GDO'],
  ],
  'Gates & access': [
    ['ga-operator', 'Gate operator', 'rect', 'GO'],
    ['ga-keypad', 'Access keypad', 'square', 'KP'],
    ['ga-reader', 'Card reader', 'square', 'CR'],
    ['ga-tel', 'Telephone entry', 'rect', 'TE'],
    ['ga-loop', 'Loop detector', 'diamond', 'LD'],
    ['ga-eye', 'Photo eye', 'circle', 'PE'],
    ['ga-maglock', 'Mag lock', 'rect', 'ML'],
    ['ga-strike', 'Electric strike', 'rect', 'ES'],
    ['ga-receiver', 'Receiver / remotes', 'circle', 'RX'],
    ['ga-camera', 'Gate camera', 'camera', 'G'],
  ],
  'Audio visual': [
    ['av-tv', 'TV location', 'rect', 'TV'],
    ['av-speaker-ceiling', 'In-ceiling speaker', 'circle', 'SP'],
    ['av-speaker-wall', 'In-wall speaker', 'square', 'SP'],
    ['av-sub', 'Subwoofer', 'square', 'SUB'],
    ['av-volume', 'Volume control', 'circle', 'VC'],
    ['av-receiver', 'Receiver / amp', 'rect', 'AVR'],
    ['av-rack', 'Equipment rack', 'rect', 'RACK'],
    ['av-projector', 'Projector', 'rect', 'PJ'],
    ['av-screen', 'Projection screen', 'fluorescent', 'SCR'],
    ['av-switch', 'Network switch', 'rect', 'SW'],
    ['av-prewire', 'Prewire drop', 'triangleFilled', 'PW'],
    ['av-hdmi', 'HDMI / AV plate', 'square', 'AV'],
  ],
};

export const DEFAULT_SYMBOLS = Object.entries(LIBRARY).flatMap(([category, rows]) =>
  rows.map(([id, name, base, text]) => ({ id, name, category, base, text, color: CATEGORY_COLORS[category], size: 'M', standard: true }))
);

export const normalizeSymbol = (s) => ({
  id: String(s.id || `sym_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`),
  name: String(s.name || 'Symbol'),
  category: String(s.category || 'Other'),
  base: BASES[s.base] ? s.base : 'circle',
  text: String(s.text ?? ''),
  color: /^#[0-9a-fA-F]{6}$/.test(s.color || '') ? s.color : '#1F2937',
  size: SIZES[s.size] ? s.size : 'M',
  standard: !!s.standard,
});
export const normalizeSymbols = (list) => (Array.isArray(list) && list.length ? list.map(normalizeSymbol) : DEFAULT_SYMBOLS);

// What a placed device stores. `label` and `icon` are also read by the Home Files record.
export const deviceFromSymbol = (s) => ({
  symbolId: s.id,
  label: s.name,
  icon: s.base === 'switch' ? `S${s.text}` : s.text,
  base: s.base,
  text: s.text,
  color: s.color,
  size: s.size,
});

// Plans saved before this library existed used eight text-in-a-box devices.
const LEGACY = { 'Duplex 15A': 'rec-duplex', 'Duplex 20A': 'rec-duplex-20', 'GFI 15A': 'rec-gfci', Switch: 'sw-single', '6" Can': 'lt-recessed-6', Fan: 'fan-ceiling', 'Main 200A': 'pnl-main', Smoke: 'sf-smoke' };
const FLOOR_KEYS = ['basement', 'main', 'second', 'third', 'attic'];
export const normalizeFloorData = (data) => {
  const out = { ...(data && typeof data === 'object' ? data : {}) };
  FLOOR_KEYS.forEach((key) => {
    out[key] = (Array.isArray(out[key]) ? out[key] : []).map((el) => {
      if (el.type !== 'device' || el.base) return el;
      const match = DEFAULT_SYMBOLS.find((s) => s.id === LEGACY[el.label]);
      if (match) return { id: el.id, type: 'device', x: el.x, y: el.y, rotation: el.rotation || 0, ...deviceFromSymbol(match) };
      const text = /^[\x20-\x7E]{1,5}$/.test(el.icon || '') ? el.icon : '';
      return { id: el.id, type: 'device', x: el.x, y: el.y, rotation: el.rotation || 0, symbolId: '', label: el.label || 'Device', icon: text, base: el.shape === 'circle' ? 'circle' : 'square', text, color: el.color || '#1F2937', size: 'M' };
    });
  });
  return out;
};
