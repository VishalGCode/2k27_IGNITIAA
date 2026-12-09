import crypto from 'node:crypto';
import Razorpay from 'razorpay';

export class RazorpayConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RazorpayConfigError';
  }
}

export interface RazorpayConfig {
  keyId: string;
  keySecret: string;
}

interface RazorpayErrorShape {
  statusCode?: number;
  code?: string;
  message?: string;
  error?: {
    code?: string;
    description?: string;
  };
}

export function getRazorpayConfig(): RazorpayConfig {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() ?? '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() ?? '';

  const missing: string[] = [];
  if (!keyId) missing.push('RAZORPAY_KEY_ID');
  if (!keySecret) missing.push('RAZORPAY_KEY_SECRET');

  if (missing.length > 0) {
    console.error(
      `[razorpay] Missing required environment variable(s): ${missing.join(', ')}`
    );
    throw new RazorpayConfigError('payment provider misconfigured');
  }

  return { keyId, keySecret };
}

export function createRazorpayClient() {
  const { keyId, keySecret } = getRazorpayConfig();
  const RazorpayCtor =
    (Razorpay as unknown as { default?: typeof Razorpay }).default ?? Razorpay;
  return {
    keyId,
    client: new RazorpayCtor({
      key_id: keyId,
      key_secret: keySecret,
    }),
  };
}

export function verifyRazorpaySignature(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  const { keySecret } = getRazorpayConfig();
  if (!/^[0-9a-f]+$/i.test(signature)) {
    return false;
  }

  const expectedHex = crypto
    .createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  const expectedBuf = Buffer.from(expectedHex, 'hex');
  const actualBuf = Buffer.from(signature, 'hex');

  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

function isRetryableError(err: unknown): boolean {
  const e = err as RazorpayErrorShape | undefined;
  if (!e) return false;
  if (typeof e.statusCode === 'number') {
    return e.statusCode >= 500;
  }
  const code = e.code ?? '';
  return (
    code === 'ETIMEDOUT' ||
    code === 'ECONNRESET' ||
    code === 'ECONNABORTED' ||
    code === 'ENOTFOUND' ||
    code === 'EAI_AGAIN'
  );
}

export async function withRazorpayRetry<T>(fn: () => Promise<T>): Promise<T> {
  const delays = [200, 600];
  let lastError: unknown;

  for (let attempt = 0; attempt <= delays.length; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt < delays.length && isRetryableError(err)) {
        await new Promise((resolve) => setTimeout(resolve, delays[attempt]));
        continue;
      }
      throw err;
    }
  }

  throw lastError;
}

export function mapRazorpayError(err: unknown): {
  status: number;
  error: string;
} {
  if (err instanceof RazorpayConfigError) {
    return { status: 500, error: 'payment provider misconfigured' };
  }

  const e = err as RazorpayErrorShape | undefined;
  const statusCode = e?.statusCode;
  const code = e?.error?.code ?? e?.code ?? 'RAZORPAY_ERROR';
  const description = e?.error?.description ?? e?.message ?? 'Payment request failed.';

  if (statusCode === 401) {
    console.error(`[razorpay] Authentication failed (${code}): check configured API keys.`);
    return { status: 500, error: 'payment provider misconfigured' };
  }

  if (statusCode === 400) {
    console.warn(`[razorpay] 400 ${code}: ${description}`);
    return { status: 400, error: description };
  }

  if (typeof statusCode === 'number' && statusCode >= 400 && statusCode < 500) {
    console.warn(`[razorpay] ${statusCode} ${code}: ${description}`);
    return { status: statusCode, error: description };
  }

  console.error(`[razorpay] Upstream failure (${code}): ${description}`);
  return {
    status: 503,
    error: 'Payment gateway temporarily unavailable. Please try again.',
  };
}
