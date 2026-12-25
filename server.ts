import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { getServerArtwork } from './server/artworks.ts';
import {
  type ConversationMessage,
  formatGeminiApiError,
  generateGuideSummary,
  runGuideTurn,
} from './server/gemini.ts';
import {
  type GuideVoiceId,
  normalizeAudioMimeType,
  synthesizeGuideSpeech,
  transcribeGuideAudio,
} from './server/tts.ts';
import {
  type MirrorChamberId,
  type MirrorContextSnapshot,
  generateMirrorAngles,
  generateMirrorImprint,
  runMirrorChamberTurn,
} from './server/mirror.ts';

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const MAX_MESSAGES = 36;
const MAX_MESSAGE_CHARS = 1500;

function validateMessages(raw: unknown): ConversationMessage[] | null {
  if (!Array.isArray(raw)) return null;
  if (raw.length > MAX_MESSAGES) return null;

  const cleaned: ConversationMessage[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') return null;
    const role = (item as { role?: unknown }).role;
    const text = (item as { text?: unknown }).text;
    if (role !== 'user' && role !== 'assistant') return null;
    if (typeof text !== 'string') return null;
    const trimmed = text.trim();
    if (!trimmed || trimmed.length > MAX_MESSAGE_CHARS) return null;
    cleaned.push({ role, text: trimmed });
  }
  return cleaned;
}

function parseChamberId(raw: unknown): MirrorChamberId | null {
  if (raw === 1 || raw === 2 || raw === 3 || raw === 4) return raw;
  return null;
}

function clampString(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().slice(0, maxLen);
}

function sanitizeMirrorContext(raw: unknown): MirrorContextSnapshot {
  if (!raw || typeof raw !== 'object') return {};
  const obj = raw as Record<string, unknown>;
  const chosenRoleRaw =
    obj.chosenRole && typeof obj.chosenRole === 'object'
      ? (obj.chosenRole as Record<string, unknown>)
      : null;
  const anglesRaw =
    obj.angles && typeof obj.angles === 'object'
      ? (obj.angles as Record<string, unknown>)
      : null;
  const chosenAngleKey =
    obj.chosenAngleKey === 'protector' ||
    obj.chosenAngleKey === 'underGlass' ||
    obj.chosenAngleKey === 'witness' ||
    obj.chosenAngleKey === 'custom'
      ? obj.chosenAngleKey
      : null;

  const insights = Array.isArray(obj.insights)
    ? obj.insights
        .map((i) => clampString(i, 400))
        .filter(Boolean)
        .slice(-12)
    : [];
  const notes = Array.isArray(obj.notes)
    ? obj.notes
        .map((n) => clampString(n, 600))
        .filter(Boolean)
        .slice(-8)
    : [];

  const previousChambersSummary: MirrorContextSnapshot['previousChambersSummary'] = [];
  if (Array.isArray(obj.previousChambersSummary)) {
    for (const item of obj.previousChambersSummary.slice(0, 4)) {
      if (!item || typeof item !== 'object') continue;
      const cid = parseChamberId((item as { chamberId?: unknown }).chamberId);
      const transcript = validateMessages((item as { transcript?: unknown }).transcript);
      if (cid && transcript) {
        previousChambersSummary.push({
          chamberId: cid,
          transcript: transcript.slice(-12),
        });
      }
    }
  }

  return {
    selectedStimulus: clampString(obj.selectedStimulus, 300),
    anchorQuote: clampString(obj.anchorQuote, 400),
    chosenRole: chosenRoleRaw
      ? {
          name: clampString(chosenRoleRaw.name, 160),
          protects: clampString(chosenRoleRaw.protects, 300),
          costs: clampString(chosenRoleRaw.costs, 300),
        }
      : undefined,
    angles: anglesRaw
      ? {
          protector: clampString(anglesRaw.protector, 360),
          underGlass: clampString(anglesRaw.underGlass, 360),
          witness: clampString(anglesRaw.witness, 360),
        }
      : null,
    chosenAngleKey,
    angleReflection: clampString(obj.angleReflection, 500),
    insights,
    notes,
    previousChambersSummary,
  };
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  // Allow larger JSON payload strictly for microphone audio transcription
  app.use('/api/guide/transcribe', express.json({ limit: '8mb' }));
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/guide/chat', async (req: Request, res: Response) => {
    const artworkId = typeof req.body?.artworkId === 'string' ? req.body.artworkId.trim() : '';
    const artwork = getServerArtwork(artworkId);
    if (!artwork) {
      res.status(400).json({ error: 'Vybraný obraz nebyl nalezen.' });
      return;
    }

    const messages = validateMessages(req.body?.messages);
    if (!messages) {
      res.status(400).json({ error: 'Neplatný obsah konverzace nebo překročena délka zprávy.' });
      return;
    }

    // Require either an opening turn (0 messages) or a turn ending with a user message
    if (messages.length > 0 && messages[messages.length - 1].role !== 'user') {
      res.status(400).json({ error: 'Poslední zpráva musí být od klienta.' });
      return;
    }

    try {
      const result = await runGuideTurn(artwork, messages);
      res.json(result);
    } catch (error) {
      console.error('[ALTERED guide/chat error]', error instanceof Error ? error.message : error);
      const formatted = formatGeminiApiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/guide/summary', async (req: Request, res: Response) => {
    const artworkId = typeof req.body?.artworkId === 'string' ? req.body.artworkId.trim() : '';
    const artwork = getServerArtwork(artworkId);
    if (!artwork) {
      res.status(400).json({ error: 'Vybraný obraz nebyl nalezen.' });
      return;
    }

    const messages = validateMessages(req.body?.messages);
    if (!messages || !messages.some((m) => m.role === 'user')) {
      res.status(400).json({ error: 'Pro vytvoření shrnutí je potřeba alespoň jedna odpověď.' });
      return;
    }

    try {
      const summary = await generateGuideSummary(artwork, messages);
      res.json({ summary });
    } catch (error) {
      console.error('[ALTERED guide/summary error]', error instanceof Error ? error.message : error);
      const formatted = formatGeminiApiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/guide/speak', async (req: Request, res: Response) => {
    const rawVoice = req.body?.voice;
    const voice: GuideVoiceId | null =
      rawVoice === 'female' || rawVoice === 'male' ? rawVoice : null;
    if (!voice) {
      res.status(400).json({ error: 'Vyber prosím platný hlas.' });
      return;
    }

    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    if (!rawText || rawText.length > MAX_MESSAGE_CHARS) {
      res.status(400).json({ error: 'Text pro přehrání je prázdný nebo příliš dlouhý.' });
      return;
    }

    try {
      const audio = await synthesizeGuideSpeech(rawText, voice);
      res.json(audio);
    } catch (error) {
      console.error('[ALTERED guide/speak error]', error instanceof Error ? error.message : error);
      const formatted = formatGeminiApiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/guide/transcribe', async (req: Request, res: Response) => {
    const rawMime = typeof req.body?.mimeType === 'string' ? req.body.mimeType : '';
    const mimeType = normalizeAudioMimeType(rawMime);
    if (!mimeType) {
      res.status(400).json({ error: 'Nepodporovaný formát zvukové nahrávky.' });
      return;
    }

    const audioBase64 = typeof req.body?.audioBase64 === 'string' ? req.body.audioBase64.trim() : '';
    if (!audioBase64 || audioBase64.length > 5_500_000) {
      res.status(400).json({ error: 'Nahrávka je prázdná nebo příliš dlouhá.' });
      return;
    }

    try {
      const transcript = await transcribeGuideAudio(audioBase64, mimeType);
      res.json({ transcript });
    } catch (error) {
      console.error('[ALTERED guide/transcribe error]', error instanceof Error ? error.message : error);
      const formatted = formatGeminiApiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/mirror/chat', async (req: Request, res: Response) => {
    const chamberId = parseChamberId(req.body?.chamberId);
    if (!chamberId) {
      res.status(400).json({ error: 'Neplatná komnata cesty Skrze zrcadlo.' });
      return;
    }

    const messages = validateMessages(req.body?.messages);
    if (!messages || messages.length === 0 || messages[messages.length - 1].role !== 'user') {
      res.status(400).json({ error: 'Chybí platná zpráva v rozhovoru.' });
      return;
    }

    const userCount = messages.filter((m) => m.role === 'user').length;
    if (userCount > 10) {
      res.status(429).json({
        error: 'V této komnatě jsi dosáhl/a závěrečné výměny. Ulož si své zjištění a pokračuj dál.',
      });
      return;
    }

    const context = sanitizeMirrorContext(req.body?.context);

    try {
      const result = await runMirrorChamberTurn(chamberId, messages, context);
      res.json(result);
    } catch (error) {
      console.error('[ALTERED mirror/chat error]', error instanceof Error ? error.message : error);
      const formatted = formatGeminiApiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/mirror/angles', async (req: Request, res: Response) => {
    const messages = validateMessages(req.body?.messages);
    if (!messages) {
      res.status(400).json({ error: 'Neplatný obsah pro vytvoření tří odrazů.' });
      return;
    }
    const context = sanitizeMirrorContext(req.body?.context);

    try {
      const angles = await generateMirrorAngles(messages, context);
      res.json({ angles });
    } catch (error) {
      console.error('[ALTERED mirror/angles error]', error instanceof Error ? error.message : error);
      const formatted = formatGeminiApiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/mirror/imprint', async (req: Request, res: Response) => {
    const messages = validateMessages(req.body?.messages);
    if (!messages) {
      res.status(400).json({ error: 'Neplatný obsah pro vytvoření osobního otisku.' });
      return;
    }
    const context = sanitizeMirrorContext(req.body?.context);

    try {
      const imprint = await generateMirrorImprint(messages, context);
      res.json({ imprint });
    } catch (error) {
      console.error('[ALTERED mirror/imprint error]', error instanceof Error ? error.message : error);
      const formatted = formatGeminiApiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Catch invalid JSON payloads cleanly without leaking stack traces
  app.use((err: Error & { status?: number; type?: string }, _req: Request, res: Response, next: express.NextFunction) => {
    if (err.type === 'entity.parse.failed' || err.type === 'entity.too.large') {
      res.status(400).json({ error: 'Neplatný nebo příliš velký požadavek.' });
      return;
    }
    next(err);
  });

  if (!IS_PRODUCTION) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ALTERED server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ALTERED server:', err);
  process.exit(1);
});
