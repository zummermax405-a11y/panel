import { useEffect, useState } from 'react';
import LoginForm from './components/LoginForm';
import Dashboard from './components/Dashboard';

function App() {
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('shadowvpn_token');
    if (stored) {
      setToken(stored);
    }
  }, []);

  const handleLogin = (newToken: string) => {
    localStorage.setItem('shadowvpn_token', newToken);
    setToken(newToken);
  };

  const handleLogout = () => {
    localStorage.removeItem('shadowvpn_token');
    setToken(null);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">ShadowVPN</div>
        {token && <button className="ghost-button" onClick={handleLogout}>Выйти</button>}
      </header>
      <main>
        {token ? <Dashboard token={token} /> : <LoginForm onLogin={handleLogin} />}
      </main>
    </div>
  );
}

export default App;
