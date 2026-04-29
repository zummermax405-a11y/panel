import { Router, Request, Response } from 'express';
import { requireAuth } from '../middleware/auth';
import { getDb } from '../db';

const router = Router();
router.use(requireAuth);

router.get('/', async (_req: Request, res: Response) => {
  const db = getDb();
  const clients = await db.all('SELECT * FROM clients ORDER BY id DESC');
  res.json(clients);
});

router.post('/', async (req: Request, res: Response) => {
  const { name, protocol, publicKey, expiresAt, notes } = req.body;
  if (!name || !protocol) {
    return res.status(400).json({ message: 'Имя клиента и протокол обязательны' });
  }

  const db = getDb();
  const result = await db.run(
    'INSERT INTO clients (name, protocol, publicKey, expiresAt, notes, isActive) VALUES (?, ?, ?, ?, ?, 1)',
    name,
    protocol,
    publicKey || null,
    expiresAt || null,
    notes || null
  );

  const client = await db.get('SELECT * FROM clients WHERE id = ?', result.lastID);
  res.status(201).json(client);
});

router.patch('/:id', async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const { name, protocol, publicKey, expiresAt, isActive, notes } = req.body;
  const db = getDb();
  const existing = await db.get('SELECT * FROM clients WHERE id = ?', id);
  if (!existing) {
    return res.status(404).json({ message: 'Клиент не найден' });
  }

  await db.run(
    'UPDATE clients SET name = ?, protocol = ?, publicKey = ?, expiresAt = ?, isActive = ?, notes = ? WHERE id = ?',
    name ?? existing.name,
    protocol ?? existing.protocol,
    publicKey ?? existing.publicKey,
    expiresAt ?? existing.expiresAt,
    typeof isActive === 'boolean' ? (isActive ? 1 : 0) : existing.isActive,
    notes ?? existing.notes,
    id
  );

  const updated = await db.get('SELECT * FROM clients WHERE id = ?', id);
  res.json(updated);
});

router.delete('/:id', async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const db = getDb();
  await db.run('DELETE FROM clients WHERE id = ?', id);
  res.status(204).send();
});

export default router;
