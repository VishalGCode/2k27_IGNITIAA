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

const DEFAULT_DB: IgnitiaDatabase = {
  ignitionCount: 1428,
  registrations: [],
  orders: [],
  newsletter: [],
  testimonials: [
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
  ],
};

let memoryDb: IgnitiaDatabase | null = null;

function resolveDbPath(): string {
  // Store runtime JSON in OS temp dir during dev/serverless so Vite file watcher never triggers page reloads
  return path.join(os.tmpdir(), 'ignitia-psit-db.json');
}

export function readDb(): IgnitiaDatabase {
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
            : [...DEFAULT_DB.testimonials],
      };
      return memoryDb;
    }
  } catch {
    // Fall back to default seeded database
  }

  memoryDb = structuredClone(DEFAULT_DB);
  writeDb(memoryDb);
  return memoryDb;
}

export function writeDb(db: IgnitiaDatabase): void {
  memoryDb = db;
  const dbPath = resolveDbPath();
  try {
    fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf8');
  } catch {
    // On strict serverless environments, in-memory state stays active for the instance
  }
}
