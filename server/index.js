import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { getGeminiModel, isGeminiConfigured } from './geminiClient.js';
import {
  TutorSessionStore,
  buildPublicState,
  processTutorTurn,
} from './tutorEngine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

export function createApp({ aiEvaluator, serveStatic = true } = {}) {
  const app = express();
  const store = new TutorSessionStore();

  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      geminiConfigured: isGeminiConfigured(),
      model: getGeminiModel(),
    });
  });

  app.post('/api/tutor/new', (_req, res) => {
    const session = store.createSession();
    res.json({
      ...buildPublicState(session),
      geminiConfigured: isGeminiConfigured(),
    });
  });

  app.post('/api/tutor', async (req, res) => {
    try {
      const { sessionId, action = 'turn', message = '' } = req.body || {};

      if (
        sessionId !== undefined &&
        sessionId !== null &&
        (typeof sessionId !== 'string' || sessionId.length > 128)
      ) {
        return res.status(400).json({ error: 'Invalid session identifier.' });
      }

      if (action !== 'turn' && action !== 'show_solution') {
        return res.status(400).json({ error: 'Invalid tutor action.' });
      }

      if (typeof message === 'string' && message.length > 4000) {
        return res.status(400).json({
          error: 'Message exceeds maximum allowed length (4000 characters).',
        });
      }

      const session = store.getOrCreate(sessionId);
      const result = await processTutorTurn({
        session,
        action,
        message,
        ...(aiEvaluator ? { aiEvaluator } : {}),
      });

      return res.json(result);
    } catch (err) {
      const status = err.status || 500;
      return res.status(status).json({
        error: err.message || 'Internal server error',
      });
    }
  });

  if (serveStatic && existsSync(DIST_DIR)) {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  }

  return { app, store };
}

const isMainModule =
  process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isMainModule) {
  const port = Number(process.env.PORT) || 3001;
  const { app } = createApp();
  app.listen(port, () => {
    const keyStatus = isGeminiConfigured()
      ? `configured (${getGeminiModel()})`
      : 'not configured (add GEMINI_API_KEY in .env; using labelled fallback until added)';
    console.log(
      `[Lumina Backend] Listening on http://localhost:${port} | Gemini: ${keyStatus}`
    );
  });
}
