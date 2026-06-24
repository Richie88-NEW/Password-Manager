import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { ensureSchema, getDataFile } from './db.js';
import { vaultRouter } from './routes/vault.js';
import { accountsRouter } from './routes/accounts.js';
import { requireAuth } from './middleware.js';

async function waitForSchema() {
  let lastError = null;
  for (let i = 0; i < 20; i += 1) {
    try {
      await ensureSchema();
      return;
    } catch (e) {
      lastError = e;
      await new Promise(r => setTimeout(r, 750));
    }
  }
  throw lastError;
}

await waitForSchema();

const app = express();
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true);
      if (origin === config.corsOrigin) return cb(null, true);
      if (/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) return cb(null, true);
      return cb(null, false);
    }
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/vault', vaultRouter);
app.use('/api/accounts', requireAuth, accountsRouter);

app.use((err, _req, res, _next) => {
  const message = err instanceof Error ? err.message : 'Internal error';
  res.status(500).json({ error: message });
});

app.listen(config.port, '127.0.0.1', () => {
  console.log(`API listening on http://127.0.0.1:${config.port}`);
  console.log(`Local data file: ${getDataFile()}`);
});

