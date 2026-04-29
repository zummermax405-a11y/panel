import { Router, Request, Response } from 'express';
import { requireAuth } from '../middleware/auth';
import { getDb } from '../db';

const router = Router();
router.use(requireAuth);

router.get('/', async (_req: Request, res: Response) => {
  const db = getDb();
  const protocols = await db.all('SELECT name, description FROM protocols ORDER BY name');
  res.json(protocols);
});

export default router;
