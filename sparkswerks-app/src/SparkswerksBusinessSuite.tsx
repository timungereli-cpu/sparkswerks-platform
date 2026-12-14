import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { 
  Trash2, Save, Upload, MousePointer, Square, RotateCw, Undo, Redo, 
  Sparkles, X, MessageSquare, Loader2, ShieldCheck, Mail, Edit3, Send, 
  Terminal, Zap, FileText, TrendingUp, FileCheck, ListTodo, Lightbulb, 
  Tag, Activity, Cable, ClipboardList, Leaf, BookOpen, Power, Box, 
  Scale, Wrench, Hammer, ClipboardCheck, DollarSign, MessageCircle, 
  Grid, ZoomIn, ZoomOut, Library, ChevronDown, ChevronRight, Sun, Wifi,
  FilePlus, Share2, Book, Globe, HardHat, CalendarClock, Layers, CheckSquare, 
  Plus, ShoppingCart, LampCeiling, Lamp, StickyNote, AlertTriangle, ChevronUp, 
  CheckCircle2, CircuitBoard, Smartphone, Home, Briefcase, FileSignature, 
  PenTool, CreditCard, PieChart, Users, ArrowRight, UserPlus, Pencil
} from 'lucide-react';

// --- CONSTANTS & CONFIGURATION ---

const GRID_SIZE = 20;
const PIXELS_PER_FOOT = 20; 
const SHEET_WIDTH = 250; 
const SHEET_HEIGHT = 100; 

// API Key provided by the execution environment
const apiKey = ""; 

// --- INITIAL MOCK DATA ---
const INITIAL_CLIENTS = [
    { id: 1, name: "John Doe", address: "123 Maple Dr", email: "john@example.com", phone: "555-0101" },
    { id: 2, name: "Jane Smith", address: "456 Oak Ln", email: "jane@example.com", phone: "555-0102" },
    { id: 3, name: "Luxury Estate", address: "789 Pine Blvd", email: "manager@estate.com", phone: "555-0103" }
];

const INITIAL_SERVICE_ITEMS = [
    { id: 'srv_1', name: 'Service Call (Diagnostic)', cost: 150 },
    { id: 'srv_2', name: 'Install Duplex Receptacle', cost: 75 },
    { id: 'srv_3', name: 'Install Ceiling Fan', cost: 200 },
    { id: 'srv_4', name: 'Panel Upgrade (200A)', cost: 2500 },
    { id: 'srv_5', name: 'EV Charger Circuit', cost: 800 },
    { id: 'srv_6', name: 'Recessed Light Install', cost: 120 },
    { id: 'mat_1', name: '14/2 Romex (250ft)', cost: 180 },
    { id: 'mat_2', name: 'Breaker 20A', cost: 15 },
];

const INITIAL_CONTRACT_CLAUSES = [
    { id: 1, title: "Scope of Work", text: "Contractor shall provide all labor and materials per the attached estimate.", required: true },
    { id: 2, title: "Payment Terms", text: "50% deposit required. Balance due upon completion.", required: true },
    { id: 3, title: "Access to Property", text: "Owner guarantees access to property during work hours (8am - 5pm).", required: false },
    { id: 4, title: "Warranty", text: "1-year warranty on labor. Materials per manufacturer warranty.", required: true },
    { id: 5, title: "Unforeseen Conditions", text: "Extra charges may apply for hidden damage or code violations found during work.", required: false },
];

const WIRE_TYPES = [
  { id: '14-2', label: '14/2 (15A)', color: '#9CA3AF', width: 2 }, 
  { id: '14-3', label: '14/3 (15A)', color: '#9CA3AF', width: 2, dashed: true },
  { id: '12-2', label: '12/2 (20A)', color: '#FACC15', width: 3 }, 
  { id: '12-3', label: '12/3 (20A)', color: '#FACC15', width: 3, dashed: true },
  { id: '10-2', label: '10/2 (30A)', color: '#F97316', width: 4 }, 
  { id: '8-2',  label: '8/2 (40A)',  color: '#1F2937', width: 5 }, 
  { id: '6-2',  label: '6/2 (60A)',  color: '#1F2937', width: 6 }, 
];

const SYMBOLS = [
  // --- POWER ---
  { id: 'duplex', label: 'Duplex 15A', icon: '🔌', type: 'device', width: 20, height: 20, color: '#2563EB', category: 'Power' },
  { id: 'dup_20', label: 'Duplex 20A', icon: '⊢⊣', type: 'device', width: 20, height: 20, color: '#2563EB', category: 'Power' },
  { id: 'gfi', label: 'GFI 15A', icon: 'GFI', type: 'device', width: 20, height: 20, color: '#DC2626', category: 'Power' },
  { id: 'switch_1p', label: 'Switch', icon: '$', type: 'device', width: 20, height: 20, color: '#059669', category: 'Switch' },
  { id: 'can_6', label: '6" Can', icon: '○', type: 'device', width: 28, height: 28, color: '#FBBF24', shape: 'circle', category: 'Light' },
  { id: 'fan', label: 'Fan', icon: '⊗', type: 'device', width: 32, height: 32, color: '#7C3AED', category: 'Light' },
  { id: 'main_200', label: 'Main 200A', icon: 'MP2', type: 'device', width: 32, height: 20, color: '#1F2937', category: 'Service' },
  { id: 'smoke', label: 'Smoke', icon: 'S', type: 'device', width: 22, height: 22, color: '#EF4444', shape: 'circle', category: 'Safety' },
];

const CATEGORIES = [...new Set(SYMBOLS.map(s => s.category))];
const FLOORS = [
  { id: 'basement', label: 'Basement' },
  { id: 'main', label: 'Main Floor' },
  { id: 'second', label: '2nd Floor' },
  { id: 'third', label: '3rd Floor' },
  { id: 'attic', label: 'Attic' },
];

const LUXURY_ROOMS = [
  "Foyer / Entry", "Living Room", "Great Room", "Kitchen", "Breakfast Nook", "Scullery / Pantry", 
  "Dining Room", "Mud Room", "Study / Office", 
  "Master Suite", "Master Bath", "His Closet Master", "Her Closet Master",
  "Main Level Bed 1", "Main Level Bath 1", "Main Level Bed 2", "Main Level Bath 2", "Main Level Bed 3", "Main Level Bath 3",
  "2nd Floor Bed 1", "2nd Floor Bath 1", "2nd Floor Bed 2", "2nd Floor Bath 2", "2nd Floor Bed 3", "2nd Floor Bath 3",
  "Basement Bed 1", "Basement Bath 1", "Basement Bed 2", "Basement Bath 2", "Basement Bed 3", "Basement Bath 3",
  "Theater / Media", "Wine Cellar", "Gym / Wellness", "Mechanical Room", "Exterior / Landscape",
  "Garage", "Garage Closet 1", "Garage Closet 2", "Garage Closet 3", "Garage Work Bench",
  "Guest House Garage", "Guest House Living", "Guest House Kitchen", "Guest House Dining", 
  "Guest House Bed 1", "Guest House Bath 1", "Guest House Bed 2", "Guest House Bath 2"
];

const DEVICE_COLORS = ["White", "Lt Almond", "Ivory", "Brown", "Black"];
const LUTRON_TYPES = ["Lutron 153p", "Lutron 253p", "Lutron Maestro Rotary", "Caseta Non-Dim", "Caseta Dimmable", "Pico Non-Dim", "Pico Dimmable"];
const CIRCUIT_SIZES = [8, 12, 16, 20, 24, 30, 32, 40, 42, 44, 60];
const MAIN_BREAKER_SIZES = ["N/A", "60", "100", "125", "150", "200", "225", "400", "600", "800", "1000", "1200", "1600"];
const AMPACITY_SIZES = ["100", "125", "200", "225", "400", "600", "800", "1000", "1200"];
const TORQUE_VALUES = [
  "Not checked", "Verified", "See Mfg Spec",
  "20 in-lbs", "25 in-lbs", "30 in-lbs", "35 in-lbs", "40 in-lbs", "45 in-lbs", "50 in-lbs",
  "75 in-lbs", "100 in-lbs", "110 in-lbs", "120 in-lbs", "135 in-lbs", "150 in-lbs",
  "200 in-lbs", "250 in-lbs", "275 in-lbs", "325 in-lbs", "375 in-lbs", "500 in-lbs"
];
const BREAKER_AMPS = ["15", "20", "25", "30", "35", "40", "45", "50", "60", "70", "80", "90", "100", "125"];
const PANEL_MANUFACTURERS = [
  "Square D Hom", "Square D QO", "Eaton BR", "Eaton CH", "Siemens", 
  "General Electric", "ABB", "Challenger BR", "Bryant BR", "Murray BR", 
  "Square D QOB", "General Electric THQB", "Eaton BAB/GHB", "Siemens B type", "Square D I-Line"
];

// --- SAVING (browser storage) ---
// Business data is kept in this browser's localStorage so it survives a refresh.
// It is per device and per browser: it does not sync anywhere.

const STORAGE_PREFIX = 'sparkswerks.v1.';

const storageAvailable = (() => {
  try {
    const probe = STORAGE_PREFIX + 'probe';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    return true;
  } catch (err) {
    return false;
  }
})();

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

const loadSaved = (key, fallback) => {
  if (!storageAvailable) return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + key);
    if (raw === null) return fallback;
    const saved = JSON.parse(raw);
    // Keep any keys a newer version of the app has added to an object-shaped default.
    if (isPlainObject(fallback) && isPlainObject(saved)) return { ...fallback, ...saved };
    if (Array.isArray(fallback) !== Array.isArray(saved)) return fallback;
    return saved;
  } catch (err) {
    return fallback;
  }
};

const usePersistentState = (key, initial) => {
  const [value, setValue] = useState(() => loadSaved(key, typeof initial === 'function' ? initial() : initial));
  useEffect(() => {
    if (!storageAvailable) return;
    try {
      window.localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
    } catch (err) {
      // Storage is full or was switched off mid-session; keep working from memory.
    }
  }, [key, value]);
  return [value, setValue];
};

const INITIAL_WALLS = [
  { id: 'w1', type: 'wall', x1: 60, y1: 60, x2: 560, y2: 60, width: 6 },
  { id: 'w2', type: 'wall', x1: 560, y1: 60, x2: 560, y2: 460, width: 6 },
  { id: 'w3', type: 'wall', x1: 560, y1: 460, x2: 60, y2: 460, width: 6 },
  { id: 'w4', type: 'wall', x1: 60, y1: 460, x2: 60, y2: 60, width: 6 },
];

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Hub', Icon: Home },
  { id: 'planner', label: 'Planner', Icon: PenTool },
  { id: 'financials', label: 'Financials', Icon: DollarSign },
  { id: 'operations', label: 'Operations', Icon: ClipboardCheck },
];

const Ruler = ({ position, pan, scale, size }) => {
  if (!size.width) return null;
  const majorTick = 5; 
  const minorTick = 1;  
  const isHorizontal = position === 'top' || position === 'bottom';
  const start = isHorizontal ? -pan.x / scale / PIXELS_PER_FOOT : -pan.y / scale / PIXELS_PER_FOOT;
  const end = isHorizontal ? (size.width - pan.x) / scale / PIXELS_PER_FOOT : (size.height - pan.y) / scale / PIXELS_PER_FOOT;
  const ticks = [];
  const startTick = Math.floor(start);
  const endTick = Math.ceil(end);

  for (let i = startTick; i <= endTick; i++) {
    const pos = (i * PIXELS_PER_FOOT * scale) + (isHorizontal ? pan.x : pan.y);
    if (isHorizontal && (pos < 0 || pos > size.width)) continue;
    if (!isHorizontal && (pos < 0 || pos > size.height)) continue;
    if (i % majorTick === 0) {
      ticks.push(<g key={i}><line x1={isHorizontal?pos:0} y1={isHorizontal?0:pos} x2={isHorizontal?pos:20} y2={isHorizontal?20:pos} stroke="#6B7280" strokeWidth="1.5"/><text x={isHorizontal?pos+4:2} y={isHorizontal?14:pos+12} fontSize="9" fill="#374151" fontWeight="bold">{i}'</text></g>);
    } else if (i % minorTick === 0) {
       ticks.push(<line key={i} x1={isHorizontal?pos:12} y1={isHorizontal?12:pos} x2={isHorizontal?pos:20} y2={isHorizontal?20:pos} stroke="#9CA3AF" strokeWidth="1"/>);
    }
  }
  
  let style = { position: 'absolute', zIndex: 15, pointerEvents: 'none', backgroundColor: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(2px)' };
  if (position === 'top') style = { ...style, top: 0, left: 24, height: 24, width: 'calc(100% - 48px)', borderBottom: '1px solid #E5E7EB' };
  if (position === 'bottom') style = { ...style, bottom: 32, left: 24, height: 24, width: 'calc(100% - 48px)', borderTop: '1px solid #E5E7EB' };
  if (position === 'left') style = { ...style, top: 0, left: 0, width: 24, height: '100%', borderRight: '1px solid #E5E7EB' };
  if (position === 'right') style = { ...style, top: 0, right: 0, width: 24, height: '100%', borderLeft: '1px solid #E5E7EB' };
  return <svg style={style}>{ticks}</svg>;
}

const Toast = ({ message, onClose }) => (
  <div className="fixed top-4 left-1/2 -translate-x-1/2 bg-slate-800 text-white px-6 py-3 rounded-lg shadow-xl z-[100] animate-in slide-in-from-top fade-in flex items-center gap-3">
    <CheckCircle2 className="text-green-400" size={20} />
    <span className="font-medium text-sm">{message}</span>
    <button onClick={onClose} className="ml-2 hover:bg-slate-700 p-1 rounded-full"><X size={14}/></button>
  </div>
);

// --- MAIN APPLICATION ---

export default function SparkswerksBusinessSuite() {
  // Navigation State
  const [currentView, setCurrentView] = useState('dashboard'); // dashboard, planner, financials, operations
  const [operationsView, setOperationsView] = useState('contracts'); // contracts, inspections, inventory
  const [financialView, setFinancialView] = useState('estimates'); // estimates, invoices, bookkeeping
  const [notification, setNotification] = useState(null);
  
  // Project State (Shared)
  const [projectName, setProjectName] = useState('New Project');
  
  // DATA STATE
  const [clients, setClients] = usePersistentState('clients', INITIAL_CLIENTS);
  const [selectedClient, setSelectedClient] = usePersistentState('selectedClient', INITIAL_CLIENTS[0]);
  const [serviceItems, setServiceItems] = usePersistentState('serviceItems', INITIAL_SERVICE_ITEMS);
  const [contractClauses, setContractClauses] = usePersistentState('contractClauses', INITIAL_CONTRACT_CLAUSES);
  
  // CLIENT MANAGER STATE
  const [isClientManagerOpen, setIsClientManagerOpen] = useState(false);
  const [newClientData, setNewClientData] = useState({ name: '', address: '', phone: '', email: '' });

  // Planner State
  const [floorData, setFloorData] = usePersistentState('floorData', { basement: [], main: INITIAL_WALLS, second: [], third: [], attic: [] });
  const [activeFloor, setActiveFloor] = useState('main');
  const [tool, setTool] = useState('select'); 
  const [wireType, setWireType] = useState(WIRE_TYPES[0]);
  const [selectedSymbol, setSelectedSymbol] = useState(null);
  const [drawingWall, setDrawingWall] = useState(null);
  const [drawingWire, setDrawingWire] = useState(null); 
  const [selectedElementId, setSelectedElementId] = useState(null);
  const [pan, setPan] = useState({ x: 60, y: 60 }); 
  const [scale, setScale] = useState(1);
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });

  // Financials State
  const [estimates, setEstimates] = usePersistentState('estimates', []);
  const [currentEstimate, setCurrentEstimate] = usePersistentState('currentEstimate', { items: [], total: 0 });
  const [invoices, setInvoices] = usePersistentState('invoices', []);
  const [bookkeepingEntries, setBookkeepingEntries] = usePersistentState('bookkeepingEntries', [
      { id: 1, date: '2025-01-02', desc: 'Home Depot - Materials', amount: -450.00, type: 'expense' },
      { id: 2, date: '2025-01-05', desc: 'Gas Station', amount: -65.00, type: 'expense' }
  ]);
  const [newExpense, setNewExpense] = useState({ desc: '', amount: '', date: new Date().toISOString().split('T')[0] });
  const [customItem, setCustomItem] = useState({ name: '', cost: '' });

  // Operations - Inspection/Audit State
  const [maintenanceTab, setMaintenanceTab] = useState('rooms');
  const [roomList, setRoomList] = usePersistentState('roomList', () => LUXURY_ROOMS.map((name, i) => ({
      id: `def-${i}`, name, fixtures: [], controls: [], isNoteOpen: false, notes: "",
      deviceCounts: { receptacles: {count:0, color:'White'}, switch1p: {count:0, color:'White'}, switch3w: {count:0, color:'White'}, switch4w: {count:0, color:'White'}, smoke: {count:0}, co: {count:0} }
  })));
  const [expandedRoomIds, setExpandedRoomIds] = useState({});
  const [systemHealth, setSystemHealth] = usePersistentState('systemHealth', {
    disconnects: [], mainPanels: [], subPanels: [], disconnects60: [], acPanels: [], poolPanels: []
  });
  const [expandedSysItems, setExpandedSysItems] = useState({});
  const [equipmentLog, setEquipmentLog] = usePersistentState('equipmentLog', []);
  const [isAddingRoom, setIsAddingRoom] = useState(false);
  const [newRoomName, setNewRoomName] = useState("");
  const newRoomInputRef = useRef(null);

  // Operations - Contracts & Simple Inventory
  const [inventory, setInventory] = usePersistentState('inventory', [
      {id: 1, name: "200A Panel", qty: 2, price: 150},
      {id: 2, name: "14/2 Romex 250'", qty: 5, price: 120}
  ]);
  const [activeContractClauses, setActiveContractClauses] = usePersistentState('activeContractClauses', INITIAL_CONTRACT_CLAUSES.filter(c => c.required).map(c => c.id));
  const [contractSigned, setContractSigned] = usePersistentState('contractSigned', false);
  const [isEditingContractTemplate, setIsEditingContractTemplate] = useState(false); // New Edit Mode for Contracts

  const showToast = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  // --- CLIENT LOGIC ---
  const handleSaveClient = () => {
      if(!newClientData.name) return;
      const newClient = { ...newClientData, id: Date.now() };
      setClients([...clients, newClient]);
      if(clients.length === 0) setSelectedClient(newClient);
      setNewClientData({ name: '', address: '', phone: '', email: '' });
      showToast("Client Added");
  };

  const handleDeleteClient = (id) => {
      setClients(clients.filter(c => c.id !== id));
      if(selectedClient.id === id && clients.length > 1) setSelectedClient(clients.find(c => c.id !== id));
  };

  // --- PLANNER LOGIC ---
  useLayoutEffect(() => {
    const updateSize = () => { if(containerRef.current) { const { width, height } = containerRef.current.getBoundingClientRect(); setCanvasSize({ width, height }); } };
    if (currentView === 'planner') {
        updateSize();
        window.addEventListener('resize', updateSize);
        return () => window.removeEventListener('resize', updateSize);
    }
  }, [currentView]);

  const updateElements = (newElementsOrFn) => {
    setFloorData(prev => {
      const currentEls = prev[activeFloor];
      const nextEls = typeof newElementsOrFn === 'function' ? newElementsOrFn(currentEls) : newElementsOrFn;
      return { ...prev, [activeFloor]: nextEls };
    });
  };

  const getPoint = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    let cx = e.clientX, cy = e.clientY;
    if (e.touches && e.touches.length) { cx = e.touches[0].clientX; cy = e.touches[0].clientY; }
    return { x: (cx - rect.left - pan.x) / scale, y: (cy - rect.top - pan.y) / scale };
  };

  const handleStart = (e) => {
    if (e.isPrimary === false) return; // ignore extra fingers
    // Keep receiving this pointer even if it leaves the canvas, so a draw always finishes.
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
    if (tool === 'select' && !selectedElementId && e.target === canvasRef.current || e.button === 1) { setIsPanning(true); setLastMousePos({ x: e.clientX, y: e.clientY }); return; }
    const { x, y } = getPoint(e);
    const sx = Math.round(x / GRID_SIZE) * GRID_SIZE;
    const sy = Math.round(y / GRID_SIZE) * GRID_SIZE;
    if (tool === 'wall') setDrawingWall({ x1: sx, y1: sy, x2: sx, y2: sy });
    else if (tool === 'wire') setDrawingWire({ x1: sx, y1: sy, x2: sx, y2: sy, wireType });
    else if (tool === 'device' && selectedSymbol) {
      const newEl = { ...selectedSymbol, id: Date.now().toString(), type: 'device', x: sx, y: sy, rotation: 0 };
      updateElements(prev => [...prev, newEl]); setSelectedElementId(newEl.id);
    } else if (tool === 'select') {
      const clicked = floorData[activeFloor].find(el => {
        if (el.type === 'device') return x >= el.x - 15 && x <= el.x + 15 && y >= el.y - 15 && y <= el.y + 15;
        return Math.abs((el.y2-el.y1)*x - (el.x2-el.x1)*y + el.x2*el.y1 - el.y2*el.x1) / Math.sqrt(Math.pow(el.y2-el.y1, 2) + Math.pow(el.x2-el.x1, 2)) < 10; 
      });
      if (clicked) setSelectedElementId(clicked.id); else { setIsPanning(true); setLastMousePos({ x: e.clientX, y: e.clientY }); setSelectedElementId(null); }
    }
  };

  const handleMove = (e) => {
    if (isPanning) {
        const cx = e.touches ? e.touches[0].clientX : e.clientX; const cy = e.touches ? e.touches[0].clientY : e.clientY;
        setPan(prev => ({ x: prev.x + (cx - lastMousePos.x), y: prev.y + (cy - lastMousePos.y) })); setLastMousePos({ x: cx, y: cy }); return;
    }
    if (drawingWall) { const { x, y } = getPoint(e); setDrawingWall(p => ({ ...p, x2: Math.round(x / GRID_SIZE) * GRID_SIZE, y2: Math.round(y / GRID_SIZE) * GRID_SIZE })); } 
    else if (drawingWire) { const { x, y } = getPoint(e); setDrawingWire(p => ({ ...p, x2: Math.round(x / GRID_SIZE) * GRID_SIZE, y2: Math.round(y / GRID_SIZE) * GRID_SIZE })); }
  };

  const handleEnd = () => {
    if (isPanning) { setIsPanning(false); return; }
    if (drawingWall) { if (drawingWall.x1 !== drawingWall.x2 || drawingWall.y1 !== drawingWall.y2) updateElements(prev => [...prev, { ...drawingWall, id: Date.now().toString(), type: 'wall', width: 6 }]); setDrawingWall(null); } 
    else if (drawingWire) { if (drawingWire.x1 !== drawingWire.x2 || drawingWire.y1 !== drawingWire.y2) updateElements(prev => [...prev, { ...drawingWire, id: Date.now().toString(), type: 'wire' }]); setDrawingWire(null); }
  };

  // --- FINANCIAL HELPERS ---
  const addToEstimate = (item) => {
      setCurrentEstimate(prev => ({
          ...prev,
          items: [...prev.items, { ...item, uniqueId: Date.now() }],
          total: prev.total + item.cost
      }));
  };

  const addCustomItemToEstimate = () => {
      if(!customItem.name || !customItem.cost) return;
      addToEstimate({ id: `cust_${Date.now()}`, name: customItem.name, cost: parseFloat(customItem.cost) });
      setCustomItem({ name: '', cost: '' });
  };

  const removeFromEstimate = (uniqueId, cost) => {
      setCurrentEstimate(prev => ({
          ...prev,
          items: prev.items.filter(i => i.uniqueId !== uniqueId),
          total: prev.total - cost
      }));
  };

  const saveEstimate = () => {
      if (currentEstimate.items.length === 0) return;
      setEstimates([...estimates, { id: Date.now(), client: selectedClient.name, date: new Date().toLocaleDateString(), total: currentEstimate.total, status: 'Pending', items: currentEstimate.items }]);
      setCurrentEstimate({ items: [], total: 0 });
      showToast("Estimate Saved!");
  };

  const convertToInvoice = (estimateId) => {
      const est = estimates.find(e => e.id === estimateId);
      if (est) {
          setInvoices([...invoices, { ...est, id: Date.now(), status: 'Unpaid', dueDate: new Date(Date.now() + 12096e5).toLocaleDateString() }]);
          setEstimates(estimates.map(e => e.id === estimateId ? { ...e, status: 'Invoiced' } : e));
          showToast("Converted to Invoice!");
      }
  };

  const markInvoicePaid = (invId) => {
      const inv = invoices.find(i => i.id === invId);
      if(inv && inv.status !== 'Paid') {
          setInvoices(invoices.map(i => i.id === invId ? { ...i, status: 'Paid' } : i));
          setBookkeepingEntries(prev => [...prev, {
              id: Date.now(),
              date: new Date().toISOString().split('T')[0],
              desc: `Payment: Inv #${inv.id} (${inv.client})`,
              amount: inv.total,
              type: 'income'
          }]);
          showToast("Payment Logged to Bookkeeping");
      }
  };

  const addExpense = () => {
      if(!newExpense.desc || !newExpense.amount) return;
      setBookkeepingEntries([...bookkeepingEntries, { 
          id: Date.now(), 
          date: newExpense.date, 
          desc: newExpense.desc, 
          amount: -Math.abs(parseFloat(newExpense.amount)), 
          type: 'expense' 
      }]);
      setNewExpense({ desc: '', amount: '', date: new Date().toISOString().split('T')[0] });
      showToast("Expense Logged");
  };

  // --- OPERATIONS HELPERS (CONTRACTS) ---
  const toggleClause = (id) => {
      if (isEditingContractTemplate) return; // Disable toggle while editing text
      if (contractClauses.find(c => c.id === id).required) return;
      setActiveContractClauses(prev => prev.includes(id) ? prev.filter(cid => cid !== id) : [...prev, id]);
  };

  const updateClauseText = (id, field, value) => {
      setContractClauses(contractClauses.map(c => c.id === id ? { ...c, [field]: value } : c));
  };

  const addNewClause = () => {
      setContractClauses([...contractClauses, { id: Date.now(), title: "New Clause", text: "Clause description...", required: false }]);
  };

  // --- INSPECTION/AUDIT HELPERS (From v3.0) ---
  const isRoomEdited = (room) => {
    const hasDevices = Object.values(room.deviceCounts).some(d => d.count > 0);
    const hasFixtures = room.fixtures.length > 0;
    const hasControls = room.controls && room.controls.length > 0;
    const hasNotes = room.notes && room.notes.trim().length > 0;
    return hasDevices || hasFixtures || hasControls || hasNotes;
  };
  const toggleRoomExpansion = (id) => { setExpandedRoomIds(prev => ({...prev, [id]: !prev[id]})); };
  const toggleSysItem = (id) => { setExpandedSysItems(prev => ({...prev, [id]: !prev[id]})); };
  const handleAddRoom = () => {
      if (newRoomName.trim() === "") { setIsAddingRoom(false); return; }
      setRoomList(prev => [...prev, { 
        id: Date.now().toString(), name: newRoomName, fixtures: [], controls: [],
        deviceCounts: { receptacles: {count:0, color:'White'}, switch1p: {count:0, color:'White'}, switch3w: {count:0, color:'White'}, switch4w: {count:0, color:'White'}, smoke: {count:0}, co: {count:0} } 
      }]);
      setNewRoomName("");
      setIsAddingRoom(false);
  };
  const addFixture = (roomId, type) => { setRoomList(prev => prev.map(r => { if (r.id === roomId) return { ...r, fixtures: [...r.fixtures, { id: Date.now(), type: type, base: '', watts: '', lumens: '', color: '', count: 1 }] }; return r; })); };
  const updateFixture = (roomId, fixtureId, field, val) => { setRoomList(prev => prev.map(r => { if (r.id === roomId) return { ...r, fixtures: r.fixtures.map(f => f.id === fixtureId ? { ...f, [field]: val } : f) }; return r; })); };
  const deleteFixture = (roomId, fixtureId) => { setRoomList(prev => prev.map(r => { if (r.id === roomId) return { ...r, fixtures: r.fixtures.filter(f => f.id !== fixtureId) }; return r; })); };
  const updateDeviceCount = (roomId, deviceType, field, val) => { setRoomList(prev => prev.map(r => { if (r.id === roomId) { const newCounts = { ...r.deviceCounts }; if (!newCounts[deviceType]) newCounts[deviceType] = { count: 0, color: 'White' }; newCounts[deviceType] = { ...newCounts[deviceType], [field]: val }; return { ...r, deviceCounts: newCounts }; } return r; })); };
  const addControl = (roomId, type) => { setRoomList(prev => prev.map(r => { if (r.id === roomId) return { ...r, controls: [...(r.controls||[]), { id: Date.now(), type: type, color: 'White', count: 1 }] }; return r; })); };
  const updateControl = (roomId, controlId, field, val) => { setRoomList(prev => prev.map(r => { if (r.id === roomId) return { ...r, controls: r.controls.map(c => c.id === controlId ? { ...c, [field]: val } : c) }; return r; })); };
  const deleteControl = (roomId, controlId) => { setRoomList(prev => prev.map(r => { if (r.id === roomId) return { ...r, controls: r.controls.filter(c => c.id !== controlId) }; return r; })); };
  const toggleNote = (roomId) => { setRoomList(prev => prev.map(r => r.id === roomId ? { ...r, isNoteOpen: !r.isNoteOpen } : r)); };
  const updateNote = (roomId, val) => { setRoomList(prev => prev.map(r => r.id === roomId ? { ...r, notes: val } : r)); };
  
  const getBulbSummary = () => {
      const summary = {};
      roomList.forEach(r => {
          r.fixtures.forEach(f => {
              const base = (f.base || '?').trim();
              const watts = (f.watts || '?').trim();
              const color = (f.color || '?').trim();
              const key = `${base.toLowerCase()}-${watts.toLowerCase()}-${color.toLowerCase()}`;
              if (!summary[key]) summary[key] = { base: base, watts: watts, color: color, count: 0, locations: [] };
              summary[key].count += parseInt(f.count) || 0;
              if (!summary[key].locations.includes(r.name)) summary[key].locations.push(r.name);
          });
      });
      return Object.values(summary);
  };

  const addSysItem = (type, initialData) => {
      const defaultData = { torque: 'Not checked', torqueMainBreaker: 'Not checked', torqueMainLugs: 'Not checked', torqueNeutral: 'Not checked', torqueNeutralBar: 'Not checked', torqueGroundBar: 'Not checked', torqueEquipGround: 'Not checked', ampacity: '200', mainBreaker: '200', manufacturer: PANEL_MANUFACTURERS[0], ...initialData };
      setSystemHealth(prev => ({ ...prev, [type]: [...prev[type], { id: Date.now(), ...defaultData }] }));
  };
  const updateSysItem = (type, id, field, val) => { setSystemHealth(prev => ({ ...prev, [type]: prev[type].map(i => i.id === id ? { ...i, [field]: val } : i) })); };
  const removeSysItem = (type, id) => { setSystemHealth(prev => ({ ...prev, [type]: prev[type].filter(i => i.id !== id) })); };
  const updateCircuit = (type, panelId, circuitIdx, field, val) => {
     setSystemHealth(prev => ({ ...prev, [type]: prev[type].map(p => {
             if (p.id !== panelId) return p;
             const newCircuits = [...(p.circuits || [])];
             while (newCircuits.length <= circuitIdx) newCircuits.push({});
             newCircuits[circuitIdx] = { ...newCircuits[circuitIdx], [field]: val };
             return { ...p, circuits: newCircuits };
     })}));
  };

  const addEquipment = () => { setEquipmentLog([...equipmentLog, { id: Date.now(), name: '', type: '', volts: '240V', amps: '', watts: '', serial: '', model: '' }]); };
  const updateEquipment = (id, field, val) => { setEquipmentLog(prev => prev.map(eq => eq.id === id ? { ...eq, [field]: val } : eq)); };
  const removeEquipment = (id) => { setEquipmentLog(prev => prev.filter(eq => eq.id !== id)); };

  // --- RENDERERS ---

  const renderDashboard = () => (
      <div className="h-full overflow-y-auto content-start p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 animate-in fade-in">
          <div className="col-span-full mb-4">
              <h1 className="text-3xl font-bold text-slate-800">Welcome, Contractor</h1>
              <p className="text-slate-500">Business Overview for {new Date().toLocaleDateString()}</p>
          </div>

          <button onClick={() => setCurrentView('planner')} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col gap-4 group">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center group-hover:scale-110 transition"><PenTool size={24}/></div>
              <div className="text-left">
                  <h3 className="font-bold text-lg text-slate-800">Plan & Design</h3>
                  <p className="text-sm text-slate-500">Create floor plans and wiring diagrams.</p>
              </div>
          </button>

          <button onClick={() => setCurrentView('financials')} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col gap-4 group">
              <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center group-hover:scale-110 transition"><DollarSign size={24}/></div>
              <div className="text-left">
                  <h3 className="font-bold text-lg text-slate-800">Financials</h3>
                  <p className="text-sm text-slate-500">Estimates, Invoices & Bookkeeping.</p>
              </div>
          </button>

          <button onClick={() => { setCurrentView('operations'); setOperationsView('inspections'); }} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col gap-4 group">
              <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center group-hover:scale-110 transition"><ClipboardCheck size={24}/></div>
              <div className="text-left">
                  <h3 className="font-bold text-lg text-slate-800">Inspections</h3>
                  <p className="text-sm text-slate-500">Perform comprehensive audits.</p>
              </div>
          </button>

          <div className="col-span-full bg-gradient-to-r from-slate-900 to-slate-800 rounded-xl p-6 text-white flex flex-col sm:flex-row gap-4 sm:justify-between sm:items-center mt-4">
              <div>
                  <h3 className="font-bold text-xl mb-1">Upgrade to Pro</h3>
                  <p className="text-slate-300 text-sm">Get unlimited invoices and AI features.</p>
              </div>
              <button className="shrink-0 bg-yellow-500 text-slate-900 px-6 py-2 rounded-lg font-bold hover:bg-yellow-400 transition shadow-lg">Subscribe $29/mo</button>
          </div>
      </div>
  );

  const renderFinancials = () => (
      <div className="flex flex-col md:flex-row h-full bg-slate-50">
          <aside className="shrink-0 md:w-64 bg-white border-b md:border-b-0 md:border-r border-slate-200 p-2 md:p-4 flex md:flex-col gap-2 overflow-x-auto">
              <h2 className="hidden md:block font-bold text-slate-400 text-xs uppercase mb-2">Finance Modules</h2>
              <button onClick={() => setFinancialView('estimates')} className={`shrink-0 flex-1 md:flex-none whitespace-nowrap flex items-center justify-center md:justify-start gap-2 md:gap-3 px-2 py-2 md:p-3 rounded-lg text-sm md:text-base font-medium ${financialView === 'estimates' ? 'bg-green-50 text-green-700' : 'hover:bg-slate-50 text-slate-600'}`}><FileText size={18}/> Estimates</button>
              <button onClick={() => setFinancialView('invoices')} className={`shrink-0 flex-1 md:flex-none whitespace-nowrap flex items-center justify-center md:justify-start gap-2 md:gap-3 px-2 py-2 md:p-3 rounded-lg text-sm md:text-base font-medium ${financialView === 'invoices' ? 'bg-green-50 text-green-700' : 'hover:bg-slate-50 text-slate-600'}`}><CreditCard size={18}/> Invoices</button>
              <button onClick={() => setFinancialView('bookkeeping')} className={`shrink-0 flex-1 md:flex-none whitespace-nowrap flex items-center justify-center md:justify-start gap-2 md:gap-3 px-2 py-2 md:p-3 rounded-lg text-sm md:text-base font-medium ${financialView === 'bookkeeping' ? 'bg-green-50 text-green-700' : 'hover:bg-slate-50 text-slate-600'}`}><PieChart size={18}/> Bookkeeping</button>
          </aside>
          
          <div className="flex-1 min-h-0 min-w-0 p-3 sm:p-6 overflow-y-auto">
              {/* ESTIMATE BUILDER */}
              {financialView === 'estimates' && (
              <>
                  <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 sm:p-6 mb-6">
                      <div className="flex justify-between items-start mb-6">
                          <div>
                              <h2 className="text-2xl font-bold text-slate-800">New Estimate</h2>
                              <div className="flex items-center gap-2 mt-2">
                                  <span className="text-sm text-slate-500">Client:</span>
                                  <select className="border rounded p-1 text-sm font-bold" value={selectedClient.id} onChange={(e) => setSelectedClient(clients.find(c => c.id === parseInt(e.target.value)))}>
                                      {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                  </select>
                              </div>
                          </div>
                          <div className="text-right">
                              <p className="text-sm text-slate-500 uppercase">Estimated Total</p>
                              <p className="text-3xl font-bold text-green-600">${currentEstimate.total.toFixed(2)}</p>
                          </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                          <div>
                              <h3 className="font-bold text-slate-700 mb-3 flex items-center gap-2"><MousePointer size={16}/> Quick Add Items (Click to Add)</h3>
                              <div className="grid grid-cols-2 gap-2 mb-4">
                                  {serviceItems.map(item => (
                                      <button key={item.id} onClick={() => addToEstimate(item)} className="p-3 border border-slate-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition text-left group">
                                          <div className="font-bold text-sm text-slate-700 group-hover:text-blue-700">{item.name}</div>
                                          <div className="text-xs text-slate-500">${item.cost}</div>
                                      </button>
                                  ))}
                              </div>
                              {/* Custom Item Adder */}
                              <div className="bg-slate-50 p-3 rounded border border-slate-200">
                                  <h4 className="text-xs font-bold text-slate-500 mb-2 uppercase">Add Custom Item</h4>
                                  <div className="flex gap-2">
                                      <input className="flex-1 min-w-0 p-2 border rounded text-sm" placeholder="Item Name" value={customItem.name} onChange={e => setCustomItem({...customItem, name: e.target.value})}/>
                                      <input className="w-20 p-2 border rounded text-sm" placeholder="$ Cost" type="number" value={customItem.cost} onChange={e => setCustomItem({...customItem, cost: e.target.value})}/>
                                      <button onClick={addCustomItemToEstimate} className="bg-blue-600 text-white p-2 rounded hover:bg-blue-700"><Plus size={16}/></button>
                                  </div>
                              </div>
                          </div>

                          <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                              <h3 className="font-bold text-slate-700 mb-3">Line Items</h3>
                              {currentEstimate.items.length === 0 ? (
                                  <div className="text-center py-8 text-slate-400 italic">No items added. Click items on the left.</div>
                              ) : (
                                  <div className="space-y-2 max-h-[300px] overflow-y-auto">
                                      {currentEstimate.items.map((item, idx) => (
                                          <div key={item.uniqueId} className="flex justify-between items-center bg-white p-2 rounded border border-slate-200 shadow-sm">
                                              <span className="text-sm font-medium">{item.name}</span>
                                              <div className="flex items-center gap-3">
                                                  <span className="text-sm font-bold">${item.cost}</span>
                                                  <button onClick={() => removeFromEstimate(item.uniqueId, item.cost)} className="text-red-400 hover:text-red-600"><Trash2 size={14}/></button>
                                              </div>
                                          </div>
                                      ))}
                                  </div>
                              )}
                              <div className="mt-4 pt-4 border-t border-slate-200 flex justify-end">
                                  <button onClick={saveEstimate} className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 transition flex items-center gap-2"><Save size={16}/> Save Estimate</button>
                              </div>
                          </div>
                      </div>
                  </div>

                  <h3 className="font-bold text-slate-700 mb-4">Recent Estimates</h3>
                  <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
                      <table className="w-full text-sm text-left">
                          <thead className="bg-slate-100 text-slate-500 uppercase font-bold text-xs">
                              <tr>
                                  <th className="p-4">Date</th>
                                  <th className="p-4">Client</th>
                                  <th className="p-4">Total</th>
                                  <th className="p-4">Status</th>
                                  <th className="p-4 text-right">Action</th>
                              </tr>
                          </thead>
                          <tbody>
                              {estimates.length === 0 && <tr><td colSpan="5" className="p-8 text-center text-slate-400">No estimates found.</td></tr>}
                              {estimates.map(est => (
                                  <tr key={est.id} className="border-b border-slate-50 hover:bg-slate-50">
                                      <td className="p-4">{est.date}</td>
                                      <td className="p-4 font-bold">{est.client}</td>
                                      <td className="p-4">${est.total}</td>
                                      <td className="p-4"><span className={`px-2 py-1 rounded-full text-xs font-bold ${est.status === 'Invoiced' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{est.status}</span></td>
                                      <td className="p-4 text-right">
                                          {est.status !== 'Invoiced' && <button onClick={() => convertToInvoice(est.id)} className="text-blue-600 hover:underline font-bold text-xs">Convert to Invoice</button>}
                                      </td>
                                  </tr>
                              ))}
                          </tbody>
                      </table>
                  </div>
              </>
              )}

              {/* INVOICES VIEW */}
              {financialView === 'invoices' && (
                  <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
                      <div className="p-6 border-b border-slate-200">
                          <h2 className="text-2xl font-bold text-slate-800">Invoices</h2>
                      </div>
                      <table className="w-full text-sm text-left">
                          <thead className="bg-slate-100 text-slate-500 uppercase font-bold text-xs">
                              <tr>
                                  <th className="p-4">Invoice #</th>
                                  <th className="p-4">Client</th>
                                  <th className="p-4">Due Date</th>
                                  <th className="p-4">Amount</th>
                                  <th className="p-4">Status</th>
                                  <th className="p-4 text-right">Action</th>
                              </tr>
                          </thead>
                          <tbody>
                              {invoices.length === 0 && <tr><td colSpan="6" className="p-8 text-center text-slate-400">No invoices yet. Create an estimate first.</td></tr>}
                              {invoices.map(inv => (
                                  <tr key={inv.id} className="border-b border-slate-50 hover:bg-slate-50">
                                      <td className="p-4">#{inv.id}</td>
                                      <td className="p-4 font-bold">{inv.client}</td>
                                      <td className="p-4">{inv.dueDate}</td>
                                      <td className="p-4">${inv.total}</td>
                                      <td className="p-4"><span className={`px-2 py-1 rounded-full text-xs font-bold ${inv.status === 'Paid' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{inv.status}</span></td>
                                      <td className="p-4 text-right">
                                          {inv.status !== 'Paid' && <button onClick={() => markInvoicePaid(inv.id)} className="bg-green-600 text-white px-3 py-1 rounded text-xs font-bold hover:bg-green-700">Mark Paid</button>}
                                      </td>
                                  </tr>
                              ))}
                          </tbody>
                      </table>
                  </div>
              )}

              {/* BOOKKEEPING VIEW */}
              {financialView === 'bookkeeping' && (
                  <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          <div className="bg-green-100 p-6 rounded-xl border border-green-200">
                              <h3 className="text-green-800 text-xs font-bold uppercase mb-1">Total Income</h3>
                              <p className="text-3xl font-bold text-green-900">${bookkeepingEntries.filter(e => e.type === 'income').reduce((acc, curr) => acc + curr.amount, 0).toFixed(2)}</p>
                          </div>
                          <div className="bg-red-100 p-6 rounded-xl border border-red-200">
                              <h3 className="text-red-800 text-xs font-bold uppercase mb-1">Total Expenses</h3>
                              <p className="text-3xl font-bold text-red-900">${Math.abs(bookkeepingEntries.filter(e => e.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0)).toFixed(2)}</p>
                          </div>
                          <div className="bg-white p-6 rounded-xl border border-slate-200">
                              <h3 className="text-slate-500 text-xs font-bold uppercase mb-1">Net Profit</h3>
                              <p className="text-3xl font-bold text-slate-800">${bookkeepingEntries.reduce((acc, curr) => acc + curr.amount, 0).toFixed(2)}</p>
                          </div>
                      </div>

                      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                          <h3 className="font-bold text-slate-800 mb-4">Log New Expense</h3>
                          <div className="flex flex-col sm:flex-row gap-4 sm:items-end bg-slate-50 p-4 rounded-lg">
                              <div className="flex-1">
                                  <label className="text-xs font-bold text-slate-500 uppercase">Description</label>
                                  <input className="w-full p-2 border rounded text-sm" placeholder="e.g. Home Depot" value={newExpense.desc} onChange={e => setNewExpense({...newExpense, desc: e.target.value})}/>
                              </div>
                              <div className="sm:w-32">
                                  <label className="text-xs font-bold text-slate-500 uppercase">Amount</label>
                                  <input type="number" className="w-full p-2 border rounded text-sm" placeholder="0.00" value={newExpense.amount} onChange={e => setNewExpense({...newExpense, amount: e.target.value})}/>
                              </div>
                              <div className="sm:w-40">
                                  <label className="text-xs font-bold text-slate-500 uppercase">Date</label>
                                  <input type="date" className="w-full p-2 border rounded text-sm" value={newExpense.date} onChange={e => setNewExpense({...newExpense, date: e.target.value})}/>
                              </div>
                              <button onClick={addExpense} className="bg-slate-800 text-white px-4 py-2 rounded text-sm font-bold hover:bg-slate-700">Add Entry</button>
                          </div>
                      </div>

                      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
                          <table className="w-full text-sm text-left">
                              <thead className="bg-slate-100 text-slate-500 uppercase font-bold text-xs">
                                  <tr>
                                      <th className="p-4">Date</th>
                                      <th className="p-4">Description</th>
                                      <th className="p-4 text-right">Amount</th>
                                  </tr>
                              </thead>
                              <tbody>
                                  {bookkeepingEntries.sort((a,b) => new Date(b.date) - new Date(a.date)).map(entry => (
                                      <tr key={entry.id} className="border-b border-slate-50 hover:bg-slate-50">
                                          <td className="p-4">{entry.date}</td>
                                          <td className="p-4 font-bold">{entry.desc}</td>
                                          <td className={`p-4 text-right font-bold ${entry.amount > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                              {entry.amount > 0 ? '+' : ''}${entry.amount.toFixed(2)}
                                          </td>
                                      </tr>
                                  ))}
                              </tbody>
                          </table>
                      </div>
                  </div>
              )}
          </div>
      </div>
  );

  const renderOperations = () => (
      <div className="flex flex-col md:flex-row h-full bg-slate-50">
          <aside className="shrink-0 md:w-64 bg-white border-b md:border-b-0 md:border-r border-slate-200 p-2 md:p-4 flex md:flex-col gap-2 overflow-x-auto">
              <h2 className="hidden md:block font-bold text-slate-400 text-xs uppercase mb-2">Operations</h2>
              <button onClick={() => setOperationsView('contracts')} className={`shrink-0 flex-1 md:flex-none whitespace-nowrap flex items-center justify-center md:justify-start gap-2 md:gap-3 px-2 py-2 md:p-3 rounded-lg text-sm md:text-base font-medium ${operationsView === 'contracts' ? 'bg-orange-50 text-orange-700' : 'hover:bg-slate-50 text-slate-600'}`}><FileSignature size={18}/> Contracts</button>
              <button onClick={() => setOperationsView('inspections')} className={`shrink-0 flex-1 md:flex-none whitespace-nowrap flex items-center justify-center md:justify-start gap-2 md:gap-3 px-2 py-2 md:p-3 rounded-lg text-sm md:text-base font-medium ${operationsView === 'inspections' ? 'bg-orange-50 text-orange-700' : 'hover:bg-slate-50 text-slate-600'}`}><ClipboardCheck size={18}/> Inspections</button>
              <button onClick={() => setOperationsView('inventory')} className={`shrink-0 flex-1 md:flex-none whitespace-nowrap flex items-center justify-center md:justify-start gap-2 md:gap-3 px-2 py-2 md:p-3 rounded-lg text-sm md:text-base font-medium ${operationsView === 'inventory' ? 'bg-orange-50 text-orange-700' : 'hover:bg-slate-50 text-slate-600'}`}><Box size={18}/> Inventory</button>
          </aside>

          <div className="flex-1 min-h-0 min-w-0 p-3 sm:p-6 overflow-y-auto">
              {/* --- CONTRACTS VIEW --- */}
              {operationsView === 'contracts' && (
                  <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-sm border border-slate-200 p-4 sm:p-8">
                      <div className="flex justify-end mb-4">
                          <button 
                              onClick={() => setIsEditingContractTemplate(!isEditingContractTemplate)} 
                              className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs font-bold border transition ${isEditingContractTemplate ? 'bg-blue-100 text-blue-700 border-blue-300' : 'bg-white text-slate-600 border-slate-300'}`}
                          >
                              <Pencil size={14}/> {isEditingContractTemplate ? 'Done Editing' : 'Edit Template'}
                          </button>
                      </div>
                      <div className="text-center mb-8">
                          <h2 className="text-2xl font-bold text-slate-900">Service Agreement</h2>
                          <p className="text-slate-500">Sparkswerks Electric LLC</p>
                      </div>
                      <div className="mb-6 bg-slate-50 p-4 rounded border border-slate-200">
                          <div className="flex justify-between mb-2"><span className="font-bold">Client:</span><span>{selectedClient.name}</span></div>
                          <div className="flex justify-between"><span className="font-bold">Date:</span><span>{new Date().toLocaleDateString()}</span></div>
                      </div>
                      <div className="space-y-4 mb-8">
                          <h3 className="font-bold text-slate-700 border-b pb-2">Terms & Conditions</h3>
                          {contractClauses.map(clause => (
                              <div key={clause.id} className={`flex gap-3 p-3 rounded border ${activeContractClauses.includes(clause.id) ? 'border-blue-200 bg-blue-50' : 'border-slate-100 opacity-60'}`}>
                                  {!isEditingContractTemplate && (
                                      <input type="checkbox" checked={activeContractClauses.includes(clause.id)} onChange={() => toggleClause(clause.id)} disabled={clause.required} className="mt-1 h-4 w-4 text-blue-600"/>
                                  )}
                                  <div className="flex-1">
                                      {isEditingContractTemplate ? (
                                          <div className="space-y-2">
                                              <input className="font-bold text-sm text-slate-800 w-full border-b border-transparent hover:border-slate-300 focus:border-blue-500 outline-none bg-transparent" value={clause.title} onChange={(e) => updateClauseText(clause.id, 'title', e.target.value)} />
                                              <textarea className="text-xs text-slate-600 w-full border rounded p-1" rows={2} value={clause.text} onChange={(e) => updateClauseText(clause.id, 'text', e.target.value)} />
                                          </div>
                                      ) : (
                                          <>
                                              <div className="font-bold text-sm text-slate-800">{clause.title} {clause.required && <span className="text-red-500 text-xs">(Required)</span>}</div>
                                              <p className="text-xs text-slate-600">{clause.text}</p>
                                          </>
                                      )}
                                  </div>
                              </div>
                          ))}
                          {isEditingContractTemplate && (
                              <button onClick={addNewClause} className="w-full py-2 border-2 border-dashed border-slate-300 rounded text-slate-400 font-bold hover:bg-slate-50 hover:text-slate-600">+ Add New Clause</button>
                          )}
                      </div>
                      {!isEditingContractTemplate && (
                          <div className="border-t border-slate-200 pt-6">
                              <div className="flex justify-between items-center">
                                  <div className="flex-1 min-w-0 mr-3 border-b-2 border-slate-300 pb-2">
                                      {contractSigned ? <span className="font-script text-2xl text-blue-600">John Doe</span> : <span className="text-slate-400 italic">Sign here...</span>}
                                  </div>
                                  <button onClick={() => { setContractSigned(true); showToast("Contract Signed!"); }} disabled={contractSigned} className={`shrink-0 px-4 sm:px-6 py-3 rounded-lg font-bold flex items-center gap-2 ${contractSigned ? 'bg-green-100 text-green-700' : 'bg-blue-600 text-white hover:bg-blue-700'}`}>
                                      {contractSigned ? <><CheckSquare size={18}/> Signed</> : <><PenTool size={18}/> Click to Sign</>}
                                  </button>
                              </div>
                          </div>
                      )}
                  </div>
              )}

              {/* --- INSPECTIONS / AUDIT VIEW (v3.0 restored) --- */}
              {operationsView === 'inspections' && (
                  <div className="bg-white w-full rounded-xl shadow-sm flex flex-col overflow-hidden border border-slate-200">
                      <div className="bg-slate-900 text-white p-4 flex justify-between items-center shrink-0">
                          <div className="flex items-center gap-2">
                              <ClipboardList size={24} className="text-yellow-500"/>
                              <div>
                                  <h2 className="text-xl font-bold">Maintenance & Safety Audit</h2>
                                  <p className="text-xs text-slate-400">Home Inspection Log</p>
                              </div>
                          </div>
                      </div>
                      <div className="flex border-b border-gray-200 shrink-0 bg-gray-50">
                          <button onClick={() => setMaintenanceTab('rooms')} className={`flex-1 px-4 py-3 font-bold text-xs flex justify-center items-center gap-2 ${maintenanceTab === 'rooms' ? 'border-b-2 border-blue-600 text-blue-600 bg-blue-50' : 'text-gray-600 hover:bg-gray-100'}`}><ListTodo size={16}/> Rooms</button>
                          <button onClick={() => setMaintenanceTab('system')} className={`flex-1 px-4 py-3 font-bold text-xs flex justify-center items-center gap-2 ${maintenanceTab === 'system' ? 'border-b-2 border-red-600 text-red-600 bg-red-50' : 'text-gray-600 hover:bg-gray-100'}`}><Activity size={16}/> System</button>
                          <button onClick={() => setMaintenanceTab('equipment')} className={`flex-1 px-4 py-3 font-bold text-xs flex justify-center items-center gap-2 ${maintenanceTab === 'equipment' ? 'border-b-2 border-green-600 text-green-600 bg-green-50' : 'text-gray-600 hover:bg-gray-100'}`}><Box size={16}/> Equip</button>
                          <button onClick={() => setMaintenanceTab('bulbs')} className={`flex-1 px-4 py-3 font-bold text-xs flex justify-center items-center gap-2 ${maintenanceTab === 'bulbs' ? 'border-b-2 border-yellow-500 text-yellow-600 bg-yellow-50' : 'text-gray-600 hover:bg-gray-100'}`}><ShoppingCart size={16}/> Bulbs</button>
                      </div>
                      <div className="p-3 sm:p-6 overflow-y-auto bg-gray-50 max-h-[70vh]">
                          {maintenanceTab === 'rooms' && (
                              <div className="space-y-4">
                                  <div className="flex justify-end gap-2">
                                      {isAddingRoom ? (
                                          <div className="flex gap-2 items-center"><input ref={newRoomInputRef} className="p-2 border rounded text-sm" placeholder="Room Name..." value={newRoomName} onChange={(e) => setNewRoomName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleAddRoom()}/><button onClick={handleAddRoom} className="bg-green-600 text-white px-3 py-2 rounded text-xs">Save</button><button onClick={() => setIsAddingRoom(false)} className="bg-gray-200 text-gray-700 px-3 py-2 rounded text-xs">Cancel</button></div>
                                      ) : (<button onClick={() => setIsAddingRoom(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded font-bold shadow-sm hover:bg-blue-700"><Plus size={16}/> Add Room</button>)}
                                  </div>
                                  {roomList.map(room => (
                                      <div key={room.id} className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                                          <div onClick={() => toggleRoomExpansion(room.id)} className="w-full flex justify-between items-center p-4 bg-gray-50 hover:bg-gray-100 transition border-b border-gray-100 cursor-pointer">
                                              <div className="flex items-center gap-3"><h3 className="font-bold text-lg text-slate-800">{room.name}</h3>{isRoomEdited(room) && <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-green-200 flex items-center gap-1"><CheckCircle2 size={10}/> Edited</span>}</div>
                                              {expandedRoomIds[room.id] ? <ChevronUp size={20} className="text-gray-400"/> : <ChevronDown size={20} className="text-gray-400"/>}
                                          </div>
                                          {expandedRoomIds[room.id] && (
                                              <div className="p-4">
                                                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
                                                      {['receptacles', 'switch1p', 'switch3w', 'switch4w'].map(type => (
                                                          <div key={type} className="bg-slate-50 p-2 rounded border border-gray-200">
                                                              <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">{type.replace('switch','').toUpperCase()}</label>
                                                              <div className="flex gap-1">
                                                                  <input type="number" value={room.deviceCounts?.[type]?.count || 0} onChange={e=>updateDeviceCount(room.id, type, 'count', e.target.value)} className="w-12 p-1 text-xs border rounded text-center font-bold"/>
                                                                  <select value={room.deviceCounts?.[type]?.color || 'White'} onChange={e=>updateDeviceCount(room.id, type, 'color', e.target.value)} className="flex-1 p-1 text-xs border rounded">{DEVICE_COLORS.map(c => <option key={c}>{c}</option>)}</select>
                                                              </div>
                                                          </div>
                                                      ))}
                                                  </div>
                                                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
                                                      <div className="bg-red-50 p-2 rounded border border-red-100 flex gap-4 items-center">
                                                          <div className="flex items-center gap-2"><AlertTriangle size={16} className="text-red-600"/><span className="text-xs font-bold text-red-800">Safety</span></div>
                                                          <div className="flex gap-2 flex-1">
                                                              <div className="flex items-center gap-1 flex-1"><span className="text-[10px] font-bold text-red-600">Smoke:</span><input type="number" value={room.deviceCounts?.smoke?.count || 0} onChange={e=>updateDeviceCount(room.id, 'smoke', 'count', e.target.value)} className="w-10 p-1 text-xs border border-red-200 rounded text-center"/></div>
                                                              <div className="flex items-center gap-1 flex-1"><span className="text-[10px] font-bold text-red-600">CO:</span><input type="number" value={room.deviceCounts?.co?.count || 0} onChange={e=>updateDeviceCount(room.id, 'co', 'count', e.target.value)} className="w-10 p-1 text-xs border border-red-200 rounded text-center"/></div>
                                                          </div>
                                                      </div>
                                                      <div className="bg-indigo-50 p-2 rounded border border-indigo-100">
                                                          <div className="flex justify-between items-center mb-2"><h4 className="text-xs font-bold text-indigo-800 flex items-center gap-1"><Zap size={12}/> Smart Controls</h4><select className="text-[10px] bg-white border border-indigo-200 px-1 rounded outline-none" value="" onChange={(e) => { if(e.target.value) addControl(room.id, e.target.value); }}><option value="" disabled>+ Add</option>{LUTRON_TYPES.map(t => <option key={t} value={t}>{t}</option>)}</select></div>
                                                          <div className="space-y-1">{(room.controls || []).map(c => (<div key={c.id} className="flex gap-1 items-center bg-white p-1 rounded border border-indigo-100"><span className="text-[9px] font-bold w-20 truncate">{c.type}</span><input type="number" value={c.count} onChange={e=>updateControl(room.id, c.id, 'count', e.target.value)} className="w-8 p-0.5 text-[10px] border rounded text-center"/><select value={c.color} onChange={e=>updateControl(room.id, c.id, 'color', e.target.value)} className="flex-1 p-0.5 text-[10px] border rounded">{DEVICE_COLORS.map(col => <option key={col}>{col}</option>)}</select><button onClick={() => deleteControl(room.id, c.id)} className="text-red-400 hover:text-red-600"><X size={12}/></button></div>))}</div>
                                                      </div>
                                                  </div>
                                                  <div className="bg-yellow-50 p-3 rounded border border-yellow-100 mb-4">
                                                      <div className="flex justify-between items-center mb-2"><h4 className="text-xs font-bold text-yellow-800 flex items-center gap-1"><Lightbulb size={12}/> Fixtures</h4><div className="flex gap-2"><select className="text-[10px] bg-white border border-yellow-200 px-2 py-1 rounded outline-none" value="" onChange={(e) => { if (e.target.value) addFixture(room.id, e.target.value); }}><option value="" disabled>+ Add</option><option value="3&quot; Recess">3" Recess</option><option value="4&quot; Recess">4" Recess</option><option value="6&quot; Recess">6" Recess</option><option value="Eyeball">Eyeball</option><option value="Specialty">Specialty</option><option value="Lamp">Lamp</option></select></div></div>
                                                      {room.fixtures.map(f => (<div key={f.id} className="flex gap-1 items-center mb-1 bg-white p-1 rounded border border-yellow-100"><span className="text-[9px] font-bold w-14 truncate">{f.type}</span><input placeholder="Base" value={f.base} onChange={e=>updateFixture(room.id, f.id, 'base', e.target.value)} className="w-12 p-0.5 text-[10px] border rounded"/><input placeholder="Watts" value={f.watts} onChange={e=>updateFixture(room.id, f.id, 'watts', e.target.value)} className="w-10 p-0.5 text-[10px] border rounded"/><input placeholder="Color" value={f.color} onChange={e=>updateFixture(room.id, f.id, 'color', e.target.value)} className="w-14 p-0.5 text-[10px] border rounded"/><input type="number" placeholder="#" value={f.count} onChange={e=>updateFixture(room.id, f.id, 'count', e.target.value)} className="w-8 p-0.5 text-[10px] border rounded text-center"/><button onClick={() => deleteFixture(room.id, f.id)} className="text-red-400 hover:text-red-600"><X size={12}/></button></div>))}
                                                  </div>
                                                  <div className="flex flex-col gap-2"><div className="flex justify-end"><button onClick={() => toggleNote(room.id)} className="text-[10px] font-bold text-gray-500 hover:text-blue-600 flex items-center gap-1 transition"><StickyNote size={12}/> {room.isNoteOpen ? 'Close Notes' : 'NOTE +'}</button></div>{room.isNoteOpen && (<textarea value={room.notes} onChange={(e) => updateNote(room.id, e.target.value)} className="w-full p-2 text-sm border border-gray-300 rounded bg-yellow-50 focus:bg-white transition h-20 outline-none resize-none shadow-inner" placeholder="Enter custom notes..."/>)}</div>
                                              </div>
                                          )}
                                      </div>
                                  ))}
                              </div>
                          )}
                          {maintenanceTab === 'system' && (
                              <div className="space-y-6">
                                  {/* Main Disconnects */}
                                  <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                                      <div onClick={() => toggleSysItem('disconnects')} className="w-full flex justify-between items-center p-4 bg-gray-50 hover:bg-gray-100 transition border-b border-gray-100 cursor-pointer"><h3 className="font-bold text-lg text-slate-800">Main Disconnects</h3><div className="flex items-center gap-3"><button onClick={(e) => { e.stopPropagation(); addSysItem('disconnects', { amps: '200', torque: 'Not checked', aic: '22k', location: 'Outdoor' }); }} className="text-xs bg-blue-600 text-white px-2 py-1 rounded font-bold">+ Add</button>{expandedSysItems['disconnects'] ? <ChevronUp size={20}/> : <ChevronDown size={20}/>}</div></div>
                                      {expandedSysItems['disconnects'] && (
                                          <div className="p-4 grid gap-3">
                                              {systemHealth.disconnects.map(d => (
                                                  <div key={d.id} className="flex flex-wrap gap-3 items-center bg-slate-50 p-3 rounded border border-slate-200">
                                                      <div className="flex flex-col"><label className="text-[10px] font-bold uppercase text-gray-500">Amps</label><select value={d.amps} onChange={e=>updateSysItem('disconnects', d.id, 'amps', e.target.value)} className="p-1 text-xs border rounded"><option>100</option><option>200</option><option>400</option><option>600</option></select></div>
                                                      <div className="flex flex-col"><label className="text-[10px] font-bold uppercase text-gray-500">Torque</label><select value={d.torque} onChange={e=>updateSysItem('disconnects', d.id, 'torque', e.target.value)} className="p-1 text-xs border rounded">{TORQUE_VALUES.map(t=><option key={t} value={t}>{t}</option>)}</select></div>
                                                      <div className="flex flex-col"><label className="text-[10px] font-bold uppercase text-gray-500">AIC</label><select value={d.aic} onChange={e=>updateSysItem('disconnects', d.id, 'aic', e.target.value)} className="p-1 text-xs border rounded"><option>10k</option><option>22k</option><option>35k</option><option>65k</option></select></div>
                                                      <div className="flex flex-col"><label className="text-[10px] font-bold uppercase text-gray-500">Location</label><select value={d.location} onChange={e=>updateSysItem('disconnects', d.id, 'location', e.target.value)} className="p-1 text-xs border rounded"><option>Indoor</option><option>Outdoor</option></select></div>
                                                      <div className="flex flex-col"><label className="text-[10px] font-bold uppercase text-gray-500">Equip Label</label><select value={d.manufacturer} onChange={e=>updateSysItem('disconnects', d.id, 'manufacturer', e.target.value)} className="p-1 text-xs border rounded w-32">{PANEL_MANUFACTURERS.map(m=><option key={m} value={m}>{m}</option>)}</select></div>
                                                      <button onClick={() => removeSysItem('disconnects', d.id)} className="ml-auto text-red-500 hover:bg-red-50 p-2 rounded"><Trash2 size={16}/></button>
                                                  </div>
                                              ))}
                                          </div>
                                      )}
                                  </div>

                                  {/* Main Panels & Sub Panels */}
                                  {['mainPanels', 'subPanels'].map(sysType => (
                                      <div key={sysType} className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                                          <div onClick={() => toggleSysItem(sysType)} className="w-full flex justify-between items-center p-4 bg-gray-50 hover:bg-gray-100 transition border-b border-gray-100 cursor-pointer"><h3 className="font-bold text-lg text-slate-800 capitalize">{sysType.replace(/([A-Z])/g, ' $1').trim()}</h3><div className="flex items-center gap-3"><button onClick={(e) => { e.stopPropagation(); addSysItem(sysType, { size: '42', surge: 'Installed', circuits: [] }); }} className="text-xs bg-blue-600 text-white px-2 py-1 rounded font-bold">+ Add</button>{expandedSysItems[sysType] ? <ChevronUp size={20}/> : <ChevronDown size={20}/>}</div></div>
                                          {expandedSysItems[sysType] && (
                                              <div className="p-4 space-y-4">
                                                  {systemHealth[sysType].map(p => (
                                                      <div key={p.id} className="border border-slate-200 rounded p-3 bg-white">
                                                          <div className="flex flex-wrap gap-3 mb-3 border-b border-slate-100 pb-2 items-center">
                                                              <span className="font-bold text-sm">Panel {p.id.toString().slice(-4)}</span>
                                                              <div className="flex flex-col"><label className="text-[10px] font-bold text-gray-500">Size</label><select value={p.size} onChange={e=>updateSysItem(sysType, p.id, 'size', e.target.value)} className="p-1 text-xs border rounded">{CIRCUIT_SIZES.map(s => <option key={s} value={s}>{s} Ckt</option>)}</select></div>
                                                              <div className="flex flex-col"><label className="text-[10px] font-bold text-gray-500">Main Brk</label><select value={p.mainBreaker} onChange={e=>updateSysItem(sysType, p.id, 'mainBreaker', e.target.value)} className="p-1 text-xs border rounded">{MAIN_BREAKER_SIZES.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
                                                              <div className="flex flex-col"><label className="text-[10px] font-bold text-gray-500">Bus Rating</label><select value={p.ampacity} onChange={e=>updateSysItem(sysType, p.id, 'ampacity', e.target.value)} className="p-1 text-xs border rounded">{AMPACITY_SIZES.map(s => <option key={s} value={s}>{s}A</option>)}</select></div>
                                                              <div className="flex flex-col"><label className="text-[10px] font-bold text-gray-500">Main Lugs Tq</label><select value={p.torqueMainLugs} onChange={e=>updateSysItem(sysType, p.id, 'torqueMainLugs', e.target.value)} className="p-1 text-xs border rounded w-28">{TORQUE_VALUES.map(t=><option key={t} value={t}>{t}</option>)}</select></div>
                                                              <div className="flex flex-col"><label className="text-[10px] font-bold text-gray-500">Main Neu Tq</label><select value={p.torqueNeutral} onChange={e=>updateSysItem(sysType, p.id, 'torqueNeutral', e.target.value)} className="p-1 text-xs border rounded w-28">{TORQUE_VALUES.map(t=><option key={t} value={t}>{t}</option>)}</select></div>
                                                              <div className="flex flex-col"><label className="text-[10px] font-bold text-gray-500">Neu Bar Tq</label><select value={p.torqueNeutralBar} onChange={e=>updateSysItem(sysType, p.id, 'torqueNeutralBar', e.target.value)} className="p-1 text-xs border rounded w-28">{TORQUE_VALUES.map(t=><option key={t} value={t}>{t}</option>)}</select></div>
                                                              <div className="flex flex-col"><label className="text-[10px] font-bold text-gray-500">Gnd Bar Tq</label><select value={p.torqueGroundBar} onChange={e=>updateSysItem(sysType, p.id, 'torqueGroundBar', e.target.value)} className="p-1 text-xs border rounded w-28">{TORQUE_VALUES.map(t=><option key={t} value={t}>{t}</option>)}</select></div>
                                                              <div className="flex flex-col"><label className="text-[10px] font-bold text-gray-500">Main Brk Tq</label><select value={p.torqueMainBreaker} onChange={e=>updateSysItem(sysType, p.id, 'torqueMainBreaker', e.target.value)} className="p-1 text-xs border rounded w-28">{TORQUE_VALUES.map(t=><option key={t} value={t}>{t}</option>)}</select></div>
                                                              <div className="flex flex-col"><label className="text-[10px] font-bold text-gray-500">Equip Label</label><select value={p.manufacturer} onChange={e=>updateSysItem(sysType, p.id, 'manufacturer', e.target.value)} className="p-1 text-xs border rounded w-32">{PANEL_MANUFACTURERS.map(m=><option key={m} value={m}>{m}</option>)}</select></div>
                                                              <button onClick={() => removeSysItem(sysType, p.id)} className="ml-auto text-red-500 hover:text-red-700"><Trash2 size={16}/></button>
                                                          </div>
                                                          <div className="bg-slate-50 p-2 rounded h-40 overflow-auto border border-slate-100">
                                                              <table className="w-full min-w-[480px] text-xs">
                                                                  <thead><tr><th>#</th><th>Name</th><th>Amps</th><th>Type</th><th>Torque</th></tr></thead>
                                                                  <tbody>
                                                                      {Array.from({length: parseInt(p.size)}).map((_, i) => (
                                                                          <tr key={i}>
                                                                              <td className="p-1 font-bold">{i+1}</td>
                                                                              <td className="p-1"><input className="w-full bg-transparent border-b border-transparent focus:border-blue-500 outline-none" placeholder="Spare" value={p.circuits?.[i+1]?.name||''} onChange={e=>updateCircuit(sysType, p.id, i+1, 'name', e.target.value)}/></td>
                                                                              <td className="p-1"><select className="bg-transparent w-full outline-none" value={p.circuits?.[i+1]?.amps||''} onChange={e=>updateCircuit(sysType, p.id, i+1, 'amps', e.target.value)}><option value="" disabled>Select</option>{BREAKER_AMPS.map(a => <option key={a} value={a}>{a}A</option>)}</select></td>
                                                                              <td className="p-1"><select className="bg-transparent w-full outline-none" value={p.circuits?.[i+1]?.type||'STD'} onChange={e=>updateCircuit(sysType, p.id, i+1, 'type', e.target.value)}><option>STD</option><option>AFCI</option><option>GFCI</option><option>COMBO</option></select></td>
                                                                              <td className="p-1"><select className="bg-transparent w-full outline-none" value={p.circuits?.[i+1]?.torque||'Not checked'} onChange={e=>updateCircuit(sysType, p.id, i+1, 'torque', e.target.value)}>{TORQUE_VALUES.map(t=><option key={t} value={t}>{t}</option>)}</select></td>
                                                                          </tr>
                                                                      ))}
                                                                  </tbody>
                                                              </table>
                                                          </div>
                                                      </div>
                                                  ))}
                                              </div>
                                          )}
                                      </div>
                                  ))}

                                  {/* 60A Disconnects */}
                                  <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                                      <div onClick={() => toggleSysItem('disconnects60')} className="w-full flex justify-between items-center p-4 bg-gray-50 hover:bg-gray-100 transition border-b border-gray-100 cursor-pointer"><h3 className="font-bold text-lg text-slate-800">60 Amp Disconnects</h3><div className="flex items-center gap-3"><button onClick={(e) => { e.stopPropagation(); addSysItem('disconnects60', { name: '', loc: 'Outdoor', mca: '', mop: '', wire: '', type: 'CU', torque: 'Not checked', fuse: 'Non-Fused' }); }} className="text-xs bg-blue-600 text-white px-2 py-1 rounded font-bold">+ Add</button>{expandedSysItems['disconnects60'] ? <ChevronUp size={20}/> : <ChevronDown size={20}/>}</div></div>
                                      {expandedSysItems['disconnects60'] && (
                                          <div className="p-4 grid gap-3">
                                              {systemHealth.disconnects60.map(d => (
                                                  <div key={d.id} className="flex flex-wrap gap-3 items-end bg-slate-50 p-3 rounded border border-slate-200 text-xs">
                                                      <div className="flex flex-col w-32"><label className="font-bold text-gray-500">Name</label><input className="p-1 border rounded" value={d.name} onChange={e=>updateSysItem('disconnects60', d.id, 'name', e.target.value)} placeholder="A/C Unit 1"/></div>
                                                      <div className="flex flex-col w-20"><label className="font-bold text-gray-500">Loc</label><select className="p-1 border rounded" value={d.loc} onChange={e=>updateSysItem('disconnects60', d.id, 'loc', e.target.value)}><option>Outdoor</option><option>Indoor</option></select></div>
                                                      <div className="flex flex-col w-16"><label className="font-bold text-gray-500">MCA</label><input className="p-1 border rounded" value={d.mca} onChange={e=>updateSysItem('disconnects60', d.id, 'mca', e.target.value)} placeholder="0"/></div>
                                                      <div className="flex flex-col w-16"><label className="font-bold text-gray-500">MOP</label><input className="p-1 border rounded" value={d.mop} onChange={e=>updateSysItem('disconnects60', d.id, 'mop', e.target.value)} placeholder="0"/></div>
                                                      <div className="flex flex-col w-16"><label className="font-bold text-gray-500">Wire</label><input className="p-1 border rounded" value={d.wire} onChange={e=>updateSysItem('disconnects60', d.id, 'wire', e.target.value)} placeholder="AWG"/></div>
                                                      <div className="flex flex-col w-16"><label className="font-bold text-gray-500">Type</label><select className="p-1 border rounded" value={d.type} onChange={e=>updateSysItem('disconnects60', d.id, 'type', e.target.value)}><option>CU</option><option>AL</option></select></div>
                                                      <div className="flex flex-col w-28"><label className="font-bold text-gray-500">Torque</label><select className="p-1 border rounded" value={d.torque} onChange={e=>updateSysItem('disconnects60', d.id, 'torque', e.target.value)}>{TORQUE_VALUES.map(t=><option key={t} value={t}>{t}</option>)}</select></div>
                                                      <div className="flex flex-col w-24"><label className="font-bold text-gray-500">Fuse</label><select className="p-1 border rounded" value={d.fuse} onChange={e=>updateSysItem('disconnects60', d.id, 'fuse', e.target.value)}><option>Non-Fused</option><option>Fused</option></select></div>
                                                      <div className="flex flex-col"><label className="font-bold text-gray-500">Equip Label</label><select value={d.manufacturer} onChange={e=>updateSysItem('disconnects60', d.id, 'manufacturer', e.target.value)} className="p-1 border rounded w-32">{PANEL_MANUFACTURERS.map(m=><option key={m} value={m}>{m}</option>)}</select></div>
                                                      <button onClick={() => removeSysItem('disconnects60', d.id)} className="mb-1 text-red-500 hover:text-red-700"><Trash2 size={16}/></button>
                                                  </div>
                                              ))}
                                          </div>
                                      )}
                                  </div>
                              </div>
                          )}
                          {maintenanceTab === 'equipment' && (
                              <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                                  <div className="p-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center"><h3 className="font-bold text-slate-700">Equipment Inventory</h3><button onClick={addEquipment} className="flex items-center gap-1 bg-green-600 text-white px-3 py-1.5 rounded text-sm font-bold hover:bg-green-700 transition"><Plus size={16}/> Add Item</button></div>
                                  <div className="overflow-x-auto"><table className="w-full text-sm text-left"><thead className="text-xs text-gray-500 uppercase bg-gray-100"><tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Volts</th><th className="px-4 py-3">Amps</th><th className="px-4 py-3 text-right">Action</th></tr></thead><tbody className="divide-y divide-gray-100">{equipmentLog.map(item => (<tr key={item.id} className="hover:bg-gray-50"><td className="px-4 py-2"><input value={item.name} onChange={e => updateEquipment(item.id, 'name', e.target.value)} placeholder="Name" className="w-full bg-transparent outline-none"/></td><td className="px-4 py-2"><select value={item.volts} onChange={e => updateEquipment(item.id, 'volts', e.target.value)} className="bg-transparent outline-none"><option>120V</option><option>208V</option><option>240V</option></select></td><td className="px-4 py-2"><input value={item.amps} onChange={e => updateEquipment(item.id, 'amps', e.target.value)} placeholder="0" className="w-16 bg-transparent outline-none"/></td><td className="px-4 py-2 text-right"><button onClick={() => removeEquipment(item.id)} className="text-red-400 hover:text-red-600"><Trash2 size={16}/></button></td></tr>))}</tbody></table></div>
                              </div>
                          )}
                          {maintenanceTab === 'bulbs' && (
                              <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                                  <div className="p-4 bg-yellow-50 border-b border-yellow-200"><h3 className="font-bold text-yellow-800 flex items-center gap-2"><ShoppingCart size={18}/> Consolidated Bulb Order</h3></div>
                                  <div className="overflow-x-auto"><table className="w-full text-sm text-left"><thead className="text-xs text-gray-500 uppercase bg-gray-100"><tr><th className="px-4 py-3">Spec</th><th className="px-4 py-3 text-center">Qty</th><th className="px-4 py-3">Locations</th></tr></thead><tbody className="divide-y divide-gray-100">{getBulbSummary().map((b, i) => (<tr key={i} className="hover:bg-gray-50"><td className="px-4 py-3 font-bold text-slate-700">{b.base}/{b.watts}W/{b.color}</td><td className="px-4 py-3 text-center text-lg font-bold bg-yellow-50">{b.count}</td><td className="px-4 py-3 text-xs text-gray-500">{b.locations.join(', ')}</td></tr>))}</tbody></table></div>
                              </div>
                          )}
                      </div>
                  </div>
              )}

              {/* --- INVENTORY VIEW (Simple) --- */}
              {operationsView === 'inventory' && (
                  <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                      <h2 className="text-2xl font-bold mb-4">Stock Inventory</h2>
                      <div className="grid gap-4">{inventory.map(i => <div key={i.id} className="flex justify-between p-4 bg-slate-50 rounded border border-slate-200"><span className="font-bold">{i.name}</span><span>Qty: {i.qty}</span></div>)}</div>
                  </div>
              )}
          </div>
      </div>
  );

  const renderPlanner = () => (
      <div className="flex flex-col sm:flex-row flex-1 overflow-hidden relative h-full">
        {/* Left Sidebar (Tools) */}
        <aside className="shrink-0 sm:w-16 bg-white border-b sm:border-b-0 sm:border-r border-gray-200 flex sm:flex-col items-center px-3 py-2 sm:px-0 sm:py-4 gap-2 sm:gap-4 z-20 shadow-sm">
          <button onClick={() => { setTool('select'); setSelectedSymbol(null); }} className={`p-3 rounded-xl transition ${tool === 'select' ? 'bg-blue-100 text-blue-600 shadow-inner' : 'hover:bg-gray-100 text-gray-500'}`} title="Select"><MousePointer size={24} /></button>
          <button onClick={() => { setTool('wall'); setSelectedSymbol(null); }} className={`p-3 rounded-xl transition ${tool === 'wall' ? 'bg-blue-100 text-blue-600 shadow-inner' : 'hover:bg-gray-100 text-gray-500'}`} title="Draw Wall"><Square size={24} /></button>
          <button onClick={() => { setTool('wire'); setSelectedSymbol(null); }} className={`p-3 rounded-xl transition ${tool === 'wire' ? 'bg-blue-100 text-blue-600 shadow-inner' : 'hover:bg-gray-100 text-gray-500'}`} title="Draw Wire"><Cable size={24} /></button>
          <div className="w-px h-8 sm:w-8 sm:h-px bg-gray-200 sm:my-2"></div>
          {selectedElementId && (
            <div className="flex sm:flex-col gap-2">
               <button onClick={() => {}} className="p-3 bg-gray-50 text-gray-700 hover:bg-gray-200 rounded-xl" title="Rotate"><RotateCw size={20} /></button>
               <button onClick={() => {}} className="p-3 bg-red-50 text-red-600 hover:bg-red-100 rounded-xl" title="Delete"><Trash2 size={20} /></button>
            </div>
          )}
        </aside>

        {/* Canvas */}
        <main className="flex-1 min-h-0 min-w-0 relative bg-gray-100 overflow-hidden cursor-crosshair" ref={containerRef}>
            <Ruler position="top" pan={pan} scale={scale} size={canvasSize} />
            <Ruler position="bottom" pan={pan} scale={scale} size={canvasSize} />
            <Ruler position="left" pan={pan} scale={scale} size={canvasSize} />
            <Ruler position="right" pan={pan} scale={scale} size={canvasSize} />
            <div className="absolute top-0 left-0 w-6 h-6 bg-white border-b border-r border-gray-200 z-20"></div>
            <div className="absolute top-8 left-8 bg-black/50 text-white px-3 py-1 rounded-full text-xs font-bold pointer-events-none z-10 backdrop-blur-sm">{FLOORS.find(f => f.id === activeFloor)?.label}</div>

            <svg 
                ref={canvasRef}
                width="100%" height="100%" 
                onPointerDown={handleStart} onPointerMove={handleMove} onPointerUp={handleEnd} onPointerCancel={handleEnd}
                className={`w-full h-full touch-none ${isPanning ? 'cursor-grab active:cursor-grabbing' : ''}`}
            >
                <pattern id="grid" width={GRID_SIZE * scale} height={GRID_SIZE * scale} patternUnits="userSpaceOnUse">
                    <path d={`M ${GRID_SIZE * scale} 0 L 0 0 0 ${GRID_SIZE * scale}`} fill="none" stroke="#E5E7EB" strokeWidth="1"/>
                </pattern>
                <rect width="100%" height="100%" fill="url(#grid)" />
                <g transform={`translate(${pan.x},${pan.y}) scale(${scale})`}>
                    <rect x={0} y={0} width={SHEET_WIDTH * PIXELS_PER_FOOT} height={SHEET_HEIGHT * PIXELS_PER_FOOT} fill="none" stroke="#EF4444" strokeWidth={2 / scale} strokeDasharray="20,10" opacity={0.3} />
                    {floorData[activeFloor].filter(e => e.type === 'wall').map(w => <line key={w.id} x1={w.x1} y1={w.y1} x2={w.x2} y2={w.y2} stroke="#374151" strokeWidth={w.width} strokeLinecap="square" className={selectedElementId === w.id ? "opacity-60" : ""} />)}
                    {floorData[activeFloor].filter(e => e.type === 'wire').map(w => <line key={w.id} x1={w.x1} y1={w.y1} x2={w.x2} y2={w.y2} stroke={w.wireType.color} strokeWidth={w.wireType.width} strokeDasharray={w.wireType.dashed ? "8,4" : "none"} strokeLinecap="round" />)}
                    {drawingWall && <line x1={drawingWall.x1} y1={drawingWall.y1} x2={drawingWall.x2} y2={drawingWall.y2} stroke="#374151" strokeWidth={6} opacity="0.5" />}
                    {drawingWire && <line x1={drawingWire.x1} y1={drawingWire.y1} x2={drawingWire.x2} y2={drawingWire.y2} stroke={drawingWire.wireType.color} strokeWidth={drawingWire.wireType.width} opacity="0.6" />}
                    {floorData[activeFloor].filter(e => e.type === 'device').map(d => (
                        <g key={d.id} transform={`translate(${d.x},${d.y}) rotate(${d.rotation})`}>
                            {selectedElementId === d.id && <circle r="24" fill="none" stroke="#3B82F6" strokeWidth="2" strokeDasharray="4,2" />}
                            {d.shape === 'circle' ? <circle r={d.width/2} fill="white" stroke={d.color} strokeWidth="2" /> : <rect x={-d.width/2} y={-d.height/2} width={d.width} height={d.height} fill="white" stroke={d.color} strokeWidth="2" rx="2" />}
                            <text y="3" textAnchor="middle" fontSize="9" fontWeight="bold" fill={d.color} style={{pointerEvents:'none'}}>{d.icon}</text>
                        </g>
                    ))}
                </g>
            </svg>
            
            <div className="absolute bottom-0 left-0 right-0 h-8 bg-white border-t border-gray-200 flex items-center px-4 justify-between text-xs text-gray-500 z-20">
                <span className="truncate">Drag empty space to Pan. Use toolbar to draw.</span>
                <div className="shrink-0 flex items-center gap-2 pl-2">
                    <button onClick={() => setScale(s => Math.max(0.2, s - 0.1))}><ZoomOut size={14} /></button>
                    <span>{Math.round(scale * 100)}%</span>
                    <button onClick={() => setScale(s => Math.min(3, s + 0.1))}><ZoomIn size={14} /></button>
                </div>
            </div>
        </main>

        <div className="shrink-0 sm:w-64 bg-white border-t sm:border-t-0 sm:border-l border-slate-200 p-2 sm:p-4 overflow-x-auto sm:overflow-y-auto">
            <h3 className="hidden sm:block font-bold text-xs text-slate-500 mb-2 uppercase">Library</h3>
            <div className="flex sm:grid sm:grid-cols-3 gap-2">
                {SYMBOLS.map(sym => (
                    <button key={sym.id} onClick={() => { setTool('device'); setSelectedSymbol(sym); }} className={`shrink-0 w-16 sm:w-auto flex flex-col items-center gap-1 p-2 rounded border border-transparent hover:border-blue-200 hover:bg-blue-50 transition ${tool === 'device' && selectedSymbol?.id === sym.id ? 'bg-blue-50 border-blue-300' : ''}`}>
                        <div className="w-8 h-8 flex items-center justify-center rounded bg-white border border-gray-100 shadow-sm text-xs font-bold" style={{ color: sym.color }}>{sym.icon}</div>
                        <span className="text-[9px] text-gray-500 truncate w-full text-center">{sym.label}</span>
                    </button>
                ))}
            </div>
        </div>
      </div>
  );

  return (
    <div className="flex flex-col h-dvh bg-slate-50 text-black font-sans overflow-hidden" style={{ colorScheme: 'light' }}>
      {notification && <Toast message={notification} onClose={() => setNotification(null)} />}

      {/* CLIENT MANAGER MODAL */}
      {isClientManagerOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
              <div className="bg-white w-full max-w-lg max-h-full overflow-y-auto rounded-xl shadow-2xl p-4 sm:p-6">
                  <div className="flex justify-between items-center mb-6">
                      <h2 className="text-xl font-bold text-slate-800">Client Manager</h2>
                      <button onClick={() => setIsClientManagerOpen(false)} className="hover:bg-slate-100 p-2 rounded-full"><X size={20}/></button>
                  </div>
                  
                  <div className="bg-slate-50 p-4 rounded-lg mb-6 border border-slate-200">
                      <h3 className="text-xs font-bold text-slate-500 uppercase mb-3">Add New Client</h3>
                      <div className="grid grid-cols-1 gap-3">
                          <input className="p-2 border rounded text-sm" placeholder="Full Name" value={newClientData.name} onChange={e => setNewClientData({...newClientData, name: e.target.value})}/>
                          <input className="p-2 border rounded text-sm" placeholder="Address" value={newClientData.address} onChange={e => setNewClientData({...newClientData, address: e.target.value})}/>
                          <div className="flex gap-3">
                              <input className="flex-1 min-w-0 p-2 border rounded text-sm" placeholder="Email" value={newClientData.email} onChange={e => setNewClientData({...newClientData, email: e.target.value})}/>
                              <input className="flex-1 min-w-0 p-2 border rounded text-sm" placeholder="Phone" value={newClientData.phone} onChange={e => setNewClientData({...newClientData, phone: e.target.value})}/>
                          </div>
                          <button onClick={handleSaveClient} className="bg-blue-600 text-white py-2 rounded font-bold hover:bg-blue-700 flex items-center justify-center gap-2"><UserPlus size={16}/> Save Client</button>
                      </div>
                  </div>

                  <div className="max-h-60 overflow-y-auto">
                      <h3 className="text-xs font-bold text-slate-500 uppercase mb-2">Existing Clients</h3>
                      {clients.map(client => (
                          <div key={client.id} className="flex justify-between items-center p-3 hover:bg-slate-50 border-b border-slate-100 last:border-0">
                              <div>
                                  <div className="font-bold text-sm text-slate-800">{client.name}</div>
                                  <div className="text-xs text-slate-500">{client.address}</div>
                              </div>
                              <button onClick={() => handleDeleteClient(client.id)} className="text-red-400 hover:text-red-600 p-2"><Trash2 size={16}/></button>
                          </div>
                      ))}
                  </div>
              </div>
          </div>
      )}

      {/* GLOBAL HEADER */}
      <header className="h-16 bg-slate-900 text-white flex items-center justify-between px-4 shadow-md z-30 shrink-0">
        <div className="flex items-center gap-3">
          <div className="bg-yellow-500 p-2 rounded text-slate-900 font-bold hidden sm:block">SB</div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setCurrentView('dashboard')}>
              <span className="font-bold text-lg">Sparkswerks Business</span>
            </div>
            <span className="text-[10px] text-slate-400">Suite v4.0 · {storageAvailable ? 'Saved on this device' : 'Not saving: browser storage is off'}</span>
          </div>
        </div>

        {/* CENTRAL NAV TABS */}
        <div className="hidden md:flex bg-slate-800 rounded-lg p-1 gap-1">
            <button onClick={() => setCurrentView('dashboard')} className={`px-4 py-1.5 rounded text-xs font-bold transition ${currentView === 'dashboard' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-white'}`}>Hub</button>
            <button onClick={() => setCurrentView('planner')} className={`px-4 py-1.5 rounded text-xs font-bold transition ${currentView === 'planner' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}>Planner</button>
            <button onClick={() => setCurrentView('financials')} className={`px-4 py-1.5 rounded text-xs font-bold transition ${currentView === 'financials' ? 'bg-green-600 text-white' : 'text-slate-400 hover:text-white'}`}>Financials</button>
            <button onClick={() => setCurrentView('operations')} className={`px-4 py-1.5 rounded text-xs font-bold transition ${currentView === 'operations' ? 'bg-orange-600 text-white' : 'text-slate-400 hover:text-white'}`}>Operations</button>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={() => setIsClientManagerOpen(true)} className="flex items-center gap-2 px-3 py-2 bg-yellow-500 hover:bg-yellow-400 text-slate-900 rounded text-sm font-bold shadow-sm transition"><Users size={16}/> <span className="hidden sm:inline">Clients</span></button>
        </div>
      </header>

      {/* VIEW ROUTER */}
      <div className="flex-1 overflow-hidden relative">
          {currentView === 'dashboard' && renderDashboard()}
          {currentView === 'planner' && renderPlanner()}
          {currentView === 'financials' && renderFinancials()}
          {currentView === 'operations' && renderOperations()}
      </div>

      {/* PHONE NAVIGATION */}
      <nav className="md:hidden shrink-0 grid grid-cols-4 bg-slate-900 border-t border-slate-800 z-30" aria-label="Main">
          {NAV_ITEMS.map(({ id, label, Icon }) => (
              <button key={id} onClick={() => setCurrentView(id)} aria-current={currentView === id ? 'page' : undefined} className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-bold transition ${currentView === id ? 'text-yellow-400' : 'text-slate-400'}`}>
                  <Icon size={20}/>{label}
              </button>
          ))}
      </nav>
      <style>{`.font-script { font-family: 'Brush Script MT', cursive; }`}</style>
    </div>
  );
}