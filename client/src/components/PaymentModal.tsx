import { useState } from 'react';
import { checkTender, formatMoney, type Money, type Payment, type PaymentMethod } from '@pos/shared';
import { Modal } from './Modal';

interface Props {
  due: Money;
  onPay: (payments: Payment[]) => Promise<void>;
  onClose: () => void;
}

const CURRENCY_SYMBOL = formatMoney(0).replace(/[\d.,\s]/g, '');
const QUICK_NOTES = [500, 1000, 2000, 5000, 10000];

export function PaymentModal({ due, onPay, onClose }: Props) {
  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [entry, setEntry] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const tendered = method === 'card' ? due : entry ? Math.round(parseFloat(entry) * 100) : due;
  const payments: Payment[] = Number.isFinite(tendered) ? [{ method, amount: tendered }] : [];
  const check = checkTender(due, payments);

  const submit = async (override?: Payment[]) => {
    const toSend = override ?? payments;
    const result = checkTender(due, toSend);
    if (!result.ok) {
      setError(result.error ?? 'Payment not accepted');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onPay(toSend);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title="Take payment" onClose={busy ? undefined : onClose}>
      <div className="due">
        <span className="muted">Amount due</span>
        <strong>{formatMoney(due)}</strong>
      </div>
      <div className="seg">
        <button className={`seg-btn ${method === 'cash' ? 'active' : ''}`} onClick={() => setMethod('cash')}>
          Cash
        </button>
        <button className={`seg-btn ${method === 'card' ? 'active' : ''}`} onClick={() => setMethod('card')}>
          Card
        </button>
      </div>

      {method === 'cash' ? (
        <>
          <label className="field">
            <span>Cash tendered ({CURRENCY_SYMBOL})</span>
            <input
              className="search"
              inputMode="decimal"
              autoFocus
              placeholder={(due / 100).toFixed(2)}
              value={entry}
              onChange={(e) => setEntry(e.target.value.replace(/[^\d.]/g, ''))}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
            />
          </label>
          <div className="chips">
            <button className="chip" disabled={busy} onClick={() => submit([{ method: 'cash', amount: due }])}>
              Exact
            </button>
            {QUICK_NOTES.filter((n) => n >= due).map((n) => (
              <button key={n} className="chip" disabled={busy} onClick={() => submit([{ method: 'cash', amount: n }])}>
                {formatMoney(n)}
              </button>
            ))}
          </div>
          <div className="due">
            <span className="muted">Change</span>
            <strong>{check.ok ? formatMoney(check.change) : '–'}</strong>
          </div>
        </>
      ) : (
        <p className="muted">Take {formatMoney(due)} on the card terminal, then confirm here.</p>
      )}

      {error && <div className="error">{error}</div>}
      <button className="btn primary block" disabled={busy || !check.ok} onClick={() => submit()}>
        {busy ? 'Posting to ERP…' : method === 'card' ? 'Card payment taken' : 'Complete sale'}
      </button>
    </Modal>
  );
}
