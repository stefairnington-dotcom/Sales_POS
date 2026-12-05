import { checkTender, priceLine, sumTotals, type Order, type OrderRequest, type User } from '@pos/shared';
import { ErpError, type ErpAdapter } from './adapter';
import * as data from './mockData';

/** In-memory stand-in for the Prof.IT ERP, used until the real API is ready. */
export class MockErpAdapter implements ErpAdapter {
  private orders = new Map<string, Order>();
  private nextDocNo = 10001;
  private products = data.products.map((p) => ({ ...p }));

  async authenticate(pin: string) {
    const u = data.users.find((x) => x.pin === pin);
    return u ? { id: u.id, name: u.name } : null;
  }

  async listCategories() {
    return data.categories;
  }

  async searchProducts({ search, categoryId, limit = 100 }: { search?: string; categoryId?: string; limit?: number }) {
    const q = search?.trim().toLowerCase();
    return this.products
      .filter((p) => !categoryId || p.categoryId === categoryId)
      .filter((p) => !q || p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q) || p.barcode === q)
      .slice(0, limit);
  }

  async getProduct(id: string) {
    return this.products.find((p) => p.id === id) ?? null;
  }

  async findProductByBarcode(barcode: string) {
    return this.products.find((p) => p.barcode === barcode.trim()) ?? null;
  }

  async searchCustomers(search?: string) {
    const q = search?.trim().toLowerCase();
    return data.customers.filter(
      (c) => !q || c.name.toLowerCase().includes(q) || c.accountNo.toLowerCase().includes(q),
    );
  }

  async getCustomer(id: string) {
    return data.customers.find((c) => c.id === id) ?? null;
  }

  async createOrder(req: OrderRequest, cashier: User): Promise<Order> {
    const customer = await this.getCustomer(req.customerId);
    if (!customer) throw new ErpError('Unknown customer');
    if (!req.lines?.length) throw new ErpError('Order has no lines');

    // Re-price every line from the ERP's own prices; never trust prices sent by the till.
    const lines = await Promise.all(
      req.lines.map(async (l) => {
        if (!Number.isInteger(l.qty) || l.qty <= 0) throw new ErpError('Quantities must be positive whole numbers');
        const product = await this.getProduct(l.productId);
        if (!product) throw new ErpError(`Unknown product ${l.productId}`);
        return priceLine(product, l.qty);
      }),
    );
    const totals = sumTotals(lines);
    const tender = checkTender(totals.gross, req.payments ?? []);
    if (!tender.ok) throw new ErpError(tender.error ?? 'Payment not accepted');

    for (const l of lines) {
      const p = this.products.find((x) => x.id === l.productId);
      if (p && p.stock !== undefined) p.stock -= l.qty;
    }

    const docNo = this.nextDocNo++;
    const order: Order = {
      id: `ord-${docNo}`,
      documentNo: `SO${docNo}`,
      createdAt: new Date().toISOString(),
      cashier,
      customer,
      lines,
      totals,
      payments: req.payments,
      change: tender.change,
    };
    this.orders.set(order.id, order);
    return order;
  }

  async getOrder(id: string) {
    return this.orders.get(id) ?? null;
  }
}
