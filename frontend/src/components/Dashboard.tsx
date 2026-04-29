import { useEffect, useState } from 'react';
import axios from 'axios';
import ClientsTable from './ClientsTable';

type Client = {
  id: number;
  name: string;
  protocol: string;
  publicKey?: string;
  expiresAt?: string;
  isActive: 0 | 1;
  notes?: string;
};

type Protocol = {
  name: string;
  description: string;
};

export default function Dashboard({ token }: { token: string }) {
  const [clients, setClients] = useState<Client[]>([]);
  const [protocols, setProtocols] = useState<Protocol[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    axios.defaults.headers.common.Authorization = `Bearer ${token}`;
    fetchProtocols();
    fetchClients();
  }, [token]);

  const fetchProtocols = async () => {
    const response = await axios.get('/api/protocols');
    setProtocols(response.data);
  };

  const fetchClients = async () => {
    const response = await axios.get('/api/clients');
    setClients(response.data);
  };

  const handleToggle = async (client: Client) => {
    await axios.patch(`/api/clients/${client.id}`, { isActive: client.isActive === 1 ? false : true });
    setMessage(`Клиент ${client.name} обновлён`);
    fetchClients();
  };

  return (
    <div className="dashboard-shell">
      <section className="panel hero-panel">
        <h2>Панель управления ShadowVPN</h2>
        <p>Добавляйте клиентов, контролируйте протоколы, ключи и сроки действия.</p>
      </section>

      {message && <div className="notice">{message}</div>}

      <section className="panel protocol-panel">
        <h3>Поддерживаемые протоколы</h3>
        <div className="protocol-grid">
          {protocols.map((protocol) => (
            <article key={protocol.name} className="protocol-card">
              <h4>{protocol.name}</h4>
              <p>{protocol.description}</p>
            </article>
          ))}
        </div>
      </section>

      <ClientsTable clients={clients} onToggle={handleToggle} refresh={fetchClients} protocols={protocols} />
    </div>
  );
}
