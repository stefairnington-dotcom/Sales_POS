import { formatMoney, LOCALE, type Order } from '@pos/shared';
import { DEMO } from '../api';
import { Modal } from './Modal';

export function Receipt({ order, onNewSale }: { order: Order; onNewSale: () => void }) {
  const when = new Date(order.createdAt);
  const emailHref = order.customer.email
    ? `mailto:${order.customer.email}?subject=${encodeURIComponent(`Receipt ${order.documentNo}`)}&body=${encodeURIComponent(
        receiptText(order),
      )}`
    : undefined;

  return (
    <Modal title="Sale complete">
      <div className="receipt" id="receipt">
        <div className="r-center">
          <strong>Sales POS</strong>
          <div>{order.documentNo}</div>
          <div>{when.toLocaleString(LOCALE)}</div>
          <div>Served by {order.cashier.name}</div>
          {!order.customer.walkIn && (
            <div>
              {order.customer.name} ({order.customer.accountNo})
            </div>
          )}
        </div>
        <hr />
        {order.lines.map((l) => (
          <div key={l.productId} className="r-row">
            <span>
              {l.qty} × {l.name}
            </span>
            <span>{formatMoney(l.gross)}</span>
          </div>
        ))}
        <hr />
        <div className="r-row">
          <span>Net</span>
          <span>{formatMoney(order.totals.net)}</span>
        </div>
        <div className="r-row">
          <span>Tax</span>
          <span>{formatMoney(order.totals.tax)}</span>
        </div>
        <div className="r-row r-total">
          <span>Total</span>
          <span>{formatMoney(order.totals.gross)}</span>
        </div>
        {order.payments.map((p, i) => (
          <div key={i} className="r-row">
            <span>{p.method === 'cash' ? 'Cash' : 'Card'}</span>
            <span>{formatMoney(p.amount)}</span>
          </div>
        ))}
        {order.change > 0 && (
          <div className="r-row r-total">
            <span>Change</span>
            <span>{formatMoney(order.change)}</span>
          </div>
        )}
        <hr />
        <div className="r-center">Thank you</div>
      </div>
      <div className="actions">
        {!DEMO && (
          <button className="btn" onClick={() => window.print()}>
            Print receipt
          </button>
        )}
        {!DEMO && emailHref && (
          <a className="btn" href={emailHref}>
            Email receipt
          </a>
        )}
        <button className="btn primary" autoFocus onClick={onNewSale}>
          New sale
        </button>
      </div>
    </Modal>
  );
}

function receiptText(o: Order): string {
  const rows = o.lines.map((l) => `${l.qty} x ${l.name}  ${formatMoney(l.gross)}`);
  return [
    `Receipt ${o.documentNo}`,
    new Date(o.createdAt).toLocaleString(LOCALE),
    '',
    ...rows,
    '',
    `Total ${formatMoney(o.totals.gross)} (tax ${formatMoney(o.totals.tax)})`,
  ].join('\n');
}
