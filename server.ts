import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { genererFiche } from './server/generateSheet.js';

try {
  process.loadEnvFile('.env.local');
} catch {
  // Ignore when .env.local is not present
}
try {
  process.loadEnvFile('.env');
} catch {
  // Ignore when .env is not present
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'kabo-genfiches-web' });
});

app.post('/api/sheets/generate', async (req, res) => {
  const result = await genererFiche(req.body);
  res.status(result.status).json(result.body);
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('{*path}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KABO GenFiches AI 2.0 Web Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
