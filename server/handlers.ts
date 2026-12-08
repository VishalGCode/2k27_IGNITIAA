import {
  readDb,
  writeDb,
  type OrderRecord,
  type RegistrationRecord,
  type TestimonialRecord,
} from './store';
import {
  createRazorpayClient,
  mapRazorpayError,
  RazorpayConfigError,
  verifyRazorpaySignature,
  withRazorpayRetry,
} from './razorpay';

export interface ApiResponse {
  status: number;
  body: Record<string, unknown>;
}

const PASS_CATALOG = [
  {
    tier: 1 as const,
    name: 'IGNITIA Day',
    subtitle: 'For curious builders & first-timers.',
    price: '₹299',
    amountSubunits: 29900, // INR paise (server-computed)
    baseRemaining: 420,
    specs: [
      { label: 'STACK COUNT', value: '1x EMBLEM' },
      { label: 'ARENAS', value: 'ALL TECH & EXHIBITS' },
      { label: 'PRO-NITE', value: 'DAY STAGE ACCESS' },
      { label: 'WORKSHOPS', value: 'OPEN SESSIONS' },
      { label: 'MERCH DROP', value: 'WRISTBAND' },
      { label: 'VIBE LEVEL', value: 'IGNITED' },
    ],
  },
  {
    tier: 2 as const,
    name: 'IGNITIA Pro',
    subtitle: 'Full 3-day hackathon, arena & night pit.',
    price: '₹599',
    amountSubunits: 59900, // INR paise (server-computed)
    baseRemaining: 280,
    specs: [
      { label: 'STACK COUNT', value: '2x EMBLEM' },
      { label: 'ARENAS', value: 'ALL TECH + CULTURALS' },
      { label: 'PRO-NITE', value: 'FULL PIT ACCESS' },
      { label: 'WORKSHOPS', value: 'PRIORITY LAB SEAT' },
      { label: 'MERCH DROP', value: 'EMBLEM TEE + BAND' },
      { label: 'VIBE LEVEL', value: 'OVERCLOCKED' },
    ],
  },
  {
    tier: 3 as const,
    name: 'IGNITIA All-Access',
    subtitle: 'Backstage pass, VIP deck & collector kit.',
    price: '₹999',
    amountSubunits: 99900, // INR paise (server-computed)
    baseRemaining: 95,
    specs: [
      { label: 'STACK COUNT', value: '3x EMBLEM' },
      { label: 'ARENAS', value: 'UNLIMITED + BACKSTAGE' },
      { label: 'PRO-NITE', value: 'FRONT-ROW VIP DECK' },
      { label: 'WORKSHOPS', value: '1-ON-1 MENTOR LOUNGE' },
      { label: 'MERCH DROP', value: 'VARSITY CREST + KIT' },
      { label: 'VIBE LEVEL', value: 'SUPERNOVA' },
    ],
  },
];

const CURRENCY_RE = /^[A-Z]{3}$/;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function generatePassId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `IGN26-${code}`;
}

export async function dispatchApiRequest(
  method: string,
  pathname: string,
  query: URLSearchParams,
  rawBody: unknown
): Promise<ApiResponse> {
  const cleanPath = pathname.replace(/^\/api/, '') || '/';
  const body = (typeof rawBody === 'object' && rawBody !== null ? rawBody : {}) as Record<
    string,
    unknown
  >;

  // GET /api/health
  if (method === 'GET' && cleanPath === '/health') {
    const db = readDb();
    return {
      status: 200,
      body: {
        ok: true,
        fest: "IGNITIA '26",
        campus: 'PSIT Kanpur',
        ignitionCount: db.ignitionCount,
        registeredCount: db.registrations.length + 1842,
        newsletterCount: db.newsletter.length,
        timestamp: new Date().toISOString(),
      },
    };
  }

  // GET /api/fest-config
  if (method === 'GET' && cleanPath === '/fest-config') {
    const db = readDb();
    const tiers = PASS_CATALOG.map((tier) => {
      const taken = db.registrations.filter((r) => r.tier === tier.tier).length;
      return {
        ...tier,
        remaining: Math.max(0, tier.baseRemaining - taken),
      };
    });

    return {
      status: 200,
      body: {
        ok: true,
        ignitionCount: db.ignitionCount,
        registeredCount: db.registrations.length + 1842,
        tiers,
        testimonials: db.testimonials,
      },
    };
  }

  // POST /api/create-order (Razorpay Standard Checkout Step 1)
  if (method === 'POST' && cleanPath === '/create-order') {
    const name = String(body.name ?? '').trim();
    const email = String(body.email ?? '').trim().toLowerCase();
    const phone = String(body.phone ?? '').trim();
    const college = String(body.college ?? 'PSIT Kanpur').trim();
    const tierNum = Number(body.tier);
    const currency = String(body.currency ?? 'INR').trim().toUpperCase();
    const tracks = Array.isArray(body.tracks)
      ? body.tracks.map((t) => String(t).trim()).filter(Boolean).slice(0, 7)
      : ['PRO-NITE'];

    if (name.length < 2) {
      return { status: 400, body: { ok: false, error: 'Please enter your full name.' } };
    }
    if (!EMAIL_RE.test(email)) {
      return { status: 400, body: { ok: false, error: 'Please enter a valid email address.' } };
    }
    if (phone.replace(/\D/g, '').length < 10) {
      return {
        status: 400,
        body: { ok: false, error: 'Please enter a valid 10-digit phone number.' },
      };
    }
    if (!CURRENCY_RE.test(currency)) {
      return {
        status: 400,
        body: { ok: false, error: 'Currency must be a valid 3-letter ISO 4217 code.' },
      };
    }

    const tierInfo = PASS_CATALOG.find((t) => t.tier === tierNum);
    if (!tierInfo) {
      return { status: 400, body: { ok: false, error: 'Invalid pass tier selected.' } };
    }

    // Compute charge amount strictly server-side (subunits, integer >= 100)
    const amount = tierInfo.amountSubunits;
    if (!Number.isInteger(amount) || amount < 100) {
      return {
        status: 400,
        body: { ok: false, error: 'Resolved order amount must be at least 100 subunits.' },
      };
    }

    const internalOrderId = `ORD-${Date.now().toString(36).toUpperCase()}-${Math.random()
      .toString(36)
      .slice(2, 6)
      .toUpperCase()}`;
    const receipt = `ign_${internalOrderId}`.slice(0, 40);

    try {
      const { keyId, client } = createRazorpayClient();
      const order = await withRazorpayRetry(() =>
        client.orders.create({
          amount,
          currency,
          receipt,
          notes: {
            order_id: internalOrderId,
          },
        })
      );

      if (!order || typeof order.id !== 'string' || !order.id) {
        console.error('[razorpay] Response contract mismatch: created order missing id.');
        return {
          status: 502,
          body: { ok: false, error: 'Invalid response from payment provider.' },
        };
      }

      const db = readDb();
      const orderRecord: OrderRecord = {
        internalOrderId,
        razorpayOrderId: order.id,
        amount,
        currency,
        receipt,
        status: 'created',
        tier: tierInfo.tier,
        tierName: tierInfo.name,
        price: tierInfo.price,
        customer: {
          name,
          email,
          phone,
          college: college || 'PSIT Kanpur',
          tracks: tracks.length > 0 ? tracks : ['PRO-NITE'],
        },
        createdAt: new Date().toISOString(),
      };

      db.orders.unshift(orderRecord);
      writeDb(db);

      return {
        status: 201,
        body: {
          ok: true,
          order_id: order.id,
          amount,
          currency,
          key_id: keyId,
          internal_order_id: internalOrderId,
        },
      };
    } catch (err) {
      const mapped = mapRazorpayError(err);
      return { status: mapped.status, body: { ok: false, error: mapped.error } };
    }
  }

  // POST /api/verify-payment (Razorpay Standard Checkout Step 3)
  if (method === 'POST' && cleanPath === '/verify-payment') {
    const razorpayPaymentId = String(body.razorpay_payment_id ?? '').trim();
    const razorpayOrderId = String(body.razorpay_order_id ?? '').trim();
    const razorpaySignature = String(body.razorpay_signature ?? '').trim();

    if (!razorpayPaymentId || !razorpayOrderId || !razorpaySignature) {
      return {
        status: 400,
        body: {
          ok: false,
          error: 'razorpay_payment_id, razorpay_order_id, and razorpay_signature are required.',
        },
      };
    }

    // Validate signature FIRST (before any already-paid short-circuit)
    let signatureValid = false;
    try {
      signatureValid = verifyRazorpaySignature(
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature
      );
    } catch (err) {
      if (err instanceof RazorpayConfigError) {
        return { status: 500, body: { ok: false, error: 'payment provider misconfigured' } };
      }
      return { status: 500, body: { ok: false, error: 'Payment verification error.' } };
    }

    if (!signatureValid) {
      return { status: 400, body: { ok: false, error: 'Invalid payment signature.' } };
    }

    const db = readDb();
    const order = db.orders.find((o) => o.razorpayOrderId === razorpayOrderId);
    if (!order) {
      return { status: 400, body: { ok: false, error: 'Order record not found.' } };
    }

    // Idempotent handling after signature validation
    if (order.status === 'paid') {
      const existingReg = order.passId
        ? db.registrations.find((r) => r.passId === order.passId)
        : undefined;
      return {
        status: 200,
        body: {
          ok: true,
          verified: true,
          alreadyPaid: true,
          order_id: order.razorpayOrderId,
          payment_id: order.razorpayPaymentId ?? razorpayPaymentId,
          registration: existingReg,
          registeredCount: db.registrations.length + 1842,
        },
      };
    }

    const passId = generatePassId();
    const registration: RegistrationRecord = {
      passId,
      name: order.customer.name,
      email: order.customer.email,
      phone: order.customer.phone,
      college: order.customer.college,
      tier: order.tier,
      tierName: order.tierName,
      price: order.price,
      tracks: order.customer.tracks,
      razorpayOrderId: order.razorpayOrderId,
      razorpayPaymentId,
      createdAt: new Date().toISOString(),
    };

    order.status = 'paid';
    order.razorpayPaymentId = razorpayPaymentId;
    order.passId = passId;
    order.paidAt = new Date().toISOString();

    db.registrations.unshift(registration);
    writeDb(db);

    return {
      status: 200,
      body: {
        ok: true,
        verified: true,
        alreadyPaid: false,
        order_id: order.razorpayOrderId,
        payment_id: razorpayPaymentId,
        registration,
        registeredCount: db.registrations.length + 1842,
      },
    };
  }

  // GET /api/order-status/:order_id (Step 4 Payment Status Fallback)
  if (method === 'GET' && cleanPath.startsWith('/order-status/')) {
    const orderId = decodeURIComponent(cleanPath.slice('/order-status/'.length)).trim();
    if (!orderId) {
      return { status: 400, body: { ok: false, error: 'order_id is required.' } };
    }

    try {
      const { client } = createRazorpayClient();
      const payments = await withRazorpayRetry(() => client.orders.fetchPayments(orderId));
      const db = readDb();
      const localOrder = db.orders.find((o) => o.razorpayOrderId === orderId);

      return {
        status: 200,
        body: {
          ok: true,
          order_id: orderId,
          local_status: localOrder?.status ?? null,
          payments: payments.items ?? [],
        },
      };
    } catch (err) {
      const mapped = mapRazorpayError(err);
      return { status: mapped.status, body: { ok: false, error: mapped.error } };
    }
  }

  // POST /api/register
  if (method === 'POST' && cleanPath === '/register') {
    const name = String(body.name ?? '').trim();
    const email = String(body.email ?? '').trim().toLowerCase();
    const phone = String(body.phone ?? '').trim();
    const college = String(body.college ?? 'PSIT Kanpur').trim();
    const tierNum = Number(body.tier) as 1 | 2 | 3;
    const tracks = Array.isArray(body.tracks)
      ? body.tracks.map((t) => String(t).trim()).filter(Boolean).slice(0, 7)
      : ['PRO-NITE'];

    if (name.length < 2) {
      return { status: 400, body: { ok: false, error: 'Please enter your full name.' } };
    }
    if (!EMAIL_RE.test(email)) {
      return { status: 400, body: { ok: false, error: 'Please enter a valid email address.' } };
    }
    if (phone.replace(/\D/g, '').length < 10) {
      return { status: 400, body: { ok: false, error: 'Please enter a valid 10-digit phone number.' } };
    }

    const tierInfo = PASS_CATALOG.find((t) => t.tier === tierNum) ?? PASS_CATALOG[0];
    const db = readDb();

    const existing = db.registrations.find(
      (r) => r.email === email && r.tier === tierInfo.tier
    );
    if (existing) {
      return {
        status: 200,
        body: {
          ok: true,
          alreadyRegistered: true,
          registration: existing,
          registeredCount: db.registrations.length + 1842,
        },
      };
    }

    const registration: RegistrationRecord = {
      passId: generatePassId(),
      name,
      email,
      phone,
      college: college || 'PSIT Kanpur',
      tier: tierInfo.tier,
      tierName: tierInfo.name,
      price: tierInfo.price,
      tracks: tracks.length > 0 ? tracks : ['PRO-NITE'],
      createdAt: new Date().toISOString(),
    };

    db.registrations.unshift(registration);
    writeDb(db);

    return {
      status: 201,
      body: {
        ok: true,
        alreadyRegistered: false,
        registration,
        registeredCount: db.registrations.length + 1842,
      },
    };
  }

  // GET /api/registrations/verify?passId=IGN26-...
  if (method === 'GET' && cleanPath === '/registrations/verify') {
    const passId = String(query.get('passId') ?? '').trim().toUpperCase();
    if (!passId) {
      return { status: 400, body: { ok: false, error: 'Pass ID is required.' } };
    }
    const db = readDb();
    const found = db.registrations.find((r) => r.passId === passId);
    if (!found) {
      return {
        status: 404,
        body: { ok: false, error: `No pass found for ${passId}.` },
      };
    }
    return {
      status: 200,
      body: {
        ok: true,
        status: 'CONFIRMED',
        registration: {
          passId: found.passId,
          name: found.name,
          college: found.college,
          tier: found.tier,
          tierName: found.tierName,
          tracks: found.tracks,
          createdAt: found.createdAt,
        },
      },
    };
  }

  // POST /api/newsletter
  if (method === 'POST' && cleanPath === '/newsletter') {
    const email = String(body.email ?? '').trim().toLowerCase();
    if (!EMAIL_RE.test(email)) {
      return { status: 400, body: { ok: false, error: 'Enter a valid email address.' } };
    }

    const db = readDb();
    const exists = db.newsletter.some((n) => n.email === email);
    if (!exists) {
      db.newsletter.unshift({ email, subscribedAt: new Date().toISOString() });
      writeDb(db);
    }

    return {
      status: exists ? 200 : 201,
      body: {
        ok: true,
        alreadySubscribed: exists,
        message: exists
          ? 'You are already on the Ignitia dispatch list.'
          : 'Welcome to the Ignitia dispatch list.',
        subscriberCount: db.newsletter.length,
      },
    };
  }

  // GET / POST /api/testimonials
  if (cleanPath === '/testimonials') {
    const db = readDb();
    if (method === 'GET') {
      return {
        status: 200,
        body: { ok: true, testimonials: db.testimonials },
      };
    }
    if (method === 'POST') {
      const name = String(body.name ?? '').trim();
      const role = String(body.role ?? 'ATTENDEE // PSIT KANPUR').trim();
      const quote = String(body.quote ?? '').trim();
      const highlight = String(body.highlight ?? 'Ignitia').trim();
      const thumbTitle = String(body.thumbTitle ?? 'CAMPUS MEMORY').trim().toUpperCase();

      if (name.length < 2 || quote.length < 8) {
        return {
          status: 400,
          body: { ok: false, error: 'Please include your name and a brief quote.' },
        };
      }

      const idx = quote.toLowerCase().indexOf(highlight.toLowerCase());
      let quoteBefore = quote;
      let quoteAfter = '';
      let matchedHighlight = '';
      if (idx !== -1 && highlight.length > 0) {
        quoteBefore = quote.slice(0, idx);
        matchedHighlight = quote.slice(idx, idx + highlight.length);
        quoteAfter = quote.slice(idx + highlight.length);
      } else {
        quoteBefore = `${quote} `;
        matchedHighlight = 'Ignitia.';
      }

      const entry: TestimonialRecord = {
        id: db.testimonials.length,
        quoteBefore,
        highlight: matchedHighlight,
        quoteAfter,
        name,
        role: role.toUpperCase(),
        rating: '★★★★★ (5/5)',
        thumbTitle,
      };

      db.testimonials = [...db.testimonials, entry].slice(-6);
      writeDb(db);

      return {
        status: 201,
        body: { ok: true, testimonial: entry, testimonials: db.testimonials },
      };
    }
  }

  // POST /api/telemetry
  if (method === 'POST' && cleanPath === '/telemetry') {
    const event = String(body.event ?? 'ping');
    const db = readDb();
    if (event === 'ignite') {
      db.ignitionCount += 1;
      writeDb(db);
    }
    return {
      status: 200,
      body: {
        ok: true,
        ignitionCount: db.ignitionCount,
      },
    };
  }

  return {
    status: 404,
    body: { ok: false, error: `Unknown API route: ${cleanPath}` },
  };
}
