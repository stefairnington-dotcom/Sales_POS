import type { Category, Customer, Order, OrderRequest, Product, User } from '@pos/shared';

import { ApiError } from './apiError';

export { ApiError };

/** True in the browser-only demo build, which runs the mock ERP inside the page. */
export const DEMO = import.meta.env.VITE_DEMO === '1';

const store = {
  get: (k: string) => {
    try {
      return sessionStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k: string, v: string) => {
    try {
      sessionStorage.setItem(k, v);
    } catch {
      /* storage unavailable: session lasts until reload */
    }
  },
  remove: (k: string) => {
    try {
      sessionStorage.removeItem(k);
    } catch {
      /* ignore */
    }
  },
};

// The demo's in-page mock forgets sessions on reload, so don't restore one.
let token: string | null = DEMO ? null : store.get('pos.token');

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) };
  if (DEMO) {
    const { demoRequest } = await import('./demoBackend');
    return demoRequest<T>(path, { ...init, headers });
  }
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      ...init,
      headers,
    });
  } catch {
    throw new ApiError('Cannot reach the POS server. Check the network and try again.', 0);
  }
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(body.error ?? `Request failed (${res.status})`, res.status);
  return body as T;
}

export const api = {
  async login(pin: string) {
    const r = await request<{ token: string; user: User }>('/auth/login', { method: 'POST', body: JSON.stringify({ pin }) });
    token = r.token;
    store.set('pos.token', r.token);
    store.set('pos.user', JSON.stringify(r.user));
    return r.user;
  },
  async logout() {
    await request('/auth/logout', { method: 'POST' }).catch(() => undefined);
    token = null;
    store.remove('pos.token');
    store.remove('pos.user');
  },
  savedUser(): User | null {
    const raw = store.get('pos.user');
    return token && raw ? (JSON.parse(raw) as User) : null;
  },
  categories: () => request<Category[]>('/categories'),
  products: (q: { search?: string; category?: string }) => {
    const params = new URLSearchParams();
    if (q.search) params.set('search', q.search);
    if (q.category) params.set('category', q.category);
    return request<Product[]>(`/products?${params}`);
  },
  productByBarcode: (barcode: string) => request<Product>(`/products/barcode/${encodeURIComponent(barcode)}`),
  customers: (search?: string) => request<Customer[]>(`/customers${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  createOrder: (order: OrderRequest) => request<Order>('/orders', { method: 'POST', body: JSON.stringify(order) }),
};
