import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FEST_INFO } from '../../data/festContent';
import { useScrollStore } from '../../store/useScrollStore';

gsap.registerPlugin(ScrollTrigger);

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const preloaderDone = useScrollStore((s) => s.preloaderDone);
  const reducedMotion = useScrollStore((s) => s.reducedMotion);
  const registeredCount = useScrollStore((s) => s.registeredCount);
  const setRegistrationOpen = useScrollStore((s) => s.setRegistrationOpen);

  useEffect(() => {
    if (!preloaderDone || !titleRef.current) return;
    if (reducedMotion) return;

    gsap.fromTo(
      titleRef.current,
      { y: 40, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.0, ease: 'power3.out', delay: 0.1 }
    );
  }, [preloaderDone, reducedMotion]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom top',
      scrub: true,
      onUpdate: (self) => {
        const store = useScrollStore.getState();
        store.setSectionProgress('hero', self.progress);
        if (self.isActive) store.setActiveSection('hero');
      },
      onEnter: () => useScrollStore.getState().setActiveSection('hero'),
      onEnterBack: () => useScrollStore.getState().setActiveSection('hero'),
    });

    return () => trigger.kill();
  }, []);

  return (
    <section
      id="section-hero"
      ref={sectionRef}
      className="relative z-20 flex min-h-[115vh] flex-col justify-between bg-transparent px-[var(--gutter)] pt-12 pb-10 select-none"
    >
      {/* Top Giant Wordmark over Hero Video */}
      <div className="relative z-20 pt-2">
        <h1
          ref={titleRef}
          className="font-display text-[clamp(4.4rem,16vw,13.8rem)] font-bold leading-[0.84] tracking-[-0.05em] text-[#F5EEE0] drop-shadow-[0_14px_38px_rgba(12,8,6,0.68)]"
        >
          {FEST_INFO.name}
        </h1>
      </div>

      {/* Bottom Credits, Live Counter & Badge */}
      <div className="relative z-20 mt-auto flex flex-wrap items-end justify-between gap-6 pb-8">
        <div className="space-y-1.5 font-mono-label text-[10px] sm:text-[11px] text-[#F5EEE0]/90">
          <p className="text-[#C8BFB0]/80">STAGED AT</p>
          <p>{FEST_INFO.campus} — NH-19 BHAUTI</p>
          <p className="text-[#C8BFB0]/80">
            ANNUAL TECHNO-CULTURAL EDITION &bull; {FEST_INFO.datesPlaceholder}
          </p>
          <div className="pt-1.5 flex items-center gap-2 text-[#E6A92E]">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#4FE3C1]" />
            <span>{registeredCount.toLocaleString()} PASSES ISSUED LIVE</span>
          </div>
        </div>

        {/* Bottom-right interactive pass badge */}
        <button
          type="button"
          onClick={() => setRegistrationOpen(true)}
          className="flex cursor-pointer items-center gap-3 rounded-lg border border-[#F5EEE0]/25 bg-[#1A1513]/80 px-4 py-2.5 text-left backdrop-blur-md transition-colors hover:border-[#D94E1F]"
        >
          <img
            src="/logo.svg"
            alt="Ignitia emblem"
            className="h-8 w-8 object-contain"
          />
          <div className="leading-tight">
            <div className="font-display text-base font-bold tracking-[-0.03em] text-[#F5EEE0]">
              IGNITIA
            </div>
            <div className="font-mono-label text-[9px] text-[#D94E1F]">
              GET PASSES &apos;26 &rarr;
            </div>
          </div>
        </button>
      </div>
    </section>
  );
}
