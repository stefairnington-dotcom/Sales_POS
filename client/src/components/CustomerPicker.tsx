import { useEffect, useState } from 'react';
import type { Customer } from '@pos/shared';
import { api } from '../api';
import { Modal } from './Modal';

interface Props {
  current: Customer | null;
  onPick: (c: Customer) => void;
  onClose: () => void;
}

export function CustomerPicker({ current, onPick, onClose }: Props) {
  const [search, setSearch] = useState('');
  const [list, setList] = useState<Customer[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      api.customers(search.trim() || undefined).then(setList).catch((e) => setError((e as Error).message));
    }, 150);
    return () => clearTimeout(t);
  }, [search]);

  return (
    <Modal title="Choose customer" onClose={onClose}>
      <input
        className="search"
        autoFocus
        placeholder="Search name or account number"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      {error && <div className="error">{error}</div>}
      <ul className="pick-list">
        {list.map((c) => (
          <li key={c.id}>
            <button className={`pick ${current?.id === c.id ? 'active' : ''}`} onClick={() => onPick(c)}>
              <strong>{c.name}</strong>
              <span className="muted">{c.accountNo}</span>
            </button>
          </li>
        ))}
        {list.length === 0 && <li className="muted">No customers match.</li>}
      </ul>
    </Modal>
  );
}
