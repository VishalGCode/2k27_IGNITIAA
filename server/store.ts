import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

export interface RegistrationRecord {
  passId: string;
  name: string;
  email: string;
  phone: string;
  college: string;
  tier: 1 | 2 | 3;
  tierName: string;
  price: string;
  tracks: string[];
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  createdAt: string;
}

export interface OrderRecord {
  internalOrderId: string;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  amount: number;
  currency: string;
  receipt: string;
  status: 'created' | 'paid' | 'failed';
  tier: 1 | 2 | 3;
  tierName: string;
  price: string;
  customer: {
    name: string;
    email: string;
    phone: string;
    college: string;
    tracks: string[];
  };
  passId?: string;
  createdAt: string;
  paidAt?: string;
}

export interface NewsletterRecord {
  email: string;
  subscribedAt: string;
}

export interface TestimonialRecord {
  id: number;
  quoteBefore: string;
  highlight: string;
  quoteAfter: string;
  name: string;
  role: string;
  rating: string;
  thumbTitle: string;
}

export interface IgnitiaDatabase {
  ignitionCount: number;
  registrations: RegistrationRecord[];
  orders: OrderRecord[];
  newsletter: NewsletterRecord[];
  testimonials: TestimonialRecord[];
}

export interface FestStats {
  ignitionCount: number;
  registeredCount: number;
  newsletterCount: number;
  tierCounts: Record<1 | 2 | 3, number>;
}

const BASE_IGNITION_COUNT = 1428;
const BASE_REGISTERED_COUNT = 1842;

const DEFAULT_TESTIMONIALS: TestimonialRecord[] = [
  {
    id: 0,
    quoteBefore: "My sleep schedule hasn't been the same since I stepped into ",
    highlight: 'Ignitia.',
    quoteAfter: '',
    name: 'Aarav Verma',
    role: 'ROBOTICS LEAD // PSIT KANPUR',
    rating: '★★★★★ (5/5)',
    thumbTitle: 'ROBOWARS ARENA',
  },
  {
    id: 1,
    quoteBefore: 'The 24-hour hackathon felt less like a contest and more like a ',
    highlight: 'rocket',
    quoteAfter: ' launch.',
    name: 'Meera Nair',
    role: 'FINALIST // CODE IGNITE',
    rating: '★★★★★ (5/5)',
    thumbTitle: 'HACKATHON FLOOR',
  },
  {
    id: 2,
    quoteBefore: 'When the main stage bass hit at midnight, the whole campus caught ',
    highlight: 'fire.',
    quoteAfter: '',
    name: 'Kabir Singh',
    role: 'CULTURAL CAPTAIN // STAGE ZERO',
    rating: '★★★★★ (5/5)',
    thumbTitle: 'PRO-NITE CROWD',
  },
];

const DEFAULT_DB: IgnitiaDatabase = {
  ignitionCount: BASE_IGNITION_COUNT,
  registrations: [],
  orders: [],
  newsletter: [],
  testimonials: [...DEFAULT_TESTIMONIALS],
};

// ---------------------------------------------------------------------------
// Upstash Redis / Vercel KV REST Client (zero extra dependencies)
// ---------------------------------------------------------------------------
function getRedisConfig(): { url: string; token: string } | null {
  const url = (
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    ''
  ).trim();
  const token = (
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    ''
  ).trim();
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ''), token };
}

export function isPersistentDbEnabled(): boolean {
  return getRedisConfig() !== null;
}

async function redisCommand<T = unknown>(args: (string | number)[]): Promise<T> {
  const cfg = getRedisConfig();
  if (!cfg) throw new Error('Redis is not configured');

  const res = await fetch(cfg.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(args),
  });
  if (!res.ok) {
    throw new Error(`Upstash Redis HTTP ${res.status}`);
  }
  const data = (await res.json()) as { result: T; error?: string };
  if (data.error) throw new Error(data.error);
  return data.result;
}

async function redisPipeline(commands: (string | number)[][]): Promise<unknown[]> {
  const cfg = getRedisConfig();
  if (!cfg) throw new Error('Redis is not configured');

  const res = await fetch(`${cfg.url}/pipeline`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(commands),
  });
  if (!res.ok) {
    throw new Error(`Upstash Redis pipeline HTTP ${res.status}`);
  }
  const items = (await res.json()) as Array<{ result: unknown; error?: string }>;
  return items.map((item) => {
    if (item.error) throw new Error(item.error);
    return item.result;
  });
}

// ---------------------------------------------------------------------------
// Local Fallback JSON File Store (for localhost dev without Redis)
// ---------------------------------------------------------------------------
let memoryDb: IgnitiaDatabase | null = null;

function resolveDbPath(): string {
  return path.join(os.tmpdir(), 'ignitia-psit-db.json');
}

function readLocalDb(): IgnitiaDatabase {
  if (memoryDb) return memoryDb;

  const dbPath = resolveDbPath();
  try {
    if (fs.existsSync(dbPath)) {
      const raw = fs.readFileSync(dbPath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<IgnitiaDatabase>;
      memoryDb = {
        ignitionCount: parsed.ignitionCount ?? DEFAULT_DB.ignitionCount,
        registrations: Array.isArray(parsed.registrations) ? parsed.registrations : [],
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
        newsletter: Array.isArray(parsed.newsletter) ? parsed.newsletter : [],
        testimonials:
          Array.isArray(parsed.testimonials) && parsed.testimonials.length > 0
            ? parsed.testimonials
            : [...DEFAULT_TESTIMONIALS],
      };
      return memoryDb;
    }
  } catch {
    // Fall back to default seeded database
  }

  memoryDb = structuredClone(DEFAULT_DB);
  writeLocalDb(memoryDb);
  return memoryDb;
}

function writeLocalDb(db: IgnitiaDatabase): void {
  memoryDb = db;
  const dbPath = resolveDbPath();
  try {
    fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf8');
  } catch {
    // Keep in-memory state if temp dir write fails
  }
}

// ---------------------------------------------------------------------------
// Unified Store Operations (Upstash Redis when configured, else local JSON)
// ---------------------------------------------------------------------------

export async function getFestStats(): Promise<FestStats> {
  if (isPersistentDbEnabled()) {
    const [ign, reg, news, t1, t2, t3] = await redisPipeline([
      ['GET', 'ignitia:ignitions'],
      ['GET', 'ignitia:reg_count'],
      ['SCARD', 'ignitia:newsletter'],
      ['GET', 'ignitia:tier_count:1'],
      ['GET', 'ignitia:tier_count:2'],
      ['GET', 'ignitia:tier_count:3'],
    ]);

    return {
      ignitionCount: BASE_IGNITION_COUNT + Number(ign ?? 0),
      registeredCount: BASE_REGISTERED_COUNT + Number(reg ?? 0),
      newsletterCount: Number(news ?? 0),
      tierCounts: {
        1: Number(t1 ?? 0),
        2: Number(t2 ?? 0),
        3: Number(t3 ?? 0),
      },
    };
  }

  const db = readLocalDb();
  return {
    ignitionCount: db.ignitionCount,
    registeredCount: db.registrations.length + BASE_REGISTERED_COUNT,
    newsletterCount: db.newsletter.length,
    tierCounts: {
      1: db.registrations.filter((r) => r.tier === 1).length,
      2: db.registrations.filter((r) => r.tier === 2).length,
      3: db.registrations.filter((r) => r.tier === 3).length,
    },
  };
}

export async function incrementIgnitionCount(): Promise<number> {
  if (isPersistentDbEnabled()) {
    const nextOffset = await redisCommand<number>(['INCR', 'ignitia:ignitions']);
    return BASE_IGNITION_COUNT + Number(nextOffset);
  }

  const db = readLocalDb();
  db.ignitionCount += 1;
  writeLocalDb(db);
  return db.ignitionCount;
}

export async function saveOrderRecord(order: OrderRecord): Promise<void> {
  if (isPersistentDbEnabled()) {
    await redisCommand(['SET', `ignitia:order:${order.razorpayOrderId}`, JSON.stringify(order)]);
    return;
  }

  const db = readLocalDb();
  db.orders.unshift(order);
  writeLocalDb(db);
}

export async function getOrderRecord(razorpayOrderId: string): Promise<OrderRecord | null> {
  if (isPersistentDbEnabled()) {
    const raw = await redisCommand<string | null>(['GET', `ignitia:order:${razorpayOrderId}`]);
    if (!raw) return null;
    return JSON.parse(raw) as OrderRecord;
  }

  const db = readLocalDb();
  return db.orders.find((o) => o.razorpayOrderId === razorpayOrderId) ?? null;
}

export async function markOrderPaidAndIssuePass(
  order: OrderRecord,
  razorpayPaymentId: string,
  createPassId: () => string
): Promise<{
  alreadyPaid: boolean;
  registration: RegistrationRecord | undefined;
  registeredCount: number;
}> {
  if (isPersistentDbEnabled()) {
    if (order.status === 'paid') {
      const existingRaw = order.passId
        ? await redisCommand<string | null>(['GET', `ignitia:pass:${order.passId}`])
        : null;
      const regCountRaw = await redisCommand<string | null>(['GET', 'ignitia:reg_count']);
      return {
        alreadyPaid: true,
        registration: existingRaw ? (JSON.parse(existingRaw) as RegistrationRecord) : undefined,
        registeredCount: BASE_REGISTERED_COUNT + Number(regCountRaw ?? 0),
      };
    }

    const passId = createPassId();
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

    const updatedOrder: OrderRecord = {
      ...order,
      status: 'paid',
      razorpayPaymentId,
      passId,
      paidAt: new Date().toISOString(),
    };

    const [, , regOffset] = await redisPipeline([
      ['SET', `ignitia:order:${order.razorpayOrderId}`, JSON.stringify(updatedOrder)],
      ['SET', `ignitia:pass:${passId}`, JSON.stringify(registration)],
      ['INCR', 'ignitia:reg_count'],
      ['INCR', `ignitia:tier_count:${order.tier}`],
    ]);

    return {
      alreadyPaid: false,
      registration,
      registeredCount: BASE_REGISTERED_COUNT + Number(regOffset ?? 1),
    };
  }

  const db = readLocalDb();
  const localOrder = db.orders.find((o) => o.razorpayOrderId === order.razorpayOrderId);
  if (!localOrder) {
    throw new Error('Order not found in local store');
  }

  if (localOrder.status === 'paid') {
    const existingReg = localOrder.passId
      ? db.registrations.find((r) => r.passId === localOrder.passId)
      : undefined;
    return {
      alreadyPaid: true,
      registration: existingReg,
      registeredCount: db.registrations.length + BASE_REGISTERED_COUNT,
    };
  }

  const passId = createPassId();
  const registration: RegistrationRecord = {
    passId,
    name: localOrder.customer.name,
    email: localOrder.customer.email,
    phone: localOrder.customer.phone,
    college: localOrder.customer.college,
    tier: localOrder.tier,
    tierName: localOrder.tierName,
    price: localOrder.price,
    tracks: localOrder.customer.tracks,
    razorpayOrderId: localOrder.razorpayOrderId,
    razorpayPaymentId,
    createdAt: new Date().toISOString(),
  };

  localOrder.status = 'paid';
  localOrder.razorpayPaymentId = razorpayPaymentId;
  localOrder.passId = passId;
  localOrder.paidAt = new Date().toISOString();

  db.registrations.unshift(registration);
  writeLocalDb(db);

  return {
    alreadyPaid: false,
    registration,
    registeredCount: db.registrations.length + BASE_REGISTERED_COUNT,
  };
}

export async function createDirectRegistration(
  registration: RegistrationRecord
): Promise<{
  alreadyRegistered: boolean;
  registration: RegistrationRecord;
  registeredCount: number;
}> {
  if (isPersistentDbEnabled()) {
    const lookupKey = `ignitia:email_tier:${registration.email}:${registration.tier}`;
    const existingPassId = await redisCommand<string | null>(['GET', lookupKey]);
    if (existingPassId) {
      const existingRaw = await redisCommand<string | null>([
        'GET',
        `ignitia:pass:${existingPassId}`,
      ]);
      const regCountRaw = await redisCommand<string | null>(['GET', 'ignitia:reg_count']);
      if (existingRaw) {
        return {
          alreadyRegistered: true,
          registration: JSON.parse(existingRaw) as RegistrationRecord,
          registeredCount: BASE_REGISTERED_COUNT + Number(regCountRaw ?? 0),
        };
      }
    }

    const [, , regOffset] = await redisPipeline([
      ['SET', lookupKey, registration.passId],
      ['SET', `ignitia:pass:${registration.passId}`, JSON.stringify(registration)],
      ['INCR', 'ignitia:reg_count'],
      ['INCR', `ignitia:tier_count:${registration.tier}`],
    ]);

    return {
      alreadyRegistered: false,
      registration,
      registeredCount: BASE_REGISTERED_COUNT + Number(regOffset ?? 1),
    };
  }

  const db = readLocalDb();
  const existing = db.registrations.find(
    (r) => r.email === registration.email && r.tier === registration.tier
  );
  if (existing) {
    return {
      alreadyRegistered: true,
      registration: existing,
      registeredCount: db.registrations.length + BASE_REGISTERED_COUNT,
    };
  }

  db.registrations.unshift(registration);
  writeLocalDb(db);
  return {
    alreadyRegistered: false,
    registration,
    registeredCount: db.registrations.length + BASE_REGISTERED_COUNT,
  };
}

export async function findPassById(passId: string): Promise<RegistrationRecord | null> {
  if (isPersistentDbEnabled()) {
    const raw = await redisCommand<string | null>(['GET', `ignitia:pass:${passId}`]);
    if (!raw) return null;
    return JSON.parse(raw) as RegistrationRecord;
  }

  const db = readLocalDb();
  return db.registrations.find((r) => r.passId === passId) ?? null;
}

export async function addNewsletterSubscriber(
  email: string
): Promise<{ alreadySubscribed: boolean; subscriberCount: number }> {
  if (isPersistentDbEnabled()) {
    const [added, count] = await redisPipeline([
      ['SADD', 'ignitia:newsletter', email],
      ['SCARD', 'ignitia:newsletter'],
    ]);
    return {
      alreadySubscribed: Number(added) === 0,
      subscriberCount: Number(count ?? 0),
    };
  }

  const db = readLocalDb();
  const exists = db.newsletter.some((n) => n.email === email);
  if (!exists) {
    db.newsletter.unshift({ email, subscribedAt: new Date().toISOString() });
    writeLocalDb(db);
  }
  return {
    alreadySubscribed: exists,
    subscriberCount: db.newsletter.length,
  };
}

export async function getTestimonialsList(): Promise<TestimonialRecord[]> {
  if (isPersistentDbEnabled()) {
    const raw = await redisCommand<string | null>(['GET', 'ignitia:testimonials']);
    if (raw) {
      const parsed = JSON.parse(raw) as TestimonialRecord[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
    return [...DEFAULT_TESTIMONIALS];
  }

  const db = readLocalDb();
  return db.testimonials;
}

export async function appendTestimonial(
  entryData: Omit<TestimonialRecord, 'id'>
): Promise<{ testimonial: TestimonialRecord; testimonials: TestimonialRecord[] }> {
  const current = await getTestimonialsList();
  const entry: TestimonialRecord = {
    ...entryData,
    id: current.length,
  };
  const updated = [...current, entry].slice(-6);

  if (isPersistentDbEnabled()) {
    await redisCommand(['SET', 'ignitia:testimonials', JSON.stringify(updated)]);
    return { testimonial: entry, testimonials: updated };
  }

  const db = readLocalDb();
  db.testimonials = updated;
  writeLocalDb(db);
  return { testimonial: entry, testimonials: updated };
}
