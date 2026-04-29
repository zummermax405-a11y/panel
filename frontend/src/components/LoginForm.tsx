import { useState } from 'react';
import axios from 'axios';

type Props = {
  onLogin: (token: string) => void;
};

export default function LoginForm({ onLogin }: Props) {
  const [email, setEmail] = useState('admin@shadowvpn.local');
  const [password, setPassword] = useState('password');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      const response = await axios.post('/api/auth/login', { email, password });
      onLogin(response.data.token);
    } catch (err) {
      setError('Неверный логин или пароль');
    }
  };

  return (
    <section className="panel card login-card">
      <h1>Вход в ShadowVPN</h1>
      <p>Управление клиентами, ключами и протоколами VPN.</p>
      <form onSubmit={handleSubmit}>
        <label>
          Email
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
        </label>
        <label>
          Пароль
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required />
        </label>
        {error && <div className="alert">{error}</div>}
        <button type="submit">Войти</button>
      </form>
    </section>
  );
}
