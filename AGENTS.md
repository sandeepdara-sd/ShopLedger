# Repository Guidelines

## Project Structure & Module Organization

- `server.js` starts Express, serves `public/`, mounts API routers under `/api`, and handles the printable invoice route.
- `routes/` handles HTTP requests for products, orders, customers, and reports. Keep pricing, GST, coupons, inventory, Khata, invoices, reporting, and storage logic in the corresponding modules under `lib/`.
- `public/` contains the HTML, browser JavaScript, and CSS. `config.js` holds application settings. `data/db.json` is the writable datastore. See `docs/architecture.svg` for the order flow.

## Build, Test, and Development Commands

- `npm install` installs the dependencies declared in `package.json`.
- `npm start` runs `node server.js`. Open `http://localhost:3000` or set `PORT` to use a different port.
- `node --check lib/pricing.js` checks JavaScript syntax without starting the server. Substitute the path of each changed JavaScript file.

The server serves browser assets directly. There is no build or lint script.

## Coding Style & Naming Conventions

Use two-space indentation, single quotes, and semicolons. Match the existing CommonJS modules with `require()` and `exports`. Use lower-case filenames and camelCase function names such as `computeTotals`. Keep HTTP parsing and status codes in routers, and reuse the relevant `lib/` helper for business rules.

## Testing Guidelines

There is no configured test framework, coverage threshold, or test-file naming convention. `npm test` is a placeholder that exits with an error. Verify behavior with a disposable copy of `data/db.json`, since order placement and settlement rewrite it. For pricing changes, check the cart preview, saved order, printed invoice, and GST reconciliation. Cover mixed HSN rates and coupons that reach their caps. For inventory or Khata changes, check placement and cancellation against stock and customer balances.

## Commit & Pull Request Guidelines

Recent commits use short, descriptive subjects, for example `invoice page for accountant`. Keep each commit focused. In pull requests, describe the behavior change and verification performed, link the relevant issue if available, and include screenshots for POS or invoice layout changes. Call out changes to persisted records or billing calculations.
