import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

interface ExplainMcqBody {
  question?: unknown;
  options?: unknown;
  correctIndex?: unknown;
  studentPickedIndex?: unknown;
  subjectName?: unknown;
  chapterName?: unknown;
  existingExplanation?: unknown;
}

const OPTION_LABELS_BN = ['ক', 'খ', 'গ', 'ঘ'] as const;

async function startServer(): Promise<void> {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '64kb' }));

  // Lightweight health endpoint
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'white-coat-academy' });
  });

  // Server-side AI Doubt Solver for Bangladeshi HSC & Medical/Dental MCQs
  app.post('/api/explain-mcq', async (req: Request, res: Response) => {
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        ok: false,
        error:
          'সার্ভারে GEMINI_API_KEY সেট করা নেই। AI স্টুডিও Secrets বা এনভায়রনমেন্ট ভেরিয়েবলে API কী যুক্ত করলে এই ফিচারটি কাজ করবে।',
      });
      return;
    }

    const body = (req.body || {}) as ExplainMcqBody;
    const questionText = typeof body.question === 'string' ? body.question.trim().slice(0, 700) : '';
    const optionsRaw = Array.isArray(body.options) ? body.options : [];
    const options = optionsRaw
      .slice(0, 4)
      .map((item) => (typeof item === 'string' ? item.trim().slice(0, 300) : ''));
    const correctIndex =
      typeof body.correctIndex === 'number' &&
      Number.isInteger(body.correctIndex) &&
      body.correctIndex >= 0 &&
      body.correctIndex <= 3
        ? body.correctIndex
        : -1;

    if (!questionText || options.length !== 4 || options.some((o) => !o) || correctIndex === -1) {
      res.status(400).json({
        ok: false,
        error: 'প্রশ্ন এবং চারটি অপশন সঠিকভাবে পাঠানো হয়নি।',
      });
      return;
    }

    const studentPickedIndex =
      typeof body.studentPickedIndex === 'number' &&
      Number.isInteger(body.studentPickedIndex) &&
      body.studentPickedIndex >= 0 &&
      body.studentPickedIndex <= 3
        ? body.studentPickedIndex
        : null;

    const subjectName =
      typeof body.subjectName === 'string' ? body.subjectName.trim().slice(0, 120) : 'বিজ্ঞান';
    const chapterName =
      typeof body.chapterName === 'string' ? body.chapterName.trim().slice(0, 160) : '';
    const existingExplanation =
      typeof body.existingExplanation === 'string'
        ? body.existingExplanation.trim().slice(0, 800)
        : '';

    const optionsFormatted = options
      .map((opt, idx) => `${OPTION_LABELS_BN[idx]}. ${opt}`)
      .join('\n');
    const correctLine = `${OPTION_LABELS_BN[correctIndex]}. ${options[correctIndex]}`;
    const studentPickedLine =
      studentPickedIndex !== null
        ? `${OPTION_LABELS_BN[studentPickedIndex]}. ${options[studentPickedIndex]}`
        : 'উল্লেখ নেই';

    const prompt = [
      'তুমি বাংলাদেশের একজন অভিজ্ঞ মেডিকেল ও HSC বিজ্ঞান শিক্ষক (MBBS & HSC টিউটর)।',
      'নিচের MCQ প্রশ্নটি সহজ, প্রাঞ্জল ও নির্ভুল বাংলায় বিশ্লেষণ করো যাতে শিক্ষার্থী কনসেপ্টটি গভীরভাবে বুঝতে পারে।',
      '',
      `বিষয়: ${subjectName}`,
      chapterName ? `অধ্যায়: ${chapterName}` : '',
      `প্রশ্ন: ${questionText}`,
      `অপশনসমূহ:\n${optionsFormatted}`,
      `সঠিক উত্তর: ${correctLine}`,
      `শিক্ষার্থীর বাছাইকৃত উত্তর: ${studentPickedLine}`,
      existingExplanation ? `প্রাথমিক ব্যাখ্যা: ${existingExplanation}` : '',
      '',
      'নির্দেশনা:',
      '১. simpleExplanationBn: ২-৪ বাক্যে সহজ বাংলায় মূল কনসেপ্ট এবং কেন সঠিক উত্তরটি ঠিক ও বাকিগুলো ভুল তা বোঝাও।',
      '২. shortcutTrickBn: পরীক্ষার হলে দ্রুত মনে রাখার জন্য একটি সংক্ষিপ্ত টেকনিক, নিমনিক বা শর্টকাট সূত্র দাও।',
      '৩. commonTrapBn: শিক্ষার্থীরা এই প্রশ্নে সাধারণত কোন বিভ্রান্তিতে পড়ে বা কোন ফাঁদ এড়িয়ে চলতে হবে তা ১-২ বাক্যে লেখো।',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              simpleExplanationBn: { type: Type.STRING },
              shortcutTrickBn: { type: Type.STRING },
              commonTrapBn: { type: Type.STRING },
            },
            required: ['simpleExplanationBn', 'shortcutTrickBn', 'commonTrapBn'],
          },
        },
      });

      const rawText = (response.text || '').trim();
      if (!rawText) {
        res.status(502).json({
          ok: false,
          error: 'AI টিউটর থেকে কোনো উত্তর পাওয়া যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।',
        });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        simpleExplanationBn?: string;
        shortcutTrickBn?: string;
        commonTrapBn?: string;
      };

      if (!parsed.simpleExplanationBn) {
        res.status(502).json({
          ok: false,
          error: 'AI টিউটরের উত্তরের ফরম্যাট অসম্পূর্ণ ছিল। অনুগ্রহ করে আবার চেষ্টা করুন।',
        });
        return;
      }

      res.json({
        ok: true,
        data: {
          simpleExplanationBn: String(parsed.simpleExplanationBn),
          shortcutTrickBn: String(parsed.shortcutTrickBn || ''),
          commonTrapBn: String(parsed.commonTrapBn || ''),
        },
      });
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      console.error('AI Doubt Solver error:', errMsg);
      res.status(502).json({
        ok: false,
        error: 'AI ব্যাখ্যা আনতে সাময়িক সমস্যা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।',
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: { server: httpServer },
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output missing. Run npm run build.');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`WHITE COAT ACADEMY server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
