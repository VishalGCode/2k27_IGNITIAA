import type { IncomingMessage, ServerResponse } from 'node:http';
import { dispatchApiRequest } from '../server/handlers.js';

interface VercelRequest extends IncomingMessage {
  body?: unknown;
  query?: Record<string, string | string[]>;
}

async function parseBody(req: VercelRequest): Promise<unknown> {
  if (req.body !== undefined) return req.body;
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

export default async function handler(req: VercelRequest, res: ServerResponse) {
  try {
    const url = new URL(req.url ?? '/api/health', 'https://ignitia.in');
    const routeParam = req.query?.path;
    const pathname = routeParam
      ? `/api/${Array.isArray(routeParam) ? routeParam.join('/') : routeParam}`
      : url.pathname;

    const method = (req.method ?? 'GET').toUpperCase();
    const body =
      method === 'POST' || method === 'PUT' || method === 'PATCH'
        ? await parseBody(req)
        : {};

    const result = await dispatchApiRequest(method, pathname, url.searchParams, body);

    res.statusCode = result.status;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify(result.body));
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error';
    console.error('[api/router] Unhandled error:', message);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ ok: false, error: message }));
  }
}
