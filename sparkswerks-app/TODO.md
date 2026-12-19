# Sparkswerks Business Suite: to-do list

Based on a full read of `src/SparkswerksBusinessSuite.tsx` and a click-through
of every screen. Line numbers refer to that file as first uploaded; they have shifted since.

Part 1 is what the app already shows but does not do correctly. Part 2 is new
work, in the order I would build it.

---

## Part 1: Corrections to the existing app

### A. Fix first (done)

- [x] **Nothing is saved.** Clients, estimates, invoices, plans, contracts
      and audits are now kept in the browser and survive a refresh. This is
      per device and per browser; it does not sync (a real database is in
      Part 2). The header shows "Saved on this device", or a warning if the
      browser has storage switched off.
- [x] **Safety audit defaults to "Verified".** New panels, disconnects and
      circuits now start as "Not checked".
- [x] **Phone layout is unusable.** Added a bottom tab bar on phones, the hub
      scrolls, the planner tools and symbol library are shown, and the
      Financials and Operations side menus become a tab strip.
- [x] **Planner does not respond to touch.** The canvas now takes finger, pen
      and mouse input. Checked in a phone-sized browser with simulated touch,
      not yet on a real phone.
- [x] **Equipment voltage shows the wrong value.** New items now show 240V.

- [x] **Typed text was invisible in dark mode.** With the device or the
      Claude app in dark mode, text and form fields with no colour of their
      own turned white on the app's white backgrounds. The app is now pinned
      to its light design.
- [x] **Clients window scrolled sideways** because its fields were wider than
      the window.

### B. Planner

- [x] **Symbol library.** 169 standard plan symbols in ten categories
      (receptacles, switches, lighting, fans, fire and safety, low voltage,
      service and panels, equipment, gates and access, audio visual), drawn as
      plan symbols instead of letters in a box, with search and a category
      filter. See `src/planner/symbols.jsx`.
- [x] **Symbols can be edited and added.** Name, category, shape (36 to pick
      from), letters, colour and size. Duplicate, delete, restore missing
      standard symbols, or reset the library. Editing a symbol updates the
      ones already on plans.
- [x] **Plans belong to a customer or contractor.** Any number of plans,
      each with a name and the customer or contractor it is for (a customer's
      contractor is shown with it). Start or open one from the client's
      record. A drawing saved before this is kept as "Plan 1". See
      `src/planner/plans.js`.
- [x] **Blueprint upload.** A PDF sheet (any page) or a picture goes under a
      floor as a guide to draw over. Fade, hide, move and resize it, and set
      its true scale by marking two points a known distance apart. The
      original file can be filed on the customer's record under Plans /
      drawings. Stored on the device with the other files.
- [x] **Black for original, red for corrections and add-ons.** A switch on
      the planner bar sets what new symbols, walls and wires are drawn as; a
      placed item can be switched either way; a key counts each on the floor.
      Symbol colours remain available as a per-plan option.
- [x] Floors can now be switched (the app kept five floors but had no way to
      change between them).
- [x] Rotate and Delete now work, from the buttons and the keyboard (R and
      Delete).
- [x] Placed symbols can be dragged to a new spot.
- [x] Clicking past the end of a wall or wire no longer selects it.
- [x] The old emoji symbol is gone; older saved plans are redrawn with the
      new symbols.
- [x] Releasing the mouse outside the canvas leaves a wall or wire stuck
      mid-draw. Fixed along with touch support.
- [ ] The symbols follow common plan-drawing convention, drawn from memory of
      the ANSI Y32.9 / NECA 100 style. Check them against the legend your
      jurisdiction or drawing set uses, and edit where they differ.
- [ ] No way to switch floors. Five floors exist in the data but there is no
      control for them.
- [ ] No way to pick a wire type. Seven are defined; every wire is drawn as
      14/2.
- [ ] Walls and wires cannot be moved after they are drawn, only deleted.
- [ ] A symbol legend and count on the plan, and printing the plan.
- [ ] Background grid drifts out of line with the snap points after panning.
- [ ] Zoom only works from the two small buttons; no scroll-wheel or pinch
      zoom, and it zooms toward the corner instead of the cursor.
- [ ] The project name is stored but never shown or editable.

### C. Estimates, invoices and bookkeeping (done)

Rebuilt as QuickBooks-style screens in `src/financials/`.

- [x] Money is formatted the same everywhere, with cents and thousands commas.
- [x] Totals are always summed from the line items.
- [x] Estimates and invoices get running numbers (EST-1001, INV-1001) that can
      be edited.
- [x] Line items have quantity, description, rate and a tax tick. Clicking an
      item a second time raises its quantity.
- [x] Saved estimates and invoices can be opened, edited, duplicated and
      deleted.
- [x] The price list is editable in the app, including from inside an
      estimate or invoice.
- [x] Blank and negative prices are refused on price-list items and expenses.
      A negative rate is allowed on a single line so a credit can be shown.
- [x] Bookkeeping no longer re-sorts the saved data.
- [x] Expenses can be deleted. Income rows come from invoice payments and are
      changed on the invoice.
- [x] Financial records use unique IDs. The planner and audit still use the
      clock.

### D. Contracts

- [x] Signature now uses the chosen client's name.
- [ ] One "signed" switch covers every client. Sign for one and it shows as
      signed for all (line 223).
- [x] The contract screen has its own client picker.
- [ ] "Per the attached estimate" but no estimate is attached or shown.
- [x] Company name comes from Company settings.
- [ ] New clauses cannot be deleted or marked as required.

### E. Inspections and inventory

- [x] Rooms can be added, renamed, reordered and removed in Settings > Rooms.
- [ ] The "Add Room" box on the audit screen does not take focus when it
      opens.
- [ ] Notes on a room added by hand trigger a browser warning, because new
      rooms are created without a notes field (line 409).
- [ ] Device labels read "1P / 3W / 4W / RECEPTACLES" (line 820). Spell them
      out.
- [ ] Counts accept negative numbers.
- [ ] Panels are named by the last four digits of a timestamp ("Panel 6564",
      line 882). Add a name and location field.
- [ ] Only five of a panel's circuits are visible at once (line 894).
- [ ] A/C panels and pool panels exist in the data with no screen
      (line 209).
- [ ] Equipment keeps type, watts, serial and model, but the table only shows
      name, volts and amps (line 458).
- [ ] Fixtures keep lumens with no box to enter it; the bulb order shows
      "?/?W/?" for blanks (lines 416, 950).
- [x] Inventory can be added, edited and removed in Settings > Inventory.
- [x] **Inspections belong to a customer.** Each customer has their own
      inspection, showing the contractor they are filed under and the job
      address, with the date, inspector and a summary. An inspection recorded
      before this is kept as "not assigned" and can be given to a customer.
- [x] **Printable inspection report** naming the customer, contractor and
      property, then panels and disconnects with torque checks, each recorded
      room, equipment and lamps.
- [x] The home record in Home Files now shows that home's own rooms, panels
      and equipment instead of one shared set.
- [x] The room list a new inspection starts with is editable in Settings >
      Lists.
- [x] **Inspection history.** Each customer keeps dated inspections. A new
      visit can start blank or from the latest one (counts carried forward,
      torque checks reset to "Not checked"). The report says which visit it
      is.
- [x] **Quantity totals on the report.** Devices, controls and fixtures that
      match on every field are added up across rooms, with a grand total.
- [x] The floor plan is one per customer (see Planner above), and the home
      record in Home Files shows that home's own plan.
- [x] **Helper (Claude built in).** The Help button opens a panel that
      answers how-to questions from a built-in guide and turns what you type,
      dictate or photograph into entries: a new client, counts and fixtures
      for a room, equipment, a draft estimate or invoice, a draft worksheet,
      or a shortcut to a screen. Every entry is shown as a card and nothing
      is saved until it is accepted; accepted entries can be undone. What
      Claude proposes is checked against your clients, rooms, price list and
      lists before it is shown. See `src/assistant/`.
- [ ] The helper only reaches Claude when the app is open inside Claude,
      on the viewer's own Claude account. On its own website it needs a
      small server to hold an API key, plus logins and usage limits; until
      then it shows the built-in guide only. `connect` in
      `src/assistant/claude.js` is the one place to change.
- [ ] The helper has been run against a stand-in for Claude and its
      instructions tried on a Claude model with sample requests. It has not
      been used on real job-site notes, speech or photos yet.
- [ ] The helper cannot yet add panels and circuits, place symbols on a
      plan, record payments or change existing records.
- [x] **Photos in each room.** Take photo (opens the camera on a phone or
      tablet) and Upload (several at once) inside every room of an
      inspection. Tap a photo to see it full size, caption it, download it or
      delete it. Photos stay with the visit they were taken on, print in the
      inspection report (they can be left out), and show in that home's
      record in Home Files. See `src/lib/photos.js`, `src/photos/`.
- [x] **Photos on worksheets.** The same Take photo and Upload on every
      worksheet, with a photo count in the worksheet list. A filed worksheet
      keeps its photos and locks adding until it is reopened.
- [ ] Photos are stored on this device only, shrunk to 2,000 pixels on the
      long side. They are not attached to invoices or emailed, and are not
      listed on the client's Files tab.
- [ ] Take photo relies on the phone's own camera screen; the app does not
      show a live camera view of its own.
- [ ] Blueprints and plans are stored on this device only. A PDF is kept as a
      picture of the chosen page (up to 3,200 pixels on the long side), so
      very fine print on a large sheet may be soft when zoomed far in.
- [ ] No printed or PDF copy of a marked-up plan yet.
- [ ] The Home Files plan draws symbols as simple circles with letters, not
      the full plan symbols.

### Worksheets and editable menus (done)

- [x] **Daily worksheets** for Electrical, Gates & Access and Audio Visual,
      using the item, material, action and status choices from the Housefilez
      templates. Labour from start and finish times, wire by the foot, boxes,
      stock and other materials, job statuses, draft and filed.
- [x] **Every worksheet menu is editable** per worksheet type in Settings >
      Worksheets, and new worksheet types can be added.
- [x] **Twenty app menus are editable** in Settings > Lists: item types,
      units, payment terms, payment methods, client types, lead sources, note
      types, dimmer models, device colours, fixture types, panel brands, panel
      sizes, main breaker sizes, bus ratings, breaker sizes, breaker types,
      disconnect sizes, AIC ratings, torque values and equipment voltages.
- [x] **Home Files** screen for choosing what a homeowner or another trade can
      see of a home's record. Preview only: nothing is emailed or shared yet.
- [x] The planner's symbol library has its own editor (see Planner above).
- [ ] Planner wire types are not editable yet.
- [x] A filed worksheet turns into an invoice: labour as one line with the
      work described, then wire by the foot, boxes, stock (with markup) and
      other materials. The worksheet shows its invoice number and opens it.
- [ ] Per-person crew times, photos and receipts on worksheets, as Housefilez
      has. Photos need the server from Part 2.
- [ ] Worksheets, Settings and Home Files are plain JavaScript in
      `src/addons/`, written first on the preview page. Rebuild them as React
      screens so the whole app is one codebase style.

### Contractors and client files (done)

- [x] **Contractors** (builders and GCs) are their own records. Customers are
      filed under a contractor, the client list groups them, and the
      contractor's balance and transactions include their customers.
- [x] **Bill the contractor.** Estimates and invoices for a filed customer
      are addressed to the contractor, with the customer as the job site. It
      can be switched off per customer to bill them directly.
- [x] **Permits and files** on every client and contractor record: PDFs and
      images with a type, permit number, date and note. They also show in the
      home record under Home Files and can be included when sharing it.
- [ ] Files are kept in the browser on one device (IndexedDB). They do not
      sync or back up until the app has a server.
- [ ] View PDFs inside the app everywhere. Today a PDF opens in the page on a
      normal website; inside the Claude preview it can only be downloaded.
- [ ] Contractor statements: one printable summary of everything open across
      a contractor's customers.

### F. Clients and general

- [x] Clients can be edited; delete asks first, and clients with estimates or
      invoices are made inactive instead of deleted.
- [x] Deleting a client clears the selection.
- [x] Email, phone, mobile and addresses are shown on the client screen.
- [x] The hub shows open estimates, unpaid, overdue and paid in the last
      30 days.
- [ ] "Subscribe $29/mo" does nothing, and the "AI features" it advertises do
      not exist (line 500, unused key on line 23).
- [ ] The confirmation pop-up covers the navigation tabs, and an older
      pop-up's timer can close a newer one early (line 226).
- [ ] Icon-only buttons (zoom, delete, close) have no labels for screen
      readers.

### G. Housekeeping

- [ ] Remove 41 imported icons that are never used.
- [ ] Split the main component into one file per screen. Financials is done
      (`src/financials/`, `src/lib/`); the planner and operations are still
      in one file.
- [ ] The file is named `.tsx` but has no types. Add them or rename it.
- [ ] No automated tests.
- [ ] The login portal at the repository root is not connected to this app.
      It accepts any password of four or more characters and goes nowhere
      (`app.js` lines 138 to 143).

---

## Part 2: Upgrades, in build order

### Phase 1: Make it usable day to day

- [ ] **Accounts and a real database** so data is saved and reachable from
      any device. Wire the existing login portal to it.
- [ ] **Jobs.** Tie everything to a job under a client: plan, estimate,
      contract, invoice and inspection all in one place, with a status
      (lead, quoted, scheduled, in progress, done, paid).
- [x] **Printable estimates and invoices** with company details, licence
      number, terms and a signature line. Print or save as PDF from the
      preview.
- [ ] **Email from the app**, a company logo on documents, and the same
      printable layout for contracts and inspection reports. Sending email
      needs the server from the first item in this list.
- [x] **Company settings**: name, address, licence, tax rate, default terms,
      default messages and payment instructions.
- [x] **Proper estimates and invoices:** quantities, discount, sales tax by
      line, expiry date, terms and due dates, statuses, convert estimate to
      invoice, partial payments, void.
- [x] **Client CRM:** full contact and address details, lead / active /
      inactive, open balance, every estimate, invoice and payment per client,
      notes log and follow-up reminders.
- [ ] **More on estimates:** labour hours and rate, markup on cost, deposits
      and progress invoices, and optional lines the client can accept or
      decline.
- [ ] **Statements and exports:** a statement per client, and export of
      invoices and payments for an accountant or QuickBooks.
- [ ] **Phone and tablet layout** built for use on site.

### Phase 2: Features that set it apart

- [ ] **Plan to estimate.** Count the devices and measure the wire on a plan
      and turn them into estimate lines and a material list automatically.
- [ ] **Fuller planner:** undo and redo, doors and windows, room labels, wall
      dimensions, a complete standard symbol set grouped by category, circuit
      numbers on devices, and export to PDF.
- [x] **Trace over a drawing.** Upload a floor plan image or PDF and draw on
      top of it at scale (see Planner above).
- [ ] **Panel schedules** generated from the plan and the audit, printable as
      a directory card for the panel door.
- [ ] **Inspection findings.** Pass, fail or needs attention on each item,
      photos, and one click to turn the failures into a repair estimate.
- [ ] **Real signatures.** Client signs with a finger or mouse; record name,
      date and time, and lock the contract afterward.
- [ ] **Online payments** on invoices, with deposits and partial payments.

### Phase 3: Running the business

- [ ] **Scheduling:** calendar of jobs, crew assignment, reminders to
      clients.
- [ ] **Time tracking** per job, feeding labour cost.
- [ ] **Working inventory:** stock in and out by job, reorder levels, a
      shopping list from estimates and the bulb order.
- [ ] **Better bookkeeping:** expense categories, receipt photos, profit per
      job, and export for an accountant.
- [x] **Hub with real figures:** open estimates, unpaid, overdue, paid in the
      last 30 days. Still to add: jobs this week.
- [ ] **Electrical calculators:** load calculation for service sizing,
      voltage drop, conduit fill and box fill. These must be checked against
      the code edition your jurisdiction has adopted before anyone relies on
      them.
- [ ] **Works offline** on site and syncs when back in range.

### Phase 4: If you sell it to other contractors

- [ ] **Team accounts and roles** (owner, office, electrician) with separate
      data per company.
- [ ] **Subscription billing** behind the "Subscribe" button, with a clear
      line between free and paid.
- [ ] **AI help**, once the basics are solid: describe a job and get a draft
      estimate, or photograph a panel and fill in its schedule.
- [ ] **Dark theme**, designed properly, for anyone who prefers it. The app
      is light-only for now.
- [ ] **Branding decision:** Sparkswerks or Electricians United as the
      product name, then publish to electriciansunited.com.
