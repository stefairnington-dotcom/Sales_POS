import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { MockErpAdapter } from '../src/erp/mockAdapter';

let server: Server;
let base: string;
let token: string;

const call = (path: string, init: RequestInit = {}) =>
  fetch(`${base}${path}`, {
    ...init,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
  });

beforeAll(async () => {
  server = createApp(new MockErpAdapter()).listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;
});

afterAll(() => {
  server.close();
});

describe('POS API with mock ERP', () => {
  it('rejects requests before login', async () => {
    expect((await call('/products')).status).toBe(401);
  });

  it('rejects a wrong PIN', async () => {
    const res = await call('/auth/login', { method: 'POST', body: JSON.stringify({ pin: '0000' }) });
    expect(res.status).toBe(401);
  });

  it('logs in with a PIN', async () => {
    const res = await call('/auth/login', { method: 'POST', body: JSON.stringify({ pin: '1234' }) });
    expect(res.status).toBe(200);
    const body = await res.json();
    token = body.token;
    expect(body.user.name).toBe('Alex Cashier');
  });

  it('searches products and finds by barcode', async () => {
    const list = await (await call('/products?search=steel')).json();
    expect(list.map((p: { code: string }) => p.code)).toEqual(['MT-ANG40', 'MT-FLT50', 'MT-BOX40']);
    const byCode = await (await call('/products/barcode/5000000000011')).json();
    expect(byCode.name).toBe('Wood screws 4x50mm (box 200)');
    expect((await call('/products/barcode/nope')).status).toBe(404);
  });

  it('creates an order, re-priced by the ERP, with change', async () => {
    const res = await call('/orders', {
      method: 'POST',
      body: JSON.stringify({
        customerId: 'c0',
        lines: [
          { productId: 'p01', qty: 2 }, // wood screws 595 + 20% VAT
          { productId: 'p09', qty: 1 }, // gate bolt 575 + 20% VAT
        ],
        payments: [{ method: 'cash', amount: 3000 }],
      }),
    });
    expect(res.status).toBe(201);
    const order = await res.json();
    expect(order.documentNo).toMatch(/^SO\d+$/);
    expect(order.totals).toEqual({ net: 1765, tax: 353, gross: 2118, itemCount: 3 });
    expect(order.change).toBe(882);
    expect(order.cashier.name).toBe('Alex Cashier');
  });

  it('refuses an underpaid order', async () => {
    const res = await call('/orders', {
      method: 'POST',
      body: JSON.stringify({
        customerId: 'c0',
        lines: [{ productId: 'p01', qty: 1 }],
        payments: [{ method: 'cash', amount: 100 }],
      }),
    });
    expect(res.status).toBe(400);
    expect((await res.json()).error).toMatch(/less than/);
  });
});
