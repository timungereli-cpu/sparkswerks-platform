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
- `src/lib/shared.js`: the shared data (price list, clients, estimates,
  invoices): device copy, outbox and refresh from the database.
- Estimates carry a Fire Shield tier (per-line member pricing), the dispatch
  fee credit and an on-the-spot customer signature that locks them
  (`src/lib/finance.js`, `src/financials/DocumentEditor.jsx`,
  `src/financials/SignaturePad.jsx`).
- `src/auth/`: the sign-in screen in front of the app and the account window
  (change password, sign out, and for administrators the team list).
- `supabase/`: the accounts side. `migrations/` is the team list table,
  `functions/team/` adds, removes and resets accounts for administrators.

The price list, clients, estimates, invoices, worksheets and worksheet photos are shared: they live in the
Supabase database (`records` table, see `supabase/migrations/`), load only
after sign-in, and are kept in step on every device by `src/lib/shared.js`,
which also lets the app work with no signal and send changes later. Only an
administrator can change the price list. The price book itself is never in
this repository or in the built files. Worksheet pictures are kept in the private `photos` storage bucket, with a
copy on each device that has shown them. Plans, inspections and their room
photos, client files, bookkeeping expenses and company settings are still
saved in the browser (localStorage) on the device in use. Sign-in also goes to Supabase: each person
has their own email and password, there is no public sign-up, and an
administrator adds and removes people from the account button in the header.
The Supabase address and publishable key are read from `.env.production`
(`VITE_SUPABASE_URL`, `VITE_SUPABASE_KEY`). Build with `VITE_AUTH=off` for a
copy with no sign-in. The sign-in keeps people out of the app; the app's own
files hold no business data. See `TODO.md` for what is done and what is next.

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

## Where it is hosted

The built `dist/` folder is served from the `app` folder of the sparkswerks.com
website on Hostinger (`public_html/app`), so the address is
https://sparkswerks.com/app/ (sparkswerks.net/app redirects there). The main
website's own deploy must leave the `app` folder in place.
