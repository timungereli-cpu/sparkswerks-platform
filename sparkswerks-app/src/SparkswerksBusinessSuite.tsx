import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { 
  Trash2, Save, Upload, MousePointer, Square, RotateCw, Undo, Redo, 
  Sparkles, Moon, X, MessageSquare, Loader2, ShieldCheck, Mail, Edit3, Send, 
  Terminal, Zap, FileText, TrendingUp, FileCheck, ListTodo, Lightbulb, 
  Tag, Activity, Cable, ClipboardList, Leaf, BookOpen, Power, Box, 
  Scale, Wrench, Hammer, ClipboardCheck, DollarSign, MessageCircle, 
  Grid, ZoomIn, ZoomOut, Library, ChevronDown, ChevronRight, Sun, Wifi,
  FilePlus, Share2, Book, Globe, HardHat, CalendarClock, Layers, CheckSquare, 
  Plus, ShoppingCart, LampCeiling, Lamp, StickyNote, AlertTriangle, ChevronUp, 
  CheckCircle2, CircuitBoard, Smartphone, Home, Briefcase, FileSignature, Settings,
  PenTool, CreditCard, PieChart, Users, ArrowRight, UserPlus, Pencil, Camera
} from 'lucide-react';
import { storageAvailable, usePersistentState } from './lib/storage.js';
import { AccountButton, useAuth } from './auth/AuthGate.jsx';
import logoUrl from './logo.png';
import { toggleTheme, useTheme } from './lib/theme.js';
import { dismissSyncProblem, sharedOn, useSharedState, useSyncStatus } from './lib/shared.js';
import { appList } from './lib/lists.js';
import { DEFAULT_COMPANY, calcTotals, contractorOf, money, todayISO, uid, normalizeClients, normalizeEstimates, normalizeInvoices, normalizeItems, salesSummary } from './lib/finance.js';
import FinancialsView from './financials/FinancialsView.jsx';
import DocumentsHost from './files/DocumentsHost.jsx';
import InspectionBar from './inspections/InspectionBar.jsx';
import InspectionReport from './inspections/InspectionReport.jsx';
import { blankInspection, copyForward, initialInspectionLog, inspectionsFor, latestInspection, normalizeInspectionLog } from './inspections/inspections.js';
import SymbolEditor from './planner/SymbolEditor.jsx';
import SymbolLibrary from './planner/SymbolLibrary.jsx';
import { DEFAULT_SYMBOLS, SymbolGlyph, deviceFromSymbol, hitRadius, normalizeSymbols } from './planner/symbols.jsx';
import PlannerBar, { PlanDetails, PlanLegend } from './planner/PlannerBar.jsx';
import { BlueprintPanel, BlueprintUpload, ScaleWindow } from './planner/Blueprint.jsx';
import { blueprintUrlNow, calibrate, forgetBlueprint, storeBlueprint, useBlueprintUrl } from './planner/blueprint.js';
import { FLOORS, MARK, blueprintBox, elementColor, elementsOf, initialPlans, markCounts, markOf, newPlan, normalizePlans, placeBlueprint, plansFor } from './planner/plans.js';
import { addDocuments, documentsFor, requestUpload, viewDocument } from './lib/documents.js';
import { ConfirmDialog, MoneyTile } from './financials/ui.jsx';
import PhotoStrip, { PhotoHost } from './photos/Photos.jsx';
import Assistant from './assistant/Assistant.jsx';
import { addPhotos, addedMessage, photoCount, photoUrl, photosFor, pruneRoomPhotos, removePhotosFor, roomOwner, usePhotos, viewPhoto, worksheetOwner } from './lib/photos.js';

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

const DEVICE_COLORS = appList('colors', ["White", "Lt Almond", "Ivory", "Brown", "Black"]);
const LUTRON_TYPES = appList('switchModels', ["Lutron 153p", "Lutron 253p", "Lutron Maestro Rotary", "Caseta Non-Dim", "Caseta Dimmable", "Pico Non-Dim", "Pico Dimmable"]);
const CIRCUIT_SIZES = appList('circuitSizes', ["8", "12", "16", "20", "24", "30", "32", "40", "42", "44", "60"]);
const MAIN_BREAKER_SIZES = appList('mainBreakerSizes', ["N/A", "60", "100", "125", "150", "200", "225", "400", "600", "800", "1000", "1200", "1600"]);
const AMPACITY_SIZES = appList('busRatings', ["100", "125", "200", "225", "400", "600", "800", "1000", "1200"]);
const TORQUE_VALUES = appList('torque', [
  "Not checked", "Verified", "See Mfg Spec",
  "20 in-lbs", "25 in-lbs", "30 in-lbs", "35 in-lbs", "40 in-lbs", "45 in-lbs", "50 in-lbs",
  "75 in-lbs", "100 in-lbs", "110 in-lbs", "120 in-lbs", "135 in-lbs", "150 in-lbs",
  "200 in-lbs", "250 in-lbs", "275 in-lbs", "325 in-lbs", "375 in-lbs", "500 in-lbs"
]);
const BREAKER_AMPS = appList('breakerSizes', ["15", "20", "25", "30", "35", "40", "45", "50", "60", "70", "80", "90", "100", "125"]);
const PANEL_MANUFACTURERS = appList('panelBrands', [
  "Square D Hom", "Square D QO", "Eaton BR", "Eaton CH", "Siemens", 
  "General Electric", "ABB", "Challenger BR", "Bryant BR", "Murray BR", 
  "Square D QOB", "General Electric THQB", "Eaton BAB/GHB", "Siemens B type", "Square D I-Line"
]);
const NO_ITEMS = [];
const NO_HEALTH = { disconnects: [], mainPanels: [], subPanels: [], disconnects60: [], acPanels: [], poolPanels: [] };
const FIXTURE_TYPES = appList('fixtureTypes', ['3" Recess', '4" Recess', '6" Recess', 'Eyeball', 'Specialty', 'Lamp']);
const BREAKER_TYPES = appList('breakerTypes', ['STD', 'AFCI', 'GFCI', 'COMBO']);
const DISCONNECT_AMPS = appList('disconnectAmps', ['100', '200', '400', '600']);
const AIC_RATINGS = appList('aicRatings', ['10k', '22k', '35k', '65k']);
const EQUIPMENT_VOLTS = appList('equipmentVolts', ['120V', '208V', '240V']);
// A select's choices, plus the saved value if it has since been removed from the list.
const withSaved = (list, value) => (value !== undefined && value !== null && value !== '' && !list.map(String).includes(String(value)) ? [value, ...list] : list);

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Hub', Icon: Home },
  { id: 'planner', label: 'Planner', Icon: PenTool },
  { id: 'financials', label: 'Financials', Icon: DollarSign },
  { id: 'operations', label: 'Operations', Icon: ClipboardCheck },
];

const Ruler = ({ position, pan, scale, size }) => {
  if (!size.width) return null;
  // Zoomed out, label every 10, 25, 50 or 100 feet so the numbers do not run together.
  const footPx = PIXELS_PER_FOOT * scale;
  const majorTick = [5, 10, 25, 50, 100].find(n => n * footPx >= 34) || 100;
  const minorTick = footPx >= 5 ? 1 : majorTick >= 25 ? 5 : majorTick; 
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
  <div className="no-print fixed top-4 left-1/2 -translate-x-1/2 bg-slate-800 text-white px-6 py-3 rounded-lg shadow-xl z-[100] animate-in slide-in-from-top fade-in flex items-center gap-3 w-max max-w-[92vw]">
    <CheckCircle2 className="text-green-400" size={20} />
    <span className="font-medium text-sm">{message}</span>
    <button onClick={onClose} className="ml-2 hover:bg-slate-700 p-1 rounded-full"><X size={14}/></button>
  </div>
);

// --- MAIN APPLICATION ---

export default function SparkswerksBusinessSuite() {
  // Navigation State
  // The Settings add-on calls this after it edits a list, so open screens pick up the change.
  const [, forceRefresh] = useState(0);
  // A request from the worksheets add-on for the invoice screen: bill a worksheet, or open an invoice.
  const [incoming, setIncoming] = useState(null);
  const [currentView, setCurrentView] = useState('dashboard'); // dashboard, planner, financials, operations
  const [operationsView, setOperationsView] = useState('contracts'); // contracts, inspections, inventory
  const [financialView, setFinancialView] = useState('estimates'); // clients, estimates, invoices, items, bookkeeping
  const [notification, setNotification] = useState(null);
  // Sign-in is off in the preview; there everyone may edit the price list.
  const auth = useAuth();
  const canEditItems = !auth || auth.member.role === 'admin';
  const sync = useSyncStatus();
  const theme = useTheme();
  useEffect(() => { if (sync.problem) { setNotification(sync.problem); dismissSyncProblem(); } }, [sync.problem]);
  
  // Project State (Shared)
  const [projectName, setProjectName] = useState('New Project');
  
  // DATA STATE
  const [clients, setClients] = useSharedState('clients', INITIAL_CLIENTS, normalizeClients);
  const [contractClientId, setContractClientId] = usePersistentState('contractClientId', null);
  const contractClient = clients.find(c => String(c.id) === String(contractClientId)) || clients[0];
  const [serviceItems, setServiceItems] = useSharedState('serviceItems', [], normalizeItems);
  const [company, setCompany] = usePersistentState('company', DEFAULT_COMPANY, (c) => (c.name === 'Sparkswerks Electric LLC' ? { ...c, name: DEFAULT_COMPANY.name } : c));
  const [contractClauses, setContractClauses] = usePersistentState('contractClauses', INITIAL_CONTRACT_CLAUSES);
  
  // Planner State
  // Every plan, each linked to a customer or contractor (see src/planner/plans.js).
  const [plans, setPlans] = usePersistentState('plans', initialPlans, normalizePlans);
  const [planId, setPlanId] = usePersistentState('planId', null);
  const plan = plans.find(p => p.id === planId) || plans[0];
  const patchPlan = (fn) => setPlans(prev => prev.map(p => (p.id === plan.id ? fn(p) : p)));
  // The drawing code was written against one set of floors. These read and write the open plan.
  const floorData = plan.floors;
  const setFloorData = (next) => patchPlan(p => ({ ...p, floors: typeof next === 'function' ? next(p.floors) : next }));
  const [planForm, setPlanForm] = useState(null); // { plan } to edit, or { plan: null } for a new one
  const [blueprintUpload, setBlueprintUpload] = useState(null); // { replacing }
  const [showBlueprintPanel, setShowBlueprintPanel] = useState(false);
  const [calib, setCalib] = useState(null); // { p1, p2 }: the two points marked to set a blueprint's scale
  const [movingBlueprint, setMovingBlueprint] = useState(null); // { dx, dy } while the blueprint is dragged
  // The symbol library: the standard set to start with, then whatever the user changes or adds.
  const [symbols, setSymbols] = usePersistentState('plannerSymbols', DEFAULT_SYMBOLS, normalizeSymbols);
  const [symbolEditMode, setSymbolEditMode] = useState(false);
  const [symbolForm, setSymbolForm] = useState(null); // { symbol } to edit, or { symbol: null } for a new one
  const [confirmSymbolReset, setConfirmSymbolReset] = useState(false);
  const [dragging, setDragging] = useState(null); // { id, dx, dy } while a placed symbol is being moved
  const [activeFloor, setActiveFloor] = useState('main');
  const blueprint = plan.blueprints[activeFloor] || null;
  const blueprintSrc = useBlueprintUrl(blueprint?.fileId);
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
  const [estimates, setEstimates] = useSharedState('estimates', [], normalizeEstimates);
  const [invoices, setInvoices] = useSharedState('invoices', [], normalizeInvoices);
  const [bookkeepingEntries, setBookkeepingEntries] = usePersistentState('bookkeepingEntries', [
      { id: 1, date: '2025-01-02', desc: 'Home Depot - Materials', amount: -450.00, type: 'expense' },
      { id: 2, date: '2025-01-05', desc: 'Gas Station', amount: -65.00, type: 'expense' }
  ]);

  // Operations - Inspection/Audit State
  const [maintenanceTab, setMaintenanceTab] = useState('rooms');
  // Every inspection for every customer, each a dated record (see src/inspections/inspections.js).
  const [inspectionLog, setInspectionLog] = usePersistentState('inspectionLog', initialInspectionLog, normalizeInspectionLog);
  const [inspectionId, setInspectionId] = usePersistentState('inspectionId', null);
  const [showInspectionReport, setShowInspectionReport] = useState(false);
  const [showHelper, setShowHelper] = useState(false);
  usePhotos(); // redraw when a photo is added, so room badges stay current
  // A room photo goes with its room: when the room or its inspection is deleted, so are its photos.
  useEffect(() => {
    pruneRoomPhotos(new Set(inspectionLog.flatMap(r => r.rooms.map(room => roomOwner(r.id, room.id)))));
  }, [inspectionLog]);
  const inspection = inspectionId ? inspectionLog.find(r => r.id === inspectionId) || null : null;
  const inspectionClient = inspection ? clients.find(c => String(c.id) === inspection.clientKey) : undefined;
  const patchInspection = (fn) => setInspectionLog(prev => prev.map(r => (r.id === inspectionId ? fn(r) : r)));
  // The rest of this screen was written against three separate lists. These read and
  // write the open inspection, so that code works unchanged for whichever one is open.
  const setInspectionPart = (part) => (next) => patchInspection(r => ({ ...r, [part]: typeof next === 'function' ? next(r[part]) : next }));
  const roomList = inspection ? inspection.rooms : NO_ITEMS;
  const setRoomList = setInspectionPart('rooms');
  const systemHealth = inspection ? inspection.health : NO_HEALTH;
  const setSystemHealth = setInspectionPart('health');
  const equipmentLog = inspection ? inspection.equipment : NO_ITEMS;
  const setEquipmentLog = setInspectionPart('equipment');
  const [expandedRoomIds, setExpandedRoomIds] = useState({});
  const [expandedSysItems, setExpandedSysItems] = useState({});
  const openInspection = (id) => { setInspectionId(id); setExpandedRoomIds({}); setExpandedSysItems({}); setMaintenanceTab('rooms'); };
  // mode: 'open' opens the customer's latest or starts their first; 'copy' starts a new
  // one from their latest; 'blank' starts a new empty one.
  const startInspection = (clientId, mode = 'open') => {
    const key = String(clientId);
    const latest = latestInspection(inspectionLog, key);
    if (mode === 'open' && latest) return openInspection(latest.id);
    const record = mode === 'copy' && latest ? copyForward(latest, key) : { id: uid('insp'), clientKey: key, ...blankInspection() };
    setInspectionLog(prev => [...prev, record]);
    openInspection(record.id);
    if (latest) showToast(mode === 'copy' ? 'New inspection started from the latest one' : 'New blank inspection started');
    return undefined;
  };
  const assignInspection = (id, clientId) => {
    setInspectionLog(prev => prev.map(r => (r.id === id ? { ...r, clientKey: String(clientId) } : r)));
    showToast('Inspection assigned');
  };
  const deleteInspection = (id) => {
    setInspectionLog(prev => prev.filter(r => r.id !== id));
    if (inspectionId === id) setInspectionId(null);
    showToast('Inspection deleted');
  };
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

  // One timer at a time, so an earlier message's timer cannot hide a newer message early.
  const toastTimer = useRef(null);
  const showToast = (msg) => {
    setNotification(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setNotification(null), 3000);
  };

  const sales = salesSummary(estimates, invoices);
  const openFinancials = (section) => { setFinancialView(section); setCurrentView('financials'); };

  // --- PLANNER LOGIC ---
  useLayoutEffect(() => {
    const updateSize = () => { if(containerRef.current) { const { width, height } = containerRef.current.getBoundingClientRect(); setCanvasSize({ width, height }); } };
    if (currentView === 'planner') {
        updateSize();
        window.addEventListener('resize', updateSize);
        return () => window.removeEventListener('resize', updateSize);
    }
  }, [currentView]);

  useEffect(() => {
    if (currentView !== 'planner') return undefined;
    const onKey = (e) => {
      if (e.defaultPrevented || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable || document.querySelector('[role="dialog"]')) return;
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedElementId) { e.preventDefault(); deleteSelected(); }
      else if ((e.key === 'r' || e.key === 'R') && selectedElementId) rotateSelected();
      else if (e.key === 'Escape') { setSelectedElementId(null); setTool('select'); setSelectedSymbol(null); setCalib(null); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const updateElements = (newElementsOrFn) => {
    setFloorData(prev => {
      const currentEls = prev[activeFloor];
      const nextEls = typeof newElementsOrFn === 'function' ? newElementsOrFn(currentEls) : newElementsOrFn;
      return { ...prev, [activeFloor]: nextEls };
    });
  };

  const snapHalf = (v) => Math.round(v / (GRID_SIZE / 2)) * (GRID_SIZE / 2);
  // Distance from a point to a wall or wire, measured to the drawn length only.
  const distanceToSegment = (x, y, el) => {
    const vx = el.x2 - el.x1, vy = el.y2 - el.y1, len = vx * vx + vy * vy;
    const t = len ? Math.max(0, Math.min(1, ((x - el.x1) * vx + (y - el.y1) * vy) / len)) : 0;
    return Math.hypot(x - (el.x1 + t * vx), y - (el.y1 + t * vy));
  };
  const selectedElement = floorData[activeFloor].find(el => el.id === selectedElementId);
  const rotateSelected = () => { if (selectedElement?.type === 'device') updateElements(prev => prev.map(el => (el.id === selectedElementId ? { ...el, rotation: ((el.rotation || 0) + 45) % 360 } : el))); };
  const deleteSelected = () => { if (!selectedElementId) return; updateElements(prev => prev.filter(el => el.id !== selectedElementId)); setSelectedElementId(null); };
  // Black for what the plan showed originally, red for corrections and add-ons.
  const toggleMark = () => { if (selectedElementId) updateElements(prev => prev.map(el => (el.id === selectedElementId ? { ...el, mark: markOf(el) === 'change' ? 'original' : 'change' } : el))); };

  // --- PLANS AND BLUEPRINTS ---
  const resetPlannerTools = () => { setSelectedElementId(null); setTool('select'); setSelectedSymbol(null); setCalib(null); setDragging(null); setMovingBlueprint(null); };
  const selectPlan = (id) => { setPlanId(id); resetPlannerTools(); setShowBlueprintPanel(false); };
  const changeFloor = (floor) => { setActiveFloor(floor); resetPlannerTools(); };
  const setPlannerMode = (mode) => { setTool(mode); setSelectedSymbol(null); setSelectedElementId(null); setCalib(null); };
  const savePlanDetails = (details) => {
    if (planForm.plan) {
      patchPlan(p => ({ ...p, ...details }));
      showToast('Plan saved');
    } else {
      const created = newPlan(details);
      setPlans(prev => [...prev, created]);
      selectPlan(created.id);
      setActiveFloor('main');
      showToast('New plan started');
    }
    setPlanForm(null);
  };
  const deletePlan = () => {
    Object.values(plan.blueprints).forEach(b => forgetBlueprint(b.fileId));
    const rest = plans.filter(p => p.id !== plan.id);
    const next = rest.length ? rest : [newPlan({ name: 'Plan 1' })];
    setPlans(next);
    selectPlan(next[next.length - 1].id);
    setPlanForm(null);
    showToast('Plan deleted');
  };
  // From a customer's or contractor's record: their latest plan, or a new one for them.
  const openPlanFor = (clientId) => {
    const mine = plansFor(plans, clientId);
    if (mine.length) selectPlan(mine[mine.length - 1].id);
    else {
      const client = clients.find(c => String(c.id) === String(clientId));
      const created = newPlan({ name: `${client ? client.name : 'New'} plan`, clientId });
      setPlans(prev => [...prev, created]);
      selectPlan(created.id);
      showToast(`New plan started${client ? ` for ${client.name}` : ''}`);
    }
    setActiveFloor('main');
    setCurrentView('planner');
  };
  const patchBlueprint = (patch) => patchPlan(p => (p.blueprints[activeFloor] ? { ...p, blueprints: { ...p.blueprints, [activeFloor]: { ...p.blueprints[activeFloor], ...patch } } } : p));
  const fitView = (box) => {
    const cw = canvasSize.width || 800, ch = canvasSize.height || 600;
    // Leave room for the rulers and labels above and the status strip and tool hints below.
    const top = 60, room = Math.max(120, ch - top - 110);
    const k = Math.max(0.1, Math.min(3, Math.min((cw - 80) / box.w, room / box.h)));
    setScale(k);
    setPan({ x: (cw - box.w * k) / 2 - box.x * k, y: top + (room - box.h * k) / 2 - box.y * k });
  };
  const saveBlueprint = async ({ blob, w, h, name, page, floor, clientId, file, keepOriginal }) => {
    const fileId = uid('bp');
    const kept = await storeBlueprint(fileId, blob);
    const old = plan.blueprints[floor];
    // A revised sheet of the same shape takes the old one's place exactly.
    const sameShape = old && Math.abs(old.w / old.h - w / h) < 0.02;
    const place = sameShape ? { x: old.x, y: old.y, scale: (old.w * old.scale) / w } : placeBlueprint(w, h, PIXELS_PER_FOOT);
    const next = { fileId, name, page, w, h, ...place, opacity: old ? old.opacity : 0.6, hidden: false, scaled: sameShape ? old.scaled : false, addedAt: todayISO() };
    patchPlan(p => ({ ...p, clientId: clientId || '', blueprints: { ...p.blueprints, [floor]: next } }));
    if (old) forgetBlueprint(old.fileId);
    let filed = false;
    if (keepOriginal && clientId) {
      try {
        await addDocuments(clientId, [file], { category: 'Plans / drawings', note: `Blueprint for the plan “${plan.name}”, ${FLOORS.find(f => f.id === floor)?.label}.` });
        filed = true;
      } catch (err) { /* the plan picture is saved either way */ }
    }
    const client = clients.find(c => String(c.id) === String(clientId));
    setActiveFloor(floor);
    resetPlannerTools();
    setBlueprintUpload(null);
    setShowBlueprintPanel(true);
    fitView(blueprintBox(next));
    showToast(!kept ? 'Blueprint added for this session only: this device is out of storage space' : filed ? `Blueprint added and filed under ${client.name}` : 'Blueprint added to the plan');
  };
  const removeBlueprint = () => {
    if (!blueprint) return;
    forgetBlueprint(blueprint.fileId);
    patchPlan(p => { const rest = { ...p.blueprints }; delete rest[activeFloor]; return { ...p, blueprints: rest }; });
    setShowBlueprintPanel(false);
    resetPlannerTools();
    showToast('Blueprint removed. What you drew is still there.');
  };
  const applyScale = (feet) => {
    const result = blueprint && calib?.p2 ? calibrate(blueprint, calib.p1, calib.p2, feet, PIXELS_PER_FOOT) : null;
    if (result) { patchBlueprint({ ...result, scaled: true }); showToast('Blueprint scale set'); }
    setCalib(null);
    setTool('select');
  };

  // --- SYMBOL LIBRARY ---
  const symbolCategories = [...new Set(symbols.map(s => s.category))];
  const countPlaced = (id) => plans.reduce((n, p) => n + elementsOf(p).filter(el => el.type === 'device' && el.symbolId === id).length, 0);
  const saveSymbol = (sym, isNew) => {
    setSymbols(list => (isNew ? [...list, sym] : list.map(s => (s.id === sym.id ? sym : s))));
    // Symbols already on a plan follow the change.
    if (!isNew) setPlans(list => list.map(p => ({ ...p, floors: Object.fromEntries(Object.entries(p.floors).map(([floor, els]) => [floor, Array.isArray(els) ? els.map(el => (el.type === 'device' && el.symbolId === sym.id ? { ...el, ...deviceFromSymbol(sym) } : el)) : els])) })));
    if (selectedSymbol?.id === sym.id) setSelectedSymbol(sym);
    setSymbolForm(null);
    showToast(isNew ? 'Symbol added to the library' : 'Symbol saved');
  };
  const deleteSymbol = (sym) => {
    setSymbols(list => list.filter(s => s.id !== sym.id));
    if (selectedSymbol?.id === sym.id) { setSelectedSymbol(null); setTool('select'); }
    setSymbolForm(null);
    showToast('Symbol removed from the library');
  };
  const duplicateSymbol = (sym) => setSymbolForm({ symbol: null, seed: { ...sym, id: '', name: `${sym.name} copy`, standard: false } });
  const restoreStandardSymbols = () => {
    const missing = DEFAULT_SYMBOLS.filter(d => !symbols.some(s => s.id === d.id));
    if (missing.length) setSymbols(list => [...list, ...missing]);
    showToast(missing.length ? `${missing.length} standard symbol${missing.length === 1 ? '' : 's'} restored` : 'No standard symbols were missing');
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
    // Blueprint tools work on exact points, not the grid.
    if (tool === 'bpscale') { setCalib(c => (!c || c.p2 ? { p1: { x, y } } : { ...c, p2: { x, y } })); return; }
    if (tool === 'bpmove') { if (blueprint) setMovingBlueprint({ dx: x - blueprint.x, dy: y - blueprint.y }); return; }
    if (tool === 'wall') setDrawingWall({ x1: sx, y1: sy, x2: sx, y2: sy });
    else if (tool === 'wire') setDrawingWire({ x1: sx, y1: sy, x2: sx, y2: sy, wireType });
    else if (tool === 'device' && selectedSymbol) {
      // Symbols snap to half a foot so they can sit beside a wall as well as on it.
      const newEl = { ...deviceFromSymbol(selectedSymbol), id: uid('el'), type: 'device', x: snapHalf(x), y: snapHalf(y), rotation: 0, mark: plan.marking };
      updateElements(prev => [...prev, newEl]); setSelectedElementId(newEl.id);
    } else if (tool === 'select') {
      const els = floorData[activeFloor];
      // Symbols sit on top, so look for one first (the most recently placed wins), then walls and wires.
      const device = [...els].reverse().find(el => el.type === 'device' && Math.hypot(x - el.x, y - el.y) <= hitRadius(el));
      const clicked = device || els.find(el => el.type !== 'device' && distanceToSegment(x, y, el) < 8);
      if (clicked) {
        setSelectedElementId(clicked.id);
        if (clicked.type === 'device') setDragging({ id: clicked.id, dx: x - clicked.x, dy: y - clicked.y });
      } else { setIsPanning(true); setLastMousePos({ x: e.clientX, y: e.clientY }); setSelectedElementId(null); }
    }
  };

  const handleMove = (e) => {
    if (movingBlueprint) {
      const { x, y } = getPoint(e);
      patchBlueprint({ x: Math.round(x - movingBlueprint.dx), y: Math.round(y - movingBlueprint.dy) });
      return;
    }
    if (dragging) {
      const { x, y } = getPoint(e);
      const nx = snapHalf(x - dragging.dx), ny = snapHalf(y - dragging.dy);
      updateElements(prev => prev.map(el => (el.id === dragging.id && (el.x !== nx || el.y !== ny) ? { ...el, x: nx, y: ny } : el)));
      return;
    }
    if (isPanning) {
        const cx = e.touches ? e.touches[0].clientX : e.clientX; const cy = e.touches ? e.touches[0].clientY : e.clientY;
        setPan(prev => ({ x: prev.x + (cx - lastMousePos.x), y: prev.y + (cy - lastMousePos.y) })); setLastMousePos({ x: cx, y: cy }); return;
    }
    if (drawingWall) { const { x, y } = getPoint(e); setDrawingWall(p => ({ ...p, x2: Math.round(x / GRID_SIZE) * GRID_SIZE, y2: Math.round(y / GRID_SIZE) * GRID_SIZE })); } 
    else if (drawingWire) { const { x, y } = getPoint(e); setDrawingWire(p => ({ ...p, x2: Math.round(x / GRID_SIZE) * GRID_SIZE, y2: Math.round(y / GRID_SIZE) * GRID_SIZE })); }
  };

  const handleEnd = () => {
    if (movingBlueprint) { setMovingBlueprint(null); return; }
    if (dragging) { setDragging(null); return; }
    if (isPanning) { setIsPanning(false); return; }
    if (drawingWall) { if (drawingWall.x1 !== drawingWall.x2 || drawingWall.y1 !== drawingWall.y2) updateElements(prev => [...prev, { ...drawingWall, id: Date.now().toString(), type: 'wall', width: 6, mark: plan.marking }]); setDrawingWall(null); } 
    else if (drawingWire) { if (drawingWire.x1 !== drawingWire.x2 || drawingWire.y1 !== drawingWire.y2) updateElements(prev => [...prev, { ...drawingWire, id: Date.now().toString(), type: 'wire', mark: plan.marking }]); setDrawingWire(null); }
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
  const roomPhotos = (room) => (inspection ? photoCount(roomOwner(inspection.id, room.id)) : 0);
  const isRoomEdited = (room) => {
    const hasDevices = Object.values(room.deviceCounts).some(d => d.count > 0);
    const hasFixtures = room.fixtures.length > 0;
    const hasControls = room.controls && room.controls.length > 0;
    const hasNotes = room.notes && room.notes.trim().length > 0;
    return hasDevices || hasFixtures || hasControls || hasNotes || roomPhotos(room) > 0;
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

  // What the Worksheets, Settings and Home Files add-ons (src/addons) read and change.
  // Set on every render so they always see current data.
  window.__ssw = {
    clients, activeClient: contractClient, company, setCompany,
    rooms: roomList, setRooms: setRoomList, health: systemHealth, equipment: equipmentLog, floors: floorData,
    // Each home's own inspection, for the Home Files record; and whose inspection is open, for Settings > Rooms.
    inspectionFor: (clientId) => latestInspection(inspectionLog, clientId),
    inspectionLabel: inspection ? (inspectionClient ? inspectionClient.name : 'the unassigned inspection') : '',
    estimates, invoices, inventory, setInventory,
    calc: calcTotals, toast: showToast, refresh: () => forceRefresh(n => n + 1),
    invoiceWorksheet: (worksheet) => { setIncoming({ worksheet }); openFinancials('invoices'); },
    openInvoice: (openInvoiceId) => { setIncoming({ openInvoiceId }); openFinancials('invoices'); },
    docs: { list: documentsFor, add: requestUpload, open: viewDocument },
    // Each home's own plans, and a blueprint's picture once it has loaded (the Home Files record redraws then).
    plansFor: (clientId) => plansFor(plans, clientId),
    blueprintUrl: (fileId) => blueprintUrlNow(fileId, () => window.__homeShare && window.__homeShare.refresh && window.__homeShare.refresh()),
    markColors: MARK,
    // Job photos, for the worksheets and the home record.
    photos: {
      list: photosFor, url: photoUrl, view: viewPhoto, removeFor: removePhotosFor, message: addedMessage,
      add: addPhotos, worksheet: worksheetOwner, room: roomOwner,
    },
  };
  const openSuite = (view, tab) => window.__suite && window.__suite.open(view, tab);
  const openHomeFiles = () => window.__homeShare && window.__homeShare.open();

  // --- THE HELPER ---
  // What the helper (src/assistant) may see of the app, and the few things it may do
  // once the user accepts a proposal. It never changes anything on its own.
  const helperView = currentView === 'dashboard' ? 'hub' : currentView === 'planner' ? 'planner' : currentView === 'financials' ? financialView : operationsView;
  const goToScreen = (screen) => {
    if (screen === 'hub') setCurrentView('dashboard');
    else if (screen === 'planner') setCurrentView('planner');
    else if (['clients', 'estimates', 'invoices', 'items', 'bookkeeping'].includes(screen)) openFinancials(screen);
    else if (['contracts', 'inspections', 'inventory'].includes(screen)) { setOperationsView(screen); setCurrentView('operations'); }
    else if (screen === 'worksheets' || screen === 'settings') openSuite(screen);
    else if (screen === 'home_files') openHomeFiles();
  };
  const helperApp = {
    today: todayISO(),
    screenLabel: { hub: 'Hub', planner: `Planner (plan "${plan.name}")`, clients: 'Financials > Clients', estimates: 'Financials > Estimates', invoices: 'Financials > Invoices', items: 'Financials > Price list', bookkeeping: 'Financials > Bookkeeping', contracts: 'Operations > Contracts', inspections: 'Operations > Inspections', inventory: 'Operations > Inventory' }[helperView] || 'Hub',
    clients: clients.map(c => ({ id: c.id, name: c.name, kind: c.kind, contractorName: contractorOf(c, clients)?.name || '' })),
    items: serviceItems.filter(i => i.active !== false).map(i => ({ id: i.id, name: i.name, rate: i.rate, unit: i.unit, taxable: i.taxable, description: i.description })),
    inspection: inspection ? { id: inspection.id, clientName: inspectionClient ? inspectionClient.name : '', date: inspection.date, rooms: inspection.rooms, equipment: inspection.equipment } : null,
    lists: { fixtureTypes: FIXTURE_TYPES, controlTypes: LUTRON_TYPES, colors: DEVICE_COLORS, volts: EQUIPMENT_VOLTS },
    templates: window.__suite && window.__suite.templates ? window.__suite.templates() : [],
    addClient: (client) => setClients(prev => [...prev, client]),
    removeClient: (id) => setClients(prev => prev.filter(c => c.id !== id)),
    openClient: (openClientId) => { setIncoming({ openClientId }); openFinancials('clients'); },
    // The rooms an entry for this customer would go into: their latest inspection's, or a new inspection's.
    roomsFor: (clientId) => (latestInspection(inspectionLog, String(clientId)) || blankInspection()).rooms.map(r => ({ id: r.id, name: r.name })),
    // The customer's latest inspection, or their first; returns its id straight away.
    ensureInspection: (clientId) => {
      const latest = latestInspection(inspectionLog, String(clientId));
      if (latest) { openInspection(latest.id); return latest.id; }
      const record = { id: uid('insp'), clientKey: String(clientId), ...blankInspection() };
      setInspectionLog(prev => [...prev, record]);
      openInspection(record.id);
      return record.id;
    },
    patchInspection: (id, fn) => setInspectionLog(prev => prev.map(r => (r.id === id ? fn(r) : r))),
    showInspection: (id, tab, roomId) => {
      setInspectionId(id); setMaintenanceTab(tab || 'rooms'); setExpandedSysItems({}); setExpandedRoomIds(roomId ? { [roomId]: true } : {});
      setOperationsView('inspections'); setCurrentView('operations');
    },
    openDraft: (kind, draft) => { setIncoming({ draft: { ...draft, kind } }); openFinancials(kind === 'invoice' ? 'invoices' : 'estimates'); },
    createWorksheet: (data) => (window.__suite && window.__suite.createWorksheet ? window.__suite.createWorksheet(data) : null),
    removeWorksheet: (id) => window.__suite && window.__suite.removeWorksheet && window.__suite.removeWorksheet(id),
    openWorksheet: (id) => window.__suite && window.__suite.openWorksheet && window.__suite.openWorksheet(id),
    goTo: goToScreen,
  };

  // --- RENDERERS ---

  const renderDashboard = () => (
      <div className="h-full overflow-y-auto content-start p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 animate-in fade-in">
          <div className="col-span-full mb-4">
              <h1 className="text-3xl font-bold text-slate-800">Welcome, Contractor</h1>
              <p className="text-slate-500">Business Overview for {new Date().toLocaleDateString()}</p>
          </div>

          <div className="col-span-full grid grid-cols-2 lg:grid-cols-4 gap-3" data-testid="hub-figures">
              <MoneyTile label="Open estimates" tone="blue" amount={money(sales.openEstimates.amount)} sub={`${sales.openEstimates.count} waiting`} onClick={() => openFinancials('estimates')} />
              <MoneyTile label="Unpaid invoices" tone="amber" amount={money(sales.unpaid.amount)} sub={`${sales.unpaid.count} open`} onClick={() => openFinancials('invoices')} />
              <MoneyTile label="Overdue" tone="red" amount={money(sales.overdue.amount)} sub={`${sales.overdue.count} late`} onClick={() => openFinancials('invoices')} />
              <MoneyTile label="Paid, last 30 days" tone="green" amount={money(sales.paid30.amount)} sub={`${sales.paid30.count} payment${sales.paid30.count === 1 ? '' : 's'}`} onClick={() => openFinancials('bookkeeping')} />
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
                  <p className="text-sm text-slate-500">Clients, Estimates, Invoices & Bookkeeping.</p>
              </div>
          </button>

          <button onClick={() => { setCurrentView('operations'); setOperationsView('inspections'); }} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col gap-4 group">
              <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center group-hover:scale-110 transition"><ClipboardCheck size={24}/></div>
              <div className="text-left">
                  <h3 className="font-bold text-lg text-slate-800">Inspections</h3>
                  <p className="text-sm text-slate-500">Perform comprehensive audits.</p>
              </div>
          </button>

          <button onClick={() => openSuite('worksheets')} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col gap-4 group">
              <div className="w-12 h-12 bg-amber-100 text-amber-700 rounded-full flex items-center justify-center group-hover:scale-110 transition"><ClipboardList size={24}/></div>
              <div className="text-left">
                  <h3 className="font-bold text-lg text-slate-800">Worksheets</h3>
                  <p className="text-sm text-slate-500">Daily field worksheets for electrical, gates and AV.</p>
              </div>
          </button>

          <button onClick={openHomeFiles} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col gap-4 group">
              <div className="w-12 h-12 bg-violet-100 text-violet-800 rounded-full flex items-center justify-center group-hover:scale-110 transition"><Share2 size={24}/></div>
              <div className="text-left">
                  <h3 className="font-bold text-lg text-slate-800">Home Files</h3>
                  <p className="text-sm text-slate-500">Share a home's electrical record with homeowners and other contractors.</p>
              </div>
          </button>

          <button onClick={() => openSuite('settings')} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col gap-4 group">
              <div className="w-12 h-12 bg-slate-200 text-slate-700 rounded-full flex items-center justify-center group-hover:scale-110 transition"><Settings size={24}/></div>
              <div className="text-left">
                  <h3 className="font-bold text-lg text-slate-800">Settings</h3>
                  <p className="text-sm text-slate-500">Company, inventory, rooms, option lists and worksheet setup.</p>
              </div>
          </button>

          <div className="col-span-full bg-gradient-to-r from-slate-900 to-slate-800 rounded-xl p-6 text-white flex flex-col sm:flex-row gap-4 sm:justify-between sm:items-center mt-4">
              <div>
                  <h3 className="font-bold text-xl mb-1">Upgrade to Pro</h3>
                  <p className="text-slate-300 text-sm">Get unlimited invoices and AI features.</p>
              </div>
              <button className="shrink-0 bg-yellow-500 text-night px-6 py-2 rounded-lg font-bold hover:bg-yellow-400 transition shadow-lg">Subscribe $29/mo</button>
          </div>
      </div>
  );

  const renderOperations = () => (
      <div className="flex flex-col md:flex-row h-full bg-slate-50">
          <aside className="no-print shrink-0 md:w-64 bg-white border-b md:border-b-0 md:border-r border-slate-200 p-2 md:p-4 flex md:flex-col gap-2 overflow-x-auto">
              <h2 className="hidden md:block font-bold text-slate-400 text-xs uppercase mb-2">Operations</h2>
              <button onClick={() => setOperationsView('contracts')} className={`shrink-0 flex-1 md:flex-none whitespace-nowrap flex items-center justify-center md:justify-start gap-2 md:gap-3 px-2 py-2 md:p-3 rounded-lg text-sm md:text-base font-medium ${operationsView === 'contracts' ? 'bg-orange-50 text-orange-700' : 'hover:bg-slate-50 text-slate-600'}`}><FileSignature size={18}/> Contracts</button>
              <button onClick={() => setOperationsView('inspections')} className={`shrink-0 flex-1 md:flex-none whitespace-nowrap flex items-center justify-center md:justify-start gap-2 md:gap-3 px-2 py-2 md:p-3 rounded-lg text-sm md:text-base font-medium ${operationsView === 'inspections' ? 'bg-orange-50 text-orange-700' : 'hover:bg-slate-50 text-slate-600'}`}><ClipboardCheck size={18}/> Inspections</button>
              <button onClick={() => setOperationsView('inventory')} className={`shrink-0 flex-1 md:flex-none whitespace-nowrap flex items-center justify-center md:justify-start gap-2 md:gap-3 px-2 py-2 md:p-3 rounded-lg text-sm md:text-base font-medium ${operationsView === 'inventory' ? 'bg-orange-50 text-orange-700' : 'hover:bg-slate-50 text-slate-600'}`}><Box size={18}/> Inventory</button>
          </aside>

          <div className="no-print flex-1 min-h-0 min-w-0 p-3 sm:p-6 overflow-y-auto">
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
                          <p className="text-slate-500">{company.name}</p>
                      </div>
                      <div className="mb-6 bg-slate-50 p-4 rounded border border-slate-200">
                          <div className="flex justify-between items-center gap-3 mb-2"><span className="font-bold">Client:</span>{clients.length === 0 ? <span className="text-slate-400">No clients yet</span> : <select className="border border-slate-300 rounded p-1 text-sm bg-white max-w-[60%]" value={String(contractClient.id)} onChange={(e) => setContractClientId(e.target.value)} aria-label="Contract client">{clients.map(c => <option key={c.id} value={String(c.id)}>{c.name}</option>)}</select>}</div>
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
                                      {contractSigned ? <span className="font-script text-2xl text-blue-600">{contractClient?.name || 'Client'}</span> : <span className="text-slate-400 italic">Sign here...</span>}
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
                                  <p className="text-xs text-slate-400">{inspection ? `Inspection for ${inspectionClient ? inspectionClient.name : 'no customer yet'}` : 'Home Inspection Log'}</p>
                              </div>
                          </div>
                      </div>
                      <InspectionBar
                          clients={clients} log={inspectionLog} active={inspection}
                          onOpen={openInspection} onStart={startInspection} onLeave={() => setInspectionId(null)}
                          onMeta={(patch) => patchInspection(r => ({ ...r, ...patch }))}
                          onAssign={assignInspection} onDelete={deleteInspection} onReport={() => setShowInspectionReport(true)}
                      />
                      {inspection && <>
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
                                              <div className="flex items-center gap-3"><h3 className="font-bold text-lg text-slate-800">{room.name}</h3>{isRoomEdited(room) && <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-green-200 flex items-center gap-1"><CheckCircle2 size={10}/> Edited</span>}{roomPhotos(room) > 0 && <span className="bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-blue-200 flex items-center gap-1" data-testid="room-photo-badge"><Camera size={10}/> {roomPhotos(room)}</span>}</div>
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
                                                      <div className="flex justify-between items-center mb-2"><h4 className="text-xs font-bold text-yellow-800 flex items-center gap-1"><Lightbulb size={12}/> Fixtures</h4><div className="flex gap-2"><select className="text-[10px] bg-white border border-yellow-200 px-2 py-1 rounded outline-none" value="" onChange={(e) => { if (e.target.value) addFixture(room.id, e.target.value); }}><option value="" disabled>+ Add</option>{FIXTURE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}</select></div></div>
                                                      {room.fixtures.map(f => (<div key={f.id} className="flex gap-1 items-center mb-1 bg-white p-1 rounded border border-yellow-100"><span className="text-[9px] font-bold w-14 truncate">{f.type}</span><input placeholder="Base" value={f.base} onChange={e=>updateFixture(room.id, f.id, 'base', e.target.value)} className="w-12 p-0.5 text-[10px] border rounded"/><input placeholder="Watts" value={f.watts} onChange={e=>updateFixture(room.id, f.id, 'watts', e.target.value)} className="w-10 p-0.5 text-[10px] border rounded"/><input placeholder="Color" value={f.color} onChange={e=>updateFixture(room.id, f.id, 'color', e.target.value)} className="w-14 p-0.5 text-[10px] border rounded"/><input type="number" placeholder="#" value={f.count} onChange={e=>updateFixture(room.id, f.id, 'count', e.target.value)} className="w-8 p-0.5 text-[10px] border rounded text-center"/><button onClick={() => deleteFixture(room.id, f.id)} className="text-red-400 hover:text-red-600"><X size={12}/></button></div>))}
                                                  </div>
                                                  <div className="mb-4"><PhotoStrip owner={roomOwner(inspection.id, room.id)} label={`${room.name} photos`} showToast={showToast} /></div>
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
                                                      <div className="flex flex-col"><label className="text-[10px] font-bold uppercase text-gray-500">Amps</label><select value={d.amps} onChange={e=>updateSysItem('disconnects', d.id, 'amps', e.target.value)} className="p-1 text-xs border rounded">{withSaved(DISCONNECT_AMPS, d.amps).map(a => <option key={a} value={a}>{a}</option>)}</select></div>
                                                      <div className="flex flex-col"><label className="text-[10px] font-bold uppercase text-gray-500">Torque</label><select value={d.torque} onChange={e=>updateSysItem('disconnects', d.id, 'torque', e.target.value)} className="p-1 text-xs border rounded">{TORQUE_VALUES.map(t=><option key={t} value={t}>{t}</option>)}</select></div>
                                                      <div className="flex flex-col"><label className="text-[10px] font-bold uppercase text-gray-500">AIC</label><select value={d.aic} onChange={e=>updateSysItem('disconnects', d.id, 'aic', e.target.value)} className="p-1 text-xs border rounded">{withSaved(AIC_RATINGS, d.aic).map(a => <option key={a} value={a}>{a}</option>)}</select></div>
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
                                                                              <td className="p-1"><select className="bg-transparent w-full outline-none" value={p.circuits?.[i+1]?.type||BREAKER_TYPES[0]||''} onChange={e=>updateCircuit(sysType, p.id, i+1, 'type', e.target.value)}>{withSaved(BREAKER_TYPES, p.circuits?.[i+1]?.type).map(t => <option key={t} value={t}>{t}</option>)}</select></td>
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
                                  <div className="overflow-x-auto"><table className="w-full text-sm text-left"><thead className="text-xs text-gray-500 uppercase bg-gray-100"><tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Volts</th><th className="px-4 py-3">Amps</th><th className="px-4 py-3 text-right">Action</th></tr></thead><tbody className="divide-y divide-gray-100">{equipmentLog.map(item => (<tr key={item.id} className="hover:bg-gray-50"><td className="px-4 py-2"><input value={item.name} onChange={e => updateEquipment(item.id, 'name', e.target.value)} placeholder="Name" className="w-full bg-transparent outline-none"/></td><td className="px-4 py-2"><select value={item.volts} onChange={e => updateEquipment(item.id, 'volts', e.target.value)} className="bg-transparent outline-none">{withSaved(EQUIPMENT_VOLTS, item.volts).map(v => <option key={v} value={v}>{v}</option>)}</select></td><td className="px-4 py-2"><input value={item.amps} onChange={e => updateEquipment(item.id, 'amps', e.target.value)} placeholder="0" className="w-16 bg-transparent outline-none"/></td><td className="px-4 py-2 text-right"><button onClick={() => removeEquipment(item.id)} className="text-red-400 hover:text-red-600"><Trash2 size={16}/></button></td></tr>))}</tbody></table></div>
                              </div>
                          )}
                          {maintenanceTab === 'bulbs' && (
                              <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                                  <div className="p-4 bg-yellow-50 border-b border-yellow-200"><h3 className="font-bold text-yellow-800 flex items-center gap-2"><ShoppingCart size={18}/> Consolidated Bulb Order</h3></div>
                                  <div className="overflow-x-auto"><table className="w-full text-sm text-left"><thead className="text-xs text-gray-500 uppercase bg-gray-100"><tr><th className="px-4 py-3">Spec</th><th className="px-4 py-3 text-center">Qty</th><th className="px-4 py-3">Locations</th></tr></thead><tbody className="divide-y divide-gray-100">{getBulbSummary().map((b, i) => (<tr key={i} className="hover:bg-gray-50"><td className="px-4 py-3 font-bold text-slate-700">{b.base}/{b.watts}W/{b.color}</td><td className="px-4 py-3 text-center text-lg font-bold bg-yellow-50">{b.count}</td><td className="px-4 py-3 text-xs text-gray-500">{b.locations.join(', ')}</td></tr>))}</tbody></table></div>
                              </div>
                          )}
                      </div>
                      </>}
                  </div>
              )}

              {/* --- INVENTORY VIEW (Simple) --- */}
              {operationsView === 'inventory' && (
                  <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                      <div className="flex items-center justify-between gap-3 mb-4"><h2 className="text-2xl font-bold">Stock Inventory</h2><button onClick={() => openSuite('settings', 'inventory')} className="bg-green-600 text-white px-3 py-1.5 rounded text-sm font-bold hover:bg-green-700 transition">Add / edit inventory</button></div>
                      <div className="grid gap-4">{inventory.map(i => <div key={i.id} className="flex justify-between p-4 bg-slate-50 rounded border border-slate-200"><span className="font-bold">{i.name}</span><span>Qty: {i.qty}</span></div>)}</div>
                  </div>
              )}
          </div>
      </div>
  );

  const renderPlanner = () => (
      <div className="flex flex-col h-full overflow-hidden">
      <PlannerBar
          plans={plans} plan={plan} clients={clients} floor={activeFloor} setFloor={changeFloor}
          onSelect={selectPlan} onNew={() => setPlanForm({ plan: null })} onDetails={() => setPlanForm({ plan })}
          onMarking={(m) => patchPlan(p => ({ ...p, marking: m }))}
          hasBlueprint={!!blueprint}
          onBlueprint={() => (blueprint ? setShowBlueprintPanel(v => !v) : setBlueprintUpload({ replacing: false }))}
      />
      <div className="flex flex-col sm:flex-row flex-1 min-h-0 overflow-hidden relative">
        {/* Left Sidebar (Tools) */}
        <aside className="shrink-0 sm:w-16 bg-white border-b sm:border-b-0 sm:border-r border-gray-200 flex sm:flex-col items-center px-3 py-1 sm:px-0 sm:py-4 gap-2 sm:gap-4 z-20 shadow-sm [&_button]:p-2 sm:[&_button]:p-3">
          <button onClick={() => { setTool('select'); setSelectedSymbol(null); }} className={`p-3 rounded-xl transition ${tool === 'select' ? 'bg-blue-100 text-blue-600 shadow-inner' : 'hover:bg-gray-100 text-gray-500'}`} title="Select"><MousePointer size={24} /></button>
          <button onClick={() => { setTool('wall'); setSelectedSymbol(null); }} className={`p-3 rounded-xl transition ${tool === 'wall' ? 'bg-blue-100 text-blue-600 shadow-inner' : 'hover:bg-gray-100 text-gray-500'}`} title="Draw Wall"><Square size={24} /></button>
          <button onClick={() => { setTool('wire'); setSelectedSymbol(null); }} className={`p-3 rounded-xl transition ${tool === 'wire' ? 'bg-blue-100 text-blue-600 shadow-inner' : 'hover:bg-gray-100 text-gray-500'}`} title="Draw Wire"><Cable size={24} /></button>
          <div className="w-px h-8 sm:w-8 sm:h-px bg-gray-200 sm:my-2"></div>
          {selectedElementId && (
            <div className="flex sm:flex-col gap-2">
               {selectedElement && <button onClick={toggleMark} className="p-3 bg-gray-50 hover:bg-gray-200 rounded-xl" data-testid="toggle-mark" title={markOf(selectedElement) === 'change' ? 'Mark as original (black)' : 'Mark as a correction or add-on (red)'} aria-label={markOf(selectedElement) === 'change' ? 'Mark as original (black)' : 'Mark as a correction or add-on (red)'}><span className="block w-5 h-5 rounded-full ring-2 ring-white outline outline-1 outline-slate-300" style={{ background: MARK[markOf(selectedElement) === 'change' ? 'original' : 'change'] }} /></button>}
               {selectedElement?.type === 'device' && <button onClick={rotateSelected} className="p-3 bg-gray-50 text-gray-700 hover:bg-gray-200 rounded-xl" title="Rotate" aria-label="Rotate selected symbol"><RotateCw size={20} /></button>}
               <button onClick={deleteSelected} className="p-3 bg-red-50 text-red-600 hover:bg-red-100 rounded-xl" title="Delete" aria-label="Delete selected item"><Trash2 size={20} /></button>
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
            <PlanLegend counts={markCounts(floorData[activeFloor])} />
            {showBlueprintPanel && blueprint && (
                <BlueprintPanel
                    blueprint={blueprint} missing={blueprintSrc === ''} mode={tool} setMode={setPlannerMode}
                    onPatch={patchBlueprint}
                    onResize={(factor) => patchBlueprint({ scale: blueprint.scale * factor })}
                    onFit={() => fitView(blueprintBox(blueprint))}
                    onReplace={() => setBlueprintUpload({ replacing: true })}
                    onRemove={removeBlueprint}
                    onClose={() => { setShowBlueprintPanel(false); if (tool === 'bpscale' || tool === 'bpmove') setPlannerMode('select'); }}
                />
            )}

            <svg 
                ref={canvasRef}
                width="100%" height="100%" 
                onPointerDown={handleStart} onPointerMove={handleMove} onPointerUp={handleEnd} onPointerCancel={handleEnd}
                className={`theme-light bg-white w-full h-full touch-none ${isPanning ? 'cursor-grab active:cursor-grabbing' : ''}`}
            >
                <pattern id="grid" width={GRID_SIZE * scale} height={GRID_SIZE * scale} patternUnits="userSpaceOnUse">
                    <path d={`M ${GRID_SIZE * scale} 0 L 0 0 0 ${GRID_SIZE * scale}`} fill="none" stroke="#E5E7EB" strokeWidth="1"/>
                </pattern>
                <rect width="100%" height="100%" fill="url(#grid)" />
                <g transform={`translate(${pan.x},${pan.y}) scale(${scale})`}>
                    <rect x={0} y={0} width={SHEET_WIDTH * PIXELS_PER_FOOT} height={SHEET_HEIGHT * PIXELS_PER_FOOT} fill="none" stroke="#EF4444" strokeWidth={2 / scale} strokeDasharray="20,10" opacity={0.3} />
                    {/* The blueprint lies under everything drawn. */}
                    {blueprint && !blueprint.hidden && blueprintSrc && <image data-testid="blueprint-image" href={blueprintSrc} x={blueprint.x} y={blueprint.y} width={blueprint.w * blueprint.scale} height={blueprint.h * blueprint.scale} opacity={blueprint.opacity} preserveAspectRatio="none" style={{ pointerEvents: 'none' }} />}
                    {blueprint && tool === 'bpmove' && <rect x={blueprint.x} y={blueprint.y} width={blueprint.w * blueprint.scale} height={blueprint.h * blueprint.scale} fill="none" stroke="#2563EB" strokeWidth={2 / scale} strokeDasharray={`${8 / scale},${5 / scale}`} style={{ pointerEvents: 'none' }} />}
                    {floorData[activeFloor].filter(e => e.type === 'wall').map(w => <line key={w.id} data-wall={w.id} data-mark={markOf(w)} x1={w.x1} y1={w.y1} x2={w.x2} y2={w.y2} stroke={elementColor(w, plan.colorMode, '#374151')} strokeWidth={w.width} strokeLinecap="square" className={selectedElementId === w.id ? "opacity-60" : ""} />)}
                    {floorData[activeFloor].filter(e => e.type === 'wire').map(w => <line key={w.id} data-wire={w.id} data-mark={markOf(w)} x1={w.x1} y1={w.y1} x2={w.x2} y2={w.y2} stroke={elementColor(w, plan.colorMode, w.wireType.color)} strokeWidth={w.wireType.width} strokeDasharray={w.wireType.dashed ? "8,4" : "none"} strokeLinecap="round" className={selectedElementId === w.id ? "opacity-50" : ""} />)}
                    {drawingWall && <line x1={drawingWall.x1} y1={drawingWall.y1} x2={drawingWall.x2} y2={drawingWall.y2} stroke={elementColor({ mark: plan.marking }, plan.colorMode, '#374151')} strokeWidth={6} opacity="0.5" />}
                    {drawingWire && <line x1={drawingWire.x1} y1={drawingWire.y1} x2={drawingWire.x2} y2={drawingWire.y2} stroke={elementColor({ mark: plan.marking }, plan.colorMode, drawingWire.wireType.color)} strokeWidth={drawingWire.wireType.width} opacity="0.6" />}
                    {floorData[activeFloor].filter(e => e.type === 'device').map(d => (
                        <g key={d.id} transform={`translate(${d.x},${d.y})`} data-device={d.symbolId || 'custom'} data-mark={markOf(d)}>
                            <title>{d.label}</title>
                            {selectedElementId === d.id && <circle r={hitRadius(d) + 9} fill="none" stroke="#3B82F6" strokeWidth="2" strokeDasharray="4,2" />}
                            <SymbolGlyph symbol={{ ...d, color: elementColor(d, plan.colorMode, d.color) }} rotation={d.rotation || 0} />
                        </g>
                    ))}
                    {tool === 'bpscale' && calib && (
                        <g style={{ pointerEvents: 'none' }} data-testid="scale-points">
                            {calib.p2 && <line x1={calib.p1.x} y1={calib.p1.y} x2={calib.p2.x} y2={calib.p2.y} stroke="#2563EB" strokeWidth={2 / scale} strokeDasharray={`${6 / scale},${4 / scale}`} />}
                            {[calib.p1, calib.p2].filter(Boolean).map((pt, i) => <circle key={i} cx={pt.x} cy={pt.y} r={6 / scale} fill="#2563EB" stroke="#fff" strokeWidth={2 / scale} />)}
                        </g>
                    )}
                </g>
            </svg>
            
            <div className="absolute bottom-0 left-0 right-0 h-8 bg-white border-t border-gray-200 flex items-center px-4 justify-between text-xs text-gray-500 z-20">
                <span className="truncate" data-testid="planner-status">{tool === 'bpscale' ? (calib?.p1 && !calib.p2 ? 'Now tap the second point.' : 'Tap the first of two points a known distance apart.') : tool === 'bpmove' ? 'Drag the blueprint into place.' : tool === 'device' && selectedSymbol ? `Placing: ${selectedSymbol.name}, ${plan.marking === 'change' ? 'in red as a correction or add-on' : 'in black as original'}. Click the plan to place it.` : selectedElement?.type === 'device' ? `Selected: ${selectedElement.label}. Drag to move, R to rotate, Delete to remove.` : selectedElement ? 'Selected. Press Delete to remove it.' : 'Drag empty space to pan. Pick a symbol on the right to place it.'}</span>
                <div className="shrink-0 flex items-center gap-2 pl-2">
                    <button onClick={() => setScale(s => Math.max(0.1, Math.round((s - 0.1) * 100) / 100))}><ZoomOut size={14} /></button>
                    <span>{Math.round(scale * 100)}%</span>
                    <button onClick={() => setScale(s => Math.min(3, Math.round((s + 0.1) * 100) / 100))}><ZoomIn size={14} /></button>
                </div>
            </div>
        </main>

        <SymbolLibrary
            symbols={symbols} selectedId={selectedSymbol?.id} placing={tool === 'device'}
            onPick={(sym) => { setTool('device'); setSelectedSymbol(sym); setSelectedElementId(null); }}
            onEdit={(sym) => setSymbolForm({ symbol: sym })} onNew={() => setSymbolForm({ symbol: null })}
            editMode={symbolEditMode} setEditMode={setSymbolEditMode}
            tint={symbolEditMode ? null : plan.marking === 'change' || plan.colorMode === 'redline' ? MARK[plan.marking] : null}
            onRestore={restoreStandardSymbols} onReset={() => setConfirmSymbolReset(true)}
        />
        {symbolForm && (
            <SymbolEditor
                key={symbolForm.symbol?.id || (symbolForm.seed ? 'copy' : 'new')}
                symbol={symbolForm.symbol || (symbolForm.seed ? { ...symbolForm.seed } : null)}
                treatAsNew={!symbolForm.symbol}
                categories={symbolCategories}
                usedCount={symbolForm.symbol ? countPlaced(symbolForm.symbol.id) : 0}
                onSave={saveSymbol} onDelete={deleteSymbol} onDuplicate={duplicateSymbol}
                onClose={() => setSymbolForm(null)}
            />
        )}
        {confirmSymbolReset && (
            <ConfirmDialog
                title="Reset the symbol library?"
                message="This puts back the standard symbols and removes the ones you added or changed. Symbols already on your plans stay as they are."
                confirmLabel="Reset library"
                onCancel={() => setConfirmSymbolReset(false)}
                onConfirm={() => { setSymbols(DEFAULT_SYMBOLS); setSelectedSymbol(null); setTool('select'); setConfirmSymbolReset(false); showToast('Symbol library reset to standard'); }}
            />
        )}
      </div>
        {planForm && (
            <PlanDetails
                key={planForm.plan ? planForm.plan.id : 'new'}
                plan={planForm.plan} plans={plans} clients={clients} defaultClientId={planForm.plan ? '' : plan.clientId}
                onSave={savePlanDetails} onDelete={planForm.plan ? deletePlan : undefined} onClose={() => setPlanForm(null)}
            />
        )}
        {blueprintUpload && (
            <BlueprintUpload plan={plan} floor={activeFloor} clients={clients} replacing={blueprintUpload.replacing} onSave={saveBlueprint} onClose={() => setBlueprintUpload(null)} />
        )}
        {calib?.p2 && <ScaleWindow currentFeet={Math.hypot(calib.p2.x - calib.p1.x, calib.p2.y - calib.p1.y) / PIXELS_PER_FOOT} onApply={applyScale} onClose={() => setCalib(null)} />}
      </div>
  );

  return (
    <div className="app-root flex flex-col h-dvh bg-slate-50 text-black font-sans overflow-hidden" >
      {notification && <Toast message={notification} onClose={() => setNotification(null)} />}

      {/* GLOBAL HEADER */}
      <header className="no-print h-16 bg-slate-900 border-b-2 border-red-500 text-white flex items-center justify-between px-4 shadow-md z-30 shrink-0">
        <div className="flex items-center gap-3">
          <img src={logoUrl} alt="" className="h-10 w-10 rounded hidden sm:block" />
          <div className="flex flex-col">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setCurrentView('dashboard')}>
              <span className="text-lg"><span className="font-display font-extrabold uppercase tracking-wide"><span className="text-[#3BA0F0]">Spark</span><span className="text-white">⚡</span><span className="text-[#CAD0D1]">werks</span></span> <span className="font-bold">Business</span></span>
            </div>
            <span className="text-[10px] text-slate-400">Suite v4.0 · {!storageAvailable ? 'Not saving: browser storage is off' : !sharedOn ? 'Saved on this device' : sync.pending ? `${sync.pending} change${sync.pending === 1 ? '' : 's'} waiting to send` : sync.offline ? 'Offline: working from this device' : 'Shared data up to date'}</span>
          </div>
        </div>

        {/* CENTRAL NAV TABS */}
        <div className="hidden md:flex bg-slate-800 rounded-lg p-1 gap-1">
            <button onClick={() => setCurrentView('dashboard')} className={`px-4 py-1.5 rounded text-xs font-bold transition ${currentView === 'dashboard' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-white'}`}>Hub</button>
            <button onClick={() => setCurrentView('planner')} className={`px-4 py-1.5 rounded text-xs font-bold transition ${currentView === 'planner' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}>Planner</button>
            <button onClick={() => setCurrentView('financials')} className={`px-4 py-1.5 rounded text-xs font-bold transition ${currentView === 'financials' ? 'bg-green-600 text-white' : 'text-slate-400 hover:text-white'}`}>Financials</button>
            <button onClick={() => setCurrentView('operations')} className={`px-4 py-1.5 rounded text-xs font-bold transition ${currentView === 'operations' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}>Operations</button>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => setShowHelper(v => !v)} className="hs-headbtn" aria-label="Helper" aria-expanded={showHelper} data-testid="helper-button"><Sparkles size={16} aria-hidden="true"/><span className="hidden lg:inline">Help</span></button>
          <button onClick={() => openSuite('settings')} className="hs-headbtn hs-headicon" aria-label="Settings"><Settings size={16} aria-hidden="true"/></button>
          <button onClick={toggleTheme} className="hs-headbtn hs-headicon" aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} data-testid="theme-button">{theme === 'dark' ? <Sun size={16} aria-hidden="true"/> : <Moon size={16} aria-hidden="true"/>}</button>
          <AccountButton className="hs-headbtn hs-headicon" />
          <button onClick={openHomeFiles} className="hs-headbtn" aria-label="Share home files"><Share2 size={16} aria-hidden="true"/><span className="hidden sm:inline">Share</span></button>
          <button onClick={() => openFinancials('clients')} className="flex items-center gap-2 px-3 py-2 bg-red-600 hover:bg-red-500 text-white rounded text-sm font-bold shadow-sm transition"><Users size={16}/> <span className="hidden sm:inline">Clients</span></button>
        </div>
      </header>

      {/* VIEW ROUTER */}
      <div className="app-content flex-1 overflow-hidden relative">
          {currentView === 'dashboard' && renderDashboard()}
          {currentView === 'planner' && renderPlanner()}
          {currentView === 'financials' && (
              <FinancialsView
                  view={financialView} setView={setFinancialView}
                  clients={clients} setClients={setClients}
                  items={serviceItems} setItems={setServiceItems}
                  estimates={estimates} setEstimates={setEstimates}
                  invoices={invoices} setInvoices={setInvoices}
                  entries={bookkeepingEntries} setEntries={setBookkeepingEntries}
                  company={company} setCompany={setCompany}
                  showToast={showToast}
                  canEditItems={canEditItems}
                  incoming={incoming} onIncomingDone={() => setIncoming(null)}
                  onOpenInspection={(clientId) => { startInspection(clientId); setOperationsView('inspections'); setCurrentView('operations'); }}
                  hasInspection={(clientId) => !!latestInspection(inspectionLog, clientId)}
                  onOpenPlan={openPlanFor}
                  planCount={(clientId) => plansFor(plans, clientId).length}
              />
          )}
          {currentView === 'operations' && renderOperations()}
      </div>

      {showInspectionReport && inspection && <InspectionReport inspection={inspection} client={inspectionClient} clients={clients} company={company} history={inspectionClient ? inspectionsFor(inspectionLog, inspection.clientKey) : []} onClose={() => setShowInspectionReport(false)} showToast={showToast} />}

      {/* Upload and viewer windows for client files; they can open over any screen. */}
      <DocumentsHost clients={clients} showToast={showToast} />
      <PhotoHost showToast={showToast} />
      <Assistant open={showHelper} onClose={() => setShowHelper(false)} app={helperApp} view={helperView} showToast={showToast} />

      {/* PHONE NAVIGATION */}
      <nav className="no-print md:hidden shrink-0 grid grid-cols-4 bg-slate-900 border-t border-slate-800 z-30" aria-label="Main">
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