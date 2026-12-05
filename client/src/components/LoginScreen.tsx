import { useEffect, useState } from 'react';
import type { User } from '@pos/shared';
import { api } from '../api';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];

export function LoginScreen({ onLogin }: { onLogin: (u: User) => void }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const press = (k: string) => {
    setError(null);
    if (k === 'C') setPin('');
    else if (k === '⌫') setPin((p) => p.slice(0, -1));
    else setPin((p) => (p.length < 8 ? p + k : p));
  };

  const submit = async () => {
    if (!pin || busy) return;
    setBusy(true);
    try {
      onLogin(await api.login(pin));
    } catch (e) {
      setError((e as Error).message);
      setPin('');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace') press('⌫');
      else if (e.key === 'Escape') press('C');
      else if (e.key === 'Enter') submit();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="login">
      <div className="login-card">
        <h1>Sales POS</h1>
        <p className="muted">Enter your PIN</p>
        <div className="pin-display" aria-live="polite">
          {pin ? '•'.repeat(pin.length) : <span className="muted">––––</span>}
        </div>
        {error && <div className="error">{error}</div>}
        <div className="keypad">
          {KEYS.map((k) => (
            <button key={k} className="key" onClick={() => press(k)}>
              {k}
            </button>
          ))}
        </div>
        <button className="btn primary block" disabled={!pin || busy} onClick={submit}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
        <p className="muted small">Demo PINs: 1234 or 9999</p>
      </div>
    </div>
  );
}
