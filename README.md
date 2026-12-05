# Sales POS

An EPOS-style order entry front end for the Prof.IT ERP. Cashiers sign in with a PIN, find products by search, category or barcode, build a basket, pick a customer, take cash or card, and post the sale to the ERP, which returns a document number for the receipt.

The real Prof.IT API isn't wired in yet. The server currently runs against an in-memory **mock ERP** so the till can be used and tested end to end.

![Till screen](docs/screenshots/2-till.png)

## How it fits together

```
Browser till (React)  --HTTPS-->  POS server (Node/Express)  --ERP API-->  Prof.IT
```

- **client/**: the till app. React and TypeScript, built with Vite. It works in a PC browser and stacks the layout for tablets. Can be installed as a PWA.
- **server/**: the POS server. It holds the ERP credentials, exposes a small `/api` for the till, and talks to the ERP only through the `ErpAdapter` interface (`server/src/erp/adapter.ts`).
- **shared/**: types and pricing logic used by both sides. All money values are whole cents. Display currency (USD) and locale are set in `shared/src/pricing.ts`.

The server always re-prices orders from the ERP. It never trusts prices sent by the till.

## Running it

Needs Node 22+.

```bash
npm install
npm run dev        # server on :3001, till on http://localhost:5173
```

Demo PINs: `1234` (Alex Cashier) and `9999` (Sam Manager). Demo barcodes start `50000000000`, e.g. `5000000000011` is a box of wood screws. The mock catalogue is building hardware and metal stock.

Production-style: `npm run build && npm start` serves the built till from the POS server on port 3001.

Other scripts: `npm test`, `npm run typecheck`.

### Browser-only demo

`npm run build:demo -w client` builds a static demo into `client/dist-demo/` that runs the mock ERP inside the page, so it needs no server and can be hosted anywhere. Sales reset when the page reloads, and print/email buttons are hidden in this mode.

## Configuration

| Variable | Default | Meaning |
| --- | --- | --- |
| `PORT` | `3001` | POS server port |
| `ERP_ADAPTER` | `mock` | Which ERP adapter to use. Only `mock` exists today. |

## Connecting the real Prof.IT API

1. Add the Swagger/OpenAPI spec to `docs/`.
2. Implement `ErpAdapter` in `server/src/erp/profitAdapter.ts`, mapping each method to the matching Prof.IT endpoint.
3. Register it in `createErpAdapter` (`server/src/erp/index.ts`) and add its settings (base URL, credentials) as environment variables.
4. Run with `ERP_ADAPTER=profit`.

Sign-in currently uses PINs with in-memory sessions. This will follow whatever authentication the Prof.IT API defines.

## API (till to POS server)

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/auth/login` | `{ pin }` returns `{ token, user }` |
| POST | `/api/auth/logout` | End the session |
| GET | `/api/categories` | Product categories |
| GET | `/api/products?search=&category=` | Product search |
| GET | `/api/products/barcode/:barcode` | Exact barcode lookup |
| GET | `/api/customers?search=` | Customer search; the walk-in customer has `walkIn: true` |
| POST | `/api/orders` | `{ customerId, lines: [{ productId, qty }], payments: [{ method, amount }] }` posts the sale |
| GET | `/api/orders/:id` | Fetch a posted order |

All endpoints except health and login need `Authorization: Bearer <token>`.
