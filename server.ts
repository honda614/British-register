import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Strict speaker-to-British-neural-voice mapping
const VOICE_MAP: Record<'teacher' | 'student', string> = {
  teacher: 'en-GB-SoniaNeural',
  student: 'en-GB-RyanNeural',
};

const MAX_TEXT_LENGTH = 1000;
const MAX_CACHE_ENTRIES = 600;

const audioCache = new Map<string, Buffer>();
const inFlightRequests = new Map<string, Promise<Buffer>>();

function escapeXml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// Keep UI text 100% verbatim while ensuring natural British spoken pronunciation for chat abbreviations
function prepareSpeechText(text: string): string {
  let spoken = text.trim();
  spoken = spoken.replace(/\bCYA\b/gi, 'see ya');
  spoken = spoken.replace(/\bBTW\b/gi, 'by the way');
  spoken = spoken.replace(/(^|\s)'cause\b/gi, '$1cuz');
  spoken = spoken.replace(/\.\.\./g, ', ');
  return escapeXml(spoken);
}

async function synthesizeWithEdgeTTS(
  voice: string,
  text: string,
  register: 'formal' | 'informal'
): Promise<Buffer> {
  const speechInput = prepareSpeechText(text);
  const prosodyRate = register === 'informal' ? '+3%' : '-2%';

  let lastError: unknown = null;

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    const tts = new MsEdgeTTS({
      connectionTimeoutMs: 12000,
      synthesisTimeoutMs: 25000,
    });

    try {
      await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      const { audioStream } = tts.toStream(speechInput, {
        rate: prosodyRate,
      });

      const chunks: Buffer[] = [];
      for await (const chunk of audioStream) {
        if (Buffer.isBuffer(chunk)) {
          chunks.push(chunk);
        } else {
          chunks.push(Buffer.from(chunk));
        }
      }

      const buffer = Buffer.concat(chunks);
      if (buffer.length === 0) {
        throw new Error('Edge TTS returned an empty audio stream.');
      }

      return buffer;
    } catch (error) {
      lastError = error;
      if (attempt < 3) {
        await new Promise((resolve) => setTimeout(resolve, 250 * attempt));
      }
    } finally {
      try {
        tts.close();
      } catch {
        // Ignore close errors
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error('Failed to synthesize British neural audio via Edge TTS.');
}

async function getOrSynthesizeAudio(
  speaker: 'teacher' | 'student',
  text: string,
  register: 'formal' | 'informal'
): Promise<Buffer> {
  const voice = VOICE_MAP[speaker];
  const cacheKey = `${voice}::${register}::${text}`;

  const cached = audioCache.get(cacheKey);
  if (cached) {
    // Refresh insertion order for LRU behavior
    audioCache.delete(cacheKey);
    audioCache.set(cacheKey, cached);
    return cached;
  }

  const existingPromise = inFlightRequests.get(cacheKey);
  if (existingPromise) {
    return existingPromise;
  }

  const synthPromise = synthesizeWithEdgeTTS(voice, text, register)
    .then((buffer) => {
      if (audioCache.size >= MAX_CACHE_ENTRIES) {
        const oldestKey = audioCache.keys().next().value;
        if (oldestKey !== undefined) {
          audioCache.delete(oldestKey);
        }
      }
      audioCache.set(cacheKey, buffer);
      return buffer;
    })
    .finally(() => {
      inFlightRequests.delete(cacheKey);
    });

  inFlightRequests.set(cacheKey, synthPromise);
  return synthPromise;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      provider: 'Microsoft Edge Neural TTS',
      voices: VOICE_MAP,
    });
  });

  app.post('/api/tts', async (req: Request, res: Response) => {
    try {
      const body = req.body as Record<string, unknown> | undefined;
      if (!body || typeof body !== 'object') {
        res.status(400).json({ error: 'Invalid request body.' });
        return;
      }

      const speaker = body.speaker;
      const text = body.text;
      const register = body.register === 'informal' ? 'informal' : 'formal';

      if (speaker !== 'teacher' && speaker !== 'student') {
        res.status(400).json({
          error: 'Invalid speaker. Must be "teacher" or "student".',
        });
        return;
      }

      if (typeof text !== 'string' || text.trim().length === 0) {
        res.status(400).json({ error: 'Text must be a non-empty string.' });
        return;
      }

      if (text.length > MAX_TEXT_LENGTH) {
        res.status(400).json({
          error: `Text exceeds maximum allowed length of ${MAX_TEXT_LENGTH} characters.`,
        });
        return;
      }

      const audioBuffer = await getOrSynthesizeAudio(speaker, text.trim(), register);
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Content-Length', String(audioBuffer.length));
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.setHeader('X-TTS-Voice', VOICE_MAP[speaker]);
      res.send(audioBuffer);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unknown neural TTS synthesis error.';
      console.error('[TTS Error]', message);
      res.status(502).json({
        error:
          'Unable to generate British neural voice audio right now. Please check your internet connection or try again in a moment.',
        details: message,
      });
    }
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const indexHtml = path.join(distDir, 'index.html');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`British Register server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
