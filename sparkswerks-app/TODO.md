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

- [ ] Rotate and Delete buttons do nothing (lines 978 and 979).
- [ ] No way to switch floors. Five floors exist in the data but there is no
      control for them (lines 74, 175).
- [ ] No way to pick a wire type. Seven are defined; every wire is drawn as
      14/2 (lines 51, 177).
- [ ] Placed items cannot be moved after they are placed.
- [ ] Clicking in line with a wall or wire selects it even when the click is
      far past its end (line 294).
- [ ] Background grid drifts out of line with the snap points after panning
      (line 999).
- [ ] The "Duplex 15A" symbol is an emoji and renders as a dark blob on the
      plan (line 63).
- [x] Releasing the mouse outside the canvas leaves a wall or wire stuck
      mid-draw. Fixed along with touch support.
- [ ] Zoom only works from the two small buttons; no scroll-wheel or pinch
      zoom, and it zooms toward the corner instead of the cursor.
- [ ] The project name is stored but never shown or editable (line 161).

### C. Estimates, invoices and bookkeeping

- [ ] Money is formatted inconsistently: `$3300` in the tables, `$3300.00` in
      the totals, and custom prices with cents can show long decimals
      (lines 542, 567, 599, 636).
- [ ] Estimate total is kept by adding and subtracting instead of being summed
      from the line items, so it can drift by a cent (lines 320, 334).
- [ ] Invoice numbers are 13-digit timestamps (line 348). Use a running
      number such as INV-0001.
- [ ] Line items have no quantity. Ten receptacles means ten clicks.
- [ ] Saved estimates cannot be opened, edited or deleted.
- [ ] The price list cannot be edited in the app (line 166).
- [ ] Negative or blank prices are accepted on custom items and expenses.
- [ ] Bookkeeping table re-sorts the saved data in place while drawing the
      screen (line 695).
- [ ] Bookkeeping entries cannot be edited or deleted.
- [ ] Items added within the same millisecond get the same ID (uses the clock
      as the ID throughout).

### D. Contracts

- [ ] Signature always reads "John Doe" whichever client is selected
      (line 772).
- [ ] One "signed" switch covers every client. Sign for one and it shows as
      signed for all (line 223).
- [ ] No client picker on the contract screen. It uses whoever was last
      chosen on the estimate screen.
- [ ] "Per the attached estimate" but no estimate is attached or shown.
- [ ] Company name is typed into the code (line 736).
- [ ] New clauses cannot be deleted or marked as required.

### E. Inspections and inventory

- [ ] Rooms cannot be renamed or deleted; the "Add Room" box does not take
      focus when it opens.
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
- [ ] Stock Inventory is two fixed items with no add, edit or remove
      (line 218).
- [ ] The audit is not tied to a client or address.

### F. Clients and general

- [ ] Clients cannot be edited, and delete has no "are you sure".
- [ ] Deleting the last client leaves the deleted one selected (line 243).
- [ ] Email and phone are collected but never shown.
- [ ] The hub says "Business Overview" and shows no figures.
- [ ] "Subscribe $29/mo" does nothing, and the "AI features" it advertises do
      not exist (line 500, unused key on line 23).
- [ ] The confirmation pop-up covers the navigation tabs, and an older
      pop-up's timer can close a newer one early (line 226).
- [ ] Icon-only buttons (zoom, delete, close) have no labels for screen
      readers.

### G. Housekeeping

- [ ] Remove 41 imported icons that are never used.
- [ ] Split the single 1,100-line component into one file per screen.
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
- [ ] **PDF and email** for estimates, invoices, contracts and inspection
      reports, with company logo, licence number and contact details.
- [ ] **Company settings** screen: name, logo, licence, tax rate, labour
      rate, default terms.
- [ ] **Proper estimates:** quantities, labour hours and rate, markup, tax,
      deposit, expiry date, and optional line items the client can accept or
      decline.
- [ ] **Phone and tablet layout** built for use on site.

### Phase 2: Features that set it apart

- [ ] **Plan to estimate.** Count the devices and measure the wire on a plan
      and turn them into estimate lines and a material list automatically.
- [ ] **Fuller planner:** undo and redo, doors and windows, room labels, wall
      dimensions, a complete standard symbol set grouped by category, circuit
      numbers on devices, and export to PDF.
- [ ] **Trace over a drawing.** Upload a floor plan image or PDF and draw on
      top of it at scale.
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
- [ ] **Hub with real figures:** open estimates, unpaid invoices, this
      month's income, jobs this week.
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
