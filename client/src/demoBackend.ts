import type { User } from '@pos/shared';
import { ErpError } from '../../server/src/erp/adapter';
import { MockErpAdapter } from '../../server/src/erp/mockAdapter';
import { ApiError } from './apiError';

/**
 * Browser-only stand-in for the POS server, used by the demo build
 * (VITE_DEMO=1). It runs the same mock ERP adapter in the page, so the
 * demo works with no server. Data resets when the page reloads.
 */
const erp = new MockErpAdapter();
const sessions = new Map<string, User>();

export async function demoRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  await new Promise((r) => setTimeout(r, 60)); // feel like a network call
  const url = new URL(path, 'http://demo');
  const method = (init.method ?? 'GET').toUpperCase();
  const body = init.body ? JSON.parse(String(init.body)) : undefined;
  const token = new Headers(init.headers).get('authorization')?.replace(/^Bearer /, '');
  const q = (k: string) => url.searchParams.get(k) ?? undefined;
  const route = `${method} ${url.pathname}`;

  try {
    if (route === 'POST /auth/login') {
      const user = await erp.authenticate(String(body?.pin ?? ''));
      if (!user) throw new ApiError('PIN not recognised', 401);
      const t = crypto.randomUUID();
      sessions.set(t, user);
      return { token: t, user } as T;
    }
    const user = token ? sessions.get(token) : undefined;
    if (!user) throw new ApiError('Not signed in', 401);

    if (route === 'POST /auth/logout') {
      sessions.delete(token!);
      return undefined as T;
    }
    if (route === 'GET /categories') return (await erp.listCategories()) as T;
    if (route === 'GET /products') return (await erp.searchProducts({ search: q('search'), categoryId: q('category') })) as T;
    if (method === 'GET' && url.pathname.startsWith('/products/barcode/')) {
      const p = await erp.findProductByBarcode(decodeURIComponent(url.pathname.slice('/products/barcode/'.length)));
      if (!p) throw new ApiError('No product with that barcode', 404);
      return p as T;
    }
    if (route === 'GET /customers') return (await erp.searchCustomers(q('search'))) as T;
    if (route === 'POST /orders') return (await erp.createOrder(body, user)) as T;
    throw new ApiError(`Not found: ${route}`, 404);
  } catch (e) {
    if (e instanceof ErpError) throw new ApiError(e.message, e.status);
    throw e;
  }
}
