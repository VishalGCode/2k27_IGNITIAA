export const FEST_INFO = {
  name: 'IGNITIA',
  edition: "'26",
  tagline: 'PSIT KANPUR',
  campus: 'PSIT Kanpur',
  address: 'NH-19 Bhauti, Kanpur, UP 209305',
  email: 'contactus@ignitia.in',
  phones: ['+91 6387857122', '+91 7355258137'],
  domain: 'ignitia.in',
  url: 'https://ignitia.in',
  datesPlaceholder: '20–22 FEB 2026 [TBC]',
  socials: [
    { label: 'Instagram', href: 'https://www.instagram.com/psitkanpur/' },
    { label: 'YouTube', href: 'https://www.youtube.com/@psitkanpur' },
    { label: 'Facebook', href: 'https://www.facebook.com/psitkanpur/' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/school/psitkanpur/' },
  ],
} as const;

export const NAV_ITEMS = [
  { label: 'Intro', target: '#section-statement' },
  { label: 'Features', target: '#section-elevate' },
  { label: 'Product', target: '#section-choose' },
  { label: 'Contact', target: '#section-footer' },
] as const;

export const STATEMENT_COPY = {
  headline: "ISN'T JUST\nA CAMPUS FEST.",
  body: "Ignitia isn't a weekend schedule. It's the result of sleepless lab sprints, 40,000 watts of bass, and pure PSIT Kanpur adrenaline.",
};

export const POWERED_COPY = {
  headline: 'Powered by Fire*',
  subTag: 'IGNITIA-26',
  hoverHint: 'HOVER EMBLEM TO IGNITE',
  footnote: '*FOLLOW THE SPARK.\nBRING YOUR SQUAD.\nSLEEP IS OPTIONAL.',
};

export const WEARABLE_COPY = {
  eyebrow: 'SO ELECTRIC,',
  headline: 'wear the fest',
  hudStatus: 'FEST MODE // ARMED',
  hudMessage: 'Main stage soundcheck in 12 mins. Gate 02 pass verified.',
  cards: [
    {
      id: 'varsity',
      tag: '01 / BACKSTAGE',
      title: 'Varsity Crest',
      caption: 'Pinned to the official Ignitia bomber.',
      accent: '#D94E1F',
    },
    {
      id: 'dance',
      tag: '02 / STAGE ZERO',
      title: 'Kinetic Crew',
      caption: 'Zero drag during 3-hour cypher battles.',
      accent: '#E6A92E',
    },
    {
      id: 'vision',
      tag: '03 / AFTERHOURS',
      title: 'Tunnel Vision',
      caption: 'Laser-locked on the midnight synth headliner.',
      accent: '#458464',
    },
    {
      id: 'pocket',
      tag: '04 / MERCH DROP',
      title: 'Pocket Flare',
      caption: 'Limited campus-edition knit & enamel drop.',
      accent: '#932E0F',
    },
  ],
  magazine: {
    masthead: 'IGNITE',
    issue: "VOL. 20 // FEB '26",
    headline: 'Inside PSIT’s Loudest Weekend',
    subhead: '48 hours of bots, riffs, code & chaos.',
    barcode: '978-PSIT-2026-KNP',
  },
};

export const ELEVATE_COPY = {
  badge: '01',
  title: 'ELEVATE YOUR\nFEST EXPERIENCE',
  body: 'Precision-rigged main stage acoustics, autonomous bot arenas, and midnight pro-nite lighting engineered for maximum campus voltage.',
  formulaLabel: 'STAGE GAIN // ACOUSTIC TELEMETRY',
  formulaMath: 'ΔE = h · ν',
};

export const PRECISION_COPY = {
  badge: '02',
  title: 'ENGINEERED FOR ZERO CHILL',
  body: 'Every circuit, spotlight cue, and pit barrier calibrated to millimeter tolerances — just because we could.',
  statEyebrow: 'NOW 37.9% MORE',
  statMain: 'ELECTRIC',
  formulaLabel: 'FLAME TOLERANCE = ±0.02mm',
  formulaMath: 'Φ = ∮ B · dA',
};

export const VALUES_COPY = {
  eyebrow: 'CAMPUS-FIRST CULTURE',
  wordmark: 'our values',
  subcopy:
    'Built by students, powered by open engineering, and staged with zero single-use stage clutter across PSIT Bhauti.',
  greenCard: {
    eyebrow: 'YEARS OF\nCAMPUS SPARK',
    bigNumber: '20',
    caption:
      'Two decades of turning NH-19 Bhauti into North India’s sharpest arena for builders, artists, and night owls.',
  },
  circleCard: {
    caption:
      'Modular bamboo-and-steel stage trusses reused every season — zero waste, 100% pure voltage.',
  },
  pillsCard: {
    pills: [
      'ROBOTICS',
      'HACKATHON',
      'PRO-NITE',
      'CYBERSEC',
      'BATTLE OF BANDS',
      'ESPORTS',
      'FASHION',
    ],
    caption:
      'No gatekeeping. No filler. Every track from drone racing to slam poetry runs at headline grade.',
  },
  marathonCard: {
    eyebrow: 'CONTINUOUS\nBUILD SPRINT',
    bigNumber: '48',
    caption:
      'Forty-eight continuous hours of autonomous bots, late-night debugging, and main-stage soundchecks.',
  },
  waveCard: {
    eyebrow: 'OPEN LAB TELEMETRY',
    caption:
      'Student-engineered lighting cues, open-source robotics rigs, and low-latency stage mixing built in-house.',
  },
  communityCard: {
    eyebrow: 'CAMPUS FOOTPRINT',
    bigNumber: '15K+',
    caption:
      'Builders, performers, and creators from across North India converging at NH-19 Bhauti.',
  },
};

export const TESTIMONIALS = [
  {
    id: 0,
    quoteBefore: "My sleep schedule hasn't been the same since I stepped into ",
    highlight: 'Ignitia.',
    quoteAfter: '',
    name: 'Aarav Verma [placeholder]',
    role: 'ROBOTICS LEAD // PSIT KANPUR',
    rating: '★★★★★ (5/5)',
    thumbTitle: 'ROBOWARS ARENA',
  },
  {
    id: 1,
    quoteBefore: 'The 24-hour hackathon felt less like a contest and more like a ',
    highlight: 'rocket',
    quoteAfter: ' launch.',
    name: 'Meera Nair [placeholder]',
    role: 'FINALIST // CODE IGNITE',
    rating: '★★★★★ (5/5)',
    thumbTitle: 'HACKATHON FLOOR',
  },
  {
    id: 2,
    quoteBefore: 'When the main stage bass hit at midnight, the whole campus caught ',
    highlight: 'fire.',
    quoteAfter: '',
    name: 'Kabir Singh [placeholder]',
    role: 'CULTURAL CAPTAIN // STAGE ZERO',
    rating: '★★★★★ (5/5)',
    thumbTitle: 'PRO-NITE CROWD',
  },
] as const;

export const TILES_COPY = [
  {
    id: 'stat',
    variant: 'red' as const,
    eyebrow: 'FOOTFALL CAPACITY [EST.]',
    headline: '15,000+',
    subtext: 'Coders, artists & ravers across 48 nonstop hours.',
  },
  {
    id: 'macro',
    variant: 'macro' as const,
    eyebrow: 'BRUSHED EMBER FINISH',
    headline: 'ALLOY 26',
    subtext: 'Tactile festival crest forged for backstage & main stage.',
  },
  {
    id: 'droptest',
    variant: 'ochre' as const,
    eyebrow: 'ENDURANCE CERTIFIED',
    headline: 'Bass-Test',
    subtext: 'Survived 118 dB sub-bass without missing a single beat.',
  },
];

export interface TierOption {
  tier: 1 | 2 | 3;
  name: string;
  subtitle: string;
  price: string;
  remaining?: number;
  specs: {
    label: string;
    value: string;
  }[];
}

export const CHOOSE_TIERS: TierOption[] = [
  {
    tier: 1,
    name: 'IGNITIA Day',
    subtitle: 'For curious builders & first-timers.',
    price: '₹299 [placeholder]',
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
    tier: 2,
    name: 'IGNITIA Pro',
    subtitle: 'Full 3-day hackathon, arena & night pit.',
    price: '₹599 [placeholder]',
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
    tier: 3,
    name: 'IGNITIA All-Access',
    subtitle: 'Backstage pass, VIP deck & collector kit.',
    price: '₹999 [placeholder]',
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
