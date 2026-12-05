import type { Category, Customer, Order, OrderRequest, Product, User } from '@pos/shared';

let token: string | null = sessionStorage.getItem('pos.token');

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      ...init,
      headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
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
    sessionStorage.setItem('pos.token', r.token);
    sessionStorage.setItem('pos.user', JSON.stringify(r.user));
    return r.user;
  },
  async logout() {
    await request('/auth/logout', { method: 'POST' }).catch(() => undefined);
    token = null;
    sessionStorage.removeItem('pos.token');
    sessionStorage.removeItem('pos.user');
  },
  savedUser(): User | null {
    const raw = sessionStorage.getItem('pos.user');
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
