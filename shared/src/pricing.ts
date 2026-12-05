import type { Money, Payment, PricedLine, Product, Totals } from './types';

export function priceLine(product: Product, qty: number): PricedLine {
  const net = product.unitPrice * qty;
  const tax = Math.round(net * product.taxRate);
  return {
    productId: product.id,
    code: product.code,
    name: product.name,
    qty,
    unitPrice: product.unitPrice,
    taxRate: product.taxRate,
    net,
    tax,
    gross: net + tax,
  };
}

export function sumTotals(lines: PricedLine[]): Totals {
  return lines.reduce<Totals>(
    (t, l) => ({
      net: t.net + l.net,
      tax: t.tax + l.tax,
      gross: t.gross + l.gross,
      itemCount: t.itemCount + l.qty,
    }),
    { net: 0, tax: 0, gross: 0, itemCount: 0 },
  );
}

/** Unit price including tax, for display on product tiles. */
export function grossUnitPrice(product: Product): Money {
  return product.unitPrice + Math.round(product.unitPrice * product.taxRate);
}

export interface TenderResult {
  ok: boolean;
  paid: Money;
  change: Money;
  error?: string;
}

/**
 * Checks payments against the amount due. Card can't exceed what is due
 * after other tenders; only cash can be over-tendered, and the excess is change.
 */
export function checkTender(due: Money, payments: Payment[]): TenderResult {
  if (payments.length === 0) return { ok: false, paid: 0, change: 0, error: 'No payment given' };
  if (payments.some((p) => !Number.isInteger(p.amount) || p.amount <= 0)) {
    return { ok: false, paid: 0, change: 0, error: 'Payment amounts must be positive whole cents' };
  }
  const paid = payments.reduce((s, p) => s + p.amount, 0);
  const card = payments.filter((p) => p.method === 'card').reduce((s, p) => s + p.amount, 0);
  if (card > due) return { ok: false, paid, change: 0, error: 'Card payment is more than the amount due' };
  if (paid < due) return { ok: false, paid, change: 0, error: 'Payment is less than the amount due' };
  return { ok: true, paid, change: paid - due };
}

/** Display currency and locale for the till. Change here to switch currency everywhere. */
export const CURRENCY = 'USD';
export const LOCALE = 'en-US';

export function formatMoney(minor: Money, currency = CURRENCY): string {
  return new Intl.NumberFormat(LOCALE, { style: 'currency', currency }).format(minor / 100);
}
