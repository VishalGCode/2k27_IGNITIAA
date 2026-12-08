import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { WEARABLE_COPY } from '../../data/festContent';
import { useScrollStore } from '../../store/useScrollStore';

gsap.registerPlugin(ScrollTrigger);

export function WearableSection() {
  const outerRef = useRef<HTMLElement>(null);
  const headlineTrackRef = useRef<HTMLDivElement>(null);
  const frameBoxRef = useRef<HTMLDivElement>(null);
  const ribbonRef = useRef<HTMLDivElement>(null);
  const jacketCardRef = useRef<HTMLDivElement>(null);
  const chatBubbleRef = useRef<HTMLDivElement>(null);
  const filmstripRef = useRef<HTMLDivElement>(null);
  const magCardRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useScrollStore((s) => s.reducedMotion);

  useEffect(() => {
    const outer = outerRef.current;
    if (!outer) return;

    const trigger = ScrollTrigger.create({
      trigger: outer,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress;
        const store = useScrollStore.getState();
        store.setSectionProgress('wearable', p);
        if (self.isActive) store.setActiveSection('wearable');

        if (reducedMotion) return;

        // 1. Giant headline slides right -> left lockup
        if (headlineTrackRef.current) {
          const x = gsap.utils.interpolate(52, 0, Math.min(1, p / 0.32));
          const scale = gsap.utils.interpolate(1, 0.42, Math.max(0, Math.min(1, (p - 0.25) / 0.2)));
          headlineTrackRef.current.style.transform = `translate3d(${x}vw, 0, 0) scale(${scale})`;
          headlineTrackRef.current.style.transformOrigin = 'left center';
        }

        // 2. Reticle frame visible 0..0.28
        if (frameBoxRef.current) {
          const frameOpacity = p < 0.24 ? 1 : Math.max(0, 1 - (p - 0.24) / 0.08);
          frameBoxRef.current.style.opacity = String(frameOpacity);
        }

        // 3. Red ribbon streamer crosses screen between p=0.12..0.34
        if (ribbonRef.current) {
          const rp = Math.max(0, Math.min(1, (p - 0.12) / 0.22));
          const rx = gsap.utils.interpolate(-115, 115, rp);
          const rop = rp > 0.02 && rp < 0.98 ? 1 : 0;
          ribbonRef.current.style.opacity = String(rop);
          ribbonRef.current.style.transform = `translate3d(${rx}vw, -50%, 0) rotate(-4deg)`;
        }

        // 4. Portrait 3D video card + chat bubble appears p=0.27..0.55
        if (jacketCardRef.current) {
          const jp = Math.max(0, Math.min(1, (p - 0.27) / 0.1));
          const jOut = p > 0.48 ? Math.max(0, 1 - (p - 0.48) / 0.1) : 1;
          jacketCardRef.current.style.opacity = String(jp * jOut);
          jacketCardRef.current.style.transform = `translate3d(${
            p > 0.48 ? -((p - 0.48) * 180) : 0
          }px, ${(1 - jp) * 40}px, 0)`;
        }
        if (chatBubbleRef.current) {
          const cp = Math.max(0, Math.min(1, (p - 0.35) / 0.08));
          chatBubbleRef.current.style.opacity = String(cp);
          chatBubbleRef.current.style.transform = `translateY(${(1 - cp) * 18}px) scale(${
            0.94 + cp * 0.06
          })`;
        }

        // 5. Horizontal filmstrip slides smoothly p=0.42..0.95 (no card #3 scale pop)
        if (filmstripRef.current) {
          const fp = Math.max(0, Math.min(1, (p - 0.42) / 0.54));
          const fOpacity = p > 0.4 ? Math.min(1, (p - 0.4) / 0.08) : 0;
          const fx = gsap.utils.interpolate(68, -66, fp);
          filmstripRef.current.style.opacity = String(fOpacity);
          filmstripRef.current.style.transform = `translate3d(${fx}vw, -50%, 0)`;
        }

        // 6. Magazine cover smooth arrival
        if (magCardRef.current) {
          const mp = Math.max(0, Math.min(1, (p - 0.78) / 0.14));
          magCardRef.current.style.opacity = String(0.6 + mp * 0.4);
        }
      },
      onEnter: () => useScrollStore.getState().setActiveSection('wearable'),
      onEnterBack: () => useScrollStore.getState().setActiveSection('wearable'),
    });

    return () => trigger.kill();
  }, [reducedMotion]);

  return (
    <section
      id="section-wearable"
      ref={outerRef}
      className="relative z-20 h-[420vh] bg-transparent"
    >
      <div className="sticky top-0 flex h-screen w-full items-center overflow-hidden px-[var(--gutter)]">
        {/* Warm radial backdrop */}
        <div className="warm-left-glow pointer-events-none absolute inset-0" />

        {/* Left anchored eyebrow + sliding headline */}
        <div className="pointer-events-none relative z-20 max-w-4xl">
          <div className="mb-2 font-mono-label text-[11px] text-[#C8BFB0]/80">
            {WEARABLE_COPY.eyebrow}
          </div>
          <div
            ref={headlineTrackRef}
            className="will-change-transform"
          >
            <h2 className="font-display whitespace-nowrap text-[clamp(3.2rem,10vw,8.5rem)] font-bold leading-[0.9] tracking-[-0.045em] text-[#F5EEE0]">
              {WEARABLE_COPY.headline}
            </h2>
          </div>
        </div>

        {/* Framed Reticle Window around 3D Edge-Flip Logo */}
        <div
          ref={frameBoxRef}
          className="pointer-events-none absolute left-1/2 top-1/2 z-15 h-64 w-64 -translate-x-1/2 -translate-y-1/2 border border-[#F5EEE0]/20 sm:h-80 sm:w-80"
        >
          <span className="absolute -left-1 -top-1 h-2.5 w-2.5 border-l-2 border-t-2 border-[#D94E1F]" />
          <span className="absolute -right-1 -top-1 h-2.5 w-2.5 border-r-2 border-t-2 border-[#D94E1F]" />
          <span className="absolute -bottom-1 -left-1 h-2.5 w-2.5 border-b-2 border-l-2 border-[#D94E1F]" />
          <span className="absolute -bottom-1 -right-1 h-2.5 w-2.5 border-b-2 border-r-2 border-[#D94E1F]" />
        </div>

        {/* Dynamic Red Ribbon Streamer */}
        <div
          ref={ribbonRef}
          className="pointer-events-none absolute left-0 top-1/2 z-25 w-[130vw] opacity-0 will-change-transform"
        >
          <svg viewBox="0 0 1200 180" className="w-full drop-shadow-[0_18px_28px_rgba(147,46,15,0.5)]">
            <defs>
              <linearGradient id="ribbonSilk" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#680E06" />
                <stop offset="32%" stopColor="#C82818" />
                <stop offset="55%" stopColor="#F04728" />
                <stop offset="80%" stopColor="#932E0F" />
                <stop offset="100%" stopColor="#580C06" />
              </linearGradient>
            </defs>
            <path
              d="M -40 120 C 180 20, 340 165, 560 75 C 760 -5, 930 155, 1240 45 L 1240 92 C 940 198, 760 40, 560 122 C 340 208, 180 68, -40 164 Z"
              fill="url(#ribbonSilk)"
            />
          </svg>
        </div>

        {/* Portrait Card #1: Uploaded 3D Model Video + Chat Bubble HUD */}
        <div
          ref={jacketCardRef}
          className="absolute left-1/2 top-1/2 z-25 -translate-x-1/2 -translate-y-1/2 opacity-0 will-change-transform"
        >
          <div className="relative h-[66vh] w-[min(78vw,380px)] overflow-hidden rounded-xl border border-[#F5EEE0]/15 bg-[#110D0B] shadow-2xl">
            <video
              src="/media/wearable-3d.mp4"
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              className="h-full w-full object-cover"
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(17,13,11,0.18) 0%, rgba(17,13,11,0) 45%, rgba(17,13,11,0.78) 100%)',
              }}
            />

            {/* Chat-bubble HUD overlay */}
            <div
              ref={chatBubbleRef}
              className="absolute bottom-6 left-5 right-5 rounded-lg border border-[#4FE3C1]/40 bg-[#0D1E1D]/85 p-3.5 shadow-[0_0_24px_rgba(79,227,193,0.22)] backdrop-blur-md"
            >
              <div className="mb-1 flex items-center justify-between font-mono-label text-[9px] text-[#4FE3C1]">
                <span>{WEARABLE_COPY.hudStatus}</span>
                <span>00:12:00</span>
              </div>
              <p className="text-xs leading-snug text-[#F5EEE0]">
                {WEARABLE_COPY.hudMessage}
              </p>
            </div>
          </div>
        </div>

        {/* Horizontal Filmstrip of Editorial Portrait Cards */}
        <div
          ref={filmstripRef}
          className="absolute left-0 top-1/2 z-25 flex items-center gap-6 opacity-0 will-change-transform"
        >
          {WEARABLE_COPY.cards.map((card, idx) => (
            <div
              key={card.id}
              className="relative flex h-[56vh] w-[260px] shrink-0 flex-col justify-between overflow-hidden rounded-lg border border-[#F5EEE0]/15 bg-[#1D1613] p-5 shadow-xl sm:w-[300px]"
              style={{
                background: `radial-gradient(circle at 50% 35%, ${card.accent}38 0%, #171210 72%)`,
              }}
            >
              <div className="flex items-center justify-between font-mono-label text-[10px] text-[#C8BFB0]/75">
                <span>{card.tag}</span>
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: card.accent }} />
              </div>

              {/* Bespoke geometric silhouette artwork + Ignitia badge */}
              <div className="relative my-auto flex h-56 items-center justify-center">
                <div
                  className="h-40 w-40 rounded-full border border-[#F5EEE0]/15"
                  style={{
                    background: `conic-gradient(from ${idx * 70}deg, ${card.accent}44, transparent 60%)`,
                  }}
                />
                <img
                  src="/logo.svg"
                  alt={card.title}
                  className="absolute h-24 w-24 object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.6)]"
                />
              </div>

              <div>
                <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-[#F5EEE0]">
                  {card.title}
                </h3>
                <p className="mt-1 text-xs text-[#C8BFB0]">{card.caption}</p>
              </div>
            </div>
          ))}

          {/* Magazine Cover Card */}
          <div
            ref={magCardRef}
            className="relative flex h-[56vh] w-[280px] shrink-0 flex-col justify-between overflow-hidden rounded-lg border border-[#F5EEE0]/25 bg-[#262D24] p-6 shadow-2xl sm:w-[320px]"
            style={{
              background:
                'linear-gradient(165deg, #323D2D 0%, #1F261C 45%, #161412 100%)',
            }}
          >
            <div>
              <div className="flex items-center justify-between font-mono-label text-[9px] text-[#DFD5C5]/75">
                <span>{WEARABLE_COPY.magazine.issue}</span>
                <span>PSIT EDITION</span>
              </div>
              <div className="mt-2 text-center font-display text-5xl font-bold tracking-[-0.06em] text-[#F5EEE0]">
                {WEARABLE_COPY.magazine.masthead}
              </div>
            </div>

            <div className="relative my-auto flex flex-col items-center justify-center">
              <div className="flex h-40 w-40 items-center justify-center rounded-full border border-[#F5EEE0]/20 bg-[#1A1513]/75 shadow-inner">
                <img src="/logo.svg" alt="Ignite Magazine Cover" className="h-24 w-24" />
              </div>
              <span className="mt-3 rounded-full bg-[#D94E1F] px-3 py-0.5 font-mono-label text-[9px] text-[#F5EEE0]">
                COLLECTOR ISSUE
              </span>
            </div>

            <div className="border-t border-[#F5EEE0]/15 pt-3">
              <p className="font-display text-lg font-bold leading-tight text-[#F5EEE0]">
                {WEARABLE_COPY.magazine.headline}
              </p>
              <div className="mt-2 flex items-center justify-between font-mono-label text-[9px] text-[#C8BFB0]/75">
                <span>{WEARABLE_COPY.magazine.subhead}</span>
                <span>{WEARABLE_COPY.magazine.barcode}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
