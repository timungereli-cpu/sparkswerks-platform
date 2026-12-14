# Sparkswerks Business Suite

React app for electrical contractors: floor-plan and wiring planner, estimates,
invoices, bookkeeping, contracts, inspection audits and a client manager.

Built with Vite, styled with Tailwind CSS 3 (plus `tailwindcss-animate`), with
`lucide-react` for icons.

- `src/SparkswerksBusinessSuite.tsx`: app shell, hub, planner and operations.
- `src/financials/`: clients, estimates, invoices, price list, payments,
  bookkeeping and company settings.
- `src/lib/finance.js`: totals, tax, discount, dates, statuses and numbering.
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

The static site is written to `dist/`.
