import { priceLine, sumTotals, type PricedLine, type Product } from '@pos/shared';

export interface BasketLine {
  product: Product;
  qty: number;
}

export type BasketAction =
  | { type: 'add'; product: Product; qty?: number }
  | { type: 'setQty'; productId: string; qty: number }
  | { type: 'remove'; productId: string }
  | { type: 'clear' };

export function basketReducer(lines: BasketLine[], action: BasketAction): BasketLine[] {
  switch (action.type) {
    case 'add': {
      const qty = action.qty ?? 1;
      const existing = lines.find((l) => l.product.id === action.product.id);
      if (existing) return lines.map((l) => (l === existing ? { ...l, qty: l.qty + qty } : l));
      return [...lines, { product: action.product, qty }];
    }
    case 'setQty':
      if (action.qty <= 0) return lines.filter((l) => l.product.id !== action.productId);
      return lines.map((l) => (l.product.id === action.productId ? { ...l, qty: action.qty } : l));
    case 'remove':
      return lines.filter((l) => l.product.id !== action.productId);
    case 'clear':
      return [];
  }
}

/** Display-only preview. The server re-prices from the ERP when the order is posted. */
export function previewBasket(lines: BasketLine[]): { priced: PricedLine[]; totals: ReturnType<typeof sumTotals> } {
  const priced = lines.map((l) => priceLine(l.product, l.qty));
  return { priced, totals: sumTotals(priced) };
}
