import { useEffect, useState } from 'react';
import axios from 'axios';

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
};

type Props = {
  clients: Client[];
  protocols: Protocol[];
  onToggle: (client: Client) => void;
  refresh: () => void;
};

export default function ClientsTable({ clients, protocols, onToggle, refresh }: Props) {
  const [newClient, setNewClient] = useState({ name: '', protocol: '', publicKey: '', expiresAt: '', notes: '' });

  useEffect(() => {
    if (!newClient.protocol && protocols.length > 0) {
      setNewClient((state) => ({ ...state, protocol: protocols[0].name }));
    }
  }, [protocols]);

  const handleCreate = async () => {
    if (!newClient.name || !newClient.protocol) return;
    await axios.post('/api/clients', newClient);
    setNewClient({ name: '', protocol: protocols[0]?.name || '', publicKey: '', expiresAt: '', notes: '' });
    refresh();
  };

  return (
    <section className="panel clients-panel">
      <div className="clients-header">
        <h3>Список клиентов</h3>
        <button onClick={refresh}>Обновить</button>
      </div>

      <div className="table-responsive">
        <table>
          <thead>
            <tr>
              <th>Имя</th>
              <th>Протокол</th>
              <th>Ключ</th>
              <th>Истекает</th>
              <th>Статус</th>
              <th>Действие</th>
            </tr>
          </thead>
          <tbody>
            {clients.map((client) => (
              <tr key={client.id} className={client.isActive ? '' : 'disabled-row'}>
                <td>{client.name}</td>
                <td>{client.protocol}</td>
                <td>{client.publicKey || 'Не задан'}</td>
                <td>{client.expiresAt || 'Не задано'}</td>
                <td>{client.isActive === 1 ? 'Активен' : 'Отключён'}</td>
                <td>
                  <button className="small-button" onClick={() => onToggle(client)}>
                    {client.isActive === 1 ? 'Отключить' : 'Включить'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card form-card">
        <h4>Добавить нового клиента</h4>
        <div className="form-grid">
          <label>
            Имя клиента
            <input value={newClient.name} onChange={(e) => setNewClient({ ...newClient, name: e.target.value })} />
          </label>
          <label>
            Протокол
            <select value={newClient.protocol} onChange={(e) => setNewClient({ ...newClient, protocol: e.target.value })}>
              {protocols.map((protocol) => (
                <option key={protocol.name} value={protocol.name}>
                  {protocol.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Публичный ключ
            <input value={newClient.publicKey} onChange={(e) => setNewClient({ ...newClient, publicKey: e.target.value })} />
          </label>
          <label>
            Дата истечения
            <input type="date" value={newClient.expiresAt} onChange={(e) => setNewClient({ ...newClient, expiresAt: e.target.value })} />
          </label>
          <label className="full-width">
            Примечания
            <textarea value={newClient.notes} onChange={(e) => setNewClient({ ...newClient, notes: e.target.value })} />
          </label>
        </div>
        <button className="primary-button" onClick={handleCreate}>
          Создать клиента
        </button>
      </div>
    </section>
  );
}
