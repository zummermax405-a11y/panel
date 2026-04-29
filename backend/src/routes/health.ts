import { Router } from 'express';

const router = Router();
router.get('/', (_, res) => {
  res.json({ status: 'ok', service: 'ShadowVPN backend' });
});

export default router;
