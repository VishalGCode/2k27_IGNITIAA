export interface LiveTier {
  tier: 1 | 2 | 3;
  name: string;
  subtitle: string;
  price: string;
  remaining: number;
  specs: { label: string; value: string }[];
}

export interface LiveTestimonial {
  id: number;
  quoteBefore: string;
  highlight: string;
  quoteAfter: string;
  name: string;
  role: string;
  rating: string;
  thumbTitle: string;
}

export interface RegistrationPayload {
  name: string;
  email: string;
  phone: string;
  college: string;
  tier: 1 | 2 | 3;
  tracks: string[];
}

export interface RegistrationReceipt {
  passId: string;
  name: string;
  email?: string;
  college: string;
  tier: 1 | 2 | 3;
  tierName: string;
  price?: string;
  tracks: string[];
  createdAt: string;
}

export async function fetchHealth() {
  const res = await fetch('/api/health');
  if (!res.ok) throw new Error('Health fetch failed');
  return res.json() as Promise<{
    ok: boolean;
    ignitionCount: number;
    registeredCount: number;
    newsletterCount: number;
  }>;
}

export async function fetchFestConfig() {
  const res = await fetch('/api/fest-config');
  if (!res.ok) throw new Error('Fest config fetch failed');
  return res.json() as Promise<{
    ok: boolean;
    ignitionCount: number;
    registeredCount: number;
    tiers: LiveTier[];
    testimonials: LiveTestimonial[];
  }>;
}

export interface CreateOrderResponse {
  ok: boolean;
  order_id: string;
  amount: number;
  currency: string;
  key_id: string;
  internal_order_id: string;
  error?: string;
}

export interface VerifyPaymentResponse {
  ok: boolean;
  verified: boolean;
  alreadyPaid?: boolean;
  order_id?: string;
  payment_id?: string;
  registration?: RegistrationReceipt;
  registeredCount?: number;
  error?: string;
}

export async function createRazorpayOrder(payload: RegistrationPayload) {
  const res = await fetch('/api/create-order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = (await res.json()) as CreateOrderResponse;
  if (!res.ok || !data.ok) {
    throw new Error(data.error || 'Could not initiate payment order.');
  }
  return data;
}

export async function verifyRazorpayPayment(payload: {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}) {
  const res = await fetch('/api/verify-payment', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = (await res.json()) as VerifyPaymentResponse;
  if (!res.ok || !data.ok || !data.verified) {
    throw new Error(data.error || 'Payment verification failed.');
  }
  return data;
}

export async function fetchOrderStatus(orderId: string) {
  const res = await fetch(`/api/order-status/${encodeURIComponent(orderId)}`);
  const data = (await res.json()) as {
    ok: boolean;
    order_id?: string;
    local_status?: string | null;
    payments?: Array<{ id?: string; status?: string; method?: string }>;
    error?: string;
  };
  if (!res.ok || !data.ok) {
    throw new Error(data.error || 'Could not fetch order status.');
  }
  return data;
}

export async function submitRegistration(payload: RegistrationPayload) {
  const res = await fetch('/api/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = (await res.json()) as {
    ok: boolean;
    error?: string;
    alreadyRegistered?: boolean;
    registration?: RegistrationReceipt;
    registeredCount?: number;
  };
  if (!res.ok || !data.ok) {
    throw new Error(data.error || 'Registration failed');
  }
  return data;
}

export async function verifyPassById(passId: string) {
  const res = await fetch(`/api/registrations/verify?passId=${encodeURIComponent(passId)}`);
  const data = (await res.json()) as {
    ok: boolean;
    error?: string;
    status?: string;
    registration?: RegistrationReceipt;
  };
  if (!res.ok || !data.ok) {
    throw new Error(data.error || 'Pass lookup failed');
  }
  return data;
}

export async function subscribeNewsletter(email: string) {
  const res = await fetch('/api/newsletter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  const data = (await res.json()) as {
    ok: boolean;
    error?: string;
    message?: string;
    alreadySubscribed?: boolean;
  };
  if (!res.ok || !data.ok) {
    throw new Error(data.error || 'Newsletter subscription failed');
  }
  return data;
}

export async function submitTestimonial(payload: {
  name: string;
  role: string;
  quote: string;
  highlight: string;
  thumbTitle: string;
}) {
  const res = await fetch('/api/testimonials', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = (await res.json()) as {
    ok: boolean;
    error?: string;
    testimonials?: LiveTestimonial[];
  };
  if (!res.ok || !data.ok) {
    throw new Error(data.error || 'Failed to save quote');
  }
  return data;
}

export async function recordIgnitionTelemetry() {
  const res = await fetch('/api/telemetry', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ event: 'ignite' }),
  });
  if (!res.ok) return null;
  return res.json() as Promise<{ ok: boolean; ignitionCount: number }>;
}
