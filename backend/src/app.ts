import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initDatabase } from './db';
import authRouter from './routes/auth';
import clientsRouter from './routes/clients';
import protocolsRouter from './routes/protocols';
import healthRouter from './routes/health';

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;
const host = process.env.HOST || '0.0.0.0';
const corsOrigin = process.env.CORS_ORIGIN || '*';

app.use(cors({ origin: corsOrigin }));
app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/clients', clientsRouter);
app.use('/api/protocols', protocolsRouter);
app.use('/api/health', healthRouter);

app.listen(port, host, async () => {
  await initDatabase();
  console.log(`ShadowVPN backend listening on http://${host}:${port}`);
});
