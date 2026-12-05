import type { Category, Customer, Product } from '@pos/shared';

export const users = [
  { id: 'u1', name: 'Alex Cashier', pin: '1234' },
  { id: 'u2', name: 'Sam Manager', pin: '9999' },
];

export const categories: Category[] = [
  { id: 'fixings', name: 'Fixings' },
  { id: 'ironmongery', name: 'Ironmongery' },
  { id: 'metal', name: 'Metal stock' },
  { id: 'tools', name: 'Hand tools' },
  { id: 'building', name: 'Building supplies' },
];

const p = (
  id: string,
  code: string,
  name: string,
  categoryId: string,
  unitPrice: number,
  barcode?: string,
  taxRate = 0.2,
): Product => ({ id, code, name, categoryId, unitPrice, taxRate, barcode, stock: 50 });

// Prices are net of tax, in cents.
export const products: Product[] = [
  p('p01', 'FX-WS450', 'Wood screws 4x50mm (box 200)', 'fixings', 595, '5000000000011'),
  p('p02', 'FX-CS10', 'Coach screws M10x100 (10)', 'fixings', 450, '5000000000028'),
  p('p03', 'FX-WP8', 'Wall plugs 8mm (100)', 'fixings', 325),
  p('p04', 'FX-BLT12', 'Hex bolts M12x80 zinc (10)', 'fixings', 720),
  p('p05', 'FX-ANC10', 'Concrete anchors M10 (4)', 'fixings', 899),
  p('p06', 'IR-HNG100', 'Butt hinges 100mm (pair)', 'ironmongery', 650, '5000000000035'),
  p('p07', 'IR-LCK64', 'Mortice sashlock 64mm', 'ironmongery', 1850),
  p('p08', 'IR-HSP150', 'Hasp and staple 150mm', 'ironmongery', 425),
  p('p09', 'IR-GB200', 'Gate bolt 200mm galvanised', 'ironmongery', 575, '5000000000042'),
  p('p10', 'MT-ANG40', 'Steel angle 40x40x5mm 3m', 'metal', 2450, '5000000000059'),
  p('p11', 'MT-FLT50', 'Steel flat bar 50x6mm 3m', 'metal', 1975),
  p('p12', 'MT-BOX40', 'Steel box section 40x40x3mm 3m', 'metal', 3150),
  p('p13', 'MT-ROD12', 'Threaded rod M12 1m zinc', 'metal', 395, '5000000000066'),
  p('p14', 'MT-ALA25', 'Aluminium angle 25x25x2mm 2m', 'metal', 1280),
  p('p15', 'MT-GSH1', 'Galvanised sheet 1mm 1x2m', 'metal', 4650),
  p('p16', 'TL-HAM20', 'Claw hammer 20oz', 'tools', 1499, '5000000000073'),
  p('p17', 'TL-TAP8', 'Tape measure 8m', 'tools', 899),
  p('p18', 'TL-HSW300', 'Hacksaw 300mm', 'tools', 1150),
  p('p19', 'TL-LVL600', 'Spirit level 600mm', 'tools', 1675, '5000000000080'),
  p('p20', 'BD-CEM25', 'Cement 25kg', 'building', 750, '5000000000097'),
  p('p21', 'BD-SIL310', 'Silicone sealant clear 310ml', 'building', 495),
  p('p22', 'BD-FOM750', 'Expanding foam 750ml', 'building', 825),
];

export const customers: Customer[] = [
  { id: 'c0', accountNo: 'CASH', name: 'Walk-in customer', walkIn: true },
  { id: 'c1', accountNo: 'HARP01', name: 'Harper Building Services', email: 'accounts@harper.example' },
  { id: 'c2', accountNo: 'RIDG02', name: 'Ridgeway Steel Fabrications', email: 'office@ridgeway.example' },
  { id: 'c3', accountNo: 'OAKF03', name: 'Oakfield Joinery' },
];
