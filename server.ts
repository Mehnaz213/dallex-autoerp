import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'node:url';
import {
  deleteCustomer,
  getCustomerByCode,
  listCustomers,
  updateCustomer,
  upsertCustomer,
} from './server/db.ts';
import { processUploadedDocuments } from './server/extractor.ts';
import { lookupVatOnZatca } from './server/vatLookup.ts';

const PORT = Number(process.env.APP_PORT || 3000);
const runningBuiltServer = fileURLToPath(import.meta.url).endsWith(`${path.sep}server.js`);
const IS_PRODUCTION =
  process.env.NODE_ENV === 'production' ||
  (process.env.NODE_ENV !== 'development' && runningBuiltServer);

const ALLOWED_EXTENSIONS = new Set(['.pdf', '.png', '.jpg', '.jpeg']);
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/jpg',
  'application/octet-stream',
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 15 * 1024 * 1024,
    files: 10,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      cb(new Error(`Unsupported file extension "${ext}". Allowed: PDF, PNG, JPG, JPEG.`));
      return;
    }
    if (file.mimetype && !ALLOWED_MIME_TYPES.has(file.mimetype.toLowerCase())) {
      cb(new Error(`Unsupported file MIME type "${file.mimetype}".`));
      return;
    }
    cb(null, true);
  },
});

async function startServer() {
  const app = express();

  app.use(
    cors({
      origin: true,
      credentials: false,
    })
  );
  app.use(express.json({ limit: '5mb' }));

  // Health Check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      service: 'dallex-autoerp-backend',
      version: '1.0.0',
      offlineMode: true,
      timestamp: new Date().toISOString(),
    });
  });

  // Document AI Extraction Endpoint
  app.post('/api/documents/extract', (req: Request, res: Response, next: NextFunction) => {
    upload.any()(req, res, async (uploadErr: unknown) => {
      if (uploadErr) {
        const message =
          uploadErr instanceof Error ? uploadErr.message : 'File upload validation failed.';
        res.status(400).json({ error: message, message });
        return;
      }

      const files = Array.isArray(req.files) ? req.files : [];
      if (files.length === 0) {
        res.status(400).json({
          error: 'No files uploaded. Attach at least one PDF, PNG, JPG, or JPEG file in the "files" field.',
          message: 'No files uploaded.',
        });
        return;
      }

      try {
        const result = await processUploadedDocuments(
          files.map((f) => ({
            originalname: f.originalname,
            mimetype: f.mimetype,
            size: f.size,
            buffer: f.buffer,
          }))
        );
        res.json(result);
      } catch (err) {
        next(err);
      }
    });
  });

  // ZATCA VAT Lookup Endpoint
  app.post('/api/vat/lookup', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = (req.body || {}) as Record<string, unknown>;
      const rawVat = String(body.vat_no ?? body.vatNo ?? body.vatNumber ?? '').trim();
      const category = String(body.category ?? 'VAT Certificate Number').trim() as 'VAT Account Number' | 'VAT Certificate Number' | 'CR / National Number';
      const skipLocalCache = Boolean(body.skip_local_cache ?? body.force_live);
      const useBrowser = Boolean(body.use_browser ?? body.browser_lookup);

      const { statusCode, payload } = await lookupVatOnZatca(rawVat, category, { 
        skipLocalCache,
        useBrowser 
      });
      res.status(statusCode).json(payload);
    } catch (err) {
      next(err);
    }
  });

  // Customer / Extracted Data CRUD Endpoints
  app.get('/api/customers', (_req: Request, res: Response) => {
    res.json(listCustomers());
  });

  app.get('/api/customers/:code', (req: Request, res: Response) => {
    const code = String(req.params.code || '');
    const record = getCustomerByCode(code);
    if (!record) {
      res.status(404).json({ error: `Customer record "${code}" not found.` });
      return;
    }
    res.json(record);
  });

  app.post('/api/customers', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid customer JSON payload.' });
      return;
    }
    const saved = upsertCustomer(body);
    res.status(201).json(saved);
  });

  app.put('/api/customers/:code', (req: Request, res: Response) => {
    const code = String(req.params.code || '');
    const body = req.body as Record<string, unknown>;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid customer update payload.' });
      return;
    }
    const updated = updateCustomer(code, body);
    if (!updated) {
      res.status(400).json({ error: 'Invalid customer code.' });
      return;
    }
    res.json(updated);
  });

  app.delete('/api/customers/:code', (req: Request, res: Response) => {
    const code = String(req.params.code || '');
    const deleted = deleteCustomer(code);
    if (!deleted) {
      res.status(404).json({ error: `Customer record "${code}" not found.` });
      return;
    }
    res.json({ ok: true, deletedCode: code });
  });

  // Structured JSON API Error Handler
  app.use('/api', (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const message = err instanceof Error ? err.message : 'Internal server error.';
    console.error('[api-error]', message);
    res.status(500).json({
      error: message,
      message,
    });
  });

  // Frontend Vite Dev Middleware OR Production Static Serving
  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.resolve(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Dallex AutoERP server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Dallex AutoERP server:', err);
  process.exit(1);
});
