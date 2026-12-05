import { formatMoney, type PricedLine, type Totals } from '@pos/shared';

interface Props {
  lines: PricedLine[];
  totals: Totals;
  onQty: (productId: string, qty: number) => void;
  onRemove: (productId: string) => void;
  onClear: () => void;
  onPay: () => void;
}

export function BasketPanel({ lines, totals, onQty, onRemove, onClear, onPay }: Props) {
  return (
    <section className="panel basket">
      <div className="basket-head">
        <h2>Basket</h2>
        <button className="btn ghost" disabled={!lines.length} onClick={onClear}>
          Clear
        </button>
      </div>
      <ul className="lines">
        {lines.length === 0 && <li className="muted empty">Tap a product or scan a barcode to start a sale.</li>}
        {lines.map((l) => (
          <li key={l.productId} className="line">
            <div className="line-info">
              <span className="line-name">{l.name}</span>
              <span className="muted small">
                {formatMoney(l.gross / l.qty)} each{l.taxRate ? ` · VAT ${Math.round(l.taxRate * 100)}%` : ''}
              </span>
            </div>
            <div className="qty">
              <button className="qty-btn" aria-label={`Less ${l.name}`} onClick={() => onQty(l.productId, l.qty - 1)}>
                −
              </button>
              <span className="qty-val">{l.qty}</span>
              <button className="qty-btn" aria-label={`More ${l.name}`} onClick={() => onQty(l.productId, l.qty + 1)}>
                +
              </button>
            </div>
            <span className="line-total">{formatMoney(l.gross)}</span>
            <button className="remove" aria-label={`Remove ${l.name}`} onClick={() => onRemove(l.productId)}>
              ×
            </button>
          </li>
        ))}
      </ul>
      <div className="totals">
        <div>
          <span>Items</span>
          <span>{totals.itemCount}</span>
        </div>
        <div>
          <span>Net</span>
          <span>{formatMoney(totals.net)}</span>
        </div>
        <div>
          <span>VAT</span>
          <span>{formatMoney(totals.tax)}</span>
        </div>
        <div className="grand">
          <span>Total</span>
          <span>{formatMoney(totals.gross)}</span>
        </div>
      </div>
      <button className="btn primary block pay" disabled={!lines.length} onClick={onPay}>
        Pay {formatMoney(totals.gross)}
      </button>
    </section>
  );
}
