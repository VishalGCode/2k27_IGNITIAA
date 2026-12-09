import type { Plugin } from 'vite';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { dispatchApiRequest } from './handlers.js';

async function readJsonBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
}

function attachMiddleware(middlewares: {
  use: (
    fn: (req: IncomingMessage, res: ServerResponse, next: () => void) => void
  ) => void;
}) {
  middlewares.use(async (req, res, next) => {
    const rawUrl = req.url ?? '/';
    if (!rawUrl.startsWith('/api/')) {
      next();
      return;
    }

    const parsed = new URL(rawUrl, 'http://localhost');
    const method = (req.method ?? 'GET').toUpperCase();
    const body =
      method === 'POST' || method === 'PUT' || method === 'PATCH'
        ? await readJsonBody(req)
        : {};

    const result = await dispatchApiRequest(
      method,
      parsed.pathname,
      parsed.searchParams,
      body
    );

    res.statusCode = result.status;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify(result.body));
  });
}

export function ignitiaApiPlugin(): Plugin {
  return {
    name: 'ignitia-api-middleware',
    configureServer(server) {
      attachMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares);
    },
  };
}
