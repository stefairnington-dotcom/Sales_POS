import type { Category, Customer, Order, OrderRequest, Product, User } from '@pos/shared';

/**
 * Everything the POS needs from the ERP. The POS server only talks to the ERP
 * through this interface, so the mock can be swapped for the real Prof.IT
 * adapter without touching routes or the till UI.
 */
export interface ErpAdapter {
  /** Returns the cashier for a PIN, or null if the PIN is not recognised. */
  authenticate(pin: string): Promise<User | null>;
  listCategories(): Promise<Category[]>;
  searchProducts(query: { search?: string; categoryId?: string; limit?: number }): Promise<Product[]>;
  getProduct(id: string): Promise<Product | null>;
  findProductByBarcode(barcode: string): Promise<Product | null>;
  searchCustomers(search?: string): Promise<Customer[]>;
  getCustomer(id: string): Promise<Customer | null>;
  /** Posts a completed sale to the ERP and returns it with the ERP document number. */
  createOrder(request: OrderRequest, cashier: User): Promise<Order>;
  getOrder(id: string): Promise<Order | null>;
}

export class ErpError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}
