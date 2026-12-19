# Sparkswerks Business Suite

React app for electrical contractors: floor-plan and wiring planner, estimates,
invoices, bookkeeping, contracts, inspection audits and a client manager.

Built with Vite, styled with Tailwind CSS 3 (plus `tailwindcss-animate`), with
`lucide-react` for icons.

- `src/SparkswerksBusinessSuite.tsx`: app shell, hub, planner and operations.
- `src/financials/`: clients, estimates, invoices, price list, payments,
  bookkeeping and company settings.
- `src/addons/`: worksheets, settings (company, inventory, rooms, editable
  lists, worksheet setup) and Home Files. Plain JavaScript overlays that talk
  to the app through `window.__ssw`.
- `src/inspections/`: dated inspections per customer, the customer and
  contractor bar, and the printable inspection report with quantity totals.
- `src/planner/`: plans per customer or contractor (`plans.js`), the planner
  bar and plan details, blueprint upload and controls (`Blueprint.jsx`,
  `blueprint.js`), the symbol library (shapes, the standard set), the library
  panel and the symbol editor.
- `src/assistant/`: the helper. `manual.js` is the built-in guide,
  `claude.js` talks to Claude and reads its reply, `actions.js` checks what
  Claude proposes and makes the entry once the user accepts, `Assistant.jsx`
  is the panel.
- `src/photos/`, `src/lib/photos.js`: job photos taken or uploaded in an
  inspection room or on a worksheet, and the full-size viewer.
- `src/files/`: the Files tab on a client, the upload window and the viewer.
- `src/lib/documents.js`, `src/lib/fileStore.js`: file details and the files
  themselves, kept in the browser (IndexedDB).
- `src/lib/finance.js`: totals, tax, discount, dates, statuses, numbering and
  who a document is billed to (client or contractor).
- `src/lib/lists.js`: the editable option lists the menus read from.
- `src/lib/storage.js`: saving to the browser.

Data is saved in the browser (localStorage) on the device in use. Nothing is
sent to a server. See `TODO.md` for what is done and what is next.

## Run it

```bash
npm install
```

```bash
npm run dev
```

## Build for hosting

```bash
npm run build
```

The static site is written to `dist/`. Asset paths are relative, so it can be
hosted from any folder. The PDF reader used for blueprints (`pdfjs-dist`) is
built as separate files that load the first time a PDF is opened.
