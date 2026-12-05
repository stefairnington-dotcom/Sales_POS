import { useState } from 'react';
import type { User } from '@pos/shared';
import { api } from './api';
import { LoginScreen } from './components/LoginScreen';
import { TillScreen } from './components/TillScreen';

export function App() {
  const [user, setUser] = useState<User | null>(() => api.savedUser());

  if (!user) return <LoginScreen onLogin={setUser} />;
  return (
    <TillScreen
      user={user}
      onLogout={async () => {
        await api.logout();
        setUser(null);
      }}
    />
  );
}
