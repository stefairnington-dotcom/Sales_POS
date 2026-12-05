import { useEffect, useRef, useState } from 'react';
import { formatMoney, grossUnitPrice, type Category, type Product } from '@pos/shared';
import { api } from '../api';

interface Props {
  onAdd: (p: Product) => void;
  onError: (msg: string) => void;
}

export function ProductPanel({ onAdd, onError }: Props) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [category, setCategory] = useState<string | undefined>();
  const [search, setSearch] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api.categories().then(setCategories).catch((e) => onError((e as Error).message));
  }, [onError]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const t = setTimeout(() => {
      api
        .products({ search: search.trim() || undefined, category: search.trim() ? undefined : category })
        .then((list) => !cancelled && setProducts(list))
        .catch((e) => !cancelled && onError((e as Error).message))
        .finally(() => !cancelled && setLoading(false));
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [search, category, onError]);

  // Barcode scanners type the code and press Enter. Try an exact barcode match first.
  const onEnter = async () => {
    const code = search.trim();
    if (!code) return;
    try {
      onAdd(await api.productByBarcode(code));
      setSearch('');
    } catch {
      if (products.length === 1) {
        onAdd(products[0]);
        setSearch('');
      } else if (products.length === 0) {
        onError(`No product found for "${code}"`);
      }
    }
    inputRef.current?.focus();
  };

  return (
    <section className="panel products">
      <input
        ref={inputRef}
        className="search"
        autoFocus
        placeholder="Search name or code, or scan a barcode"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && onEnter()}
      />
      <div className="chips">
        <button className={`chip ${!category ? 'active' : ''}`} onClick={() => setCategory(undefined)}>
          All
        </button>
        {categories.map((c) => (
          <button key={c.id} className={`chip ${category === c.id ? 'active' : ''}`} onClick={() => setCategory(c.id)}>
            {c.name}
          </button>
        ))}
      </div>
      <div className="grid">
        {products.map((p) => (
          <button key={p.id} className="tile" onClick={() => onAdd(p)}>
            <span className="tile-name">{p.name}</span>
            <span className="tile-code">{p.code}</span>
            <span className="tile-price">{formatMoney(grossUnitPrice(p))}</span>
          </button>
        ))}
        {!loading && products.length === 0 && <p className="muted">No products match.</p>}
      </div>
    </section>
  );
}
