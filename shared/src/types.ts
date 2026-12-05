/** All money values are integer minor units (pence) to avoid floating point errors. */
export type Money = number;

export interface User {
  id: string;
  name: string;
}

export interface Category {
  id: string;
  name: string;
}

export interface Product {
  id: string;
  code: string;
  barcode?: string;
  name: string;
  categoryId: string;
  /** Unit price excluding tax, in pence. */
  unitPrice: Money;
  /** Tax rate as a fraction, e.g. 0.2 for 20% VAT. */
  taxRate: number;
  /** Stock on hand, when the ERP reports it. */
  stock?: number;
}

export interface Customer {
  id: string;
  accountNo: string;
  name: string;
  /** True for the default walk-in / cash customer. */
  walkIn?: boolean;
  email?: string;
}

export type PaymentMethod = 'cash' | 'card';

export interface Payment {
  method: PaymentMethod;
  amount: Money;
}

export interface OrderLineRequest {
  productId: string;
  qty: number;
}

export interface OrderRequest {
  customerId: string;
  lines: OrderLineRequest[];
  payments: Payment[];
}

export interface PricedLine {
  productId: string;
  code: string;
  name: string;
  qty: number;
  unitPrice: Money;
  taxRate: number;
  net: Money;
  tax: Money;
  gross: Money;
}

export interface Totals {
  net: Money;
  tax: Money;
  gross: Money;
  itemCount: number;
}

export interface Order {
  id: string;
  /** Document number assigned by the ERP, shown on the receipt. */
  documentNo: string;
  createdAt: string;
  cashier: User;
  customer: Customer;
  lines: PricedLine[];
  totals: Totals;
  payments: Payment[];
  /** Cash change due to the customer, in pence. */
  change: Money;
}
