// The built-in guide: short how-tos for each part of the app. They are shown
// as help topics when Claude is not available, and sent to Claude as the
// facts it answers from, so they must match what the screens really say.

export const GUIDE = [
  {
    id: 'start', title: 'Getting started', screen: 'hub',
    steps: [
      'Open Settings (the gear in the top bar) and fill in Company: your business name, address, phone, licence number and sales tax rate. These print on estimates, invoices and reports.',
      'Add your first client: the yellow Clients button, then + Client.',
      'Check the Price list under Financials. It holds the services and materials you add to estimates and invoices with one tap.',
      'Everything you enter is saved on this device only. It is not backed up or shared between devices yet.',
    ],
  },
  {
    id: 'clients', title: 'Add a client or a contractor', screen: 'clients',
    steps: [
      'Tap the yellow Clients button in the top bar, then + Client.',
      'To add a builder or general contractor you work for, tap + Contractor instead.',
      'To file a customer under a contractor, open the contractor and tap + Customer, or pick the contractor in the customer’s form. Their estimates and invoices are then billed to the contractor unless you switch that off.',
      'A client’s record has tabs for Transactions, Files, Details and Notes, and buttons to start an Estimate, Invoice, Inspection or Plan for them.',
    ],
  },
  {
    id: 'estimates', title: 'Write an estimate or invoice', screen: 'estimates',
    steps: [
      'Go to Financials, then Estimates or Invoices, and tap New estimate or New invoice. Or open a client and tap + Estimate or + Invoice.',
      'Pick the client, then tap items from the price list to add them as lines. You can also type a line by hand and change quantity and rate.',
      'Discount and tax are set under the lines. Save, then use Print / save PDF from the preview.',
      'An estimate turns into an invoice with Save and create invoice (Create invoice on a phone).',
      'On an invoice, Receive payment records a payment; the balance and status update themselves.',
    ],
  },
  {
    id: 'items', title: 'Set up the price list', screen: 'items',
    steps: [
      'Go to Financials, then Price list.',
      'New item adds a service or material with a rate, your cost, a unit and whether it is taxable.',
      'Items you no longer sell can be made inactive so they stop appearing when you build an estimate.',
    ],
  },
  {
    id: 'worksheets', title: 'Fill in a daily worksheet', screen: 'worksheets',
    steps: [
      'On the Hub, tap Worksheets, then New worksheet, and choose Electrical, Gates & Access or Audio Visual.',
      'Choose the client, set start and finish times, then add the work performed and the materials used.',
      'Photos has Take photo and Upload for before, during and after pictures.',
      'File worksheet locks it and takes stock items out of inventory. A filed worksheet has Create invoice, which builds the invoice from its labour and materials.',
    ],
  },
  {
    id: 'inspections', title: 'Record an inspection', screen: 'inspections',
    steps: [
      'Go to Operations, then Inspections, choose the customer and tap Start inspection. Or open the client and tap Inspection.',
      'Rooms: tap a room to open it, then enter receptacles, switches, smoke and CO alarms, smart controls, fixtures, photos and notes.',
      'System holds disconnects and panels with torque checks and circuits. Equip is the equipment list. Bulbs adds up the lamps to order.',
      'Report gives a printable report with the customer, contractor, every room, quantity totals and photos.',
      'Each customer keeps a history of dated inspections. New, from the latest starts the next visit with the counts carried forward.',
    ],
  },
  {
    id: 'planner', title: 'Draw a plan over a blueprint', screen: 'planner',
    steps: [
      'Open Planner. The bar at the top chooses the plan and the floor. Details links the plan to a customer or contractor; New plan starts another.',
      'Add blueprint uploads a PDF sheet or a picture and puts it under the floor. Then use Set scale: tap two points a known distance apart and type the real distance.',
      'Pick a symbol on the right and tap the plan to place it. The left tools select, draw walls and draw wires. Drag a symbol to move it; R rotates it; Delete removes it.',
      'Original draws in black. Switch to Correction / add-on to draw changes in red. A selected item can be switched between the two.',
      'Edit on the symbol panel changes a symbol’s name, shape, letters and colour, and New adds your own.',
    ],
  },
  {
    id: 'files', title: 'Keep permits and files with a client', screen: 'clients',
    steps: [
      'Open the client, go to the Files tab and tap Add permit or file.',
      'PDFs and pictures are accepted. Give each a type, such as Permit or Plans / drawings, a date and a reference number.',
      'Files are stored on this device and show in that home’s record in Home Files.',
    ],
  },
  {
    id: 'homefiles', title: 'Share a home’s record', screen: 'home_files',
    steps: [
      'Tap Share in the top bar, or Home Files on the Hub, and choose the home.',
      'Tick which parts a homeowner or another trade may see: plan, rooms, panels, equipment, service history, files, estimates and invoices.',
      'View as them shows exactly what they would see. This is a preview: nothing is emailed or shared outside this device yet.',
    ],
  },
  {
    id: 'settings', title: 'Change the menus and lists', screen: 'settings',
    steps: [
      'Open Settings (the gear in the top bar).',
      'Lists holds every drop-down in the app: colours, fixture types, panel brands, payment terms, file types and more. Add, rename, remove or reset any of them.',
      'Inventory is your stock. Rooms is the room list for the open inspection. Worksheets edits the worksheet templates and their items.',
    ],
  },
];

export const SCREENS = {
  hub: 'Hub',
  planner: 'Planner',
  clients: 'Clients',
  estimates: 'Estimates',
  invoices: 'Invoices',
  items: 'Price list',
  bookkeeping: 'Bookkeeping',
  contracts: 'Contracts',
  inspections: 'Inspections',
  inventory: 'Inventory',
  worksheets: 'Worksheets',
  settings: 'Settings',
  home_files: 'Home Files',
};

export const guideText = () => GUIDE.map((t) => `${t.title} (screen: ${t.screen})\n${t.steps.map((s) => `- ${s}`).join('\n')}`).join('\n\n');
