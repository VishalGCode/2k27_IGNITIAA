import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { STATEMENT_COPY } from '../../data/festContent';
import { useScrollStore } from '../../store/useScrollStore';

gsap.registerPlugin(ScrollTrigger, SplitText);

export function StatementSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLParagraphElement>(null);
  const reducedMotion = useScrollStore((s) => s.reducedMotion);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top 65%',
      end: 'bottom 35%',
      onUpdate: (self) => {
        const store = useScrollStore.getState();
        store.setSectionProgress('statement', self.progress);
        if (self.isActive) store.setActiveSection('statement');
      },
      onEnter: () => useScrollStore.getState().setActiveSection('statement'),
      onEnterBack: () => useScrollStore.getState().setActiveSection('statement'),
    });

    let split: SplitText | null = null;
    if (!reducedMotion && headlineRef.current) {
      split = new SplitText(headlineRef.current, { type: 'lines,words' });
      gsap.from(split.words, {
        y: 36,
        opacity: 0,
        stagger: 0.05,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 65%',
          once: true,
        },
      });
    }

    if (!reducedMotion && bodyRef.current) {
      gsap.from(bodyRef.current, {
        y: 24,
        opacity: 0,
        duration: 0.9,
        delay: 0.2,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 65%',
          once: true,
        },
      });
    }

    return () => {
      trigger.kill();
      split?.revert();
    };
  }, [reducedMotion]);

  return (
    <section
      id="section-statement"
      ref={sectionRef}
      className="relative z-20 flex min-h-screen items-center px-[var(--gutter)] py-28"
    >
      {/* Warm center radial glow behind the 3D logo */}
      <div className="warm-radial-glow pointer-events-none absolute inset-0" />

      <div className="relative z-20 grid w-full grid-cols-1 items-center gap-10 md:grid-cols-12">
        {/* Bold left headline */}
        <div className="md:col-span-4">
          <h2
            ref={headlineRef}
            className="font-display whitespace-pre-line text-[clamp(2rem,3.6vw,3.5rem)] font-bold leading-[1.02] tracking-[-0.03em] text-[#F5EEE0]"
          >
            {STATEMENT_COPY.headline}
          </h2>
        </div>

        {/* Center space reserved for persistent 3D Ignitia emblem */}
        <div className="hidden h-72 md:col-span-4 md:block" />

        {/* Short right paragraph */}
        <div className="md:col-span-4 md:pl-8">
          <p
            ref={bodyRef}
            className="max-w-xs text-sm leading-relaxed text-[#C8BFB0] sm:text-base"
          >
            {STATEMENT_COPY.body}
          </p>
        </div>
      </div>
    </section>
  );
}
