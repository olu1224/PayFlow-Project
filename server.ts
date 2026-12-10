import dotenv from 'dotenv';
dotenv.config();
dotenv.config({ path: '.env.local' });

import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import type { IncomingMessage } from 'http';
import type { Duplex } from 'stream';
import {
  createServerLiveSession,
  extractErrorStatus,
  normalizeCountry,
  runAnalyzeCreditScore,
  runChatMessage,
  runChatMessageStream,
  runEditImage,
  runFindNearbyBanksOrAgents,
  runGenerateBudgetStrategy,
  runGenerateImage,
} from './server/gemini.ts';
import type { ChatTurn } from './server/gemini.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ALLOWED_IMAGE_SIZES = new Set(['1K', '2K', '4K']);
const ALLOWED_ASPECT_RATIOS = new Set(['1:1', '16:9', '9:16', '4:3', '3:4']);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Credit Score Analysis (Structured JSON)
  app.post('/api/gemini/credit-score', async (req, res) => {
    try {
      const { transactions, userProfile } = req.body ?? {};
      if (!Array.isArray(transactions) || !userProfile || typeof userProfile !== 'object') {
        res.status(400).json({ error: 'Invalid credit analysis payload.' });
        return;
      }
      const result = await runAnalyzeCreditScore(transactions, userProfile);
      res.json(result);
    } catch (err) {
      const { status, message } = extractErrorStatus(err);
      res.status(status).json({ error: message });
    }
  });

  // Budget Strategy Generation
  app.post('/api/gemini/budget-strategy', async (req, res) => {
    try {
      const { goals, balance, currency, country } = req.body ?? {};
      if (!Array.isArray(goals) || typeof balance !== 'number' || !Number.isFinite(balance)) {
        res.status(400).json({ error: 'Invalid budget strategy payload.' });
        return;
      }
      const safeCurrency = typeof currency === 'string' && currency.length <= 10 ? currency : 'NGN';
      const text = await runGenerateBudgetStrategy(goals, balance, safeCurrency, country);
      res.json({ text });
    } catch (err) {
      const { status, message } = extractErrorStatus(err);
      res.status(status).json({ error: message });
    }
  });

  // Multi-turn Chat (Standard JSON response)
  app.post('/api/gemini/chat', async (req, res) => {
    try {
      const { country, history, message } = req.body ?? {};
      if (typeof message !== 'string' || !message.trim() || message.length > 8000) {
        res.status(400).json({ error: 'Message must be a non-empty string under 8000 characters.' });
        return;
      }
      const text = await runChatMessage(country, (history ?? []) as ChatTurn[], message.trim());
      res.json({ text });
    } catch (err) {
      const { status, message } = extractErrorStatus(err);
      res.status(status).json({ error: message });
    }
  });

  // Multi-turn Chat (SSE Streaming response)
  app.post('/api/gemini/chat/stream', async (req, res) => {
    const { country, history, message } = req.body ?? {};
    if (typeof message !== 'string' || !message.trim() || message.length > 8000) {
      res.status(400).json({ error: 'Message must be a non-empty string under 8000 characters.' });
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    try {
      const stream = await runChatMessageStream(country, (history ?? []) as ChatTurn[], message.trim());
      for await (const chunk of stream) {
        const text = chunk.text;
        if (text) {
          res.write(`data: ${JSON.stringify({ text })}\n\n`);
        }
      }
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (err) {
      const { message: errMsg } = extractErrorStatus(err);
      res.write(`data: ${JSON.stringify({ error: errMsg })}\n\n`);
      res.end();
    }
  });

  // Nearby Banks & Cash Agents (Area Summary & Grounding)
  app.post('/api/gemini/nearby', async (req, res) => {
    try {
      const { location, query, country, verifiedPlaces } = req.body ?? {};
      const lat = Number(location?.lat);
      const lng = Number(location?.lng);
      if (
        !Number.isFinite(lat) ||
        !Number.isFinite(lng) ||
        lat < -90 ||
        lat > 90 ||
        lng < -180 ||
        lng > 180 ||
        typeof query !== 'string' ||
        !query.trim() ||
        query.length > 500
      ) {
        res.status(400).json({ error: 'Valid coordinates and query are required.' });
        return;
      }

      const safePlaces = Array.isArray(verifiedPlaces)
        ? verifiedPlaces
            .slice(0, 15)
            .filter((p) => p && typeof p.name === 'string' && p.name.trim().length > 0)
        : undefined;

      const result = await runFindNearbyBanksOrAgents(
        { lat, lng },
        query.trim(),
        country,
        safePlaces
      );
      res.json(result);
    } catch (err) {
      const { status, message } = extractErrorStatus(err);
      res.status(status).json({ error: message });
    }
  });

  // Image Generation
  app.post('/api/gemini/generate-image', async (req, res) => {
    try {
      const { prompt, size = '1K', aspectRatio = '1:1' } = req.body ?? {};
      if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > 2000) {
        res.status(400).json({ error: 'Prompt must be a non-empty string under 2000 characters.' });
        return;
      }
      const safeSize = ALLOWED_IMAGE_SIZES.has(size) ? (size as '1K' | '2K' | '4K') : '1K';
      const safeRatio = ALLOWED_ASPECT_RATIOS.has(aspectRatio)
        ? (aspectRatio as '1:1' | '16:9' | '9:16' | '4:3' | '3:4')
        : '1:1';

      const imageUrl = await runGenerateImage(prompt.trim(), safeSize, safeRatio);
      res.json({ imageUrl });
    } catch (err) {
      const { status, message } = extractErrorStatus(err);
      res.status(status).json({ error: message });
    }
  });

  // Image Editing
  app.post('/api/gemini/edit-image', async (req, res) => {
    try {
      const { imageDataUrl, prompt } = req.body ?? {};
      if (
        typeof imageDataUrl !== 'string' ||
        typeof prompt !== 'string' ||
        !prompt.trim() ||
        prompt.length > 2000
      ) {
        res.status(400).json({ error: 'Valid image data and edit prompt are required.' });
        return;
      }
      const imageUrl = await runEditImage(imageDataUrl, prompt.trim());
      res.json({ imageUrl });
    } catch (err) {
      const { status, message } = extractErrorStatus(err);
      res.status(status).json({ error: message });
    }
  });

  // Attach Vite middleware in dev or serve built assets in production
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req, res, next) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found.' });
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'), (err) => {
        if (err) next(err);
      });
    });
  }

  const server = http.createServer(app);

  // WebSocket bridge for Gemini Live API (/api/live)
  const wss = new WebSocketServer({ noServer: true, maxPayload: 1024 * 1024 });

  server.on('upgrade', (request: IncomingMessage, socket: Duplex, head: Buffer) => {
    try {
      const url = new URL(request.url || '/', `http://${request.headers.host || 'localhost'}`);
      if (url.pathname === '/api/live') {
        wss.handleUpgrade(request, socket, head, (ws) => {
          wss.emit('connection', ws, request);
        });
      }
    } catch {
      socket.destroy();
    }
  });

  wss.on('connection', async (clientWs: WebSocket, request: IncomingMessage) => {
    let liveSession: Awaited<ReturnType<typeof createServerLiveSession>> | null = null;
    let isClosed = false;

    const cleanup = () => {
      if (isClosed) return;
      isClosed = true;
      try {
        liveSession?.close();
      } catch {
        // ignore close errors
      }
      liveSession = null;
    };

    try {
      const url = new URL(request.url || '/', `http://${request.headers.host || 'localhost'}`);
      const country = normalizeCountry(url.searchParams.get('country'));

      liveSession = await createServerLiveSession(country, {
        onAudio: (audio) => {
          if (clientWs.readyState === WebSocket.OPEN) {
            clientWs.send(JSON.stringify({ audio }));
          }
        },
        onInterrupted: () => {
          if (clientWs.readyState === WebSocket.OPEN) {
            clientWs.send(JSON.stringify({ interrupted: true }));
          }
        },
        onError: (err) => {
          const { message } = extractErrorStatus(err);
          if (clientWs.readyState === WebSocket.OPEN) {
            clientWs.send(JSON.stringify({ error: message }));
          }
        },
        onClose: () => {
          cleanup();
          if (clientWs.readyState === WebSocket.OPEN) {
            clientWs.close();
          }
        },
      });

      if (isClosed) {
        cleanup();
        return;
      }

      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify({ type: 'ready' }));
      }
    } catch (err) {
      const { message } = extractErrorStatus(err);
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify({ error: message }));
        clientWs.close(1011, 'Live session initialization failed');
      }
      cleanup();
      return;
    }

    clientWs.on('message', (raw) => {
      if (!liveSession || isClosed) return;
      try {
        const parsed = JSON.parse(raw.toString());
        if (typeof parsed?.audio === 'string' && parsed.audio.length > 0) {
          liveSession.sendRealtimeInput({
            audio: { data: parsed.audio, mimeType: 'audio/pcm;rate=16000' },
          });
        }
      } catch {
        // Ignore malformed client frames
      }
    });

    clientWs.on('close', cleanup);
    clientWs.on('error', cleanup);
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Zynctra Pro server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
