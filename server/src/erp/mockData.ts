import type { Category, Customer, Product } from '@pos/shared';

export const users = [
  { id: 'u1', name: 'Alex Cashier', pin: '1234' },
  { id: 'u2', name: 'Sam Manager', pin: '9999' },
];

export const categories: Category[] = [
  { id: 'hot', name: 'Hot drinks' },
  { id: 'cold', name: 'Cold drinks' },
  { id: 'food', name: 'Food' },
  { id: 'snacks', name: 'Snacks' },
  { id: 'stationery', name: 'Stationery' },
];

const p = (
  id: string,
  code: string,
  name: string,
  categoryId: string,
  unitPrice: number,
  taxRate = 0.2,
  barcode?: string,
): Product => ({ id, code, name, categoryId, unitPrice, taxRate, barcode, stock: 50 });

export const products: Product[] = [
  p('p01', 'HOT-TEA', 'Tea', 'hot', 125, 0.2, '5000000000011'),
  p('p02', 'HOT-COF', 'Coffee', 'hot', 167, 0.2, '5000000000028'),
  p('p03', 'HOT-LAT', 'Latte', 'hot', 225, 0.2, '5000000000035'),
  p('p04', 'HOT-CHO', 'Hot chocolate', 'hot', 208),
  p('p05', 'CLD-WAT', 'Still water 500ml', 'cold', 83, 0.2, '5000000000042'),
  p('p06', 'CLD-SPK', 'Sparkling water 500ml', 'cold', 92),
  p('p07', 'CLD-OJ', 'Orange juice 330ml', 'cold', 150, 0.2, '5000000000059'),
  p('p08', 'CLD-COL', 'Cola 330ml', 'cold', 108),
  p('p09', 'FD-SAN', 'Ham sandwich', 'food', 350, 0, '5000000000066'),
  p('p10', 'FD-CHS', 'Cheese sandwich', 'food', 325, 0),
  p('p11', 'FD-SAL', 'Side salad', 'food', 275, 0),
  p('p12', 'FD-SOU', 'Soup of the day', 'food', 300, 0.2),
  p('p13', 'SN-CRS', 'Crisps', 'snacks', 79, 0.2, '5000000000073'),
  p('p14', 'SN-CHC', 'Chocolate bar', 'snacks', 88, 0.2, '5000000000080'),
  p('p15', 'SN-FRU', 'Fruit pot', 'snacks', 200, 0),
  p('p16', 'SN-CKE', 'Flapjack', 'snacks', 158),
  p('p17', 'ST-PEN', 'Ballpoint pen', 'stationery', 62, 0.2, '5000000000097'),
  p('p18', 'ST-PAD', 'A4 notepad', 'stationery', 208),
  p('p19', 'ST-ENV', 'Envelopes (10)', 'stationery', 150),
  p('p20', 'ST-TAP', 'Sticky tape', 'stationery', 117),
];

export const customers: Customer[] = [
  { id: 'c0', accountNo: 'CASH', name: 'Walk-in customer', walkIn: true },
  { id: 'c1', accountNo: 'ACME01', name: 'Acme Engineering Ltd', email: 'accounts@acme.example' },
  { id: 'c2', accountNo: 'BRIG02', name: 'Brightside Cafe', email: 'hello@brightside.example' },
  { id: 'c3', accountNo: 'NORT03', name: 'Northgate Primary School' },
];
