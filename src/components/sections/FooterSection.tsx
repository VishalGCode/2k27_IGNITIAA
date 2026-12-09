import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CHOOSE_TIERS, FEST_INFO } from '../../data/festContent';
import { useScrollStore } from '../../store/useScrollStore';
import { subscribeNewsletter } from '../../utils/api';

gsap.registerPlugin(ScrollTrigger);

export function FooterSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [email, setEmail] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const setRegistrationOpen = useScrollStore((s) => s.setRegistrationOpen);
  const setSelectedTier = useScrollStore((s) => s.setSelectedTier);
  const registeredCount = useScrollStore((s) => s.registeredCount);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top 65%',
      end: 'bottom bottom',
      onUpdate: (self) => {
        const store = useScrollStore.getState();
        store.setSectionProgress('footer', self.progress);
        if (self.isActive) store.setActiveSection('footer');
      },
      onEnter: () => useScrollStore.getState().setActiveSection('footer'),
      onEnterBack: () => useScrollStore.getState().setActiveSection('footer'),
    });

    return () => trigger.kill();
  }, []);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    setStatusMsg(null);
    try {
      const res = await subscribeNewsletter(email);
      setStatusMsg(res.message || 'Subscribed to Ignitia dispatches.');
      setEmail('');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Subscription failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(FEST_INFO.url);
    } catch {
      // Clipboard fallback ignored cleanly
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <footer
      id="section-footer"
      ref={sectionRef}
      className="relative z-20 flex min-h-screen flex-col justify-between overflow-hidden bg-transparent px-[var(--gutter)] pt-24 pb-8"
    >
      {/* Subtle grain + warm bottom ember vignette */}
      <div className="grain-overlay pointer-events-none absolute inset-0 opacity-60" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 45% at 50% 90%, rgba(147,46,15,0.22) 0%, rgba(14,11,10,0.72) 75%)',
        }}
      />

      {/* Top Row: Brand & Huge CTA */}
      <div className="relative z-20 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="font-display text-2xl font-bold tracking-[-0.03em] text-[#F5EEE0]">
            {FEST_INFO.name}{' '}
            <span className="text-[#D94E1F]">{FEST_INFO.edition}</span>
          </div>
          <p className="mt-3 max-w-xs font-mono-label text-[10px] leading-relaxed text-[#C8BFB0]/75">
            ANNUAL TECHNO-CULTURAL FEST OF {FEST_INFO.campus.toUpperCase()}.
            STAGED WITH ZERO CHILL.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#F5EEE0]/15 bg-[#1A1513]/80 px-3 py-1 font-mono-label text-[9px] text-[#4FE3C1]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#4FE3C1]" />
            <span>API LIVE // {registeredCount.toLocaleString()} PASSES ISSUED</span>
          </div>
        </div>

        <div className="lg:col-span-7 lg:text-right">
          <h2 className="font-display text-[clamp(2rem,4.4vw,4rem)] font-bold leading-[1.02] tracking-[-0.04em] text-[#F5EEE0]">
            IF WE CAN STAGE THIS,
            <br />
            IMAGINE WHAT YOU&apos;LL BUILD AT PSIT.
          </h2>
          <div className="mt-6 flex flex-wrap items-center gap-3 lg:justify-end">
            {CHOOSE_TIERS.map((tier) => (
              <button
                key={tier.tier}
                type="button"
                onClick={() => {
                  setSelectedTier(tier.tier);
                  setRegistrationOpen(true);
                }}
                className="cursor-pointer rounded-full border border-[#F5EEE0]/20 bg-[#1A1513]/80 px-4 py-2 font-mono-label text-[10px] text-[#DFD5C5] transition-colors hover:border-[#D94E1F] hover:text-[#F5EEE0]"
              >
                {tier.name.replace('IGNITIA ', '').toUpperCase()} {tier.price}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setRegistrationOpen(true)}
              className="inline-flex cursor-pointer items-center gap-3 rounded-full bg-[#932E0F] px-7 py-3.5 font-mono-label text-xs font-medium text-[#F5EEE0] transition-all duration-300 hover:bg-[#D94E1F] hover:shadow-[0_0_28px_rgba(217,78,31,0.5)]"
            >
              <span>REGISTER &amp; PAY NOW</span>
              <span aria-hidden="true">&rarr;</span>
            </button>
          </div>
        </div>
      </div>

      {/* Middle Grid: Contact, Socials, Newsletter & Copy URL */}
      <div className="relative z-20 my-auto grid grid-cols-1 gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        {/* Address */}
        <div>
          <div className="mb-2 font-mono-label text-[10px] text-[#7F7467]">
            CAMPUS ARENA
          </div>
          <p className="text-sm text-[#DFD5C5]">{FEST_INFO.campus}</p>
          <p className="mt-1 text-xs text-[#C8BFB0]/75">{FEST_INFO.address}</p>
          <p className="mt-2 font-mono-label text-[10px] text-[#E6A92E]">
            {FEST_INFO.datesPlaceholder}
          </p>
        </div>

        {/* Direct Contact */}
        <div>
          <div className="mb-2 font-mono-label text-[10px] text-[#7F7467]">
            DIRECT LINE
          </div>
          <a
            href={`mailto:${FEST_INFO.email}`}
            className="block text-sm text-[#F5EEE0] transition-colors hover:text-[#D94E1F]"
          >
            {FEST_INFO.email}
          </a>
          <div className="mt-2 space-y-1 font-mono-label text-[11px] text-[#C8BFB0]">
            {FEST_INFO.phones.map((phone) => (
              <a
                key={phone}
                href={`tel:${phone.replace(/\s+/g, '')}`}
                className="block hover:text-[#F5EEE0]"
              >
                {phone}
              </a>
            ))}
          </div>
        </div>

        {/* Socials */}
        <div>
          <div className="mb-2 font-mono-label text-[10px] text-[#7F7467]">
            FOLLOW PSIT KANPUR
          </div>
          <ul className="space-y-1.5 text-sm">
            {FEST_INFO.socials.map((soc) => (
              <li key={soc.label}>
                <a
                  href={soc.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#DFD5C5] transition-colors hover:text-[#D94E1F]"
                >
                  <span>{soc.label}</span>
                  <span className="text-[10px] opacity-60">&#8599;</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Newsletter & Copy URL */}
        <div className="space-y-4">
          <div>
            <div className="mb-2 font-mono-label text-[10px] text-[#7F7467]">
              FEST DISPATCHES
            </div>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@psit.ac.in"
                className="w-full rounded-md border border-[#F5EEE0]/15 bg-[#1A1513]/85 px-3 py-2 text-xs text-[#F5EEE0] placeholder:text-[#7F7467] focus:border-[#D94E1F] focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="cursor-pointer rounded-md bg-[#F5EEE0] px-3.5 py-2 font-mono-label text-[10px] font-medium text-[#1A1513] transition-colors hover:bg-[#D94E1F] hover:text-[#F5EEE0] disabled:opacity-50"
              >
                {submitting ? '...' : 'JOIN'}
              </button>
            </form>
            {statusMsg && (
              <p className="mt-1.5 font-mono-label text-[9px] text-[#E6A92E]">
                {statusMsg}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleCopyUrl}
            className="flex w-full cursor-pointer items-center justify-between rounded-md border border-[#F5EEE0]/15 bg-[#1A1513]/75 px-3.5 py-2 font-mono-label text-[10px] text-[#C8BFB0] transition-colors hover:border-[#D94E1F] hover:text-[#F5EEE0]"
          >
            <span>{FEST_INFO.domain}</span>
            <span className="text-[#D94E1F]">
              {copied ? 'COPIED URL!' : 'COPY URL'}
            </span>
          </button>
        </div>
      </div>

      {/* Legal Footer Bar */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-4 border-t border-[#F5EEE0]/10 pt-5 font-mono-label text-[10px] text-[#7F7467]">
        <div className="flex items-center gap-6">
          <a href="#section-hero" className="hover:text-[#F5EEE0]">
            TERMS &amp; CONDITIONS
          </a>
          <a href="#section-hero" className="hover:text-[#F5EEE0]">
            PRIVACY POLICY
          </a>
        </div>
        <div>
          &copy; 2026 {FEST_INFO.name} &mdash; {FEST_INFO.campus.toUpperCase()}
        </div>
      </div>
    </footer>
  );
}
