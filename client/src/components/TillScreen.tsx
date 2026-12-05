import { useCallback, useEffect, useReducer, useState } from 'react';
import type { Customer, Order, Payment, Product, User } from '@pos/shared';
import { api, DEMO } from '../api';
import { basketReducer, previewBasket } from '../basket';
import { BasketPanel } from './BasketPanel';
import { CustomerPicker } from './CustomerPicker';
import { PaymentModal } from './PaymentModal';
import { ProductPanel } from './ProductPanel';
import { Receipt } from './Receipt';

type Modal = 'customer' | 'payment' | null;

export function TillScreen({ user, onLogout }: { user: User; onLogout: () => void }) {
  const [lines, dispatch] = useReducer(basketReducer, []);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [walkIn, setWalkIn] = useState<Customer | null>(null);
  const [modal, setModal] = useState<Modal>(null);
  const [order, setOrder] = useState<Order | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const { priced, totals } = previewBasket(lines);

  useEffect(() => {
    api
      .customers()
      .then((list) => {
        const w = list.find((c) => c.walkIn) ?? null;
        setWalkIn(w);
        setCustomer((c) => c ?? w);
      })
      .catch((e) => setToast((e as Error).message));
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const add = useCallback((product: Product) => dispatch({ type: 'add', product }), []);

  const pay = async (payments: Payment[]) => {
    if (!customer) throw new Error('Choose a customer first');
    const created = await api.createOrder({
      customerId: customer.id,
      lines: lines.map((l) => ({ productId: l.product.id, qty: l.qty })),
      payments,
    });
    setModal(null);
    setOrder(created);
  };

  const newSale = () => {
    dispatch({ type: 'clear' });
    setCustomer(walkIn);
    setOrder(null);
  };

  return (
    <div className="till">
      <header className="topbar">
        <strong>Sales POS</strong>
        {DEMO && <span className="demo-tag">Demo · sample data</span>}
        <button className="btn ghost" onClick={() => setModal('customer')}>
          Customer: <strong>{customer?.name ?? '…'}</strong>
        </button>
        <span className="spacer" />
        <span className="muted">{user.name}</span>
        <button className="btn ghost" onClick={onLogout}>
          Sign out
        </button>
      </header>

      <main className="till-body">
        <ProductPanel onAdd={add} onError={setToast} />
        <BasketPanel
          lines={priced}
          totals={totals}
          onQty={(productId, qty) => dispatch({ type: 'setQty', productId, qty })}
          onRemove={(productId) => dispatch({ type: 'remove', productId })}
          onClear={() => dispatch({ type: 'clear' })}
          onPay={() => setModal('payment')}
        />
      </main>

      {modal === 'customer' && (
        <CustomerPicker
          current={customer}
          onPick={(c) => {
            setCustomer(c);
            setModal(null);
          }}
          onClose={() => setModal(null)}
        />
      )}
      {modal === 'payment' && <PaymentModal due={totals.gross} onPay={pay} onClose={() => setModal(null)} />}
      {order && <Receipt order={order} onNewSale={newSale} />}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
