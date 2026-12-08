import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { POWERED_COPY } from '../../data/festContent';
import { useScrollStore } from '../../store/useScrollStore';
import { recordIgnitionTelemetry } from '../../utils/api';

gsap.registerPlugin(ScrollTrigger);

export function PoweredSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const lastPingRef = useRef(0);
  const isPoweredHovered = useScrollStore((s) => s.isPoweredHovered);
  const setPoweredHovered = useScrollStore((s) => s.setPoweredHovered);
  const ignitionCount = useScrollStore((s) => s.ignitionCount);
  const setIgnitionCount = useScrollStore((s) => s.setIgnitionCount);

  const handleIgniteStart = () => {
    setPoweredHovered(true);
    const now = Date.now();
    if (now - lastPingRef.current > 1500) {
      lastPingRef.current = now;
      recordIgnitionTelemetry()
        .then((res) => {
          if (res?.ok) setIgnitionCount(res.ignitionCount);
        })
        .catch(() => {});
    }
  };

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top 60%',
      end: 'bottom 40%',
      onUpdate: (self) => {
        const store = useScrollStore.getState();
        store.setSectionProgress('powered', self.progress);
        if (self.isActive) store.setActiveSection('powered');
      },
      onEnter: () => useScrollStore.getState().setActiveSection('powered'),
      onEnterBack: () => useScrollStore.getState().setActiveSection('powered'),
      onLeave: () => setPoweredHovered(false),
      onLeaveBack: () => setPoweredHovered(false),
    });

    return () => trigger.kill();
  }, [setPoweredHovered]);

  return (
    <>
      {/* Full-viewport Neon Rainbow Edge Glow on hover */}
      <div
        className={`pointer-events-none fixed inset-0 z-40 transition-opacity duration-500 ${
          isPoweredHovered ? 'opacity-100' : 'opacity-0'
        }`}
        aria-hidden="true"
      >
        {/* Outer blurred aura */}
        <div
          className="rainbow-edge-glow absolute inset-0 blur-2xl opacity-85"
          style={{
            WebkitMaskImage:
              'linear-gradient(#000 0 0), linear-gradient(#000 0 0)',
            WebkitMaskClip: 'content-box, border-box',
            WebkitMaskComposite: 'xor',
            maskComposite: 'exclude',
            padding: '18px',
          }}
        />
        {/* Crisp inner neon edge */}
        <div
          className="rainbow-edge-glow absolute inset-0"
          style={{
            WebkitMaskImage:
              'linear-gradient(#000 0 0), linear-gradient(#000 0 0)',
            WebkitMaskClip: 'content-box, border-box',
            WebkitMaskComposite: 'xor',
            maskComposite: 'exclude',
            padding: '4px',
          }}
        />
      </div>

      <section
        id="section-powered"
        ref={sectionRef}
        className="relative z-20 flex min-h-screen flex-col items-center justify-between overflow-hidden px-[var(--gutter)] pt-24 pb-14"
      >
        {/* Warm bottom-up ember glow */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 65% 55% at 50% 82%, rgba(147,46,15,0.42) 0%, rgba(58,41,34,0.24) 45%, rgba(26,21,19,0) 78%)',
          }}
        />

        {/* Headline + Orange Model Tag */}
        <div className="relative z-20 text-center">
          <h2 className="font-display text-[clamp(2.75rem,6.6vw,6rem)] font-bold leading-[0.95] tracking-[-0.04em] text-[#F5EEE0]">
            {POWERED_COPY.headline}
          </h2>
          <div className="mt-1.5 flex justify-end pr-1">
            <span className="font-mono-label text-[11px] font-medium text-[#D94E1F]">
              {POWERED_COPY.subTag}
            </span>
          </div>
        </div>

        {/* Center interactive hitbox over the 3D animated hand & floating emblem */}
        <div
          onPointerEnter={handleIgniteStart}
          onPointerLeave={() => setPoweredHovered(false)}
          onClick={() => (isPoweredHovered ? setPoweredHovered(false) : handleIgniteStart())}
          onFocus={handleIgniteStart}
          onBlur={() => setPoweredHovered(false)}
          tabIndex={0}
          role="button"
          aria-label="Ignite neon rim glow around viewport"
          className="group relative z-20 mt-auto flex h-72 w-72 cursor-pointer flex-col items-center justify-end outline-none sm:h-80 sm:w-80"
        >
          {/* Subtle glowing target halo behind the 3D hand */}
          <div
            className={`pointer-events-none absolute bottom-12 h-40 w-40 rounded-full transition-all duration-500 ${
              isPoweredHovered
                ? 'bg-[#D94E1F]/28 blur-2xl scale-125'
                : 'bg-[#D94E1F]/10 blur-xl scale-100'
            }`}
          />

          <span
            className={`relative z-10 mb-4 rounded-full border px-3.5 py-1.5 font-mono-label text-[10px] backdrop-blur-sm transition-all duration-300 ${
              isPoweredHovered
                ? 'border-[#F5EEE0]/50 bg-[#D94E1F]/30 text-[#F5EEE0]'
                : 'border-[#F5EEE0]/15 bg-[#1A1513]/70 text-[#C8BFB0]/85'
            }`}
          >
            {isPoweredHovered ? 'IGNITION OVERDRIVE ON' : POWERED_COPY.hoverHint}
          </span>
        </div>

        {/* Tongue-in-cheek footnote bottom-right */}
        <div className="relative z-20 flex w-full items-end justify-between pt-4">
          <span className="font-mono-label text-[10px] text-[#7F7467]">
            STAGE REACTOR // {ignitionCount.toLocaleString()} IGNITIONS
          </span>
          <p className="whitespace-pre-line text-right font-mono-label text-[10px] sm:text-[11px] text-[#C8BFB0]/85">
            {POWERED_COPY.footnote}
          </p>
        </div>
      </section>
    </>
  );
}
