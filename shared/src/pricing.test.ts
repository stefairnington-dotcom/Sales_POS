import { describe, expect, it } from 'vitest';
import { checkTender, grossUnitPrice, priceLine, sumTotals } from './pricing';
import type { Product } from './types';

const tea: Product = { id: 'p1', code: 'TEA', name: 'Tea', categoryId: 'c', unitPrice: 125, taxRate: 0.2 };
const bread: Product = { id: 'p2', code: 'BRD', name: 'Bread', categoryId: 'c', unitPrice: 140, taxRate: 0 };

describe('pricing', () => {
  it('prices a line with tax', () => {
    expect(priceLine(tea, 3)).toMatchObject({ net: 375, tax: 75, gross: 450 });
  });

  it('sums totals across lines', () => {
    const t = sumTotals([priceLine(tea, 2), priceLine(bread, 1)]);
    expect(t).toEqual({ net: 390, tax: 50, gross: 440, itemCount: 3 });
  });

  it('gives the gross unit price', () => {
    expect(grossUnitPrice(tea)).toBe(150);
  });
});

describe('checkTender', () => {
  it('gives change on cash', () => {
    expect(checkTender(440, [{ method: 'cash', amount: 500 }])).toEqual({ ok: true, paid: 500, change: 60 });
  });

  it('accepts exact card payment', () => {
    expect(checkTender(440, [{ method: 'card', amount: 440 }]).ok).toBe(true);
  });

  it('rejects short payment', () => {
    expect(checkTender(440, [{ method: 'cash', amount: 400 }]).ok).toBe(false);
  });

  it('rejects card over the amount due', () => {
    expect(checkTender(440, [{ method: 'card', amount: 500 }]).ok).toBe(false);
  });

  it('allows split cash and card', () => {
    expect(checkTender(440, [{ method: 'card', amount: 300 }, { method: 'cash', amount: 200 }])).toEqual({
      ok: true,
      paid: 500,
      change: 60,
    });
  });
});
